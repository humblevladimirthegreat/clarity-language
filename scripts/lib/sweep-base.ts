/**
 * The base `sweep --diff` compares against: the accounting counts of a commit, by default the fork of HEAD from `main`
 * (`engineStartCommit`), so a diff covers every commit of the story, also after a rebase. The counts come from the
 * clone's shared store (SWEEP_STORE) under the commit's engine-inputs key; on a miss they are computed once, by `sweep
 * --save` with the commit's own code in a snapshot of it (`<checkout folder>.sweep.baseline` under `tmp/worktrees/` of
 * the main checkout), and filed in the store. The compute holds a clone-wide lock and looks in the store again first,
 * so units that diff at once against the same fork compute it once. It takes no heavy slot: the sweep runs on one core
 * in under 2 GB.
 */
import { spawn, spawnSync } from "node:child_process";
import { closeSync, createWriteStream, existsSync, mkdirSync, openSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { PLAN_ONLY_PATHS } from "./engine-diff-record.ts";
import type { GitRun } from "./git-run.ts";
import { hasFlock } from "./heavy-lock.mjs";
import { fileSharedRecord, readSharedRecord, sharedStoreDir, STORE_GIT, SWEEP_STORE, treeInputsKey } from "./shared-store.ts";
import { SWEEP_SAVE_REL, type SweepCounts } from "./sweep.ts";
import { engineStartCommit, makeSnapshot, removeSnapshot } from "./verify-snapshot.ts";

/** The suffix of the snapshot the base is computed in; it ends in `.baseline`, so it is no unit worktree. */
export const BASE_SUFFIX = ".sweep.baseline";
/** Where the compute's `sweep --save` writes its output, in the checkout that diffs. */
export const BASE_LOG_REL = "tmp/logs/sweep-base.log";
/** The command that computes a commit's counts in its snapshot. */
const SAVE_COMMAND = ["node_modules/.bin/tsx", "scripts/sweep.ts", "--save"];
/** The clone-wide lock the compute holds, in the store's folder; not a `.json`, so the store never prunes it. */
const LOCK_NAME = "compute.lock";

/** A store record: the counts, and the commit they were computed on. */
export type SweepBaseRecord = { head: string; counts: SweepCounts };

/** What `baseCounts` reaches outside itself; a test swaps all of it. */
export interface BaseDeps {
  read: (key: string) => SweepBaseRecord | undefined;
  file: (key: string, record: SweepBaseRecord) => void;
  /** Runs `body` holding the clone-wide compute lock, and resolves to what it resolves to. */
  locked: <T>(body: () => Promise<T>) => Promise<T>;
  /** The counts of commit `sha`, computed; throws when the compute fails. */
  compute: (sha: string) => Promise<SweepCounts>;
}

/** How the base was found: the store held it, another checkout filed it while this one waited, or this one computed it. */
export type BaseSource = "stored" | "filed meanwhile" | "computed";

/** The counts of commit `sha`, whose engine-inputs key is `key`: from the store, else computed under the lock and filed. */
export async function baseCounts(sha: string, key: string, deps: BaseDeps): Promise<{ record: SweepBaseRecord; source: BaseSource }> {
  const stored = deps.read(key);
  if (stored) return { record: stored, source: "stored" };
  return deps.locked(async () => {
    const filed = deps.read(key);
    if (filed) return { record: filed, source: "filed meanwhile" as const };
    const record = { head: sha, counts: await deps.compute(sha) };
    deps.file(key, record);
    return { record, source: "computed" as const };
  });
}

/** The commit `ref` names in the checkout at `root`; with no `ref`, the fork of HEAD from `main`. Throws on a name git cannot resolve. */
export function baseCommit(root: string, ref: string | undefined, git: GitRun = STORE_GIT): string {
  const named = git(root, "rev-parse", "--verify", "--quiet", `${ref ?? "HEAD"}^{commit}`);
  if (!named.ok || !named.out.trim()) throw new Error(`sweep --diff: git cannot resolve ${ref ?? "HEAD"} to a commit`);
  return ref === undefined ? engineStartCommit(root, named.out.trim(), git) : named.out.trim();
}

/**
 * Runs `body` holding `lock` with `flock`: a child takes the lock, says so, and holds it until its stdin closes, which
 * `body`'s end (or this process's) brings about. With no lock file or no flock, runs `body` bare.
 */
async function underFlock<T>(lock: string | undefined, body: () => Promise<T>): Promise<T> {
  if (!lock || !hasFlock()) return body(); // fallback: no flock (macOS) or no store, as the heavy lock does without one
  mkdirSync(dirname(lock), { recursive: true });
  closeSync(openSync(lock, "a"));
  if (spawnSync("flock", ["-n", "-E", "75", lock, "true"]).status === 75) console.error(`sweep --diff: waiting for another checkout's base compute (${lock})`);
  const holder = spawn("flock", [lock, "sh", "-c", "echo held; cat >/dev/null"], { stdio: ["pipe", "pipe", "inherit"] });
  await new Promise<void>((resolve, reject) => {
    holder.stdout.once("data", () => resolve());
    holder.once("error", reject);
    holder.once("close", (code) => reject(new Error(`sweep --diff: flock on ${lock} exited ${code} before it held the lock`)));
  });
  try {
    return await body();
  } finally {
    holder.stdin.end();
  }
}

/** Computes the counts of commit `sha` by `sweep --save` in a snapshot of it, its output in BASE_LOG_REL, and removes the snapshot. */
async function computeCounts(root: string, sha: string, git: GitRun): Promise<SweepCounts> {
  const log = join(root, BASE_LOG_REL);
  mkdirSync(dirname(log), { recursive: true });
  const path = makeSnapshot(root, sha, git, BASE_SUFFIX);
  console.error(`sweep --diff: computing the counts of ${sha.slice(0, 12)} in ${path}, about 2 min; log ${BASE_LOG_REL}`);
  const out = createWriteStream(log);
  try {
    const child = spawn(SAVE_COMMAND[0]!, SAVE_COMMAND.slice(1), { cwd: path, stdio: ["ignore", "pipe", "pipe"] });
    child.stdout.pipe(out);
    child.stderr.pipe(out);
    // A stop sent to this process alone reaches the compute too; Ctrl-C reaches the whole group already.
    const forward = (signal: NodeJS.Signals) => void child.kill(signal);
    for (const signal of ["SIGTERM", "SIGHUP"] as const) process.on(signal, forward);
    const code = await new Promise<number>((resolve) => {
      child.once("error", () => resolve(127));
      child.once("close", (exit, signal) => resolve(exit ?? (signal ? 128 : 1)));
    });
    for (const signal of ["SIGTERM", "SIGHUP"] as const) process.off(signal, forward);
    const file = join(path, SWEEP_SAVE_REL);
    if (code !== 0 || !existsSync(file)) throw new Error(`sweep --diff: the base compute of ${sha.slice(0, 12)} exited ${code}${existsSync(file) ? "" : " and wrote no counts"}; see ${relative(root, log)}`);
    return JSON.parse(readFileSync(file, "utf8")) as SweepCounts;
  } finally {
    out.end();
    removeSnapshot(root, git, BASE_SUFFIX);
  }
}

/**
 * The base of a `sweep --diff` in the checkout at `root` against `ref` (default the fork from `main`): its counts and
 * the line that says where they came from.
 */
export async function diffBase(root: string, ref: string | undefined, git: GitRun = STORE_GIT): Promise<{ counts: SweepCounts; line: string }> {
  const sha = baseCommit(root, ref, git);
  const key = treeInputsKey(root, sha, PLAN_ONLY_PATHS, git);
  if (!key) throw new Error(`sweep --diff: git cannot list the engine inputs of ${sha.slice(0, 12)}`);
  const dir = sharedStoreDir(root, SWEEP_STORE, git);
  const { record, source } = await baseCounts(sha, key, {
    read: (k) => readSharedRecord<SweepBaseRecord>(root, SWEEP_STORE, k, git),
    file: (k, r) => fileSharedRecord(root, SWEEP_STORE, k, r, git),
    locked: (body) => underFlock(dir && join(dir, LOCK_NAME), body),
    compute: (commit) => computeCounts(root, commit, git),
  });
  const named = ref === undefined ? "the fork from main" : ref;
  const where = source === "computed" ? "computed now" : source === "filed meanwhile" ? "computed by another checkout" : `from the clone's store (computed on ${record.head.slice(0, 12)})`;
  return { counts: record.counts, line: `sweep --diff: against ${sha.slice(0, 12)} (${named}), ${where}` };
}
