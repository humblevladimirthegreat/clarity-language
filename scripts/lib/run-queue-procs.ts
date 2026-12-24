/**
 * The processes `npm run run-queue` starts: the runner's own `claude -p` agents (run merger, auditor,
 * retro; and the optimization applier `npm run optimize` starts), the phase owners through `conduct`, usage readings, git, the run worktree's setup,
 * and `npm run optimize`, waited for, after a retro (docs/meta/procedures/queues.md). Each returns plain data, so the loop in scripts/run-queue.ts can be tested
 * with fakes in their place.
 */
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, readlinkSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { z } from "zod";

import { REPO_ROOT } from "../../src/repo-paths.js";
import type { SessionUsd } from "./run-queue-state.ts";
import { finishOutput, recordEnd, recordStart, resultJsonPath, sessionCosts, sessionField } from "../conduct.ts";
import { CANCEL_WAIT_MS, cancelStoryLaunches, DRIVER_EXIT, launchesDir, launchNote, POLL_MS, realClock, requestId, requestLaunch, type LaunchClock, type LaunchRequest } from "./launch-requests.ts";
import type { Transport } from "./run-queue-settings.ts";
import type { RunLine, UsageReading } from "./full-runs-line.ts";
import { gitHead, sessionLineStats } from "./git-line-stats.ts";
import { gateRel } from "./phase-gate.ts";
import { endFields, startFields } from "./run-line.ts";
import type { PhaseLaunch } from "./run-queue-phases.ts";
import { mainCheckoutRoot } from "./token-report-story.ts";
import { runBranch } from "./plan-paths.ts";
import { checkoutAt } from "./checkouts.ts";
import { type GitRun, gitRaw, type GitResult, git } from "./git-run.ts";
import { seedWorktree } from "./verify-snapshot.ts";

export type AgentRole = "run-merger" | "retro" | "optimization-applier" | "auditor";

/** The agent file each role runs. */
export const AGENT_FILE: Record<AgentRole, string> = {
  "run-merger": "run-merger",
  retro: "retro",
  "optimization-applier": "optimization-applier",
  auditor: "auditor",
};

/** The roles whose agent file omits AGENTS.md. */
const NO_AGENTS_MD: ReadonlySet<AgentRole> = new Set(["retro", "optimization-applier", "auditor"]);

/**
 * How long before its launch a result file's mtime may be and still count as written by it: the file system's coarse
 * clock can stamp a file written a few ms after the launch a few ms before it. One second is far above that, and far
 * below any earlier run's file.
 */
export const RESULT_MTIME_SLACK_MS = 1000;

/**
 * The environment every child of the runner gets: this process's, without `npm_config_allow_scripts`, which npm exports
 * to the children of any npm script from any config file, so an install an agent starts under `npm run run-queue`
 * would fail with `EALLOWSCRIPTS` (as `scripts/npm-ci.mjs` line 17 drops it for `npm ci`).
 */
export function childEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env["npm_config_allow_scripts"];
  return env;
}

/**
 * How a queue agent's launch ended. `driver`, under the session transport only, is why the launch was given up on the
 * driver session's side (`LaunchOutcome`): the runner records nothing, waits in the story's slot for a driver, and
 * launches the agent again from its start (`QueueRun.logged`).
 */
export type AgentRun = { session: string; exit: number; result: unknown | null; log: string; driver?: string };

/**
 * What runAgent reaches outside the process: the spawn of `claude`, the clock its start and end are read from, and,
 * under the session transport, the launch request's wait (`requestLaunch`) and its folder (`launchesDir` of the main
 * checkout by default).
 */
export type AgentSys = { spawn: typeof spawn; now: () => Date; request?: typeof requestLaunch; launches?: string };

/**
 * The child processes running now, each with the story it runs for (null for one of no story's: a usage reading, an
 * npm script). Each starts in a process group of its own (`detached`), so a Ctrl-C in the runner's terminal reaches
 * only the runner, which then lets the running phase or agent finish (a graceful stop).
 */
const active = new Map<ChildProcess, string | null>();

/** Counts `child` among the running children until it closes, as story `story`'s when it runs for one (`killStory`). */
export function track(child: ChildProcess, story: string | null = null): ChildProcess {
  active.set(child, story);
  child.on("close", () => active.delete(child));
  return child;
}

/** Sends `signal` to `child`'s process group: false when the group has already gone. */
function signalGroup(child: ChildProcess, signal: NodeJS.Signals): boolean {
  try {
    if (child.pid) process.kill(-child.pid, signal);
    return true;
  } catch (e) {
    // fallback: the group has already gone
    if ((e as NodeJS.ErrnoException).code !== "ESRCH") throw e;
    return false;
  }
}

