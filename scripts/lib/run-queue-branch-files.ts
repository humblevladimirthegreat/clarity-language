/**
 * File changes committed on a run's branch: the files a story's lifecycle step writes, deletes or moves in the run
 * worktree, in one commit of exactly those paths, so they reach `main` with the run's merge.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { GitRun } from "./run-queue-procs.ts";

/** One file change, each path relative to the repo: a file written whole, one deleted, or one moved. */
export type BranchChange =
  | { kind: "write"; path: string; content: string }
  | { kind: "delete"; path: string }
  | { kind: "move"; from: string; to: string };

/** Every repo path the changes touch, each once: a move's both ends. */
function pathsOf(changes: readonly BranchChange[]): string[] {
  return [...new Set(changes.flatMap((c) => (c.kind === "move" ? [c.from, c.to] : [c.path])))];
}

/** What a path was before the changes: its bytes on disk (null when absent) and its index entry (null when unstaged and untracked). */
type Before = { path: string; disk: Buffer | null; index: { mode: string; sha: string } | null };

/** The paths' state on disk and in the index, or git's message when the index cannot be read. */
function snapshot(git: GitRun, worktree: string, paths: readonly string[]): Before[] | string {
  const listed = git(worktree, "ls-files", "-s", "-z", "--", ...paths);
  if (!listed.ok) return listed.out.trim();
  const index = new Map<string, { mode: string; sha: string }>();
  for (const entry of listed.out.split("\0")) {
    const tab = entry.indexOf("\t");
    if (tab < 0) continue;
    const [mode, sha] = entry.slice(0, tab).trim().split(" ");
    if (mode === undefined || sha === undefined) continue;
    index.set(entry.slice(tab + 1), { mode, sha });
  }
  return paths.map((path) => {
    const file = join(worktree, path);
    return { path, disk: existsSync(file) ? readFileSync(file) : null, index: index.get(path) ?? null };
  });
}

/** Puts each path back as `before` has it, in the index and on disk. Git's messages when a step fails, else an empty list. */
function restore(git: GitRun, worktree: string, before: readonly Before[]): string[] {
  const failed: string[] = [];
  for (const b of before) {
    const put = b.index
      ? git(worktree, "update-index", "--add", "--cacheinfo", `${b.index.mode},${b.index.sha},${b.path}`)
      : git(worktree, "update-index", "--force-remove", "--", b.path);
    if (!put.ok) failed.push(put.out.trim());
    const file = join(worktree, b.path);
    if (b.disk === null) rmSync(file, { force: true });
    else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, b.disk);
    }
  }
  return failed;
}

/** Whether the index holds `path`. */
function tracked(git: GitRun, worktree: string, path: string): boolean {
  return git(worktree, "ls-files", "--error-unmatch", "--", path).ok;
}

/** Applies one change on disk and in the index. Null when done, or already there; else the message of the step that failed. */
function apply(git: GitRun, worktree: string, change: BranchChange): string | null {
  if (change.kind === "write") {
    const file = join(worktree, change.path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, change.content);
    const add = git(worktree, "add", "--", change.path);
    return add.ok ? null : add.out.trim();
  }
  if (change.kind === "delete") {
    if (tracked(git, worktree, change.path)) {
      const rm = git(worktree, "rm", "-q", "-f", "--", change.path);
      if (!rm.ok) return rm.out.trim();
    }
    // A file git never held is only on disk.
    rmSync(join(worktree, change.path), { force: true });
    return null;
  }
  const from = join(worktree, change.from);
  const to = join(worktree, change.to);
  if (existsSync(from)) {
    mkdirSync(dirname(to), { recursive: true });
    const mv = git(worktree, "mv", "--", change.from, change.to);
    return mv.ok ? null : mv.out.trim();
  }
  if (!existsSync(to)) return `cannot move ${change.from} to ${change.to}: neither file exists`;
  // Moved before: stage both ends, in case the earlier call stopped before its commit.
  const add = git(worktree, "add", "--", change.to);
  if (!add.ok) return add.out.trim();
  if (tracked(git, worktree, change.from)) {
    const rm = git(worktree, "rm", "-q", "--cached", "--", change.from);
    if (!rm.ok) return rm.out.trim();
  }
  return null;
}

/**
 * Applies `changes` in the run worktree, in order, stages exactly their paths and commits those paths with `message`.
 * Null when it committed, or when there was nothing to commit: the changes were already there, so a resumed step can
 * call it again. When a step fails, the paths go back to what they were, on disk and in the index, and git's message
 * is returned.
 */
export function commitChanges(git: GitRun, worktree: string, changes: readonly BranchChange[], message: string): string | null {
  const paths = pathsOf(changes);
  if (!paths.length) return null;
  const before = snapshot(git, worktree, paths);
  if (typeof before === "string") return before;
  const fail = (why: string): string => [why, ...restore(git, worktree, before).map((m) => `putting the paths back failed: ${m}`)].join("\n");
  for (const change of changes) {
    const failed = apply(git, worktree, change);
    if (failed !== null) return fail(failed);
  }
  // Only the paths that now differ from HEAD: `git commit -- PATH` fails on a path git no longer knows, as a deleted one is on a second call.
  // Without `--no-renames` a move would list its new path alone, and the old one would stay staged and uncommitted.
  const staged = git(worktree, "diff", "--cached", "--name-only", "--no-renames", "-z", "HEAD", "--", ...paths);
  if (!staged.ok) return fail(staged.out.trim());
  const changed = staged.out.split("\0").filter((p) => p.trim() !== "").map((p) => p.trim());
  if (!changed.length) return null;
  const commit = git(worktree, "commit", "-m", message, "--", ...changed);
  if (!commit.ok && !/nothing (added )?to commit|no changes added to commit/.test(commit.out)) return fail(commit.out.trim());
  return null;
}
