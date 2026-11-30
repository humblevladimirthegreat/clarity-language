// Unit worktrees (`npm run unit-worktree -- add`, under `tmp/worktrees/` of the main checkout) and what
// they change about a check. While any exists, a wave is open: a scoped check (`verify --changed`)
// runs its tests in one shard and leaves the doc-reading tests to the phase's full verify. Inside
// one, a full build, full `npm test` or full verify refuses to start: the orchestrator runs those
// in the main checkout, after the merge. Any other git worktree does not count.
import { spawnSync } from "node:child_process";

const UNIT_WORKTREE = /[\\/]tmp[\\/]worktrees[\\/][^\\/]+[\\/]?$/;

/** Whether `git worktree list --porcelain` output names a unit worktree. */
export function hasUnitWorktree(porcelain: string): boolean {
  return porcelain.split("\n").some((line) => line.startsWith("worktree ") && UNIT_WORKTREE.test(line.trimEnd()));
}

/** Whether the repository at `root` has a unit worktree; false outside git. */
export function waveActive(root: string): boolean {
  const git = spawnSync("git", ["worktree", "list", "--porcelain"], { cwd: root, encoding: "utf8" });
  return git.status === 0 && hasUnitWorktree(git.stdout);
}

/** Whether the checkout at `root` is itself a unit worktree. */
export function inUnitWorktree(root: string): boolean {
  return UNIT_WORKTREE.test(root);
}

/**
 * Why `what` (a full build, test run or verify) may not start in the checkout at `root`, or null
 * when it may. FULL_RUN_IN_WORKTREE=1 lets a person run one in a unit worktree anyway.
 */
export function fullRunRefusal(root: string, what: string, env: NodeJS.ProcessEnv = process.env): string | null {
  if (!inUnitWorktree(root) || env.FULL_RUN_IN_WORKTREE) return null;
  return `${what} does not run in a unit worktree (${root}): check your change with \`npm run verify -- --changed\`; the orchestrator runs the full verify in the main checkout after the merge. FULL_RUN_IN_WORKTREE=1 overrides this.`;
}
