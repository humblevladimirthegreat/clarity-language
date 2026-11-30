// Whether a wave of unit worktrees is open: `scripts/build.mjs` runs its tests in four shards
// (about 7.5 GB) when the machine is its own, and in one shard (4.8 GB) while unit worktrees
// exist, so the full run still fits beside their scoped checks. `npm run unit-worktree -- add`
// puts each one under `tmp/worktrees/` of the main checkout; any other worktree does not count.
import { spawnSync } from "node:child_process";

/** Whether `git worktree list --porcelain` output names a unit worktree. */
export function hasUnitWorktree(porcelain: string): boolean {
  return porcelain.split("\n").some((line) => line.startsWith("worktree ") && /[\\/]tmp[\\/]worktrees[\\/][^\\/]+$/.test(line.trimEnd()));
}

/** Whether the repository at `root` has a unit worktree; false outside git. */
export function waveActive(root: string): boolean {
  const git = spawnSync("git", ["worktree", "list", "--porcelain"], { cwd: root, encoding: "utf8" });
  return git.status === 0 && hasUnitWorktree(git.stdout);
}

/** The test shard count for a full build: TEST_SHARDS when set, else one during a wave and four outside it. */
export function buildTestShards(root: string, env: NodeJS.ProcessEnv = process.env): string {
  return env.TEST_SHARDS ?? (waveActive(root) ? "1" : "4");
}
