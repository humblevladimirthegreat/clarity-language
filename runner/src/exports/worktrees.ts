/** The worktrees the runner makes beside a checkout, for a check that must know which it runs in, or build a commit of its own. No CLI. */

/** Why a full run may not start in a checkout, for the person who started it, or null when it may: a unit worktree runs scoped checks only. */
export { fullRunRefusal } from "../lib/wave-active.ts";
/** Whether a checkout is a unit worktree, one that a leaf works in. */
export { inUnitWorktree } from "../lib/wave-active.ts";
/** Whether a checkout has a unit worktree of its own open. */
export { waveActive } from "../lib/wave-active.ts";
/** How the folder name of a snapshot worktree ends, so that a list of worktrees can leave it out. */
export { SNAPSHOT_SUFFIX } from "../lib/wave-active.ts";
/** Makes a detached worktree of one commit, seeded as the project's settings say, in place of one a killed run left; gives its path. */
export { makeSnapshot } from "../lib/snapshot-worktree.ts";
/** Removes what {@link makeSnapshot} made, and does nothing when there is none. */
export { removeSnapshot } from "../lib/snapshot-worktree.ts";
/** Where {@link makeSnapshot} puts a checkout's snapshot. */
export { snapshotPath } from "../lib/snapshot-worktree.ts";
