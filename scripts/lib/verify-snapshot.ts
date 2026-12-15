/**
 * `verify --baseline --snapshot [--harness]`: the start baseline, and with `--harness` the `engine-diff` start save,
 * built in a throwaway worktree of the commit the command started on (the save, of the fork from `main` the caller
 * passes as `saveAt`), so the session can edit its checkout meanwhile.
 *
 * The first pass reads HEAD once and decides what it can reuse (`decide`, given by the caller). When something must
 * run, it takes the checkout's own locks, in the fixed order of heavy-lock.mjs: the checkout's `engine-diff` harness
 * lock when the save runs, then the checkout's heavy lock exclusive, then a heavy-build slot. Each lock re-runs the
 * script, so the commit and what must run pass to the re-runs in SNAPSHOT_HEAD_ENV and SNAPSHOT_NEEDS_ENV. The run
 * under the slot (`runSnapshot`) makes the worktree at `tmp/worktrees/<checkout folder>.baseline` of the main checkout,
 * seeded as a run worktree is (`seedWorktree`), runs the save and then the build in it with every lock marked held,
 * writes their records into the checkout's tmp/state/ with `head` the snapshot's commit, and removes the worktree,
 * whether they passed, failed or were stopped by a signal. The heavy-run log's one line names the checkout.
 *
 * After a save that passed, the snapshot runs `sweep --save` beside it, so the phase start saves the accounting counts a
 * `sweep --diff` reads, and copies tmp/state/sweep-accounting.json into the checkout as it does the record. After the
 * build it copies the full run's tmp/logs/verify-last.log and tmp/logs/test-times-*.json, so `npm run test-times`
 * reads the run the baseline came from.
 *
 * SNAPSHOT_BUILD_ENV, SNAPSHOT_SAVE_ENV and SNAPSHOT_SWEEP_ENV name other commands for the build, the save and the
 * sweep save (tests stub them); each runs under `sh -c` in the worktree, and must leave tmp/state/verify-baseline.json,
 * tmp/state/engine-diff.json or tmp/state/sweep-accounting.json there.
 * What the two run functions reach outside the process (the environment, the locks, the spawn, the stop signals) is
 * their `sys` option (`SnapshotSys`), so a test runs them in process on fakes.
 */
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";

import type { GitResult, GitRun } from "./git-run.ts";
import { PLAN_ONLY_PATHS, RECORD_KINDS, reusable, type SavedRecords, type TreeState } from "./engine-diff-record.ts";
import { holdHarnessLock, holdHeavyLock, mainCheckoutRoot } from "./heavy-lock.mjs";
import { ENGINE_DIFF_STORE, fileSharedRecord, readSharedRecord, STORE_GIT, treeInputsKey } from "./shared-store.ts";
import { SNAPSHOT_SUFFIX } from "./wave-active.ts";

/** The command that builds the baseline in the snapshot; the default when unset. */
export const SNAPSHOT_BUILD_ENV = "VERIFY_SNAPSHOT_BUILD";
/** The command that runs the `engine-diff` save in the snapshot; the default when unset. */
export const SNAPSHOT_SAVE_ENV = "VERIFY_SNAPSHOT_SAVE";
/** The commit the first pass read, for the re-runs under the locks. */
export const SNAPSHOT_HEAD_ENV = "VERIFY_SNAPSHOT_HEAD";
/** The command that runs the `sweep` save after the `engine-diff` save in the snapshot; the default when unset. */
export const SNAPSHOT_SWEEP_ENV = "VERIFY_SNAPSHOT_SWEEP";
/** What must run (`SnapshotNeeds` as JSON), for the re-runs under the locks. */
export const SNAPSHOT_NEEDS_ENV = "VERIFY_SNAPSHOT_NEEDS";
/** Set for the snapshot's build: the checkout it builds for, which its full run names in the shared store. */
export const SNAPSHOT_OF_ENV = "VERIFY_SNAPSHOT_OF";

