/**
 * One git command and its result: `git`, `gitRaw` and `gitInput` run it, `classifyGit` says why it failed,
 * `gitWithEnv` and `cleanGit` run them with a changed environment, and `GitRun` is the type a fake takes in their place. Kept apart from the runner's processes so the store loads no more.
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
 * the main checkout it is another process's staged change before its commit, which `gitPatient` waits out.
 */
export function classifyGit(exit: number | null, stderr: string, stdout = ""): GitFailure {
  if (exit === null) return "spawn";
  if (BUSY.some((re) => re.test(stderr))) return "busy";
  if (CONFLICT.some((re) => re.test(stderr) || re.test(stdout))) return "conflict";
  if (DIRTY.some((re) => re.test(stderr))) return "dirty";
  if (NO_SUCH_REF.some((re) => re.test(stderr))) return "no-such-ref";
  return "other";
}

/** How often a git write in the main checkout is retried while another process holds its index.lock, and how far apart. */
export const INDEX_LOCK_RETRIES = 3;
export const INDEX_LOCK_PAUSE_MS = 2000;

/**
 * Runs a git command that writes in the main checkout, retried while git reports it busy: another process holds its
 * index.lock (the runner, `npm run optimize` and a hand session all commit there). A merge refused for changes in the
 * index is retried the same way, since another process may be between its `git add` and its `git commit`; changes that
 * stay there still refuse the merge after the retries.
 */
export function gitPatient(run: () => GitResult, pause: (ms: number) => void): GitResult {
  for (let retry = 0; ; retry++) {
    const r = run();
    if (r.ok || r.reason !== "busy" || retry === INDEX_LOCK_RETRIES) return r;
    pause(INDEX_LOCK_PAUSE_MS);
  }
}

/**
 * The most output a git command may give before `spawnSync` cuts it off: 256 MB, far above its 1 MB default, which a
 * snapshot file of the store (a busy month's `events/<YYYY-MM>.json`, read by `readSnapshot`) can pass.
 */
export const GIT_MAX_BUFFER = 256 * 1024 * 1024;

/** A runner of the commands that read their work from stdin: `gitInput`, or a fake in its place. */
export type GitInputRun = (cwd: string, input: string, ...args: string[]) => GitResult;

/** The variables that point git at another repository: a git hook sets them, and a command run from one must drop them. */
export const GIT_LOCATION_VARS = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR"] as const;

/** Changes to this process's environment for git: a string sets a variable, `undefined` drops it. */
export type GitEnv = Readonly<Record<string, string | undefined>>;

function spawnGit(cwd: string, args: string[], input: string | undefined, env: GitEnv | undefined): GitResult {
  let childEnv: NodeJS.ProcessEnv | undefined;
  if (env) {
    childEnv = { ...process.env };
    for (const [name, value] of Object.entries(env)) {
      if (value === undefined) delete childEnv[name];
      else childEnv[name] = value;
    }
  }
  const r = spawnSync("git", args, { cwd, encoding: "utf8", input, env: childEnv, maxBuffer: GIT_MAX_BUFFER });
  const stdout = r.stdout ?? "";
  const stderr = r.stderr ?? "";
  if (r.status === 0) return { ok: true, out: stdout };
  const exit = r.error ? null : (r.status ?? 128);
  return { ok: false, out: (stderr.trim() || stdout.trim() || r.error?.message) ?? "", reason: classifyGit(exit, stderr, stdout) };
}

/** One git command in `cwd`, its stdout untrimmed: what the readers below parse. */
export function gitRaw(cwd: string, ...args: string[]): GitResult {
  return spawnGit(cwd, args, undefined, undefined);
}

/** `gitRaw` with `input` on git's stdin: for the commands that read their work from it (`hash-object --stdin-paths`, `mktree`). */
export function gitInput(cwd: string, input: string, ...args: string[]): GitResult {
  return spawnGit(cwd, args, input, undefined);
}

/**
 * `run` with the blank space that ends a success's stdout dropped. Its start is kept: git's output has columns, and the
 * first line of a `git status` or a `git branch` may open with a space that means something.
 */
export function endTrimmed(run: GitRun): GitRun {
  return (cwd, ...args) => {
    const r = run(cwd, ...args);
    return r.ok ? { ok: true, out: r.out.trimEnd() } : r;
  };
}

/** One git command in `cwd`, its stdout without the newline that ends it (`endTrimmed`). */
export function git(cwd: string, ...args: string[]): GitResult {
  return endTrimmed(gitRaw)(cwd, ...args);
}

/** The three runners with `env` applied to git's environment: for a fixture's commit dates, or a command run from a git hook. */
export function gitWithEnv(env: GitEnv): { git: GitRun; gitRaw: GitRun; gitInput: GitInputRun } {
  const raw: GitRun = (cwd, ...args) => spawnGit(cwd, args, undefined, env);
  return {
    git: endTrimmed(raw),
    gitRaw: raw,
    gitInput: (cwd, input, ...args) => spawnGit(cwd, args, input, env),
  };
}

/** The runners with {@link GIT_LOCATION_VARS} dropped, so a command run from a git hook works on the checkout `cwd` names. */
export const cleanGit = gitWithEnv(Object.fromEntries(GIT_LOCATION_VARS.map((name) => [name, undefined])));
