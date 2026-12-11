/**
 * One git command and its result: `git`, `gitRaw` and `gitInput` run it, `classifyGit` says why it failed, and
 * `GitRun` is the type a fake takes in their place. Kept apart from the runner's processes so the store loads no more.
 */
import { spawnSync } from "node:child_process";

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

/**
 * The most output a git command may give before `spawnSync` cuts it off: 256 MB, far above its 1 MB default, which a
 * snapshot file of the store (a busy month's `events/<YYYY-MM>.json`, read by `readSnapshot`) can pass.
 */
export const GIT_MAX_BUFFER = 256 * 1024 * 1024;

/** One git command in `cwd`, its stdout untrimmed: what the readers below parse. */
export function gitRaw(cwd: string, ...args: string[]): GitResult {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", maxBuffer: GIT_MAX_BUFFER });
  const stdout = r.stdout ?? "";
  const stderr = r.stderr ?? "";
  if (r.status === 0) return { ok: true, out: stdout };
  const exit = r.error ? null : (r.status ?? 128);
  return { ok: false, out: (stderr.trim() || stdout.trim() || r.error?.message) ?? "", reason: classifyGit(exit, stderr, stdout) };
}

/** `gitRaw` with `input` on git's stdin: for the commands that read their work from it (`hash-object --stdin-paths`, `mktree`). */
export function gitInput(cwd: string, input: string, ...args: string[]): GitResult {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", input, maxBuffer: GIT_MAX_BUFFER });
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