const DEFAULT_BUILD = "node_modules/.bin/tsx scripts/verify.ts --baseline";
const DEFAULT_SAVE = "node_modules/.bin/tsx scripts/engine-diff.ts --save";
const DEFAULT_SWEEP = "node_modules/.bin/tsx scripts/sweep.ts --save";
const BASELINE_REL = "tmp/state/verify-baseline.json";
const ENGINE_RECORD_REL = "tmp/state/engine-diff.json";
const ENGINE_RUN_REL = "tmp/state/engine-diff-run.json";
const SWEEP_RECORD_REL = "tmp/state/sweep-accounting.json";
const LOG_REL = "tmp/logs/verify-last.log";
const LOGS_REL = "tmp/logs";
/** The full run's per-shard test times, which `npm run test-times` reads. */
const TEST_TIMES_LOG = /^test-times-.*\.json$/;
const SIGNALS = { SIGINT: 2, SIGTERM: 15, SIGHUP: 1 } as const;

/**
 * What a snapshot must run: the full build of the baseline, the `engine-diff` save, or both. `saveAt` is the commit the
 * save runs on when it is not the build's (the fork from `main`, `engineStartCommit`).
 */
export type SnapshotNeeds = { build: boolean; save: boolean; saveAt?: string };

/** A command's child as the snapshot uses it: stopped by `kill`, ended by `error` or `close`. */
export interface ShellChild {
  kill(signal: NodeJS.Signals): unknown;
  on(event: "error", listener: (error: Error) => void): unknown;
  on(event: "close", listener: (code: number | null, signal: NodeJS.Signals | null) => void): unknown;
}

/** What snapshotBaseline and runSnapshot reach outside the process; a test swaps any part of it. */
export interface SnapshotSys {
  /** Read for the stub commands and the re-runs' head and needs, written for the re-runs, and passed to the commands. */
  env: NodeJS.ProcessEnv;
  holdHarnessLock: (root: string, name: string) => Promise<void>;
  holdHeavyLock: (root: string, options: { env: NodeJS.ProcessEnv }) => Promise<void>;
  /** Starts `sh -c command` in `cwd`, its output the process's own. */
  spawnShell: (command: string, cwd: string, env: NodeJS.ProcessEnv) => ShellChild;
  /** Where SIGINT, SIGTERM and SIGHUP are heard. */
  signals: Pick<NodeJS.EventEmitter, "on" | "off">;
}

function realSys(): SnapshotSys {
  return {
    env: process.env,
    holdHarnessLock: (root, name) => holdHarnessLock(root, name),
    holdHeavyLock: (root, options) => holdHeavyLock(root, options),
    spawnShell: (command, cwd, env) => spawn("sh", ["-c", command], { cwd, env, stdio: "inherit" }),
    signals: process,
  };
}

/** Seeds a new worktree at `to` from the checkout at `from`, as a run worktree is: `node_modules` and `.venv` linked, `tmp/cache/` and `tmp/state/` copied. */
export function seedWorktree(from: string, to: string): void {
  for (const link of ["node_modules", ".venv"]) if (existsSync(join(from, link))) symlinkSync(join(from, link), join(to, link));
  for (const dir of ["cache", "state"]) {
    const source = join(from, "tmp", dir);
    if (existsSync(source)) cpSync(source, join(to, "tmp", dir), { recursive: true });
  }
}

/** The snapshot worktree of the checkout at `root`: `tmp/worktrees/<checkout folder>.baseline` of the main checkout. */
export function snapshotPath(root: string, git: GitRun = STORE_GIT): string {
  // mainCheckoutRoot reads a path whole, and `git` (STORE_GIT) gives stdout untrimmed.
  const trimmed: GitRun = (cwd, ...args): GitResult => {
    const r = git(cwd, ...args);
    return r.ok ? { ok: true, out: r.out.trim() } : r;
  };
  return join(mainCheckoutRoot(root, trimmed) ?? root, "tmp", "worktrees", `${basename(root)}${SNAPSHOT_SUFFIX}`);
}

/** Removes the checkout's snapshot worktree, and git's entry for it, if either is there. */
export function removeSnapshot(root: string, git: GitRun = STORE_GIT): void {
  const path = snapshotPath(root, git);
  // Fails when no snapshot is there; the rmSync and the prune below clear whatever is.
  void git(root, "worktree", "remove", "--force", "--force", path);
  rmSync(path, { recursive: true, force: true });
  // Best-effort cleanup: a stale entry left here is pruned by the next snapshot's removal.
  void git(root, "worktree", "prune");
}