/** Ends every running child's process group: the hard stop, on a second interrupt. */
export function killActive(signal: NodeJS.Signals = "SIGTERM"): void {
  for (const child of active.keys()) signalGroup(child, signal);
}

/**
 * Ends the process groups of story `id`'s running children (its `conduct`, its agents), as `killActive` ends every
 * one, and leaves the other stories' and those of no story running. Returns how many groups it signalled.
 */
export function killStory(id: string, signal: NodeJS.Signals = "SIGTERM"): number {
  let signalled = 0;
  for (const [child, story] of active) if (story === id && signalGroup(child, signal)) signalled++;
  return signalled;
}

/** How long `endStoryPhase` waits for a story's processes to close, or the driver to answer its cancels: 10 minutes. */
export const END_WAIT_MS = CANCEL_WAIT_MS;

/** A process on the machine as the sweep reads it: its pid and its working directory. */
export type ProcEntry = { pid: number; cwd: string };

/** What the sweep of `endStoryPhase` reaches: the machine's processes (`listProcs`) and the signal it sends; a test fakes both. */
export type ProcTable = { list: () => ProcEntry[]; kill: (pid: number, signal: NodeJS.Signals) => void };

/**
 * Every process whose working directory this user may read, from `proc` (`/proc`, Linux): its pid and cwd. A process
 * that has gone, or another user's, is left out; with no `/proc` (macOS) the list is empty, so the sweep ends nothing.
 */
export function listProcs(proc = "/proc"): ProcEntry[] {
  let names: string[];
  try {
    names = readdirSync(proc);
  } catch (e) {
    // fallback: optional data: a system with no /proc, where only the story's own process groups are ended
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return [];
  }
  const out: ProcEntry[] = [];
  for (const name of names) {
    if (!/^\d+$/.test(name)) continue;
    try {
      out.push({ pid: Number(name), cwd: readlinkSync(join(proc, name, "cwd")) });
    } catch (e) {
      // fallback: a process already gone, or another user's, whose cwd is not ours to read
      if (!["ENOENT", "EACCES", "EPERM", "ESRCH"].includes((e as NodeJS.ErrnoException).code ?? "")) throw e;
    }
  }
  return out;
}

/** The machine's real process table: `listProcs` and `process.kill`. */
export const REAL_PROCS: ProcTable = { list: () => listProcs(), kill: (pid, signal) => void process.kill(pid, signal) };

/**
 * Sends SIGTERM to each process of `table` whose working directory lies in one of `dirs` (a story's run worktree and
 * its unit worktrees), but this process and the pids in `spare`: what a leaf's or an owner's command left running
 * outside the process groups the runner tracks, or under the session transport in the driver's tree. Returns the pids
 * it signalled; one gone meanwhile is left out.
 */
export function sweepProcs(dirs: readonly string[], table: ProcTable, spare: ReadonlySet<number> = new Set()): number[] {
  const roots = dirs.map((d) => resolve(d));
  const inside = (cwd: string): boolean => roots.some((r) => cwd === r || cwd.startsWith(`${r}/`));
  const signalled: number[] = [];
  for (const { pid, cwd } of table.list()) {
    if (pid === process.pid || spare.has(pid) || !inside(cwd)) continue;
    try {
      table.kill(pid, "SIGTERM");
      signalled.push(pid);
    } catch (e) {
      // fallback: a process already gone
      if ((e as NodeJS.ErrnoException).code !== "ESRCH") throw e;
    }
  }
  return signalled;
}

/** The pids of story `id`'s running children, each its process group's leader (`track`). */
function storyPids(id: string): Set<number> {
  return new Set([...active].flatMap(([child, story]) => (story === id && child.pid ? [child.pid] : [])));
}

/** The words a sweep that signalled `pids` adds to `endStoryPhase`'s line: none when it signalled none. */
function sweptWords(pids: readonly number[]): string {
  return pids.length ? `; ${pids.length} other process${pids.length === 1 ? "" : "es"} in its checkouts sent SIGTERM` : "";
}

/**
 * Ends story `id`'s step under way at once, leaving the other slots' stories running: for a cut `--now` or an abort,
 * and for a pause now or a slot a lowering with `now` owes, whichever step it is (a phase owner or its fix, the gate,
 * the retro, the optimization applier, the auditor). Under the session transport it cancels the story's launch
 * requests in the main checkout `root`'s launches folder (`cancelStoryLaunches`: the driver stops each agent and
 * answers `done --error cancelled`; one no driver took the runner answers itself, ending its launch-log line with exit
 * 1), and leaves its `conduct` to read its answer and exit. Under the process transport it ends the story's process
 * groups (`killStory`) and waits for them to close. Under both it then sends SIGTERM to each other process whose
 * working directory lies in one of `checkouts` (`sweepProcs`; the run worktree by default, the runner passing each
 * unit worktree of the story too), so no leaf's command and no gate's `npm` runs on. Either way it gives up after
 * `waitMs` (`END_WAIT_MS`); `ended` says whether the step ended, and `line` what happened, for the runner's log.
 * `clock` stands in for the real clock and pause in a test, `launches` for the launches folder, `procs` for the
 * machine's process table.
 */
