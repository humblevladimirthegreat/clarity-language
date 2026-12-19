// The driver command: what the driver session runs to start the runner's agents as its subagents, under the run key
// `transport` `session` (docs/meta/procedures/queues.md#the-driver-session). `wait` claims the next launch request
// and prints it, its prompt a one-line pointer to the prompt file the runner wrote beside the request; the session
// starts the agent it names with the Agent tool, in the background. `done` records how a
// launch ended once its agent has finished: its cost, read from the transcripts (scripts/lib/launch-cost.ts), on its
// launch-log line, and the response the runner is waiting for. The request format is scripts/lib/launch-requests.ts.
// It is a script of its own, not a mode of `run-queue`, so the hook that keeps sessions from driving the runner
// (scripts/hooks/deny-run-queue.mjs) lets it through.
import { rmSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { recordEnd } from "./conduct.ts";
import { agentTree, findAgent } from "./lib/agent-tree.ts";
import { sessionLineStats } from "./lib/git-line-stats.ts";
import type { GitRun } from "./lib/git-run.ts";
import { treeCost } from "./lib/launch-cost.ts";
import { answerableRequest, beat, cancelText, claim, launchesDir, LaunchRefusal, openRequests, pendingCancels, POLL_MS, promptPath, requestText, takeCancel, withPromptFile, writeResponse, type LaunchClock, type StoredRequest } from "./lib/launch-requests.ts";
import { endFields } from "./lib/run-line.ts";
import { mainCheckoutRoot, repoProjectDirs } from "./lib/token-report-story.ts";

/**
 * How long `wait` waits for a request by default: just under the two hours after which a session's Bash call is
 * killed. Its polls beat the heartbeat all along, so a long wait never lets a request go untaken; it only spares the
 * driver a turn each time it returns with none.
 */
export const WAIT_MINUTES = 50;

export const cli = defineCli({
  summary:
    "The driver session's command: starts the queue runner's agents as its subagents under the run key `transport`\n" +
    "`session` (queues.md#the-driver-session). `wait` claims the next launch request and prints it; `done` records\n" +
    "how a launch ended, with its cost, and answers the runner.",
  commands: {
    wait: {
      summary:
        "Claims the next launch request and prints it.\n" +
        "Prints the request's id, the agent file, model, effort, description and the agent to resume (or none),\n" +
        "then the prompt to pass: one line naming the request and the prompt file beside it, which the agent reads.\n" +
        "A cancel the runner wrote comes first, printed as `launch-driver: cancel REQUEST`: stop the agent this\n" +
        "session started for REQUEST with TaskStop, then run `done REQUEST --agent ID --error cancelled`.\n" +
        "Prints `launch-driver: no request` when none came within the time; run it again. Each poll keeps the\n" +
        "driver's heartbeat, which the runner reads before it writes a request.",
      flags: {
        minutes: {
          type: "string",
          value: "N",
          default: String(WAIT_MINUTES),
          check: (n) => /^[1-9]\d*$/.test(n) || "a whole number of minutes above 0",
          help: "how long to wait for a request before printing `no request`",
        },
      },
      exits: { 0: "a request was claimed and printed, or none came within the time" },
    },
    done: {
      summary:
        "Records how a launch ended, and answers the runner.\n" +
        "Writes launch request REQUEST's agent's cost, from the agent's transcript and those of the subagents under\n" +
        "it, on its launch-log line with `transport` `session`, then the response the runner waits for. Run it once\n" +
        "the agent's completion notice has come, with the agent id that notice gives.",
      args: [{ name: "request", help: "the request's id, as `wait` printed it" }],
      flags: {
        agent: { type: "string", value: "ID", help: "the agent id the Agent tool gave the launch; required" },
        error: { type: "string", value: "TEXT", help: "the error the agent ended in, as its notice gave it; the line's exit is then 1" },
      },
      exits: { 0: "the response is written", 2: ["a bad argument", "no such request, or one with a response already, or never claimed"] },
    },
  },
});

/** What a wait returns: a request it claimed, for the driver to launch, or a cancel it took, for the driver to stop. */
export type WaitEntry = { kind: "launch"; request: StoredRequest & { promptFile: string } } | { kind: "cancel"; request: StoredRequest };

/**
 * Takes the oldest cancel the runner wrote in `dir` (`pendingCancels`), else claims the oldest open request, polling
 * until `timeoutMs` has passed, and beating the heartbeat at each poll; null when none came. A cancel comes first, so
 * the driver stops an agent before it starts another. `clock` and `pid` stand in for the real ones in a test.
 */
export async function waitForRequest(dir: string, timeoutMs: number, clock: LaunchClock, pid = process.pid): Promise<WaitEntry | null> {
  const deadline = clock.now() + timeoutMs;
  for (;;) {
    const now = new Date(clock.now());
    beat(dir, now, pid);
    for (const request of pendingCancels(dir)) if (takeCancel(dir, request.id, now, pid)) return { kind: "cancel", request };
    for (const request of openRequests(dir)) if (claim(dir, request.id, now, pid)) return { kind: "launch", request: withPromptFile(dir, request) };
    if (clock.now() >= deadline) return null;
    await clock.sleep(POLL_MS);
  }
}

/**
 * What `finishLaunch` reaches outside: the time, the project folders transcripts are in, git, and `hookRoot`, the driver
 * session's checkout, where its hooks write the context hook's markers (REPO_ROOT: the driver runs `done` there).
 */
export type FinishEnv = { now: Date; projects: readonly string[]; mainRoot: string; hookRoot: string; git?: GitRun; projectsRoot?: string };

/**
 * Ends launch request `id` in `dir`, run as agent `agent`: rewrites its launch-log line (`runs`, keyed by its `line`)
 * with the end fields a `claude -p` launch's line gets, its `session` the agent id, `transport` `session`, the driver
 * session, `exit` 1 when `error` is given (else 0), the cost of the agent's transcript tree (`treeCost`, none when no
 * transcript is found), the line counts from the request's `headStart`, and `endFields` from its `start`, its
 * `peak_context` from the agent's own transcript and its `context_warned` from the driver's checkout; then writes
 * the response. The prompt file `wait` wrote for a request from before prompt files goes then, since that runner
 * does not know to remove it. Returns the line's fields and whether the transcript was found. Throws a `LaunchRefusal`, writing
 * nothing, for a request the driver may not answer.
 */
export function finishLaunch(dir: string, id: string, agent: string, error: string | null, env: FinishEnv): { fields: Record<string, unknown>; found: boolean } {
  const request = answerableRequest(dir, id);
  const home = findAgent(env.projects, agent);
  const tree = home ? agentTree(home, agent) : [];
  const cost = home ? treeCost(tree) : {};
  const own = tree.find((t) => t.id === agent);
  const lineStats = sessionLineStats(request.cwd, request.headStart, env.git);
  const headEnd = typeof lineStats["head_end"] === "string" ? lineStats["head_end"] : null;
  const ends = endFields({
    cwd: request.cwd,
    session: agent,
    start: new Date(request.start),
    end: env.now,
    headStart: request.headStart,
    headEnd,
    mainRoot: env.mainRoot,
    hookRoot: env.hookRoot,
    ...(own ? { ownLines: own.lines } : {}),
    ...(env.projectsRoot ? { projects: env.projectsRoot } : {}),
    ...(env.git ? { git: env.git } : {}),
  });
  const fields: Record<string, unknown> = {
    session: agent,
    transport: "session",
    ...(home ? { driver_session: home.session } : {}),
    end: env.now.toISOString(),
    exit: error === null ? 0 : 1,
    ...cost,
    ...lineStats,
    ...ends,
  };
  recordEnd(request.runs, request.line, fields);
  writeResponse(dir, { schema: 1, id, agent, driverSession: home?.session ?? null, end: env.now.toISOString(), error });
  if (request.prompt !== undefined) rmSync(promptPath(dir, id), { force: true });
  return { fields, found: home !== null };
}

async function main(): Promise<void> {
  const parsed = cli.parse(process.argv.slice(2));
  const mainRoot = mainCheckoutRoot(REPO_ROOT);
  const dir = launchesDir(mainRoot);
  if (parsed.command === "wait") {
    const clock = { now: () => Date.now(), sleep: (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)) };
    const entry = await waitForRequest(dir, Number(parsed.flags.minutes) * 60_000, clock);
    if (!entry) console.log(`launch-driver: no request in ${parsed.flags.minutes} min; run wait again`);
    else console.log(entry.kind === "cancel" ? cancelText(entry.request) : requestText(entry.request));
    return;
  }
  const { request: id } = parsed.args;
  const agent = parsed.flags.agent ?? cli.refuse("--agent ID is required: the agent id the Agent tool gave the launch", undefined, "done");
  const error = parsed.flags.error ?? null;
  const done = ((): ReturnType<typeof finishLaunch> => {
    try {
      return finishLaunch(dir, id, agent, error, { now: new Date(), projects: repoProjectDirs(mainRoot), mainRoot, hookRoot: REPO_ROOT });
    } catch (e) {
      if (!(e instanceof LaunchRefusal)) throw e;
      return cli.refuse(e.message, undefined, "done");
    }
  })();
  const cost = typeof done.fields["cost_usd"] === "number" ? `$${done.fields["cost_usd"].toFixed(2)}` : "no cost";
  const where = done.found ? `driver session ${String(done.fields["driver_session"])}` : `no transcript of agent ${agent} found, so the line has no cost`;
  console.log(`launch-driver: ${id} done: agent ${agent}, ${cost}, exit ${String(done.fields["exit"])} (${where})`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) void main();
