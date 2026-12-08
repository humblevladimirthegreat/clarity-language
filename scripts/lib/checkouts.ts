// The runner's two kinds of checkout, as types a plain path cannot pass for: the main checkout, where the story files,
// their state files and the cloud records live and every commit of them lands, and a run worktree, where a story's
// plan, phases and run state live on `run/<id>`. A step that writes the state takes a `MainCheckout`, so handing it a
// run worktree, or any path not marked here, fails `tsc`. Each brand is put on in this file only, by the functions
// below; the cloud's clone, which is both, gets both from `cloneCheckouts`.

/** The main checkout's root: the story files, the state files and the commits of them. */
export type MainCheckout = string & { readonly __checkout: "main" };

/** A run worktree's root (or the cloud's clone, which holds the run): the plan, the phases and the run state. */
export type RunCheckout = string & { readonly __checkout: "run" };

/** Marks `path` as the main checkout: `REPO_ROOT` at a launch, or a test's temp repo. */
export function mainCheckout(path: string): MainCheckout {
  return path as MainCheckout;
}

/** Marks `path` as a run worktree: `worktreePath`'s, or a test's. */
export function runCheckout(path: string): RunCheckout {
  return path as RunCheckout;
}

/**
 * The cloud's clone `path` as both checkouts (`cloudDeps` of run-story-deps.ts): there the run's branch is checked out
 * in the one clone, so the story files and the run state are written in the same folder.
 */
export function cloneCheckouts(path: string): { main: MainCheckout; run: RunCheckout } {
  return { main: mainCheckout(path), run: runCheckout(path) };
}