export async function endStoryPhase(
  root: string,
  id: string,
  opts: { transport: Transport; clock?: LaunchClock; waitMs?: number; pollMs?: number; launches?: string; checkouts?: readonly string[]; procs?: ProcTable },
): Promise<{ ended: boolean; line: string }> {
  const clock = opts.clock ?? realClock;
  const waitMs = opts.waitMs ?? END_WAIT_MS;
  const sweep = (): number[] => sweepProcs(opts.checkouts ?? [worktreePath(id, root)], opts.procs ?? REAL_PROCS, storyPids(id));
  if (opts.transport === "session") {
    const outcome = await cancelStoryLaunches(opts.launches ?? launchesDir(root), id, { clock, waitMs, ...(opts.pollMs ? { pollMs: opts.pollMs } : {}) });
    const end = new Date(clock.now()).toISOString();
    for (const request of outcome.answered) recordEnd(request.runs, request.line, { end, exit: 1 });
    return { ended: outcome.ended, line: `${outcome.line}${sweptWords(sweep())}` };
  }
  const signalled = killStory(id);
  const swept = sweep();
  if (signalled === 0) return { ended: true, line: `no process group of story ${id} was running${sweptWords(swept)}` };
  const until = clock.now() + waitMs;
  const running = (): number => [...active.values()].filter((story) => story === id).length;
  while (running() > 0 && clock.now() < until) await clock.sleep(opts.pollMs ?? POLL_MS);
  const left = running();
  if (left > 0) return { ended: false, line: `story ${id}'s processes did not end: ${left} of ${signalled} still running ${Math.round(waitMs / 60_000)} min after SIGTERM${sweptWords(swept)}` };
  return { ended: true, line: `story ${id}'s processes ended: ${signalled} process group${signalled === 1 ? "" : "s"} sent SIGTERM${sweptWords(swept)}` };
}

export type AgentLaunch = {
  role: AgentRole;
  /** The story's plan id; names the log, the result file and the launch-log line. */
  id: string;
  /** Distinguishes two launches of one role for one story (a revision, a trim). */
  tag?: string | undefined;
  /** Fields the launch adds to its start line in tmp/state/full-runs.jsonl, each one `runLineSchema` names (the run merger's `conflicts`). */
  lineFields?: Partial<RunLine> | undefined;
  model: string;
  effort: string;
  prompt: string;
  /** The checkout the process runs in; its tmp/ gets the result file and the launch-log line (the log goes to the main checkout's). */
  cwd: string;
  /**
   * A session of the same role, model and checkout to go on with (`--resume`): the run keeps that session's id and its launch-log line, whose end and exit it then updates.
   * Under the session transport, the agent id of the earlier launch, which the driver resumes by `SendMessage`.
   */
  resume?: string | undefined;
  /** How it is launched: `session` through a launch request to the driver session (`runAgentInSession`); absent or `process`, as a `claude -p` process. */
  transport?: Transport | undefined;
  /**
   * True once the step the agent runs for has ended (a watched step's `ended`, `run-queue-stop-now.ts`): its wait for
   * a driver ends then, and it launches no more (`QueueRun.logged`). Absent for a launch no mark ends.
   */
  ended?: (() => boolean) | undefined;
};

/** Where an agent's result file goes in its checkout. */
export function resultPath(cwd: string, launch: Pick<AgentLaunch, "id" | "role" | "tag">): string {
  return join(cwd, "tmp", "state", "queues", `${launch.id}-${launch.role}${launch.tag ? `-${launch.tag}` : ""}.json`);
}

/**
 * Where an agent's output goes: the main checkout's tmp/logs/queue/, beside the runner's log (`runner.log`), so it outlives a
 * run worktree's removal and the runner's start line can name it.
 */
export function agentLogPath(launch: Pick<AgentLaunch, "id" | "role" | "tag">, root = REPO_ROOT): string {
  return join(root, "tmp", "logs", "queue", `${launch.id}-${launch.role}${launch.tag ? `-${launch.tag}` : ""}.log`);
}

