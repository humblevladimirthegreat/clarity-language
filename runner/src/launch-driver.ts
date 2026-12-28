// The driver command: what the driver session runs to start the runner's agents as its subagents, under the run key
// `transport` `session` (docs/meta/procedures/driver-session.md#the-driver-session). `wait` claims the next launch request
// and prints it, its prompt a one-line pointer to the prompt file the runner wrote beside the request; the session
// starts the agent it names with the Agent tool, in the background. `done` records how a
// launch ended once its agent has finished: its cost, read from the transcripts (runner/src/lib/launch-cost.ts), on its
// launch-log line, and the response the runner is waiting for. The request format is runner/src/lib/launch-requests.ts.
// It is a script of its own, not a mode of `run-queue`, so the hook that keeps sessions from driving the runner
// (runner/src/hooks/deny-run-queue.mjs) lets it through.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { assertNever } from "./lib/assert.ts";
import { defineCli } from "./lib/define-cli.mjs";
import { REPO_ROOT } from "./lib/repo-paths.js";
import { recordEnd } from "./conduct.ts";
import { agentTree, findAgent } from "./lib/agent-tree.ts";
import { sessionLineStats } from "./lib/git-line-stats.ts";
import type { GitRun } from "./lib/git-run.ts";
import { treeCost } from "./lib/launch-cost.ts";
import { answerableRequest, beat, cancelText, claim, driverQuiet, HEARTBEAT_STALE_MS, launchesDir, LaunchRefusal, openRequests, pendingCancels, POLL_MS, promptPath, realClock, requestText, takeCancel, withPromptFile, writeResponse, type LaunchClock, type StoredRequest } from "./lib/launch-requests.ts";
import type { Machine } from "./lib/live-process.mjs";
import { endFields } from "./lib/run-line.ts";
import { DEFAULT_TRANSPORT, type Transport } from "./lib/run-queue-settings.ts";
import { isRunning, readLockChecked } from "./lib/runner-lock.ts";
import { storedSettings } from "./lib/runner-settings-store.ts";
import { mainCheckoutRoot, repoProjectDirs } from "./lib/token-report-story.ts";

/**
 * How long `wait` waits for a request by default: inside the 1-hour prompt cache, so each driver turn keeps it warm,
 * and well under the two hours after which a session's Bash call is killed. Its polls beat the heartbeat all along, so a long wait never lets a request go untaken; it only spares the
 * driver a turn each time it returns with none.
 */
export const WAIT_MINUTES = 50;

