/**
 * The store's checkout steps: the second kind of upgrade step, for a version whose raise moves or rewrites tracked
 * files on `main`. Each is keyed, as the store's own steps are (`UPGRADE_STEPS`, `backlog-store.ts`), by the version
 * it starts from, and is given the main checkout and a git runner; it may write files there and commit them. The
 * runner's startup (`prepareStore`) and `migrate --write` (`upgradeExisting`) run the steps from the stored version
 * up before the store's own upgrade, outside its transaction: a step that throws leaves the store at its old version,
 * so the next start runs the step again, and each step finds nothing to do on a tree it has already changed.
 */
import { moveEpics } from "./backlog-epic-move.ts";
import type { MainCheckout } from "./checkouts.ts";
import type { GitRun } from "./run-queue-procs.ts";

/** What a checkout step is given: the main checkout's root and the git runner it commits through. */
export type CheckoutUpgrade = { root: MainCheckout; git: GitRun };
/** The checkout steps by the version each starts from; a step returns the lines it logs, none when it did nothing. */
export type CheckoutSteps = Readonly<Record<number, (checkout: CheckoutUpgrade) => string[]>>;

/** The step from version 4: every epic out of `ready/` and `refining/` into the one folder (`backlog-epic-move.ts`). */
function epicsInOneFolder({ root, git }: CheckoutUpgrade): string[] {
  const { moved, commit } = moveEpics(git, root);
  return commit === null ? [] : [`moved ${moved.length} epic(s) into the one epic folder in commit ${commit.slice(0, 12)}`];
}

/** The checkout steps the upgrade runs. A version whose raise must change tracked files adds one here. */
export const CHECKOUT_STEPS: CheckoutSteps = { 4: epicsInOneFolder };

/**
 * Runs each checkout step of `steps` from store version `from` up to `to` (each step `n` with `from <= n < to`) on
 * `checkout`, in order, and returns the lines they log. A version with no checkout step is passed over. Throws what a
 * step throws, the steps after it not run.
 */
export function upgradeCheckout(checkout: CheckoutUpgrade, from: number, to: number, steps: CheckoutSteps = CHECKOUT_STEPS): string[] {
  const lines: string[] = [];
  for (let version = from; version < to; version++) {
    const step = steps[version];
    if (step) lines.push(...step(checkout));
  }
  return lines;
}