/** The `claude` arguments for one queue agent; a resumed launch goes on with its session in place of naming a new one. */
export function agentArgs(launch: AgentLaunch, session: string): string[] {
  const id = launch.resume ? ["--resume", launch.resume] : ["--session-id", session];
  return [
    "-p",
    launch.prompt,
    "--agent",
    AGENT_FILE[launch.role],
    "--model",
    launch.model,
    "--effort",
    launch.effort,
    "--permission-mode",
    "auto",
    "--strict-mcp-config",
    "--output-format",
    "json",
    ...id,
  ];
}

/**
 * Runs one queue agent as a `claude -p` process and waits for it. The run merger keeps
 * AGENTS.md (they work as the session the user talks to would), and `claude -p` waits for any worker one starts. Its result is
 * the JSON file its prompt names, read only when written during this run. `run` reads its HEAD and line counts; default: the real git.
 * `sys` swaps the spawn and the clock (a test passes fakes).
 */
export async function runAgent(launch: AgentLaunch, run?: GitRun, sys: Partial<AgentSys> = {}): Promise<AgentRun> {
  if (launch.transport === "session") return runAgentInSession(launch, run, sys);
  const { spawn: startChild, now }: AgentSys = { spawn, now: () => new Date(), ...sys };
  const session = launch.resume ?? randomUUID();
  const log = agentLogPath(launch);
  const result = resultPath(launch.cwd, launch);
  const runs = runsPath(launch.cwd);
  for (const file of [log, result, runs]) mkdirSync(dirname(file), { recursive: true });
  const start = now();
  // One line per session: a resumed one keeps its first line, and `recordEnd` below moves that line's end.
  // A resumed session counts its lines from its first launch's HEAD, as its cost covers the whole session.
  const headStart = launch.resume ? sessionField(runs, session, "head_start") : gitHead(launch.cwd, run);
  if (!launch.resume) recordStart(runs, { ...startFields(checkoutAt(launch.cwd), launch.id, launch.role), ...launch.lineFields, proposal: `${launch.id}.md`, tag: launch.tag, session, start: start.toISOString(), head_start: headStart });
  const fd = openSync(log, "w");
  // stdout is the `--output-format json` result object; `finishOutput` appends its final text to the log at exit.
  const json = resultJsonPath(log);
  const jsonFd = openSync(json, "w");
  // The retro's and the applier's agent files omit AGENTS.md, which `claude -p --agent` ignores, so it is turned off here as `conduct` does.
  const env = { ...childEnv(), CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: "0", ...(NO_AGENTS_MD.has(launch.role) ? { CLAUDE_CODE_DISABLE_CLAUDE_MDS: "1" } : {}) };
  const child = track(startChild("claude", agentArgs(launch, session), { cwd: launch.cwd, env, stdio: ["ignore", jsonFd, fd], detached: true }), launch.id);
  const exit = await new Promise<number>((resolve) => {
    child.on("error", () => resolve(127));
    child.on("close", (code, signal) => resolve(code ?? (signal ? 128 : 1)));
  });
  closeSync(fd);
  closeSync(jsonFd);
  const end = now();
  let parsed: unknown | null = null;
  if (existsSync(result) && statSync(result).mtimeMs >= start.getTime() - RESULT_MTIME_SLACK_MS) {
    try {
      parsed = JSON.parse(readFileSync(result, "utf8"));
      // fallback: the result file is model output; one that is not JSON reads as no result, which the caller stops on with the log's path
    } catch {
      parsed = null;
    }
  }
  const lineStats = sessionLineStats(launch.cwd, headStart, run);
  const headEnd = typeof lineStats["head_end"] === "string" ? lineStats["head_end"] : null;
  // A resumed session's `wall_ms` runs from its first launch's start, as its cost covers the whole session.
  const first = launch.resume ? Date.parse(sessionField(runs, session, "start") ?? "") : NaN;
  const since = Number.isNaN(first) ? start : new Date(first);
  // A resumed session's result reports the whole session's cost, so its fields replace the first launch's.
  recordEnd(runs, session, {
    end: end.toISOString(),
    exit,
    ...finishOutput(json, log),
    ...lineStats,
    ...endFields({ cwd: launch.cwd, session, start: since, end, headStart, headEnd, mainRoot: mainCheckoutRoot(launch.cwd, run), ...(run ? { git: run } : {}) }),
  });
  return { session, exit, result: parsed, log };
}

/** The result file a launch wrote during it (its mtime no earlier than `start` less the slack), parsed; null when there is none or it is not JSON. */
function launchResult(file: string, start: Date): unknown | null {
  if (!existsSync(file) || statSync(file).mtimeMs < start.getTime() - RESULT_MTIME_SLACK_MS) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8"));
    // fallback: the result file is model output; one that is not JSON reads as no result, which the caller stops on with the log's path
  } catch {
    return null;
  }
}

