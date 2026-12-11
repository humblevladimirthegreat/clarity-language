/**
 * The backlog's rules that need no file: the schemas of the parts of a story's execution state (a phase's cost, a
 * step's usage and the steps it may name, a stop, a park, a refill's outcome, a hold, a merge's steps, the end's journal, a reload owed) and the check on a priority value. A leaf module,
 * importing nothing of the backlog, so that `backlog.ts`, `run-queue-life.ts`, `backlog-record.ts` and
 * `backlog-commands.ts` can read it at load time without a module cycle.
 */
import { z } from "zod";
import { type PhaseName, phaseName } from "./plan-paths.ts";

/** A phase name as a record holds it: its number, `2` (a letter after it kept, `2a`). */
const PHASE_TEXT = "\\d+[a-z]?";

/**
 * A phase as a story's record holds it in `phase`, `phases`, `finished`, a cost's `phase` and a park's: its number, `2`,
 * read as a `PhaseName`. An older runner's `P2` (a store before version 6, a cloud branch's state file) is read as `2`.
 */
export const phaseNameSchema = z
  .string()
  .regex(new RegExp(`^P?${PHASE_TEXT}$`), "a phase name is its number, such as 2")
  .transform((name) => phaseName(name));

/** The steps of a story's `spent` that name no phase: the rebase of the merge, the rebase after a hold, the audit, the retro, the optimize. */
export const FIXED_STEPS = ["rebase", "rebase after the hold", "audit", "retro", "optimize"] as const;

/** A phase name's text inside a step, `2` or `2a`: the type's view of a `PhaseName`, so a step can be written as a literal. */
type PhaseText = `${number}` | `${number}${"a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m" | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z"}`;

/**
 * Every step the runner writes to a story's `spent`: a fixed step (`FIXED_STEPS`), a phase, its one handoff fix, and the
 * rebase before a phase or before the rest of a parked phase. Made from a `PhaseName` by `phaseStep` and `rebaseStep`;
 * `spentStepSchema` checks the phase's text exactly, where the type takes any number.
 */
export type SpentStep =
  | (typeof FIXED_STEPS)[number]
  | `phase ${PhaseText}`
  | `phase ${PhaseText} fix`
  | `rebase before phase ${PhaseText}`
  | `rebase before phase ${PhaseText}, the user's decisions`;

/** The steps an older runner's planner wrote, which no writer writes now: read on an older entry, refused on a new one. */
export const OLD_STEPS = ["planning", "plan check", "trim"] as const;
export type OldStep = (typeof OLD_STEPS)[number];

/** A step a stored `spent` entry may name: one the runner writes, or an older planner's. */
export type StoredStep = SpentStep | OldStep;

const PHASE_STEP = new RegExp(`^(?:phase ${PHASE_TEXT}(?: fix)?|rebase before phase ${PHASE_TEXT}(?:, the user's decisions)?)$`);

/** Whether `step` is one the runner writes (`SpentStep`). */
export function isSpentStep(step: string): step is SpentStep {
  return (FIXED_STEPS as readonly string[]).includes(step) || PHASE_STEP.test(step);
}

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
const stepReadingSchema = z.strictObject({ used: z.number(), resets_at: z.string().nullable() });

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
  shared: z.literal(true).optional(),
  exit: z.number().optional(),
  /** Set on a `retro` entry the retro gate (`retro-gate.ts`) skipped: why, as `one phase, no incident` (an older entry's `small story, no incident`) or `skipRetro`. */
  skipped: z.string().optional(),
  /** The step agent's model as resolved when the step ran: the phase owner's on a phase (an older entry's conductor's), an older planner's on planning and a trim. */
  model: z.string().optional(),
});

/** A `spent` entry as a story's record holds it: its step may be an older planner's too (`OLD_STEPS`). */
export const storedStepCostSchema = stepCostSchema.extend({ step: storedStepSchema });

/** Why the runner stopped on a story; cleared when the story goes on. */
export const stopSchema = z.strictObject({ reason: z.string(), at: z.string() });

/** How sure a write-up is of its recommendation, when it names one. */
export const CONFIDENCES = ["high", "medium", "low"] as const;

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

/** Why a story waits for another: the hold its handoff's footprint makes (an older planner's `overlaps`), and the drift a phase finds. */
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

/** A reload of the runner's code owed after a merge changed it: why, and since when (an ISO time). */
export const reloadOwedSchema = z.strictObject({ why: z.string(), at: z.string() });
export type ReloadOwed = z.infer<typeof reloadOwedSchema>;

/** A priority as a file writes it: a plain decimal (`2`, `1.5`, `-1`), the only shape an epic's **Priority:** line reads. */
const PRIORITY_TEXT = /^-?\d+(?:\.\d+)?$/;

/** The problem with `priority` as a value to write, or null when it is null or a plain decimal number. */
export function priorityProblem(priority: unknown): string | null {
  if (priority === null) return null;
  return typeof priority === "number" && Number.isFinite(priority) && PRIORITY_TEXT.test(String(priority)) ? null : "priority must be a plain decimal number, such as 2 or 1.5, or null";
}
