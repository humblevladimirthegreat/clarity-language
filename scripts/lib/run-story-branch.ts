// Git on a story's run branch, `run/<id>` on `origin`, from a checkout that stays as it is. `pushBranchFiles` makes one
// commit that holds some files and pushes it as the branch; `readBranchFile` fetches the branch and reads one file at
// its tip. Neither moves the checkout's `HEAD`, writes its index or touches its files, so both may run in the main
// checkout beside any other work there. The commit is built in a throwaway worktree with nothing checked out, which
// has an index of its own, and it is made by `git commit-tree`, so no commit hook runs. The push is never forced: a
// branch that moved since `base` was read refuses it.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, sep } from "node:path";

import type { LaunchDeps } from "./run-story-launch.ts";
import { runBranch } from "./plan-paths.ts";

/** The git function these take: the one a launch's deps carry. */
export type BranchGit = LaunchDeps["git"];

/** One file of a branch commit: its path, relative to the checkout or absolute inside it, and its whole text. */
export type BranchFile = { path: string; text: string };

/**
 * One commit for `run/<id>`: its parent `base` (any commit git can name: `main` for a branch's first commit,
 * `origin/run/<id>` or a tip `readBranchFile` gave for a later one), the files it adds or replaces, and its message.
 */
export type BranchPush = { id: string; base: string; files: BranchFile[]; message: string };

/** A push's outcome: the commit now at the branch's tip, or why nothing was pushed. */
export type BranchPushResult = { ok: true; commit: string; warning?: string } | { ok: false; why: string };

/**
 * A read's outcome: the branch's tip and the file's text there, or why not. `missing` says what is not there, the
 * branch on `origin` or the file at the tip, and is null when git failed some other way; `tip` is set once the branch
 * was fetched.
 */
export type BranchRead = { ok: true; tip: string; text: string } | { ok: false; missing: "branch" | "file" | null; tip: string | null; why: string };

/** An id that makes a well-formed branch name. */
const BRANCH_ID = /^[a-z0-9][a-z0-9-]*$/;

/** The remote ref of story `id`'s run branch. */
function remoteRef(id: string): string {
  return `refs/heads/${runBranch(id)}`;
}

/** `path` as git names it, relative to `root` with forward slashes, or null when it is not a file inside `root`. */
function repoPath(root: string, path: string): string | null {
  const rel = relative(root, isAbsolute(path) ? path : join(root, path));
  if (rel === "" || isAbsolute(rel)) return null;
  const parts = rel.split(sep);
  if (parts.includes("..") || parts[0] === ".git") return null;
  return parts.join("/");
}

/**
 * Removes the throwaway worktree `dir`; when git cannot, deletes the folder and has git forget it. Returns what is
 * left behind when that fails too, else null.
 */
function dropWorktree(git: BranchGit, root: string, dir: string): string | null {
  const removed = git(root, "worktree", "remove", "--force", dir);
  if (removed.ok) return null;
  rmSync(dir, { recursive: true, force: true });
  // Only this worktree's record, never `git worktree prune` (worktree-gc.ts says why); the second --force takes a locked one.
  const dropped = git(root, "worktree", "remove", "--force", "--force", dir);
  return dropped.ok ? null : `the worktree record of ${dir} is left: ${dropped.out}`;
}

/**
 * Makes one commit on `push.base` that holds `push.files`, every other file as `base` has it, and pushes it to
 * `run/<id>` on `origin`, unforced. The checkout `root` keeps its `HEAD`, index and files. The result is the new
 * commit, or `why`: a bad id, path or base, a git step that failed, or a push the remote refused, each with git's own
 * message. A push that succeeded stays `ok` when only the tidying after it failed, with a `warning`.
 */