/**
 * The launch request of a queue agent under the session transport (driver-session.md#the-driver-session): its prompt after
 * `launchNote`, no context threshold and no model overrides (a `-p` launch of these roles sets neither variable), its
 * result file and launch-log line, and the agent to resume.
 */
export function agentRequest(launch: AgentLaunch, o: { id: string; runs: string; line: string; headStart: string | null; start: Date }): LaunchRequest {
  return {
    schema: 1,
    id: o.id,
    role: launch.role,
    agent: AGENT_FILE[launch.role],
    story: launch.id,
    phase: null,
    description: `${launch.role} ${launch.id}${launch.tag ? ` ${launch.tag}` : ""}`,
    prompt: `${launchNote(launch.cwd, o.id)}${launch.prompt}`,
    cwd: launch.cwd,
    addDirs: [],
    model: launch.model,
    effort: launch.effort,
    contextThreshold: null,
    modelOverrides: {},
    result: resultPath(launch.cwd, launch),
    resume: launch.resume ?? null,
    runs: o.runs,
    line: o.line,
    headStart: o.headStart,
    start: o.start.toISOString(),
  };
}

/**
 * `runAgent` under the session transport: writes the launch's line (a resume keeps its first), then a launch request
 * (`agentRequest`), and waits for its response; the driver's `done` writes the line's end, cost and agent id
 * (scripts/launch-driver.ts). The log holds one line: the agent the driver ran, or why the launch failed. A launch that
 * fails (no driver, not taken, a driver gone) exits 1 with no result and its reason as `driver`, its line ended as a
 * dead `-p` launch's is.
 */
async function runAgentInSession(launch: AgentLaunch, run: GitRun | undefined, sys: Partial<AgentSys>): Promise<AgentRun> {
  const now = sys.now ?? (() => new Date());
  const request = sys.request ?? requestLaunch;
  const log = agentLogPath(launch);
  const runs = runsPath(launch.cwd);
  for (const file of [log, resultPath(launch.cwd, launch), runs]) mkdirSync(dirname(file), { recursive: true });
  const start = now();
  const id = requestId(launch.id, launch.role, launch.tag ?? null, randomUUID().slice(0, 8));
  const line = launch.resume ?? id;
  const headStart = launch.resume ? sessionField(runs, line, "head_start") : gitHead(launch.cwd, run);
  if (!launch.resume) recordStart(runs, { ...startFields(checkoutAt(launch.cwd), launch.id, launch.role), ...launch.lineFields, proposal: `${launch.id}.md`, tag: launch.tag, session: line, start: start.toISOString(), head_start: headStart, transport: "session" });
  const outcome = await request(sys.launches ?? launchesDir(mainCheckoutRoot(launch.cwd, run)), agentRequest(launch, { id, runs, line, headStart, start }));
  if (!outcome.ok) {
    writeFileSync(log, `run-queue: ${outcome.reason}\n`);
    const end = now();
    const lineStats = sessionLineStats(launch.cwd, headStart, run);
    const headEnd = typeof lineStats["head_end"] === "string" ? lineStats["head_end"] : null;
    recordEnd(runs, line, { end: end.toISOString(), exit: 1, ...lineStats, ...endFields({ cwd: launch.cwd, session: line, start, end, headStart, headEnd, mainRoot: mainCheckoutRoot(launch.cwd, run), ...(run ? { git: run } : {}) }) });
    return { session: line, exit: 1, result: null, log, driver: outcome.reason };
  }
  const { agent, error, driverSession } = outcome.response;
  writeFileSync(log, `run-queue: launch ${id} ran as agent ${agent} of driver session ${driverSession ?? "(not found)"}${error ? `, ending in an error: ${error}` : ""}\n`);
  return { session: agent, exit: error ? 1 : 0, result: launchResult(resultPath(launch.cwd, launch), start), log };
}

/** One subagent a queue agent's session started: its agent type, its description, and when its transcript begins and ends. */
export type SubagentSpan = { type: string; description: string; start: Date; end: Date };

/** A subagent transcript's `.meta.json`, the fields read here; Claude Code writes it, and other keys are dropped. */
const SubagentMeta = z.object({ agentType: z.string().optional(), description: z.string().optional(), spawnDepth: z.number().optional() });

/**
 * The subagents the session `session`, run in `cwd`, started at or after `since` (so a resumed session's earlier
 * ones are left out), earliest first: the session's own, not theirs. Read from Claude Code's transcripts,
 * `<config>/projects/<cwd slug>/<session>/subagents/` (the folder token-report reads): each `.meta.json` gives the type
 * and description, and the first and last timestamps of its `.jsonl` the span. Empty when the folder is missing; an
 * entry whose `.jsonl` is missing, or whose `.meta.json` is not JSON or of another shape, is skipped; any other error throws.
 */
