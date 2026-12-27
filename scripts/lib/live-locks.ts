// The runner UI's live readouts of a slot's checkouts (docs/meta/procedures/runner-ui.md#the-runner-ui): their memory in
// the load log's latest sample, the heavy-lock and test-slot waits under way (scripts/lib/heavy-lock.mjs's ticket and
// holder files), the merge-lock wait the runner records in its lock, and the phase's lock waits so far from the
// heavy-run log. A story's checkouts are its run worktree and each unit worktree whose `unit-owner.json` names it.
// Everything is read from files: the clone's git directory is the main checkout's `.git`, found without git, and
// live-process.mjs says whether a holder or a waiter is alive, so no process runs.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";

import { sharedLogBeside } from "./heavy-lock.mjs";
import { parseJsonl } from "./jsonl.ts";
import { type Holder, type Machine, realMachine, stillHeld } from "./live-process.mjs";
import { latestSample, machineLoadLog } from "./machine-load.ts";
import { worktreePath } from "./run-queue-procs.ts";
import { mergeLockPath, type RunnerLock } from "./runner-lock.ts";

/** How old the latest load sample may be before a slot's memory shows `—`. */
export const SAMPLE_FRESH_MS = 2 * 60_000;
const TICKET = /^wait-(\d+)-(\d+)\.json$/;
const HOLDER = /^\d+\.holder\.json$/;

/** One of a story's checkouts: its load-log label (`run/<id>`, `unit/<key>`) and its path. */
export type StoryCheckout = { label: string; path: string };

/** A lock's holder as a marker's title names it: its checkout and command (null for the merge lock's), since when, its pid. */
export type LockHolder = { checkout: string | null; command: string | null; since: string | null; pid: number };

/** A wait under way: the lock, since when, the waiting checkout (null for the runner's merge wait) and the holders. */
export type LockWait = { lock: "heavy lock" | "test slot" | "merge lock"; since: string; checkout: string | null; holders: LockHolder[] };