export function pushBranchFiles(git: BranchGit, root: string, push: BranchPush): BranchPushResult {
  const { id, base, files, message } = push;
  if (!BRANCH_ID.test(id)) return { ok: false, why: `"${id}" is not a story id` };
  if (files.length === 0) return { ok: false, why: `no file to commit on ${runBranch(id)}` };
  const inside: BranchFile[] = [];
  for (const file of files) {
    const path = repoPath(root, file.path);
    if (path === null) return { ok: false, why: `${file.path} is not a file inside ${root}` };
    inside.push({ path, text: file.text });
  }
  const parent = git(root, "rev-parse", "--verify", "--quiet", `${base}^{commit}`);
  if (!parent.ok) return { ok: false, why: `${base} is no commit here${parent.out ? `: ${parent.out}` : ""}` };
  const baseSha = parent.out.trim();

  const dir = mkdtempSync(join(tmpdir(), `run-branch-${id}-`));
  const added = git(root, "worktree", "add", "--detach", "--no-checkout", dir, baseSha);
  if (!added.ok) {
    rmSync(dir, { recursive: true, force: true });
    return { ok: false, why: `git worktree add failed: ${added.out}` };
  }
  let result: BranchPushResult;
  try {
    result = commitAndPush(git, root, dir, { id, baseSha, files: inside, message });
  } catch (e) { // fallback: the failure is returned as the push's refusal, and the worktree below is still dropped
    result = { ok: false, why: `the files of ${runBranch(id)} were not written: ${(e as Error).message}` };
  }
  const left = dropWorktree(git, root, dir);
  if (left === null) return result;
  return result.ok ? { ...result, warning: left } : { ok: false, why: `${result.why}; ${left}` };
}

/**
 * The steps inside the throwaway worktree `dir`: fill its index with the base's tree, write and add the files (their
 * paths as git names them), write the tree, make the commit, and push it from `root`.
 */
function commitAndPush(git: BranchGit, root: string, dir: string, o: { id: string; baseSha: string; files: BranchFile[]; message: string }): BranchPushResult {
  const read = git(dir, "read-tree", o.baseSha);
  if (!read.ok) return { ok: false, why: `git read-tree ${o.baseSha} failed: ${read.out}` };
  for (const file of o.files) {
    const target = join(dir, file.path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, file.text);
  }
  // `-f`: a file of the branch may sit under a path the checkout ignores.
  const staged = git(dir, "add", "-f", "--", ...o.files.map((file) => file.path));
  if (!staged.ok) return { ok: false, why: `git add failed: ${staged.out}` };
  const tree = git(dir, "write-tree");
  if (!tree.ok) return { ok: false, why: `git write-tree failed: ${tree.out}` };
  const made = git(dir, "commit-tree", tree.out.trim(), "-p", o.baseSha, "-m", o.message);
  if (!made.ok) return { ok: false, why: `git commit-tree failed: ${made.out}` };
  const commit = made.out.trim();
  const pushed = git(root, "push", "origin", `${commit}:${remoteRef(o.id)}`);
  if (!pushed.ok) return { ok: false, why: `git push origin ${runBranch(o.id)} refused: ${pushed.out}` };
  return { ok: true, commit };
}

/** What `git show` says of a path its commit does not hold. */
const NO_SUCH_PATH = [/does not exist in/, /exists on disk, but not in/];

/**
 * Fetches `run/<id>` from `origin` and reads `path` (as `pushBranchFiles` takes one) at its tip. The text is as `git`
 * gives a command's output: whole from a git function that returns it untrimmed, and without its outer blank space
 * from one that trims. A branch `origin` does not have and a file the tip does not hold are each said in `missing`.
 */
export function readBranchFile(git: BranchGit, root: string, id: string, path: string): BranchRead {
  if (!BRANCH_ID.test(id)) return { ok: false, missing: null, tip: null, why: `"${id}" is not a story id` };
  const file = repoPath(root, path);
  if (file === null) return { ok: false, missing: null, tip: null, why: `${path} is not a file inside ${root}` };
  const ref = `origin/${runBranch(id)}`;
  const fetched = git(root, "fetch", "origin", runBranch(id));
  if (!fetched.ok) {
    const gone = fetched.reason === "no-such-ref";
    return { ok: false, missing: gone ? "branch" : null, tip: null, why: gone ? `origin has no ${runBranch(id)}: ${fetched.out}` : `git fetch origin ${runBranch(id)} failed: ${fetched.out}` };
  }
  const parsed = git(root, "rev-parse", "--verify", "--quiet", `${ref}^{commit}`);
  if (!parsed.ok) return { ok: false, missing: null, tip: null, why: `${ref} unread${parsed.out ? `: ${parsed.out}` : ""}` };
  const tip = parsed.out.trim();
  const shown = git(root, "show", `${tip}:${file}`);
  if (shown.ok) return { ok: true, tip, text: shown.out };
  const absent = NO_SUCH_PATH.some((re) => re.test(shown.out));
  return { ok: false, missing: absent ? "file" : null, tip, why: absent ? `${ref} has no ${file}: ${shown.out}` : `git show ${ref}:${file} failed: ${shown.out}` };
}