export function subagentSpans(cwd: string, session: string, since: Date): SubagentSpan[] {
  const config = process.env["CLAUDE_CONFIG_DIR"] ?? join(homedir(), ".claude");
  const dir = join(config, "projects", cwd.replace(/[^A-Za-z0-9]/g, "-"), session, "subagents");
  let metas: string[];
  try {
    metas = readdirSync(dir).filter((name) => name.endsWith(".meta.json"));
  } catch (e) {
    // A session that started no subagent has no folder.
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return [];
  }
  const spans: SubagentSpan[] = [];
  for (const name of metas) {
    try {
      const parsed = SubagentMeta.safeParse(JSON.parse(readFileSync(join(dir, name), "utf8")));
      if (!parsed.success) continue;
      const meta = parsed.data;
      if ((meta.spawnDepth ?? 1) > 1) continue;
      const text = readFileSync(join(dir, name.replace(/\.meta\.json$/, ".jsonl")), "utf8");
      let first = Infinity;
      let last = -Infinity;
      for (const m of text.matchAll(/"timestamp":"([^"]+)"/g)) {
        const t = Date.parse(m[1]!);
        if (Number.isNaN(t)) continue;
        first = Math.min(first, t);
        last = Math.max(last, t);
      }
      if (first === Infinity || first < since.getTime()) continue;
      spans.push({ type: meta.agentType ?? "agent", description: meta.description ?? "", start: new Date(first), end: new Date(last) });
    } catch (e) {
      // fallback: Claude Code's files are external data; a meta file that is not JSON, or one with no transcript yet, is skipped
      if (!(e instanceof SyntaxError) && (e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      continue;
    }
  }
  return spans.sort((a, b) => a.start.getTime() - b.start.getTime());
}

/**
 * How a phase's `conduct` ended: `line` its result line. `driver` is true when, under the session transport, its launch
 * was given up on the driver session's side (`DRIVER_EXIT`): the runner records no stop, and the phase goes on as its
 * rest under `--ended` once a driver is there (stops.md#an-ended-phase).
 */
export type PhaseRun = { ok: boolean; exit: number; session: string | null; report: string | null; line: string; driver?: boolean };

/**
 * The `npx` arguments that run `conduct` for story `id`'s phase `phase`: the owner's model and effort, the context
 * threshold, `--rest`, one `--model-override FROM=TO` per pair of `modelOverrides` (which moves its subagents' models), `--transport session` under
 * the session transport, `--final` for the last phase the `phaseCap` allows or a cut's, `--cut` with the cut's reason and `--cut-rest` with its rest when that is not a new story, `--ended` for the rest of
 * a phase that ended partway, and `--fix-handoff` for the one fix of a failed handoff, or `--fix-gate` for the one fix
 * of a failed gate.
 */
export function phaseArgs(id: string, phase: string, launch: PhaseLaunch): string[] {
  const fixes = [...(launch.fix?.length ? ["--fix-handoff"] : []), ...(launch.gate?.length ? ["--fix-gate"] : [])];
  const flags = [...(launch.rest ? ["--rest"] : []), ...(launch.ended ? ["--ended"] : []), ...Object.entries(launch.modelOverrides).flatMap(([from, to]) => ["--model-override", `${from}=${to}`]), ...(launch.transport === "session" ? ["--transport", "session"] : []), ...(launch.final ? ["--final"] : []), ...(launch.cut ? ["--cut", launch.cut] : []), ...(launch.cut && launch.cutRest ? ["--cut-rest", launch.cutRest] : []), ...fixes];
  return ["--no-install", "tsx", "scripts/conduct.ts", id, phase, "--model", launch.model, "--effort", launch.effort, "--context", String(launch.contextThreshold), ...flags];
}

/**
 * Runs `conduct` in the run worktree for story `id`'s phase `phase` and waits for it, with the arguments `launch` gives
 * (`phaseArgs`); `report` is the report's text when it was written. For the one fix of a failed gate it first writes
 * the gate's issues where `conduct` reads them (`gateRel`).
 */
export async function runPhase(cwd: string, id: string, phase: string, launch: PhaseLaunch): Promise<PhaseRun> {
  if (launch.gate?.length) {
    const gate = join(cwd, gateRel(id, phase));
    mkdirSync(dirname(gate), { recursive: true });
    writeFileSync(gate, `${launch.gate.join("\n")}\n`);
  }
  const args = phaseArgs(id, phase, launch);
  const child = track(spawn("npx", args, { cwd, env: childEnv(), stdio: ["ignore", "pipe", "inherit"], detached: true }), id);
  let out = "";
  child.stdout?.on("data", (chunk) => (out += chunk));
  const exit = await new Promise<number>((resolve) => {
    child.on("error", () => resolve(127));
    child.on("close", (code) => resolve(code ?? 1));
  });
  const line = out.split("\n").reverse().find((l) => l.startsWith("conduct:")) ?? `conduct: no result line, exit ${exit}`;
  const session = /session ([0-9a-f-]{36})/.exec(line)?.[1] ?? null;
  const ok = !line.includes("FAIL") && exit === 0;
  const path = /^conduct: (?:FAIL report missing )?(\S+)/.exec(line)?.[1];
  const report = ok && path && existsSync(join(cwd, path)) ? readFileSync(join(cwd, path), "utf8") : null;
  return { ok, exit, session, report, line, ...(launch.transport === "session" && exit === DRIVER_EXIT ? { driver: true } : {}) };
}

/** The checkout `cwd`'s session records, one line per `claude -p` session its agents and phase owners ran. */
function runsPath(cwd: string): string {
  return join(cwd, "tmp", "state", "full-runs.jsonl");
}

/** The dollar cost (`total_cost_usd`) each finished session of story `id` has recorded in checkout `cwd`, by session, and by cell. */
export function readCosts(cwd: string, id: string): Map<string, SessionUsd> {
  return sessionCosts(runsPath(cwd), `${id}.md`);
}

/**
 * One usage reading: the 7-day window's used percentage and reset time, and the probe's raw windows (`windows`; a
 * fake's reading may lack them, read then as `readingWindows` says).
 */
export type Reading = { used: number; resetsAt: number; windows?: UsageReading };

/** A reading's two windows: its `windows`, else its 7-day fields as the 7-day window and no 5-hour one. */
export function readingWindows(r: Reading): UsageReading {
  return r.windows ?? { five_hour: null, seven_day: { used_percentage: r.used, resets_at: r.resetsAt } };
}

const UsageWindowJson = z.object({ used_percentage: z.number(), resets_at: z.number() });

/** The usage script's `--json` output, the fields read here. A 5-hour window that is null or malformed reads as null. */
const UsageJson = z.object({ rate_limits: z.object({ seven_day: UsageWindowJson.optional(), five_hour: UsageWindowJson.nullish().catch(null) }).optional() });

/** One usage reading of the 7-day window, labeled, taken in `cwd` so it lands in that checkout's history; null when the script fails or reads no 7-day window. Output that is not JSON throws. */
export function readUsage(cwd: string, label: string): Reading | null {
  const r = spawnSync("npx", ["--no-install", "tsx", "scripts/usage-window.ts", "--label", label, "--json"], { cwd, env: childEnv(), encoding: "utf8" });
  if (r.status !== 0) return null;
  let out: unknown;
  try {
    out = JSON.parse(r.stdout);
  } catch (e) {
    throw new Error(`scripts/usage-window.ts --json printed no JSON: ${(e as Error).message}`);
  }
  const json = UsageJson.safeParse(out);
  if (!json.success) return null;
  const w = json.data.rate_limits?.seven_day;
  if (!w) return null;
  const seven_day = { used_percentage: w.used_percentage, resets_at: w.resets_at };
  const five = json.data.rate_limits?.five_hour;
  return { used: w.used_percentage, resetsAt: w.resets_at, windows: { five_hour: five ? { used_percentage: five.used_percentage, resets_at: five.resets_at } : null, seven_day } };
}

/** A reader's git output, or a throw with git's message when git fails. */
function mustGit(run: GitRun, cwd: string, args: string[]): string {
  const r = run(cwd, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")} failed${cwd ? ` in ${cwd}` : ""} (${r.reason}): ${r.out}`);
  return r.out;
}

/**
 * The checkout's changed paths, from `git status --porcelain=v1 -z`: each entry's two-letter code (`" M"`, `"??"`,
 * `"R "`) and its path, a rename's new one. Throws when git fails.
 */
export function statusEntries(cwd: string, run: GitRun = gitRaw): { code: string; path: string }[] {
  const fields = mustGit(run, cwd, ["status", "--porcelain=v1", "-z"]).split("\0");
  const entries: { code: string; path: string }[] = [];
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i]!;
    if (!field) continue;
    const code = field.slice(0, 2);
    entries.push({ code, path: field.slice(3) });
    // A rename or a copy is followed by its old path, as a field of its own.
    if (code.includes("R") || code.includes("C")) i++;
  }
  return entries;
}

