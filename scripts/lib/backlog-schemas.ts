/**
 * The backlog's rules that need no file: the schemas of the parts of a story's execution state (a phase's cost, a
 * step's usage, a stop, a refill's outcome, a hold, a merge's steps) and the check on a priority value. A leaf module,
 * importing nothing of the backlog, so that `backlog.ts`, `run-queue-life.ts`, `backlog-record.ts` and
 * `backlog-commands.ts` can read it at load time without a module cycle.
 */
import { z } from "zod";

/** One phase's cost: its units, the window it used, and the conductor's model (missing on older entries). */
export const phaseCostSchema = z.strictObject({
  phase: z.string(),
  units: z.number(),
  delta: z.number(),
  model: z.string().optional(),
});

/** One step's usage of the 7-day window and its dollar cost (`StepCost`, `run-queue-state.ts`). */
export const stepCostSchema = z.strictObject({
  /**
   * The entry's name within its story's list, `<writer>-<n>` (`addSpent`, `run-queue-life.ts`): what a copy of a cloud
   * run tells the branch's entries from the store's own by. Missing on an entry no writer has added yet.
   */
  id: z.string().optional(),
  step: z.string(),
  points: z.number().nullable(),
  usd: z.number().optional(),
  shared: z.literal(true).optional(),
  exit: z.number().optional(),
  /** Set on a `retro` entry the retro gate (`retro-gate.ts`) skipped: why, as `small story, no incident` or `skipRetro`. */
  skipped: z.string().optional(),
  /** A phase step's conductor model, as resolved when the step ran. */
  model: z.string().optional(),
});

/**
 * Why the runner stopped on a story; cleared when the story goes on. `parked`: a blocking decision, which the runner
 * passes over to run the other stories until the decision is settled.
 */
export const stopSchema = z.strictObject({ reason: z.string(), at: z.string(), parked: z.boolean().optional() });

/** A refill story's outcome: when it ended (an ISO date), the stories it wrote, and how many of those it labelled `auto`. */
export const refillSchema = z.strictObject({ at: z.string(), written: z.number(), auto: z.number() });

/** Why a story waits for another: the hold a plan's footprint or its planner's `overlaps` makes, and the drift a phase finds. */
export const HOLD_WHYS = ["footprint", "overlaps", "drift"] as const;

/**
 * The story waits for story `by` to merge: its plan's footprint overlaps `by`'s on `paths` (`footprint`), or its
 * planner reported `overlaps` with those paths (`overlaps`), or the two branches' changes came to share `paths` after a
 * phase (`drift`), among `whys`; `at` is when it was held (an ISO date).
 */
export const heldSchema = <const W extends readonly [string, ...string[]]>(whys: W) => z.strictObject({ by: z.string(), paths: z.array(z.string()), why: z.enum(whys), at: z.string() });

/**
 * The last step of a merge that ended, in their order, so a resumed merge goes on from the step after it: a rebase onto
 * main whose verify is still owed (`unverified`: a resumed merge runs that verify first, with no rebase), the rebase
 * onto main with its verify done or not needed (`rebased`), the merge commit, the fold of the run state, and the
 * removal of the worktree and the branch. A rebase that main moved past again goes back from `rebased` to
 * `unverified` when its verify is owed.
 */
export const MERGE_STEPS = ["unverified", "rebased", "merged", "folded", "cleaned"] as const;

/** A priority as a file writes it: a plain decimal (`2`, `1.5`, `-1`), the only shape an epic's **Priority:** line reads. */
const PRIORITY_TEXT = /^-?\d+(?:\.\d+)?$/;

/** The problem with `priority` as a value to write, or null when it is null or a plain decimal number. */
export function priorityProblem(priority: unknown): string | null {
  if (priority === null) return null;
  return typeof priority === "number" && Number.isFinite(priority) && PRIORITY_TEXT.test(String(priority)) ? null : "priority must be a plain decimal number, such as 2 or 1.5, or null";
}