/** Makes the checkout's snapshot worktree of commit `head`, seeded; first removes one a killed run left behind. */
export function makeSnapshot(root: string, head: string, git: GitRun = STORE_GIT): string {
  removeSnapshot(root, git);
  const path = snapshotPath(root, git);
  mkdirSync(dirname(path), { recursive: true });
  if (!git(root, "worktree", "add", "--quiet", "--detach", path, head).ok) throw new Error(`git worktree add ${path} ${head} failed in ${root}`);
  seedWorktree(root, path);
  return path;
}

/** HEAD's sha in the checkout at `root`. */
export function headOf(root: string, git: GitRun = STORE_GIT): string {
  const head = git(root, "rev-parse", "HEAD");
  if (!head.ok) throw new Error(`git rev-parse HEAD failed in ${root}`);
  return head.out.trim();
}

/**
 * The `engine-diff` start record reused for commit `head` without running the engines: the checkout's own record,
 * else the shared store's for the commit's engine-inputs key, judged as `--save --reuse` judges one on a clean tree.
 * When one serves, it is written to the checkout's tmp/state/engine-diff.json named for `head`, filed in the store,
 * and the line to print is returned; otherwise null.
 */
export function reuseEngineRecord(root: string, head: string, git: GitRun = STORE_GIT): string | null {
  const inputs = treeInputsKey(root, head, PLAN_ONLY_PATHS, git);
  const tree: TreeState = { head, clean: true, ...(inputs ? { inputs } : {}) };
  const file = join(root, ENGINE_RECORD_REL);
  const own = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as SavedRecords) : undefined;
  const local = reusable(own, tree, RECORD_KINDS) ? own : undefined;
  const shared = local || !inputs ? undefined : readSharedRecord<SavedRecords>(root, ENGINE_DIFF_STORE, inputs, git);
  const found = local ?? (reusable(shared, tree, RECORD_KINDS) ? shared : undefined);
  if (!found) return null;
  const record: SavedRecords = { ...found, head, clean: true, ...(inputs ? { inputs } : {}) };
  writeJson(file, record);
  if (inputs) fileSharedRecord(root, ENGINE_DIFF_STORE, inputs, record, git);
  const where = local ? "" : " from the clone's shared store";
  return `engine-diff: record reused${where} for ${head.slice(0, 12)} (ran on ${found.head!.slice(0, 12)})`;
}

/**
 * The commit a story's `engine-diff` start record is of: the fork of `head` from `main` (`git merge-base head main`),
 * so that a `--diff` against it covers every commit the story made, also after the branch is rebased onto a newer
 * `main`; `head` itself when there is no fork (no `main`).
 */
export function engineStartCommit(root: string, head: string, git: GitRun = STORE_GIT): string {
  const fork = git(root, "merge-base", head, "main");
  // fallback: optional data: a checkout with no `main` (a scratch repo) has no fork, and its record is of `head`, as before forks.
  return fork.ok && fork.out.trim() ? fork.out.trim() : head;
}

/**
 * Keeps the checkout's `engine-diff` start record instead of saving one: when tmp/state/engine-diff.json is a clean
 * record of the engine inputs of the fork from `main` (`engineStartCommit`): its `head` is the fork, or its inputs key
 * is the fork's, as a pre-story record saved past plan-only commits is. Returns the line to print, or null when a save
 * should run: no record, one not clean, one of a commit whose engine inputs differ from the fork's (one saved after the
 * story's engine edits, or of the fork before a rebase onto a `main` that changed them).
 */
export function keptEngineRecord(root: string, head: string, git: GitRun = STORE_GIT): string | null {
  const record = readJson<SavedRecords>(join(root, ENGINE_RECORD_REL));
  if (!record?.clean || !record.head) return null;
  const fork = engineStartCommit(root, head, git);
  if (record.head !== fork && (!record.inputs || record.inputs !== treeInputsKey(root, fork, PLAN_ONLY_PATHS, git))) return null;
  return `engine-diff: kept the start record of ${record.head.slice(0, 12)}; delete ${ENGINE_RECORD_REL} to save one for the fork from main`;
}