/**
 * The paths `git diff --name-only -z` lists for `range` in `cwd`: one revision range, or the range with any further
 * `git diff` arguments (a `--diff-filter`, a `--` and its paths). Throws when git fails.
 */
export function changedFiles(cwd: string, range: string | readonly string[], run: GitRun = gitRaw): string[] {
  const rest = typeof range === "string" ? [range] : [...range];
  return mustGit(run, cwd, ["diff", "--name-only", "-z", ...rest]).split("\0").filter(Boolean);
}

/** The commit `ref` names on `origin`, from `git ls-remote`'s stdout; null when origin has no such ref. Throws when git fails. */
export function remoteTip(root: string, ref: string, run: GitRun = gitRaw): string | null {
  const line = mustGit(run, root, ["ls-remote", "origin", ref]).split("\n").find((l) => l.trim());
  return line?.split(/\s+/)[0] ?? null;
}

/** The run worktree of a plan, under the main checkout. */
export function worktreePath(id: string, root = REPO_ROOT): string {
  return join(root, ".claude", "worktrees", id);
}

/**
 * Makes and seeds the run worktree of a plan from `start` (`main` by default; a landing's `origin/run/<id>`)
 * (docs/meta/procedures/runs.md#running-in-a-worktree): branch `branch` (`run/<id>` by default),
 * node_modules and .venv linked, tmp/cache and tmp/state copied, and tmp/scratch made. The runner then checks the linked node_modules against
 * the worktree's own lockfile (`syncWorktree` of run-queue-phases.ts), which replaces the link with the worktree's own
 * when the lockfile needs it. `run` adds the worktree; default: the real git.
 */
