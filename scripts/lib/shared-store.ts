/**
 * The clone's shared stores of tool records: a folder in the common git directory, one JSON file per inputs key
 * (`inputsKey` of engine-diff-record.ts), so a record one checkout made serves every checkout and branch of the
 * clone whose commit has the same key. `engine-diff/` holds `engine-diff` saves, `verify-full/` full verifies,
 * `sweep-accounting/` the `sweep` counts `sweep --diff` compares against, `claims-passes/` the passes of `npm run claims`. A tool that computes a missing record
 * holds the store's compute lock (`underFlock` on LOCK_NAME) and looks in the store again first, so checkouts that miss
 * the same key at once compute it once.
 */
import { spawn, spawnSync } from "node:child_process";
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

import { inputsKey } from "./engine-diff-record.ts";
import { cleanGit, type GitRun } from "./git-run.ts";
import { hasFlock } from "../../.runner/node_modules/story-runner/src/exports/plain-locks.mjs";

/**
 * The runner each function here takes last, by default: git's untrimmed stdout, without the variables that would point
 * git at another repository (a command run from a git hook works on the checkout `root` names).
 */
export const STORE_GIT: GitRun = cleanGit.gitRaw;

/** A shared store: its folder's name in the common git directory, and how many records it keeps, newest first. */
export type SharedStore = { name: string; keep: number };

/** `engine-diff` saves of a clean tree: enough for the stories under way and main. */
export const ENGINE_DIFF_STORE: SharedStore = { name: "engine-diff", keep: 6 };

/** Full verifies of a tree with no tracked change outside `REUSABLE_ROOTS` (verify-reuse.ts). */
export const VERIFY_STORE: SharedStore = { name: "verify-full", keep: 20 };

/** `sweep` counts of a commit, the base a `sweep --diff` compares against (sweep-base.ts). */
export const SWEEP_STORE: SharedStore = { name: "sweep-accounting", keep: 12 };

/** The passes of `npm run claims` by what the parser, or the solver, is built from (claims-store.ts). */
export const CLAIMS_STORE: SharedStore = { name: "claims-passes", keep: 24 };

/** The folder of `store` for the clone `root` belongs to, in its common git directory; undefined outside git. */
export function sharedStoreDir(root: string, store: SharedStore, git: GitRun = STORE_GIT): string | undefined {
  const common = git(root, "rev-parse", "--git-common-dir");
  return common.ok && common.out.trim() ? join(resolve(root, common.out.trim()), store.name) : undefined;
}

/** The record filed under `key` in `store`, or undefined (outside git, no record, or one that does not parse). */
export function readSharedRecord<T>(root: string, store: SharedStore, key: string, git: GitRun = STORE_GIT): T | undefined {
  return readRecordIn(sharedStoreDir(root, store, git), key);
}

/** The record filed under `key` in the store's folder `dir`, as {@link readSharedRecord} reads it. */
export function readRecordIn<T>(dir: string | undefined, key: string): T | undefined {
  const file = dir && join(dir, `${key}.json`);
  if (!file || !existsSync(file)) return undefined;
  try {
    return JSON.parse(readFileSync(file, "utf8")) as T;
  } catch (e) {
    // A record that does not parse is none; one another checkout pruned between the look and the read is none either.
    if (!(e instanceof SyntaxError) && (e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return undefined;
  }
}

/** Files `record` under `key` in `store` (written whole, then renamed), and keeps the newest `store.keep` records. */
export function fileSharedRecord(root: string, store: SharedStore, key: string, record: unknown, git: GitRun = STORE_GIT): void {
  fileRecordIn(sharedStoreDir(root, store, git), store.keep, key, record);
}

/** Files `record` under `key` in the store's folder `dir`, as {@link fileSharedRecord} files it. */
export function fileRecordIn(dir: string | undefined, keep: number, key: string, record: unknown): void {
  if (!dir) return;
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${key}.json`);
  const temp = `${file}.${process.pid}.tmp`;
  writeFileSync(temp, JSON.stringify(record) + "\n");
  renameSync(temp, file);
  const kept = readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => ({ path: join(dir, name), at: statSync(join(dir, name), { throwIfNoEntry: false })?.mtimeMs ?? 0 }))
    .sort((a, b) => b.at - a.at);
  for (const old of kept.slice(keep)) {
    try {
      unlinkSync(old.path);
    } catch (e) {
      // Another checkout pruned it first.
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
  }
}

/** The inputs key of commit `rev` in the checkout at `root`, leaving out `skipped` (`inputsKey`); null when git cannot list it. */
export function treeInputsKey(root: string, rev: string, skipped: readonly string[], git: GitRun = STORE_GIT): string | null {
  return inputsKey((dir) => {
    const listed = git(root, "ls-tree", `${rev}:${dir}`);
    return listed.ok ? listed.out.split("\n").filter((line) => line !== "") : null;
  }, skipped);
}

/** The clone-wide lock a store's compute holds, in the store's folder; not a `.json`, so the store never prunes it. */
export const LOCK_NAME = "compute.lock";

/**
 * Runs `body` holding `lock` with `flock`: a child takes the lock, says so, and holds it until its stdin closes, which
 * `body`'s end (or this process's) brings about. With no lock file or no flock, runs `body` bare. `who` opens its two
 * messages (`sweep --diff`, `engine-diff --diff`).
 */
export async function underFlock<T>(lock: string | undefined, who: string, body: () => Promise<T>): Promise<T> {
  if (!lock || !hasFlock()) return body(); // fallback: no flock (macOS) or no store, as the heavy lock does without one
  mkdirSync(dirname(lock), { recursive: true });
  closeSync(openSync(lock, "a"));
  if (spawnSync("flock", ["-n", "-E", "75", lock, "true"]).status === 75) console.error(`${who}: waiting for another checkout's base compute (${lock})`);
  const holder = spawn("flock", [lock, "sh", "-c", "echo held; cat >/dev/null"], { stdio: ["pipe", "pipe", "inherit"] });
  await new Promise<void>((resolve, reject) => {
    holder.stdout.once("data", () => resolve());
    holder.once("error", reject);
    holder.once("close", (code) => reject(new Error(`${who}: flock on ${lock} exited ${code} before it held the lock`)));
  });
  try {
    return await body();
  } finally {
    holder.stdin.end();
  }
}