/** Replaces the checkout's test-times logs with the snapshot's, when the snapshot's build wrote any. */
function copyTestTimes(from: string, to: string): void {
  const logs = (dir: string) => (existsSync(dir) ? readdirSync(dir).filter((name) => TEST_TIMES_LOG.test(name)) : []);
  const fresh = logs(join(from, LOGS_REL));
  if (!fresh.length) return;
  for (const name of logs(join(to, LOGS_REL))) rmSync(join(to, LOGS_REL, name), { force: true });
  mkdirSync(join(to, LOGS_REL), { recursive: true });
  for (const name of fresh) cpSync(join(from, LOGS_REL, name), join(to, LOGS_REL, name));
}

function writeJson(file: string, value: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

/** The JSON at `file`, or undefined when there is none; throws naming the file on another read error or text that is not JSON. */
function readJson<T>(file: string): T | undefined {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw e;
  }
  try {
    return JSON.parse(text) as T;
  } catch (e) {
    throw new Error(`${file}: not JSON: ${e instanceof Error ? e.message : String(e)}`, { cause: e });
  }
}

/**
 * The whole `--snapshot` command for the checkout at `root`; resolves to its exit code. `decide(head)` runs once, in
 * the first pass: it makes every reuse it can and says what must still run. A re-run under a lock skips it.
 */
export async function snapshotBaseline(
  root: string,
  decide: (head: string) => SnapshotNeeds | Promise<SnapshotNeeds>,
  git: GitRun = STORE_GIT,
  sys: Partial<SnapshotSys> = {},
): Promise<number> {
  const { env, holdHarnessLock: harness, holdHeavyLock: heavy } = { ...realSys(), ...sys };
  const head = env[SNAPSHOT_HEAD_ENV] || headOf(root, git);
  const passed = env[SNAPSHOT_NEEDS_ENV];
  const needs: SnapshotNeeds = passed ? (JSON.parse(passed) as SnapshotNeeds) : await decide(head);
  if (!needs.build && !needs.save) return 0;
  Object.assign(env, { [SNAPSHOT_HEAD_ENV]: head, [SNAPSHOT_NEEDS_ENV]: JSON.stringify(needs) });
  if (needs.save) await harness(root, "engine-diff");
  await heavy(root, { env });
  return runSnapshot(root, head, needs, git, sys);
}

/**
 * Under the checkout's locks: makes the snapshot of `head`, runs the save and then the build in it, writes their
 * records into the checkout, and removes the snapshot. A save at `needs.saveAt`, another commit, runs in a snapshot of
 * that commit, which the snapshot of `head` then replaces for the build. Resolves to 0, the first failing exit code, or 128 + the
 * signal's number when a signal stopped it.
 */