export function makeWorktree(id: string, root = REPO_ROOT, branch: string = runBranch(id), start = "main", run: GitRun = git): GitResult {
  const path = worktreePath(id, root);
  if (existsSync(path)) return { ok: true, out: `exists: ${path}` };
  // No upstream: a landing starts from `origin/run/<id>`, which its rewrite and rebase leave behind, and `git branch -d`
  // refuses a branch not merged to its upstream even once it is merged into main.
  const added = run(root, "worktree", "add", "--no-track", "-b", branch, path, start);
  if (!added.ok) return added;
  seedWorktree(root, path);
  mkdirSync(join(path, "tmp", "scratch"), { recursive: true });
  return added;
}

/**
 * Runs `command args` in `cwd` and waits for it: its output goes to `log`, and it is among the children a hard stop
 * ends. Returns its exit code, or null when it did not start.
 */
export async function runLogged(cwd: string, log: string, command: string, args: string[]): Promise<number | null> {
  mkdirSync(dirname(log), { recursive: true });
  const fd = openSync(log, "w");
  try {
    const child = track(spawn(command, args, { cwd, env: childEnv(), stdio: ["ignore", fd, fd], detached: true }));
    return await new Promise<number | null>((resolve) => {
      child.on("error", () => resolve(null));
      child.on("close", (code) => resolve(code ?? 1));
    });
  } finally {
    closeSync(fd);
  }
}

/**
 * Runs `command args` in `cwd` and waits for it, among the children a hard stop ends: its exit code (null when it did
 * not start) and its stdout and stderr, apart.
 */
export async function capture(cwd: string, command: string, args: string[]): Promise<{ code: number | null; stdout: string; stderr: string }> {
  const child = track(spawn(command, args, { cwd, env: childEnv(), stdio: ["ignore", "pipe", "pipe"], detached: true }));
  const out: Buffer[] = [];
  const err: Buffer[] = [];
  child.stdout?.on("data", (b: Buffer) => out.push(b));
  child.stderr?.on("data", (b: Buffer) => err.push(b));
  return await new Promise((resolve) => {
    const done = (code: number | null, extra = "") =>
      resolve({ code, stdout: Buffer.concat(out).toString("utf8"), stderr: Buffer.concat(err).toString("utf8") + extra });
    child.on("error", (e) => done(null, e.message));
    child.on("close", (code) => done(code ?? 1));
  });
}

/** Synchronous sleep, for a retry between git calls that are themselves synchronous. */
export function pause(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** Settles after `ms`; its timer keeps the process alive only when `alive` (an idle runner's poll, with no child to wait on). */
export function tick(ms: number, alive = false): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    if (!alive) timer.unref();
  });
}

/** Runs an npm script in `cwd` and waits for it, in a process group of its own: its exit code, 127 when it did not start. Its output goes to this process's. */
export async function npmExit(cwd: string, script: string, ...args: string[]): Promise<number> {
  const child = track(spawn("npm", ["run", "-s", script, ...(args.length ? ["--", ...args] : [])], { cwd, env: childEnv(), stdio: ["ignore", "inherit", "inherit"], detached: true }));
  return await new Promise<number>((resolve) => {
    child.on("error", () => resolve(127));
    child.on("close", (code) => resolve(code ?? 1));
  });
}

/** {@link npmExit}, true when the script exits 0. */
export async function npmRun(cwd: string, script: string, ...args: string[]): Promise<boolean> {
  return (await npmExit(cwd, script, ...args)) === 0;
}
