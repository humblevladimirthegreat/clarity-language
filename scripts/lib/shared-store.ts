/**
 * The clone's shared stores of tool records: a folder in the common git directory, one JSON file per inputs key
 * (`inputsKey` of engine-diff-record.ts), so a record one checkout made serves every checkout and branch of the
 * clone whose commit has the same key. `engine-diff/` holds `engine-diff` saves, `verify-full/` full verifies,
 * `sweep-accounting/` the `sweep` counts `sweep --diff` compares against.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { inputsKey } from "./engine-diff-record.ts";
import { cleanGit, type GitRun } from "./git-run.ts";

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

/** The folder of `store` for the clone `root` belongs to, in its common git directory; undefined outside git. */
export function sharedStoreDir(root: string, store: SharedStore, git: GitRun = STORE_GIT): string | undefined {
  const common = git(root, "rev-parse", "--git-common-dir");
  return common.ok && common.out.trim() ? join(resolve(root, common.out.trim()), store.name) : undefined;
}

/** The record filed under `key` in `store`, or undefined (outside git, no record, or one that does not parse). */
export function readSharedRecord<T>(root: string, store: SharedStore, key: string, git: GitRun = STORE_GIT): T | undefined {
  const dir = sharedStoreDir(root, store, git);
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
  const dir = sharedStoreDir(root, store, git);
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
  for (const old of kept.slice(store.keep)) {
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