export async function runSnapshot(
  root: string,
  head: string,
  needs: SnapshotNeeds,
  git: GitRun = STORE_GIT,
  sys: Partial<SnapshotSys> = {},
): Promise<number> {
  const { env: outer, spawnShell, signals } = { ...realSys(), ...sys };
  let stopped: keyof typeof SIGNALS | undefined;
  let child: ShellChild | undefined;
  const onSignal = (signal: keyof typeof SIGNALS) => {
    stopped ??= signal;
    child?.kill(signal);
  };
  for (const signal of Object.keys(SIGNALS) as (keyof typeof SIGNALS)[]) signals.on(signal, onSignal);
  const env: NodeJS.ProcessEnv = { ...outer, HEAVY_LOCK_HELD: "1", HARNESS_LOCK_HELD: "1", [SNAPSHOT_OF_ENV]: root };
  for (const name of [SNAPSHOT_HEAD_ENV, SNAPSHOT_NEEDS_ENV, "HEAVY_CHECKOUT_HELD"]) delete env[name];
  const run = (command: string, cwd: string, extra: NodeJS.ProcessEnv = {}) =>
    new Promise<number>((resolve) => {
      child = spawnShell(command, cwd, { ...env, ...extra });
      child.on("error", () => resolve(127));
      child.on("close", (code, signal) => resolve(code ?? 128 + (SIGNALS[signal as keyof typeof SIGNALS] ?? 1)));
    });
  const shown = (path: string) => relative(root, path) || ".";
  let code = 0;
  try {
    const saveAt = needs.save && needs.saveAt ? needs.saveAt : head;
    let path = makeSnapshot(root, saveAt, git);
    mkdirSync(join(root, "tmp", "state"), { recursive: true });
    const what =
      saveAt === head
        ? `${[needs.save && "the engine-diff save", needs.build && "the baseline's build"].filter(Boolean).join(", then ")} of ${head.slice(0, 12)}`
        : `the engine-diff save of ${saveAt.slice(0, 12)}${needs.build ? `, then the baseline's build of ${head.slice(0, 12)}` : ""}`;
    console.log(`verify --snapshot: ${what} in ${path}`);
    // The save first: the build's cheat-sheet step may rewrite a tracked file, and a save on that tree would not be clean.
    if (needs.save && !stopped) {
      rmSync(join(path, ENGINE_RECORD_REL), { force: true });
      const exit = await run(outer[SNAPSHOT_SAVE_ENV] || DEFAULT_SAVE, path, { ENGINE_DIFF_RUN_PATH: join(root, ENGINE_RUN_REL) });
      const saved = readJson<SavedRecords>(join(path, ENGINE_RECORD_REL));
      if (!stopped && exit === 0 && saved) {
        writeJson(join(root, ENGINE_RECORD_REL), { ...saved, head: saveAt, clean: true });
        console.log(`verify --snapshot: engine-diff record of ${saveAt.slice(0, 12)} written to ${shown(join(root, ENGINE_RECORD_REL))}`);
        // The sweep's counts read the engine inputs the record does, so they are saved beside it, on the same tree.
        rmSync(join(path, SWEEP_RECORD_REL), { force: true });
        const swept = await run(outer[SNAPSHOT_SWEEP_ENV] || DEFAULT_SWEEP, path);
        const counts = existsSync(join(path, SWEEP_RECORD_REL));
        if (!stopped && swept === 0 && counts) {
          cpSync(join(path, SWEEP_RECORD_REL), join(root, SWEEP_RECORD_REL));
          console.log(`verify --snapshot: sweep counts of ${saveAt.slice(0, 12)} written to ${shown(join(root, SWEEP_RECORD_REL))}`);
        } else if (!stopped) {
          code ||= swept || 1;
          console.log(`verify --snapshot: the sweep save exited ${swept}${counts ? "" : " and wrote no counts"}; ${SWEEP_RECORD_REL} left as it was`);
        }
      } else if (!stopped) {
        code ||= exit || 1;
        console.log(`verify --snapshot: the engine-diff save exited ${exit}${saved ? "" : " and wrote no record"}; ${ENGINE_RECORD_REL} left as it was`);
      }
    }
    if (needs.build && !stopped) {
      if (saveAt !== head) path = makeSnapshot(root, head, git);
      rmSync(join(path, BASELINE_REL), { force: true });
      const exit = await run(outer[SNAPSHOT_BUILD_ENV] || DEFAULT_BUILD, path);
      const built = readJson<Record<string, unknown>>(join(path, BASELINE_REL));
      const log = existsSync(join(path, LOG_REL));
      if (log) {
        mkdirSync(dirname(join(root, LOG_REL)), { recursive: true });
        cpSync(join(path, LOG_REL), join(root, LOG_REL));
      }
      copyTestTimes(path, root);
      if (!stopped && built) {
        writeJson(join(root, BASELINE_REL), { ...built, head });
        console.log(`verify --snapshot: baseline of ${head.slice(0, 12)} written to ${shown(join(root, BASELINE_REL))}${log ? `; full log ${LOG_REL}` : ""}`);
      } else if (!stopped) {
        code ||= exit || 1;
        console.log(`verify --snapshot: the build exited ${exit} and saved no baseline; ${BASELINE_REL} left as it was`);
      }
    }
  } finally {
    removeSnapshot(root, git);
    for (const signal of Object.keys(SIGNALS) as (keyof typeof SIGNALS)[]) signals.off(signal, onSignal);
  }
  return stopped ? 128 + SIGNALS[stopped] : code;
}
