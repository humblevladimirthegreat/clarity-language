// One commit of given files on the main checkout: what the user's acts that still commit a file on `main` (an answer,
// a refill story, a new story) go through. Only the given paths are staged and committed, whatever else is dirty or
// staged there; a busy index is retried; and a refused commit puts every given path back as it was.

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import type { MainCheckout } from "./checkouts.ts";
import { pause as sleepSync } from "./run-queue-procs.ts";
import { conflictAmong, readIndex } from "./git-files.ts";
import { type GitResult, type GitRun } from "./git-run.ts";
import { writeAtomic } from "./write-atomic.ts";

/** How often a git command of the commit is retried while another process holds the index, and how far apart. */
export const COMMIT_BUSY_RETRIES = 3;
export const COMMIT_BUSY_PAUSE_MS = 2000;

/** What `commitFiles` did: the new commit's id, or why there is none (the paths are then as they were). */
export type CommitResult = { ok: true; commit: string } | { ok: false; reason: string };

/** The files to commit, by path from the checkout's root, and the commit's message. `pause` waits between busy retries. */
export type CommitFilesOptions = {
  writes: { path: string; text: string }[];
  deletes?: string[];
  message: string;
  pause?: (ms: number) => void;
};

/** A path as it was before the commit: its file's text (null when absent) and its index entry (null when none). */
type Before = { path: string; text: string | null; entry: { mode: string; hash: string } | null };

/** `git` in `root`, retried while the result is `busy`. */
function gitRetry(git: GitRun, root: MainCheckout, pause: (ms: number) => void, args: string[]): GitResult {
  for (let retry = 0; ; retry++) {
    const r = git(root, ...args);
    if (r.ok || r.reason !== "busy" || retry === COMMIT_BUSY_RETRIES) return r;
    pause(COMMIT_BUSY_PAUSE_MS);
  }
}

/** The path's index entry, null when it has none; as a string, git's failure, or that the path is in conflict ({@link conflictAmong}). */
function indexEntry(git: GitRun, root: MainCheckout, path: string): Before["entry"] | string {
  const index = readIndex(root, git, path);
  if (!index.ok) return `git ls-files ${path} failed (${index.reason}): ${index.out}`;
  const own = index.entries.find((e) => e.path === path);
  return conflictAmong(index.entries, [path]) ?? (own ? { mode: own.mode, hash: own.hash } : null);
}

/** Puts each path back as it was: its file's text, or no file, and its index entry, or none. Gives the failures. */
function restore(git: GitRun, root: MainCheckout, pause: (ms: number) => void, before: Before[]): string[] {
  const failures: string[] = [];
  for (const b of before) {
    const file = join(root, b.path);
    try {
      if (b.text === null) rmSync(file, { force: true });
      else writeAtomic(file, b.text);
    } catch (e) { // fallback: best-effort cleanup: a path that cannot be put back is named in the refusal's reason
      failures.push(`${b.path}: ${(e as Error).message}`);
    }
    const r = b.entry
      ? gitRetry(git, root, pause, ["update-index", "--add", "--cacheinfo", `${b.entry.mode},${b.entry.hash},${b.path}`])
      : gitRetry(git, root, pause, ["update-index", "--force-remove", "--", b.path]);
    if (!r.ok) failures.push(`${b.path}: git update-index failed (${r.reason}): ${r.out}`);
  }
  return failures;
}

/**
 * Writes `writes` (with `writeAtomic`) and deletes `deletes` in the main checkout `root`, then stages and commits only
 * those paths with `message`, leaving every other change, staged or not, where it was. A git command that finds the
 * index busy is retried. When the staging or the commit is refused, every given path is put back as it was: its old
 * text, a new file deleted, its index entry reset. A given path in a merge conflict refuses the commit before anything
 * is written. The real `git` of run-queue-procs.ts is the `git` to pass.
 */
export function commitFiles(git: GitRun, root: MainCheckout, opts: CommitFilesOptions): CommitResult {
  const pause = opts.pause ?? sleepSync;
  const paths = [...opts.writes.map((w) => w.path), ...(opts.deletes ?? [])];
  if (paths.length === 0) return { ok: false, reason: "no paths to commit" };
  if (new Set(paths).size !== paths.length) return { ok: false, reason: "a path is given twice" };
  const before: Before[] = [];
  for (const path of paths) {
    const entry = indexEntry(git, root, path);
    if (typeof entry === "string") return { ok: false, reason: entry };
    const file = join(root, path);
    before.push({ path, text: existsSync(file) ? readFileSync(file, "utf8") : null, entry });
  }
  const refuse = (reason: string): CommitResult => {
    const failures = restore(git, root, pause, before);
    return { ok: false, reason: failures.length ? `${reason}; putting back failed: ${failures.join("; ")}` : reason };
  };
  try {
    for (const w of opts.writes) writeAtomic(join(root, w.path), w.text);
    for (const d of opts.deletes ?? []) rmSync(join(root, d), { force: true });
  } catch (e) { // fallback: a write the disk refuses is reported in the result, with every path put back
    return refuse(`writing failed: ${(e as Error).message}`);
  }
  // A deleted path that was neither on disk nor in the index has nothing to stage, and git refuses its pathspec.
  const staged = before.filter((b) => !(b.entry === null && b.text === null && (opts.deletes ?? []).includes(b.path))).map((b) => b.path);
  if (staged.length === 0) return { ok: false, reason: "nothing to commit: every deleted path is absent" };
  const add = gitRetry(git, root, pause, ["add", "--all", "--", ...staged]);
  if (!add.ok) return refuse(`git add failed (${add.reason}): ${add.out}`);
  const commit = gitRetry(git, root, pause, ["commit", "--only", "--quiet", "-m", opts.message, "--", ...staged]);
  if (!commit.ok) return refuse(`git commit failed (${commit.reason}): ${commit.out}`);
  const head = git(root, "rev-parse", "HEAD");
  if (!head.ok) return { ok: false, reason: `committed, but git rev-parse HEAD failed (${head.reason}): ${head.out}` };
  return { ok: true, commit: head.out.trim() };
}
