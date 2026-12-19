/**
 * The backlog's rules that need no file: the schemas of the parts of a story's execution state (a phase's cost, a
 * step's usage and the steps it may name, a merge's changes, a stop, a park, a refill's outcome, a hold, a merge's steps, the end's journal, a reload owed) and the check on a priority value. A leaf module,
 * importing nothing of the backlog, so that `backlog.ts`, `run-queue-life.ts`, `backlog-record.ts` and
 * `backlog-commands.ts` can read it at load time without a module cycle.
 */
import { z } from "zod";
import { kindLinesSchema } from "./full-runs-line.ts";
import { type EpicFile, epicFile, type PhaseName, phaseName, type StoryId, storyId } from "./plan-paths.ts";
import { isSpentStep, OLD_STEPS, PHASE_TEXT, type SpentStep } from "./story-stage.ts";

/**
 * A phase as a story's record holds it in `phase`, `phases`, `finished`, a cost's `phase` and a park's: its number, `2`,
 * read as a `PhaseName`. An older runner's `P2` (a store before version 6, a cloud branch's state file) is read as `2`.
 */
export const phaseNameSchema = z
  .string()
  .regex(new RegExp(`^P?${PHASE_TEXT}$`), "a phase name is its number, such as 2")
  .transform((name) => phaseName(name));

/** `make(text)`, or a parse issue with the message `make` threw. */
function branded<T>(make: (text: string) => T, text: string, ctx: z.RefinementCtx): T {
  try {
    return make(text);
    // fallback: text `make` refuses is input, reported as a parse issue with its message
  } catch (e) {
    ctx.addIssue({ code: "custom", message: e instanceof Error ? e.message : String(e) });
    return z.NEVER;
  }
}

/** Text `storyId` takes: a story's id as a command names it. The command keeps the text; the store's key is the brand. */
export const storyIdText = z
  .string()
  .min(1)
  .superRefine((id, ctx): void => void branded<StoryId>(storyId, id, ctx));

/** Text `epicFile` takes as it is: an epic's file name, with `.md`, as a command names it. */
export const epicFileText = z
  .string()
  .regex(/\.md$/, "an epic file name ends in .md")
  .superRefine((file, ctx): void => void branded<EpicFile>(epicFile, file, ctx));

export { FIXED_STEPS, isSpentStep, OLD_STEPS, type OldStep, type SpentStep, type StoredStep } from "./story-stage.ts";

/** Phase `phase`'s step, `phase 2`, or its handoff fix's, `phase 2 fix`. */
export function phaseStep(phase: PhaseName, fix = false): SpentStep {
  return (fix ? `phase ${phase} fix` : `phase ${phase}`) as SpentStep;
}

/** The rebase before phase `phase`, `rebase before phase 2`, or before the rest of it once the user decided, with `decisions`. */
export function rebaseStep(phase: PhaseName, decisions = false): SpentStep {
  return (decisions ? `rebase before phase ${phase}, the user's decisions` : `rebase before phase ${phase}`) as SpentStep;
}

/** A step as a writer names it: only one the runner writes today (`SpentStep`); any other is refused. */
export const spentStepSchema = z.string().refine(isSpentStep, { error: (i) => `not a step the runner writes: ${JSON.stringify(i.input)}` }).transform((step) => step as SpentStep);

/** A step as a stored entry names it: one the runner writes, or an older planner's (`OLD_STEPS`). */
const storedStepSchema = z.union([spentStepSchema, z.enum(OLD_STEPS)]);

/**
 * One phase's cost: its units, the window points it used (missing when its readings straddled a reset), its dollars
 * (missing on older entries), and the phase owner's model (an older entry's conductor's; missing on older entries).
 */
export const phaseCostSchema = z.strictObject({
  phase: phaseNameSchema,
  units: z.number(),
  delta: z.number().optional(),
  usd: z.number().optional(),
  model: z.string().optional(),
});

