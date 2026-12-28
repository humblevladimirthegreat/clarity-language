/**
 * A throwaway worktree of one commit, seeded as a run worktree is (`seed-worktree.ts`), for a check that must run on
 * another commit than the checkout's: the gate's run of a failed check on the main branch, and a project's own checks.
 */
import { mkdirSync, rmSync } from "node:fs";
import { basename, dirname, join } from "node:path";

import { cleanGit, endTrimmed, type GitRun } from "./git-run.ts";
import { mainCheckoutRoot } from "./heavy-lock.mjs";
import { seedWorktree } from "./seed-worktree.ts";
import { SNAPSHOT_SUFFIX } from "./wave-active.ts";

/**
 * The snapshot worktree of the checkout at `root`: `tmp/worktrees/<checkout folder><suffix>` of the main checkout, by
 * default `<checkout folder>.baseline`. A suffix ends in `.baseline` (SNAPSHOT_SUFFIX), so no snapshot is a unit worktree.
 */
export function snapshotPath(root: string, git: GitRun = cleanGit.gitRaw, suffix: string = SNAPSHOT_SUFFIX): string {
  // mainCheckoutRoot reads a path whole, and `git` (cleanGit.gitRaw) gives stdout with its last newline.
  return join(mainCheckoutRoot(root, endTrimmed(git)) ?? root, "tmp", "worktrees", `${basename(root)}${suffix}`);
}

/** Removes the checkout's snapshot worktree of `suffix` (snapshotPath), and git's entry for it, if either is there. */
export function removeSnapshot(root: string, git: GitRun = cleanGit.gitRaw, suffix: string = SNAPSHOT_SUFFIX): void {
  const path = snapshotPath(root, git, suffix);
  const remove = () => git(root, "worktree", "remove", "--force", "--force", path);
  const removed = remove();
  rmSync(path, { recursive: true, force: true });
  if (removed.ok) return;
  // Best-effort cleanup: git refuses when no snapshot is there, or when its folder is damaged. With the folder gone it
  // drops the entry alone, and never another worktree's, as `git worktree prune` would (worktree-gc.ts says why).
  void remove();
}

/** Makes the checkout's snapshot worktree of `suffix` (snapshotPath) of commit `head`, seeded; first removes one a killed run left behind. */
export function makeSnapshot(root: string, head: string, git: GitRun = cleanGit.gitRaw, suffix: string = SNAPSHOT_SUFFIX): string {
  removeSnapshot(root, git, suffix);
  const path = snapshotPath(root, git, suffix);
  mkdirSync(dirname(path), { recursive: true });
  if (!git(root, "worktree", "add", "--quiet", "--detach", path, head).ok) throw new Error(`git worktree add ${path} ${head} failed in ${root}`);
  seedWorktree(root, path);
  return path;
}
