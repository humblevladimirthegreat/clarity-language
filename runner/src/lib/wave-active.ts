// Unit worktrees (`npm run unit-worktree -- add`, under `tmp/worktrees/` of the main checkout) and what
// they change about a check. While a unit worktree of this orchestrator exists (one that shares this
// checkout's heavy lock, runner/src/lib/heavy-lock.mjs), a wave is open: a scoped check (`verify
// --changed`) runs its tests in one shard and leaves the doc-reading tests to the phase's full
// verify. Another run's units do not count. Inside a unit worktree, a full build, full `npm test` or
// full verify refuses to start: the orchestrator runs those in its own checkout, after the merge.
// Any other git worktree does not count, nor a snapshot (`<checkout>.baseline`, scripts/lib/verify-snapshot.ts),
// which builds a checkout's start baseline and so may run a heavy build.
import { cleanGit, type GitRun } from "./git-run.ts";
import { heavyLockPath } from "./heavy-lock.mjs";

const UNIT_WORKTREE = /[\\/]tmp[\\/]worktrees[\\/][^\\/]+[\\/]?$/;
/** The folder-name suffix of a checkout's snapshot worktree under `tmp/worktrees/`, which is not a unit worktree. */
export const SNAPSHOT_SUFFIX = ".baseline";
const isUnitWorktreePath = (path: string): boolean => UNIT_WORKTREE.test(path) && !path.replace(/[\\/]$/, "").endsWith(SNAPSHOT_SUFFIX);

/** The unit worktrees `git worktree list --porcelain` output names. */
export function unitWorktreePaths(porcelain: string): string[] {
  return porcelain
    .split("\n")
    .filter((line) => line.startsWith("worktree "))
    .map((line) => line.slice("worktree ".length).trimEnd())
    .filter(isUnitWorktreePath);
}

/**
 * Whether the checkout at `root` has a unit worktree of its own orchestrator (sharing its heavy lock); false outside
 * git. `run` runs git, for the worktree list and each heavy lock path.
 */
export function waveActive(root: string, run: GitRun = cleanGit.git): boolean {
  const list = run(root, "worktree", "list", "--porcelain");
  if (!list.ok) return false;
  const lock = heavyLockPath(root, process.env, run);
  return lock !== null && unitWorktreePaths(list.out).some((path) => heavyLockPath(path, process.env, run) === lock);
}

/** Whether the checkout at `root` is itself a unit worktree. */
export function inUnitWorktree(root: string): boolean {
  return isUnitWorktreePath(root);
}

/**
 * Why `what` (a full build, test run or verify) may not start in the checkout at `root`, or null
 * when it may. FULL_RUN_IN_WORKTREE=1 lets a person run one in a unit worktree anyway.
 */
export function fullRunRefusal(root: string, what: string, env: NodeJS.ProcessEnv = process.env): string | null {
  if (!inUnitWorktree(root) || env["FULL_RUN_IN_WORKTREE"]) return null;
  return `${what} does not run in a unit worktree (${root}): check your change with \`npm run verify -- --changed\`; the orchestrator runs the full verify in its own checkout after the merge. FULL_RUN_IN_WORKTREE=1 overrides this.`;
}