export const cli = defineCli({
  summary:
    "The driver session's command: starts the queue runner's agents as its subagents under the run key `transport`\n" +
    "`session` (driver-session.md#the-driver-session). `wait` claims the next launch request and prints it; `done` records\n" +
    "how a launch ended, with its cost, and answers the runner.",
  commands: {
    wait: {
      summary:
        "Claims the next launch request and prints it.\n" +
        "Prints the request's id, the agent file, model, effort, description and the agent to resume (or none),\n" +
        "then the prompt to pass: one line naming the request and the prompt file beside it, which the agent reads.\n" +
        "A cancel the runner wrote comes first, printed as `launch-driver: cancel REQUEST`: stop the agent this\n" +
        "session started for REQUEST with TaskStop, then run `done REQUEST --agent ID --error cancelled`.\n" +
        "Each poll keeps the driver's heartbeat, which the runner reads before it writes a request, and reads the\n" +
        "runner: whether it is alive, its stories in slots, and its `transport`. With no request within the time,\n" +
        "it prints `launch-driver: no request in N min; ` and what to do next:\n" +
        "  `run wait again`: the runner ran a story under `session`;\n" +
        "  `the runner is idle (wait <n> of 3); run wait again`: it ran none;\n" +
        "  `the runner has been idle for 3 waits; end the session once no agent you started is running`: the third\n" +
        "  idle wait in a row;\n" +
        "  `the runner is not running; end the session once no agent you started is running`: no live runner all\n" +
        "  along, or one under `process`.\n" +
        "A runner it saw alive that stays gone for 2 minutes (longer than a reload's restart) ends the wait at once:\n" +
        "`launch-driver: the runner is not running; end the session once no agent you started is running`; a gap\n" +
        "still open at the time is waited out. The count of idle waits is kept beside the heartbeat in\n" +
        "`driver-idle.json`: every other end of a wait sets it back to 0, and a wait begun with the heartbeat quiet\n" +
        "(a new driver session) counts from 0.",
      flags: {
        minutes: {
          type: "string",
          value: "N",
          default: String(WAIT_MINUTES),
          check: (n) => /^[1-9]\d*$/.test(n) || "a whole number of minutes above 0",
          help: "how long to wait for a request before printing what the driver does next",
        },
      },
      exits: { 0: "a request or cancel was printed, or what the driver does next once none came" },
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

/** One poll: beats the heartbeat, then takes the oldest cancel in `dir`, else claims the oldest open request; null when there is neither. */
function takeNext(dir: string, now: Date, pid: number, machine: Machine): WaitEntry | null {
  beat(dir, now, pid, machine);
  for (const request of pendingCancels(dir)) if (takeCancel(dir, request.id, now, pid)) return { kind: "cancel", request };
  for (const request of openRequests(dir)) if (claim(dir, request.id, now, pid)) return { kind: "launch", request: withPromptFile(dir, request) };
  return null;
}

/**
 * Takes the oldest cancel the runner wrote in `dir` (`pendingCancels`), else claims the oldest open request, polling
 * until `timeoutMs` has passed, and beating the heartbeat at each poll; null when none came. A cancel comes first, so
 * the driver stops an agent before it starts another. `clock` and `pid` stand in for the real ones in a test.
 */
export async function waitForRequest(dir: string, timeoutMs: number, clock: LaunchClock, pid = process.pid): Promise<WaitEntry | null> {
  const { steady } = clock.machine;
  const deadline = steady() + timeoutMs;
  for (;;) {
    const entry = takeNext(dir, new Date(clock.now()), pid, clock.machine);
    if (entry) return entry;
    if (steady() >= deadline) return null;
    await clock.sleep(POLL_MS);
  }
}

/** How many idle waits in a row end the driver session (`driverWait`). */
export const IDLE_WAITS = 3;

/** How long a runner a wait saw alive must stay gone before the wait returns early: longer than a reload's restart. */
export const RUNNER_GONE_MS = 2 * 60_000;

/** The file in the launches dir, beside the heartbeat, that holds the count of idle waits in a row: `{ "idleWaits": n }`. */
export const IDLE_FILE = "driver-idle.json";

/** What one poll of a wait reads of the runner: whether it is alive, its stories in slots, and its `transport`. */
export type RunnerView = { alive: boolean; stories: readonly string[]; transport: Transport };

/**
 * The runner of the main checkout `root` as a wait reads it: alive by `isRunning`, its stories from the lock
 * (`readLockChecked`; none from a lock it cannot read), and `transport` from the settings (`DEFAULT_TRANSPORT` while
 * the store holds none). The lock and the settings are read only while the runner is alive.
 */
export function runnerView(root: string): RunnerView {
  if (!isRunning(root).running) return { alive: false, stories: [], transport: DEFAULT_TRANSPORT };
  const read = readLockChecked(root);
  // fallback: a stale lock: one removed or rewritten unusable since `isRunning` read it holds no story
  const stories = read.ok ? (read.lock?.stories ?? []) : [];
  // fallback: optional data: a store that holds no settings yet has the default transport
  const transport = storedSettings(root, { readOnly: true })?.transport ?? DEFAULT_TRANSPORT;
  return { alive: true, stories, transport };
}

/**
 * What a driver's wait ends in, and so what the driver does next: a request or a cancel (`WaitEntry`); `busy`, no
 * request in the time while the runner ran a story under `session`; `idle`, the `wait`-th idle wait in a row under
 * `session`, below `IDLE_WAITS`; `idle-end`, the `IDLE_WAITS`-th; `gone`, a runner it saw alive gone for
 * `RUNNER_GONE_MS`, returned at once; `none`, no live runner in the whole time, or one under `process`.
 */
export type DriverTurn = WaitEntry | { kind: "busy" } | { kind: "idle"; wait: number } | { kind: "idle-end" } | { kind: "gone" } | { kind: "none" };

/** What `driverWait` reaches outside: the clock, the runner (`runnerView` in the CLI), and the pid it beats as. */
export type WaitEnv = { clock: LaunchClock; runner: () => RunnerView; pid?: number };

/** The count of idle waits in a row kept in `dir` (`IDLE_FILE`); 0 when there is none. Throws, naming the file, on one that holds no count. */
export function idleWaits(dir: string): number {
  const file = join(dir, IDLE_FILE);
  if (!existsSync(file)) return 0;
  const n: unknown = (JSON.parse(readFileSync(file, "utf8")) as { idleWaits?: unknown }).idleWaits;
  if (typeof n !== "number" || !Number.isInteger(n) || n < 0) throw new Error(`${file} holds no count of idle waits: ${JSON.stringify(n)}`);
  return n;
}

function setIdleWaits(dir: string, n: number): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, IDLE_FILE), `${JSON.stringify({ idleWaits: n })}\n`);
}

/**
 * The driver's wait (driver-session.md#the-driver-session): `waitForRequest`'s polls, reading the runner (`env.runner`) at
 * each one, until a request or a cancel comes or `timeoutMs` has passed; then what the runner did says the turn
 * (`DriverTurn`). A runner seen alive and then gone returns `gone` once it has stayed gone `RUNNER_GONE_MS`, so a
 * reload's restart, when its child exits and a new one takes the lock, returns nothing; a gap still open at the
 * deadline is waited out, so the wait may run up to `RUNNER_GONE_MS` past it. The count of idle waits in `dir`
 * (`IDLE_FILE`) goes up by one for an `idle` wait, which a wait that begins with the heartbeat quiet (`driverQuiet`,
 * read before its first beat: a new driver session) counts from 0, and goes back to 0 at any other end, `idle-end`
 * among them.
 */
export async function driverWait(dir: string, timeoutMs: number, env: WaitEnv): Promise<DriverTurn> {
  const { clock, runner, pid = process.pid } = env;
  const { machine } = clock;
  const before = driverQuiet(dir, clock.now(), HEARTBEAT_STALE_MS, machine) === null ? idleWaits(dir) : 0;
  const deadline = machine.steady() + timeoutMs;
  let seen: RunnerView | null = null;
  let goneSince: number | null = null;
  let sawStory = false;
  const end = (turn: DriverTurn, count = 0): DriverTurn => {
    setIdleWaits(dir, count);
    return turn;
  };
  for (;;) {
    const now = machine.steady();
    const entry = takeNext(dir, new Date(clock.now()), pid, machine);
    if (entry) return end(entry);
    const view = runner();
    if (view.alive) {
      seen = view;
      goneSince = null;
      if (view.stories.length > 0) sawStory = true;
    } else if (seen) {
      goneSince ??= now;
      if (now - goneSince >= RUNNER_GONE_MS) return end({ kind: "gone" });
    }
    if (now >= deadline && goneSince === null) {
      if (!seen || seen.transport !== "session") return end({ kind: "none" });
      if (sawStory) return end({ kind: "busy" });
      const wait = before + 1;
      return wait >= IDLE_WAITS ? end({ kind: "idle-end" }) : end({ kind: "idle", wait }, wait);
    }
    await clock.sleep(POLL_MS);
  }
}

/** What the driver should do once the runner is not running. */
const END_SESSION = "end the session once no agent you started is running";

/** The line `wait` prints for `turn`, after a wait of `minutes` minutes. */
export function turnText(turn: DriverTurn, minutes: string | number): string {
  const lead = `launch-driver: no request in ${minutes} min; `;
  switch (turn.kind) {
    case "launch":
      return requestText(turn.request);
    case "cancel":
      return cancelText(turn.request);
    case "busy":
      return `${lead}run wait again`;
    case "idle":
      return `${lead}the runner is idle (wait ${turn.wait} of ${IDLE_WAITS}); run wait again`;
    case "idle-end":
      return `${lead}the runner has been idle for ${IDLE_WAITS} waits; ${END_SESSION}`;
    case "gone":
      return `launch-driver: the runner is not running; ${END_SESSION}`;
    case "none":
      return `${lead}the runner is not running; ${END_SESSION}`;
    default:
      return assertNever(turn, "driver turn");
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
    const turn = await driverWait(dir, Number(parsed.flags.minutes) * 60_000, { clock: realClock, runner: () => runnerView(mainRoot) });
    console.log(turnText(turn, parsed.flags.minutes));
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