/** One usage reading on a step: the 7-day window's used share and its reset time (`StepReading`, `run-queue-state.ts`). */
export const stepReadingSchema = z.strictObject({ used: z.number(), resets_at: z.string().nullable() });

/** One step's usage of the 7-day window and its dollar cost (`StepCost`, `run-queue-state.ts`). */
export const stepCostSchema = z.strictObject({
  /**
   * The entry's name within its story's list, `<writer>-<n>` (`addSpent`, `run-queue-life.ts`): what a copy of a cloud
   * run tells the branch's entries from the store's own by. Missing on an entry no writer has added yet.
   */
  id: z.string().optional(),
  step: spentStepSchema,
  /** The step's window points; missing on an entry that keeps only its readings. */
  points: z.number().nullable().optional(),
  /** The readings before and after the step, each missing when it failed or on an older entry. */
  before: stepReadingSchema.optional(),
  after: stepReadingSchema.optional(),
  usd: z.number().optional(),
  /** The step's dollars by cell, `<family>/<transport>` (`calculated-points.ts`); missing on an entry written before cells were kept. */
  cells: z.record(z.string(), z.number()).optional(),
  shared: z.literal(true).optional(),
  exit: z.number().optional(),
  /** Set on a `retro` entry the retro gate (`retro-gate.ts`) skipped: why, as `one phase, no incident` (an older entry's `small story, no incident`) or `skipRetro`. */
  skipped: z.string().optional(),
  /** Set on an entry a session build wrote (`run-story --session`): its sessions' span, which may hold conversation that is not the build. */
  sessionBuild: z.literal(true).optional(),
  /** The step agent's model as resolved when the step ran: the phase owner's on a phase (an older entry's conductor's), an older planner's on planning and a trim. */
  model: z.string().optional(),
  /** Set on a phase owner's or a fix's entry when the step ended partway, with no report, because its driver was lost or a pause now or a lowering of `parallel` with `now` ended it (`StepCost.interrupted`, `run-queue-state.ts`). */
  interrupted: z.literal(true).optional(),
});

/** A `spent` entry as a story's record holds it: its step may be an older planner's too (`OLD_STEPS`). */
export const storedStepCostSchema = stepCostSchema.extend({ step: storedStepSchema });

/**
 * What a story's merge changed on `main` (`mergeChanges`, `git-line-stats.ts`), as a run line counts a session's: the
 * merge commit against its first parent, so lines a rebase brought in from `main` never count, by `countDiff` and by
 * kind (`lineKinds`), and `commits`, those the merge brought in (`<merge>^1..<merge>^2`).
 */
export const mergeChangesSchema = z.strictObject({
  files_changed: z.number(),
  lines_added: z.number(),
  lines_removed: z.number(),
  lines_modified: z.number(),
  commits: z.number(),
  lines: z.record(z.string(), kindLinesSchema),
});
export type MergeChanges = z.infer<typeof mergeChangesSchema>;

/** Why the runner stopped on a story; cleared when the story goes on. */
export const stopSchema = z.strictObject({ reason: z.string(), at: z.string() });

/** How sure a write-up is of its recommendation, when it names one. */
export const CONFIDENCES = ["high", "medium", "low"] as const;

/**
 * What a change of a story's `size` holds (`backlog-resize.ts`): the old size (null when the file had none) and the
 * new one, the reason, the finished story whose run it follows (`--after`) with that story's size and the phases it
 * ran, and the phase of the story's own run it was made in (null outside it; phase 1's is the map forecast). The
 * `resize` command and a record's `sizes` entry share it.
 */
export const resizeShape = {
  from: z.number().int().min(1).nullable(),
  to: z.number().int().min(1),
  reason: z.string().trim().min(1),
  after: z.strictObject({ id: storyIdText, size: z.number().int().min(1).nullable(), phases: z.number().int().min(0).nullable() }).nullable(),
  phase: phaseNameSchema.nullable(),
};

/** The user's answer to a decision: its text, whether it accepts the recommendation, and when it was given (an ISO time). */
export const answerSchema = z.strictObject({ text: z.string(), accepted: z.boolean(), at: z.string() });

