/**
 * The processes `npm run run-queue` starts: the runner's own `claude -p` agents (planner, run merger,
 * retro; and the optimization applier `npm run optimize` starts), the conductors through `conduct`, usage readings, git, the run worktree's setup,
 * and `npm run optimize`, waited for, after a retro (docs/meta/procedures/queues.md). Each returns plain data, so the loop in scripts/run-queue.ts can be tested
 * with fakes in their place.
 */
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { closeSync, cpSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, statSync, symlinkSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

import { z } from "zod";

import { REPO_ROOT } from "../../src/repo-paths.js";
import { finishOutput, recordEnd, recordStart, resultJsonPath, sessionCosts, sessionField } from "../conduct.ts";
import type { UsageReading } from "./full-runs-line.ts";
import { gitHead, sessionLineStats } from "./git-line-stats.ts";
import { planFile } from "./plan-paths.ts";
import { endFields, startFields } from "./run-line.ts";
import { planPhases } from "./run-queue-state.ts";
import { mainCheckoutRoot } from "./token-report-story.ts";

export type AgentRole = "planner" | "run-merger" | "retro" | "optimization-applier" | "auditor";

/** The agent file each role runs. */
export const AGENT_FILE: Record<AgentRole, string> = {
  planner: "planner",
  "run-merger": "run-merger",
  retro: "retro",
  "optimization-applier": "optimization-applier",
  auditor: "auditor",
};

/** The roles whose agent file omits AGENTS.md. */
const NO_AGENTS_MD: ReadonlySet<AgentRole> = new Set(["retro", "optimization-applier", "auditor"]);

export type AgentRun = { session: string; exit: number; result: unknown | null; log: string };

/**
 * The child processes running now. Each starts in a process group of its own (`detached`), so a Ctrl-C in the
 * runner's terminal reaches only the runner, which then lets the running phase or agent finish (a graceful stop).
 */
const active = new Set<ChildProcess>();

function track(child: ChildProcess): ChildProcess {
  active.add(child);
  child.on("close", () => active.delete(child));
  return child;
}

/** Ends every running child's process group: the hard stop, on a second interrupt. */
export function killActive(signal: NodeJS.Signals = "SIGTERM"): void {
  for (const child of active) {
    try {
      if (child.pid) process.kill(-child.pid, signal);
    } catch {
      /* the group has already gone */
    }
  }
}

export type AgentLaunch = {
  role: AgentRole;
  /** The story's plan id; names the log, the result file and the launch-log line. */
  id: string;
  /** Distinguishes two launches of one role for one story (a revision, a trim). */
  tag?: string | undefined;
  model: string;
  effort: string;
  prompt: string;
  /** The checkout the process runs in; its tmp/ gets the result file and the launch-log line (the log goes to the main checkout's). */
  cwd: string;
  /**
   * A session of the same role, model and checkout to go on with (`--resume`), as the planner revising the plan it
   * wrote: the run keeps that session's id and its launch-log line, whose end and exit it then updates.
   */
  resume?: string | undefined;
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
 * Runs one queue agent as a `claude -p` process and waits for it. The planner and run merger keep
 * AGENTS.md (they work as the session the user talks to would), and `claude -p` waits for any worker one starts. Its result is
 * the JSON file its prompt names, read only when written during this run.
 */
export async function runAgent(launch: AgentLaunch): Promise<AgentRun> {
  const session = launch.resume ?? randomUUID();
  const log = agentLogPath(launch);
  const result = resultPath(launch.cwd, launch);
  const runs = runsPath(launch.cwd);
  for (const file of [log, result, runs]) mkdirSync(dirname(file), { recursive: true });
  const start = new Date();
  // One line per session: a resumed one keeps its first line, and `recordEnd` below moves that line's end.
  // A resumed session counts its lines from its first launch's HEAD, as its cost covers the whole session.
  const headStart = launch.resume ? sessionField(runs, session, "head_start") : gitHead(launch.cwd);
  if (!launch.resume) recordStart(runs, { ...startFields(launch.cwd, launch.id, launch.role), proposal: `${launch.id}.md`, tag: launch.tag, session, start: start.toISOString(), head_start: headStart });
  const fd = openSync(log, "w");
  // stdout is the `--output-format json` result object; `finishOutput` appends its final text to the log at exit.
  const json = resultJsonPath(log);
  const jsonFd = openSync(json, "w");
  // The retro's and the applier's agent files omit AGENTS.md, which `claude -p --agent` ignores, so it is turned off here as `conduct` does.
  const env = { ...process.env, CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: "0", ...(NO_AGENTS_MD.has(launch.role) ? { CLAUDE_CODE_DISABLE_CLAUDE_MDS: "1" } : {}) };
  const child = track(spawn("claude", agentArgs(launch, session), { cwd: launch.cwd, env, stdio: ["ignore", jsonFd, fd], detached: true }));
  const exit = await new Promise<number>((resolve) => {
    child.on("error", () => resolve(127));
    child.on("close", (code, signal) => resolve(code ?? (signal ? 128 : 1)));
  });
  closeSync(fd);
  closeSync(jsonFd);
  const end = new Date();
  let parsed: unknown | null = null;
  if (existsSync(result) && statSync(result).mtimeMs >= start.getTime()) {
    try {
      parsed = JSON.parse(readFileSync(result, "utf8"));
    } catch {
      parsed = null;
    }
  }
  const lineStats = sessionLineStats(launch.cwd, headStart);
  const headEnd = typeof lineStats.head_end === "string" ? lineStats.head_end : null;
  // A resumed session's `wall_ms` runs from its first launch's start, as its cost covers the whole session.
  const first = launch.resume ? Date.parse(sessionField(runs, session, "start") ?? "") : NaN;
  const since = Number.isNaN(first) ? start : new Date(first);
  // A resumed session's result reports the whole session's cost, so its fields replace the first launch's.
  recordEnd(runs, session, {
    end: end.toISOString(),
    exit,
    ...finishOutput(json, log),
    ...lineStats,
    ...endFields({ cwd: launch.cwd, session, start: since, end, headStart, headEnd, mainRoot: mainRootOf(launch.cwd) }),
    ...(launch.role === "planner" ? plannerFields(launch.cwd, launch.id, parsed) : {}),
  });
  return { session, exit, result: parsed, log };
}

/** The main checkout of `cwd`; `cwd` itself when git cannot say. */
function mainRootOf(cwd: string): string {
  try {
    return mainCheckoutRoot(cwd);
  } catch {
    return cwd;
  }
}

/**
 * The planner's line's own fields, from what it leaves in `cwd`: `phases_planned`, the phases of its plan of `id`
 * (`planPhases`), absent when it wrote none (a blocked planner); and `small`, its result file's, absent when that
 * file was not read.
 */
export function plannerFields(cwd: string, id: string, result: unknown): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  const file = planFile(cwd, id);
  if (file !== null) fields.phases_planned = planPhases(readFileSync(file, "utf8")).length;
  if (result !== null && typeof result === "object") fields.small = (result as { small?: unknown }).small === true;
  return fields;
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
 * unreadable entry, or a `.meta.json` of another shape, is skipped.
 */
export function subagentSpans(cwd: string, session: string, since: Date): SubagentSpan[] {
  const config = process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude");
  const dir = join(config, "projects", cwd.replace(/[^A-Za-z0-9]/g, "-"), session, "subagents");
  let metas: string[];
  try {
    metas = readdirSync(dir).filter((name) => name.endsWith(".meta.json"));
  } catch {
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
    } catch {
      continue;
    }
  }
  return spans.sort((a, b) => a.start.getTime() - b.start.getTime());
}

export type PhaseRun = { ok: boolean; exit: number; session: string | null; report: string | null; line: string };

/**
 * Runs `conduct` in the run worktree and waits for it; `report` is the report's text when it was written. With
 * `fableOverride` on, `conduct` gets `--fable-override`, which turns its units' `opus` into `fable`.
 */
export async function runPhase(cwd: string, id: string, phase: string, rest: boolean, model = "opus", fableOverride = false, effort = "high"): Promise<PhaseRun> {
  const flags = [...(rest ? ["--rest"] : []), ...(fableOverride ? ["--fable-override"] : [])];
  const args = ["--no-install", "tsx", "scripts/conduct.ts", id, phase, "--model", model, "--effort", effort, ...flags];
  const child = track(spawn("npx", args, { cwd, stdio: ["ignore", "pipe", "inherit"], detached: true }));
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
  return { ok, exit, session, report, line };
}

/** The checkout `cwd`'s session records, one line per `claude -p` session its agents and conductors ran. */
function runsPath(cwd: string): string {
  return join(cwd, "tmp", "state", "full-runs.jsonl");
}

/** The dollar cost (`total_cost_usd`) each finished session of story `id` has recorded in checkout `cwd`, by session. */
export function readCosts(cwd: string, id: string): Map<string, number> {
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

/** One usage reading of the 7-day window, labeled, taken in `cwd` so it lands in that checkout's history; null when it fails. */
export function readUsage(cwd: string, label: string): Reading | null {
  const r = spawnSync("npx", ["--no-install", "tsx", "scripts/usage-window.ts", "--label", label, "--json"], { cwd, encoding: "utf8" });
  if (r.status !== 0) return null;
  try {
    const json = UsageJson.safeParse(JSON.parse(r.stdout));
    if (!json.success) return null;
    const w = json.data.rate_limits?.seven_day;
    if (!w) return null;
    const seven_day = { used_percentage: w.used_percentage, resets_at: w.resets_at };
    const five = json.data.rate_limits?.five_hour;
    return { used: w.used_percentage, resetsAt: w.resets_at, windows: { five_hour: five ? { used_percentage: five.used_percentage, resets_at: five.resets_at } : null, seven_day } };
  } catch {
    return null;
  }
}

/** Why a git command failed, from its exit and its message ({@link classifyGit}). */
export type GitFailure = "conflict" | "busy" | "dirty" | "no-such-ref" | "spawn" | "other";

/**
 * One git command's result. `out` is git's stdout when it succeeds (trimmed), and its message when it fails: its
 * stderr, else its stdout (`git commit` with nothing to commit says so on stdout). A failure also says why.
 */
export type GitResult = { ok: true; out: string } | { ok: false; out: string; reason: GitFailure };

/** A git runner: the `git` below, or a fake in its place. */
export type GitRun = (cwd: string, ...args: string[]) => GitResult;

/** What git prints when another process is writing in the checkout: its index.lock, or its staged changes before a merge. */
const BUSY = [/index\.lock/, /would be overwritten by merge/];
const CONFLICT = [/^CONFLICT \(/m, /could not apply/, /Merge conflict in/, /fix conflicts/, /needs merge/, /unmerged files?/i];
const DIRTY = [
  /would be overwritten by (checkout|switch|rebase)/,
  /contains modified or untracked files/,
  /You have unstaged changes/,
  /Your index contains uncommitted changes/,
  /Please commit your changes or stash them/,
  /untracked working tree files would be/,
];
const NO_SUCH_REF = [
  /unknown revision/,
  /bad revision/,
  /Needed a single revision/,
  /not a valid (object name|ref)/,
  /invalid (object name|reference|upstream)/,
  /couldn't find remote ref/,
  /branch '.*' not found/,
  /not something we can merge/,
  /did not match any file\(s\) known to git/,
];

/**
 * Why a git command failed: `exit` is null when git did not start, and the message is read from stderr, with stdout
 * for the conflict lines a merge or rebase prints there. "would be overwritten by merge" reads as busy, not dirty: in
 * the main checkout it is another process's staged change before its commit, which `gitMain` waits out.
 */
export function classifyGit(exit: number | null, stderr: string, stdout = ""): GitFailure {
  if (exit === null) return "spawn";
  if (BUSY.some((re) => re.test(stderr))) return "busy";
  if (CONFLICT.some((re) => re.test(stderr) || re.test(stdout))) return "conflict";
  if (DIRTY.some((re) => re.test(stderr))) return "dirty";
  if (NO_SUCH_REF.some((re) => re.test(stderr))) return "no-such-ref";
  return "other";
}

/** One git command in `cwd`, its stdout untrimmed: what the readers below parse. */
export function gitRaw(cwd: string, ...args: string[]): GitResult {
  const r = spawnSync("git", args, { cwd, encoding: "utf8" });
  const stdout = r.stdout ?? "";
  const stderr = r.stderr ?? "";
  if (r.status === 0) return { ok: true, out: stdout };
  const exit = r.error ? null : (r.status ?? 128);
  return { ok: false, out: (stderr.trim() || stdout.trim() || r.error?.message) ?? "", reason: classifyGit(exit, stderr, stdout) };
}

/** `gitRaw` with `input` on git's stdin: for the commands that read their work from it (`hash-object --stdin-paths`, `mktree`). */
export function gitInput(cwd: string, input: string, ...args: string[]): GitResult {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", input });
  const stdout = r.stdout ?? "";
  const stderr = r.stderr ?? "";
  if (r.status === 0) return { ok: true, out: stdout };
  const exit = r.error ? null : (r.status ?? 128);
  return { ok: false, out: (stderr.trim() || stdout.trim() || r.error?.message) ?? "", reason: classifyGit(exit, stderr, stdout) };
}

/** One git command in `cwd`. */
export function git(cwd: string, ...args: string[]): GitResult {
  const r = gitRaw(cwd, ...args);
  return r.ok ? { ok: true, out: r.out.trim() } : r;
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
 * (docs/meta/procedures/runs.md#running-in-a-worktree, steps 1 and 2): branch `branch` (`run/<id>` by default),
 * node_modules and .venv linked, tmp/cache and tmp/state copied. The runner then checks the linked node_modules against
 * the worktree's own lockfile (`syncWorktree` of run-queue-phases.ts), which replaces the link with the worktree's own
 * when the lockfile needs it.
 */
export function makeWorktree(id: string, root = REPO_ROOT, branch = `run/${id}`, start = "main"): GitResult {
  const path = worktreePath(id, root);
  if (existsSync(path)) return { ok: true, out: `exists: ${path}` };
  // No upstream: a landing starts from `origin/run/<id>`, which its rewrite and rebase leave behind, and `git branch -d`
  // refuses a branch not merged to its upstream even once it is merged into main.
  const added = git(root, "worktree", "add", "--no-track", "-b", branch, path, start);
  if (!added.ok) return added;
  for (const link of ["node_modules", ".venv"]) if (existsSync(join(root, link))) symlinkSync(join(root, link), join(path, link));
  for (const dir of ["cache", "state"]) {
    const from = join(root, "tmp", dir);
    if (existsSync(from)) cpSync(from, join(path, "tmp", dir), { recursive: true });
  }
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
    const child = track(spawn(command, args, { cwd, stdio: ["ignore", fd, fd], detached: true }));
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
  const child = track(spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"], detached: true }));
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

/** Runs an npm script in `cwd` and waits for it, in a process group of its own; true when it exits 0. Its output goes to this process's. */
export async function npmRun(cwd: string, script: string, ...args: string[]): Promise<boolean> {
  const child = track(spawn("npm", ["run", "-s", script, ...(args.length ? ["--", ...args] : [])], { cwd, stdio: ["ignore", "inherit", "inherit"], detached: true }));
  const exit = await new Promise<number>((resolve) => {
    child.on("error", () => resolve(127));
    child.on("close", (code) => resolve(code ?? 1));
  });
  return exit === 0;
}
