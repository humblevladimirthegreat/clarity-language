/**
 * The backlog's rules that need no file: the schemas of a story's state file (`<id>.state.json`) and the check on a
 * priority value. A leaf module, importing nothing of the backlog, so that `backlog.ts`, `run-queue-life.ts`,
 * `backlog-record.ts` and `backlog-commands.ts` can read it at load time without a module cycle.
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
  step: z.string(),
  points: z.number().nullable(),
  usd: z.number().optional(),
  shared: z.literal(true).optional(),
  exit: z.number().optional(),
  /** Set on a `retro` entry the retro gate (`retro-gate.ts`) skipped: why, as `small story, no incident` or `skipRetro`. */
  skipped: z.string().optional(),
  /** A phase step's conductor model (`setSpentModel`, `run-queue-life.ts`). */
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

/**
 * A story's execution state, `<id>.state.json`, every field optional: what any status may hold. `lifeSchema`
 * (`run-queue-life.ts`) says which status holds which.
 */
export const stateFileSchema = z.strictObject({
  /** Phase names as the plan gives them, set when the plan passes the plan check. */
  phases: z.array(z.string()).optional(),
  /** The next phase to run, and whether it was started before (`--rest`). */
  phase: z.string().optional(),
  rest: z.boolean().optional(),
  /** Set when the plan was trimmed once to fit the window, so a second miss stops instead. */
  trimmed: z.boolean().optional(),
  /** Set when the planner called the story small and its plan is one phase with no carryover: it runs with no plan budget check. */
  small: z.boolean().optional(),
  costs: z.array(phaseCostSchema).optional(),
  /**
   * The phases this story has finished, by the names the plan gives them, so a phase the conductor did not fold away
   * is never run again: each phase whose report said `DONE`, and a phase the plan no longer lists once the runner
   * moves past it.
   */
  finished: z.array(z.string()).optional(),
  merge: z.enum(MERGE_STEPS).optional(),
  /** Every step's usage, in the order the steps ran. */
  spent: z.array(stepCostSchema).optional(),
  /** Every claude session the story started. */
  sessions: z.array(z.string()).optional(),
  stop: stopSchema.optional(),
  /** How many stops the runner recorded for the story, a cleared one too: a stop is an incident the retro gate reads. */
  stops: z.number().optional(),
  /** The id of the carryover story the planner handed back, when it handed one back. */
  carryover: z.string().optional(),
  refill: refillSchema.optional(),
  held: heldSchema(HOLD_WHYS).optional(),
  /**
   * When the runner first took the story up (an ISO time, unique among the stories under way): the order of the
   * stories under way, kept across a reload and `--resume`, so a hold points to a story taken up earlier.
   */
  takenUp: z.string().optional(),
  /** The story's own runner log lines from a cloud run, the last 200, so the landing can show them. */
  cloudLog: z.array(z.string()).optional(),
});

/** A priority as a file writes it: a plain decimal (`2`, `1.5`, `-1`), the only shape an epic's **Priority:** line reads. */
const PRIORITY_TEXT = /^-?\d+(?:\.\d+)?$/;

/** The problem with `priority` as a value to write, or null when it is null or a plain decimal number. */
export function priorityProblem(priority: unknown): string | null {
  if (priority === null) return null;
  return typeof priority === "number" && Number.isFinite(priority) && PRIORITY_TEXT.test(String(priority)) ? null : "priority must be a plain decimal number, such as 2 or 1.5, or null";
}