/** The JSON of `file`, or null when it is gone or caught mid-write. */
function readJson(file: string): Record<string, unknown> | null {
  try {
    return JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  } catch (error) {
    if (error instanceof SyntaxError || (error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** The git directory a unit worktree's `.git` file points at, or null when it has none. */
function unitGitDir(unit: string): string | null {
  const file = join(unit, ".git");
  if (!existsSync(file) || !statSync(file).isFile()) return null;
  const m = /^gitdir:\s*(.+)$/m.exec(readFileSync(file, "utf8"));
  return m ? resolve(unit, m[1]!.trim()) : null;
}

/** Story `id`'s checkouts under the main checkout `mainRoot`: its run worktree, then each unit worktree whose owner record names it. */
export function storyCheckouts(mainRoot: string, id: string): StoryCheckout[] {
  const run = resolve(worktreePath(id, mainRoot));
  const found: StoryCheckout[] = [{ label: `run/${id}`, path: run }];
  const units = join(mainRoot, "tmp", "worktrees");
  if (!existsSync(units)) return found;
  for (const key of readdirSync(units)) {
    const gitDir = unitGitDir(join(units, key));
    const owner = gitDir && readJson(join(gitDir, "unit-owner.json"))?.["owner"];
    if (typeof owner === "string" && resolve(owner) === run) found.push({ label: `unit/${key}`, path: resolve(units, key) });
  }
  return found;
}

/** The memory of `checkouts` in the load log's latest sample under `mainRoot`, or null when it is older than `SAMPLE_FRESH_MS` at `now`. */
export function checkoutsMemory(mainRoot: string, checkouts: readonly StoryCheckout[], now: number): { kb: number; at: string; parts: { checkout: string; kb: number }[] } | null {
  const sample = latestSample(machineLoadLog(mainRoot));
  if (!sample) return null;
  if (now - Date.parse(sample.t) > SAMPLE_FRESH_MS) return null;
  const parts = checkouts.map((c) => ({ checkout: c.label, kb: sample.checkoutKb?.[c.label] ?? 0 })).filter((p) => p.kb > 0);
  return { kb: parts.reduce((sum, p) => sum + p.kb, 0), at: sample.t, parts };
}

/** The clone's lock folders and heavy-run log, as heavy-lock.mjs finds them, from the environment and the main checkout's `.git`. */
export function lockFiles(mainRoot: string, env: NodeJS.ProcessEnv = process.env): { heavy: string; test: string; log: string; shared: string } {
  const git = join(mainRoot, ".git");
  const heavy = env["HEAVY_SLOTS_DIR"] || (env["HEAVY_LOCK_PATH"] ? join(env["HEAVY_LOCK_PATH"], "..", "heavy-slots") : join(git, "heavy-slots"));
  const test = env["TEST_SLOTS_DIR"] || join(git, "test-slots");
  const log = env["HEAVY_RUN_LOG"] || (env["HEAVY_SLOTS_DIR"] || env["HEAVY_LOCK_PATH"] ? join(heavy, "heavy-runs.jsonl") : join(mainRoot, "tmp", "state", "heavy-runs.jsonl"));
  return { heavy, test, log, shared: sharedLogBeside(log) };
}

/** The process that `record`, a ticket or holder file's JSON, names; `pid` when it names none, as an older ticket's name does. */
function processIn(record: Record<string, unknown>, pid = 0): Holder {
  const { pid: named, start, boot, host } = record;
  return {
    pid: typeof named === "number" ? named : pid,
    ...(typeof start === "number" ? { start } : {}),
    ...(typeof boot === "string" ? { boot } : {}),
    ...(typeof host === "string" ? { host } : {}),
  };
}

/** The live holders in slots folder `dir`, from their holder files. */
function holders(dir: string, machine: Machine): LockHolder[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => HOLDER.test(name))
    .flatMap((name) => {
      const r = readJson(join(dir, name));
      const holder = processIn(r ?? {});
      if (!r || !stillHeld(holder, machine)) return [];
      return [{ checkout: String(r["checkout"] ?? ""), command: String(r["command"] ?? ""), since: typeof r["started"] === "string" ? r["started"] : null, pid: holder.pid }];
    });
}

/** Whether `path` is one of `checkouts`. */
function ours(checkouts: readonly StoryCheckout[], path: unknown): boolean {
  return typeof path === "string" && isAbsolute(path) && checkouts.some((c) => c.path === resolve(path));
}

/**
 * The waits of `checkouts` under way in the lock folders `dirs`: each live ticket (its waiter alive) whose checkout is
 * one of them, with the folder's live holders; and whether one of them holds a slot now.
 */
export function slotWaits(checkouts: readonly StoryCheckout[], dirs: { heavy: string; test: string }, machine: Machine = realMachine): { waits: LockWait[]; holds: boolean } {
  const waits: LockWait[] = [];
  let holds = false;
  for (const [lock, dir] of [["heavy lock", dirs.heavy], ["test slot", dirs.test]] as const) {
    const held = holders(dir, machine);
    holds ||= held.some((h) => ours(checkouts, h.checkout));
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      const key = TICKET.exec(name);
      if (!key) continue;
      const r = readJson(join(dir, name));
      if (!r || !ours(checkouts, r["checkout"]) || !stillHeld(processIn(r, Number(key[2])), machine)) continue;
      waits.push({ lock, since: new Date(Number(key[1])).toISOString(), checkout: String(r["checkout"]), holders: held });
    }
  }
  return { waits, holds };
}

/** Story `id`'s merge-lock wait from runner lock `lock` (`mergeWait`), with the merge lock's holder under `mainRoot`; null with none. */
export function mergeWaitOf(lock: RunnerLock | null, id: string, mainRoot: string): LockWait | null {
  const since = lock?.mergeWait?.[id];
  if (!since) return null;
  const file = mergeLockPath(mainRoot);
  const pid = existsSync(file) ? Number(readFileSync(file, "utf8").split("\n")[0]) : NaN;
  const holder = Number.isInteger(pid) && pid > 0 ? [{ checkout: null, command: null, since: null, pid }] : [];
  return { lock: "merge lock", since, checkout: null, holders: holder };
}

/** One line of the heavy-run log, the fields read here. */
type RunLine = { kind?: string; checkout?: string; asked?: string; waitedMs?: number; ranMs?: number };

/** Each heavy-run log's lines and the size they were read at. */
const runLogs = new Map<string, { size: number; lines: RunLine[] }>();

/** The lines of heavy-run log `file`, read again only once its size changes; none when it is missing. */
function runLines(file: string): RunLine[] {
  if (!existsSync(file)) return [];
  const size = statSync(file).size;
  const kept = runLogs.get(file);
  if (kept?.size === size) return kept.lines;
  const lines = parseJsonl<RunLine>(readFileSync(file, "utf8"), file);
  runLogs.set(file, { size, lines });
  return lines;
}

/**
 * The lock times of `checkouts`' runs asked since `since`, in ms, each summed over the runs that ended: from heavy-run
 * log `files.log`, `heavyMs` and `testMs`, the heavy-lock and test-slot waits, and `heldMs`, the heavy lock held
 * exclusive (a line with no `kind`); from shared-hold log `files.shared`, `sharedMs`, the lock held shared (a scoped
 * check each). Null when all four are zero. A shared hold's wait counts in none of the waits, as `heavy_wait_ms`
 * leaves it out.
 */
export function phaseWaits(files: { log: string; shared: string }, checkouts: readonly StoryCheckout[], since: string): { heavyMs: number; testMs: number; heldMs: number; sharedMs: number } | null {
  const from = Date.parse(since);
  const t = { heavyMs: 0, testMs: 0, heldMs: 0, sharedMs: 0 };
  const inPhase = (line: RunLine): boolean => ours(checkouts, line.checkout) && !!line.asked && Date.parse(line.asked) >= from;
  for (const line of runLines(files.log).filter(inPhase)) {
    if (line.kind === "test") t.testMs += line.waitedMs ?? 0;
    else {
      t.heavyMs += line.waitedMs ?? 0;
      t.heldMs += line.ranMs ?? 0;
    }
  }
  for (const line of runLines(files.shared).filter(inPhase)) t.sharedMs += line.ranMs ?? 0;
  return t.heavyMs || t.testMs || t.heldMs || t.sharedMs ? t : null;
}