/**
 * One decision a park waits on: its number within the park (from 1), its Markdown as written, the recommendation and
 * its confidence when the write-up names them (else null), and the answer once given.
 */
export const decisionSchema = z.strictObject({
  n: z.number().int().min(1),
  text: z.string(),
  recommendation: z.string().nullable(),
  confidence: z.enum(CONFIDENCES).nullable(),
  answer: answerSchema.optional(),
});

/** What raised a park: a phase (`PARKED`, an older `BLOCKED`, or the phase cap), or an older story's planner. */
export const PARK_BYS = ["planner", "phase"] as const;

/**
 * A story or an epic waiting on the user's decisions: when it was parked (an ISO time), what raised it, the phase that
 * returned `BLOCKED` when a phase did, its decisions, and when the last of them was answered (`lifted`).
 */
export const parkSchema = z.strictObject({
  at: z.string(),
  by: z.enum(PARK_BYS),
  phase: phaseNameSchema.optional(),
  decisions: z.array(decisionSchema).min(1),
  lifted: z.string().optional(),
});
export type Park = z.infer<typeof parkSchema>;
export type Decision = z.infer<typeof decisionSchema>;
export type Answer = z.infer<typeof answerSchema>;

/** A park as it is set: no decision answered yet, so not lifted. */
export const newParkSchema = parkSchema.omit({ lifted: true }).extend({ decisions: z.array(decisionSchema.omit({ answer: true })).min(1) });
export type NewPark = z.infer<typeof newParkSchema>;

/** A refill story's outcome: when it ended (an ISO date), the stories it wrote, and how many of those it labelled `auto`. */
export const refillSchema = z.strictObject({ at: z.string(), written: z.number(), auto: z.number() });

/** Why an older runner held a story for another: its handoff's footprint (an older planner's `overlaps`), or the drift a phase found. The runner now lifts any hold it meets (`queues.md#footprints`). */
export const HOLD_WHYS = ["footprint", "overlaps", "drift"] as const;

/**
 * The story waits for story `by` to merge: its handoff's footprint overlaps `by`'s on `paths` (`footprint`), or an
 * older story's planner reported `overlaps` with those paths (`overlaps`), or the two branches' changes came to share `paths` after a
 * phase (`drift`), among `whys`; `at` is when it was held (an ISO date).
 */
export const heldSchema = <const W extends readonly [string, ...string[]]>(whys: W) => z.strictObject({ by: z.string(), paths: z.array(z.string()), why: z.enum(whys), at: z.string() });

/** The steps of the end of a story, in their order: what a finishing story's journal entry (`end`) names as about to run. */
export const JOURNAL_STEPS = ["audit", "retro", "optimize", "rebase", "verify", "merge", "fold", "cleanup"] as const;
export type JournalStep = (typeof JOURNAL_STEPS)[number];

/**
 * A journal entry, written before a step's side effects: the step about to run, among `steps`, the commit ids of
 * `main` and of the branch tip when it began, and when (an ISO time). A resume reads what was being attempted from it.
 */
export const journalEntrySchema = <const S extends readonly [string, ...string[]]>(steps: S) => z.strictObject({ step: z.enum(steps), main: z.string(), tip: z.string(), at: z.string() });
export type JournalEntry = z.infer<ReturnType<typeof journalEntrySchema<typeof JOURNAL_STEPS>>>;


/** A priority as a file writes it: a plain decimal (`2`, `1.5`, `-1`), the only shape an epic's **Priority:** line reads. */
const PRIORITY_TEXT = /^-?\d+(?:\.\d+)?$/;

/** The problem with `priority` as a value to write, or null when it is null or a plain decimal number. */
export function priorityProblem(priority: unknown): string | null {
  if (priority === null) return null;
  return typeof priority === "number" && Number.isFinite(priority) && PRIORITY_TEXT.test(String(priority)) ? null : "priority must be a plain decimal number, such as 2 or 1.5, or null";
}
