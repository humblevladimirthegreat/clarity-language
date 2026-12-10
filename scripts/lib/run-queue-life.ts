/**
 * A story's run as one value, and its lifecycle as a type per status (`queues.md`). A run is a story's file but its
 * status (`spec`) with its record's lifecycle (`life`); `parseRun` checks one through one zod schema, and `saveParts`
 * splits its lifecycle into the status and the rest, for the callers that read the two apart. `Life` is `z.infer` of
 * `lifeSchema`, a variant per status that holds only the fields that status may have, so a step that changes a run is
 * a function from the variants it is defined on to the next one (`toPlanned`, `holdFor`, ...), and a caller narrows
 * first. Rules a type cannot state are the schemas' `superRefine` (one story) and `backlogProblems` (across stories).
 * The store that writes runs is `run-queue-store.ts`. This module imports only types from `backlog.ts` and
 * `run-queue-state.ts`, so `backlog.ts` can reach the store seam without a load-time cycle.
 */
import { relative } from "node:path";
import { z } from "zod";

import { assertNever } from "./assert-never.ts";
import type { Story, StoryState, StoryStatus } from "./backlog.ts";
import {
  type Answer,
  heldSchema,
  HOLD_WHYS,
  type JournalEntry,
  journalEntrySchema,
  JOURNAL_STEPS,
  MERGE_STEPS,
  type NewPark,
  type Park,
  parkSchema,
  phaseCostSchema,
  refillSchema,
  type ReloadOwed,
  reloadOwedSchema,
  stepCostSchema,
  stopSchema,
} from "./backlog-schemas.ts";
import { storyFile, storyStateFile } from "./plan-paths.ts";
import type { PhaseCost, RunPhase, StepCost } from "./run-queue-state.ts";

type Refill = z.infer<typeof refillSchema>;

// ---------------------------------------------------------------------------
// The lifecycle

export { MERGE_STEPS };
/** A step of a merge, as a `finishing` run's `merge` records the last one that ended, in `MERGE_STEPS`' order. */
export type MergeStep = (typeof MERGE_STEPS)[number];

/**
 * How far a merge has come: 0 before its first step ended, else one more than the place in `MERGE_STEPS` of `step`,
 * the last that ended, so a resumed merge goes on from the step after it. `unverified`, a rebase whose verify is
 * owed, comes before `rebased`.
 */
export function mergeProgress(step: MergeStep | undefined): number {
  switch (step) {
    case undefined:
      return 0;
    case "unverified":
      return 1;
    case "rebased":
      return 2;
    case "merged":
      return 3;
    case "folded":
      return 4;
    case "cleaned":
      return 5;
    default:
      return assertNever(step, "merge step");
  }
}

/**
 * What every status keeps from the story's history: the steps' usage, the claude sessions, when it was taken up, how
 * many stops were recorded, and the carryover story the planner handed back.
 */
const history = {
  spent: z.array(stepCostSchema).optional(),
  sessions: z.array(z.string()).optional(),
  takenUp: z.string().optional(),
  stops: z.number().optional(),
  carryover: z.string().optional(),
};

/** A hold made at planning, which a story keeps until it lifts, into its merge: never a drift hold. */
const planHeld = heldSchema(["footprint", "overlaps"]).optional();

/** Not planned yet. A stop, a park, or a hold the footprint check made before the plan was accepted, may be on it. */
const todoSchema = z.strictObject({ status: z.literal("todo"), ...history, stop: stopSchema.optional(), park: parkSchema.optional(), held: planHeld });

/** Planned, not started: its phases and the first to run; trimmed once when the plan budget check cut it. */
const plannedSchema = z.strictObject({
  status: z.literal("planned"),
  ...history,
  phases: z.array(z.string()),
  phase: z.string(),
  rest: z.boolean().optional(),
  small: z.boolean().optional(),
  trimmed: z.boolean().optional(),
  stop: stopSchema.optional(),
  park: parkSchema.optional(),
  held: planHeld,
});

/** Its phases under way: the phase to run, whether it was started before (`rest`), and the phases finished. */
const runningSchema = z.strictObject({
  status: z.literal("running"),
  ...history,
  phases: z.array(z.string()),
  phase: z.string(),
  rest: z.boolean().default(false),
  finished: z.array(z.string()).default([]),
  small: z.boolean().optional(),
  trimmed: z.boolean().optional(),
  costs: z.array(phaseCostSchema).optional(),
  refill: refillSchema.optional(),
  stop: stopSchema.optional(),
  park: parkSchema.optional(),
  held: heldSchema(HOLD_WHYS).optional(),
});

/**
 * Its phases done, the merge under way: `merge` is the last of its steps that ended, and `end` the journal's entry for
 * the step of the end about to run. The phase fields stay from the run until the merge ends. A drift hold is lifted
 * before the merge, so only a planning hold may be on it. `reloadOwed` once a merge owes the runner a reload.
 */
const finishingSchema = z.strictObject({
  status: z.literal("finishing"),
  ...history,
  phases: z.array(z.string()).optional(),
  phase: z.string().optional(),
  rest: z.boolean().optional(),
  finished: z.array(z.string()).optional(),
  small: z.boolean().optional(),
  trimmed: z.boolean().optional(),
  costs: z.array(phaseCostSchema).optional(),
  refill: refillSchema.optional(),
  merge: z.enum(MERGE_STEPS).optional(),
  end: journalEntrySchema(JOURNAL_STEPS).optional(),
  reloadOwed: reloadOwedSchema.optional(),
  stop: stopSchema.optional(),
  park: parkSchema.optional(),
  held: planHeld,
});

/**
 * Merged: the history refinement and the forecasts read, and a reload its merge owes until the runner reloads. No
 * phase, merge step, journal entry, stop, park or hold is left on it.
 */
const doneSchema = z.strictObject({
  status: z.literal("done"),
  ...history,
  phases: z.array(z.string()).optional(),
  finished: z.array(z.string()).optional(),
  small: z.boolean().optional(),
  trimmed: z.boolean().optional(),
  costs: z.array(phaseCostSchema).optional(),
  refill: refillSchema.optional(),
  reloadOwed: reloadOwedSchema.optional(),
});

/**
 * A story's lifecycle, a variant per status. A stop and a hold occur together only as a stop recorded while the story
 * was held: the hold's date is not after the stop's.
 */
export const lifeSchema = z.discriminatedUnion("status", [todoSchema, plannedSchema, runningSchema, finishingSchema, doneSchema]).superRefine((life, ctx) => {
  if (life.status === "done" || !life.stop || !life.held) return;
  if (life.held.at > life.stop.at.slice(0, 10)) ctx.addIssue({ code: "custom", path: ["held"], message: `held on ${life.held.at}, after the stop recorded at ${life.stop.at}: a stopped story is not held` });
});

export type Life = z.infer<typeof lifeSchema>;
export type Todo = Extract<Life, { status: "todo" }>;
export type Planned = Extract<Life, { status: "planned" }>;
export type Running = Extract<Life, { status: "running" }>;
export type Finishing = Extract<Life, { status: "finishing" }>;
export type Done = Extract<Life, { status: "done" }>;
/** The variants a story may be held, stopped or parked in: every one but `done`. */
export type Open = Todo | Planned | Running | Finishing;

/** A story file's frontmatter and body without its status, which is the run's `life.status`. */
export type StorySpec = { [K in keyof Story as K extends "status" ? never : K]: Story[K] };

/** A story's run: its id, its story file but the status (`spec`), and its lifecycle (`life`). */
export type StoryRun<L extends Life = Life> = { id: string; spec: StorySpec; life: L };

/** A run's whole value, checked: its life, and a hold that never names the story itself. */
const runSchema = z
  .strictObject({ id: z.string(), spec: z.custom<StorySpec>((v) => typeof v === "object" && v !== null), life: lifeSchema })
  .superRefine((run, ctx) => {
    if (run.life.status !== "done" && run.life.held?.by === run.id) ctx.addIssue({ code: "custom", path: ["life", "held", "by"], message: `${run.id} is held for itself` });
  });

// ---------------------------------------------------------------------------
// Loading and saving

/** Why a run did not load or save: the file at fault, relative to the checkout, and zod's issues as `path: message`. */
export type RunProblem = { file: string; issues: string[] };

export type RunResult = { ok: true; run: StoryRun } | { ok: false; problem: RunProblem };

/** A run that did not parse, or a change the store refused, as an Error naming the file and the issue paths. */
export class RunError extends Error {
  readonly file: string;
  readonly issues: string[];
  constructor(problem: RunProblem) {
    super(`${problem.file}: ${problem.issues.join("; ")}`);
    this.name = "RunError";
    this.file = problem.file;
    this.issues = problem.issues;
  }
}

/**
 * Parses `value` as story `id`'s run. An issue under `life.status` is the story file's, every other one the state
 * file's, named by its path in that file.
 */
export function parseRun(root: string, id: string, value: unknown): RunResult {
  const parsed = runSchema.safeParse(value);
  if (parsed.success) return { ok: true, run: parsed.data };
  const issues = parsed.error.issues;
  const ofStory = issues.some((i) => i.path[0] === "life" && i.path[1] === "status") || issues.some((i) => i.path[0] !== "life");
  const file = relative(root, ofStory ? storyFile(root, id) : storyStateFile(root, id));
  return { ok: false, problem: { file, issues: issues.map((i) => `${(i.path[0] === "life" ? i.path.slice(1) : i.path).join(".") || "(root)"}: ${i.message}`) } };
}

/** A run's lifecycle split in two: its status, and every other field as one object. */
export function saveParts(run: StoryRun): { status: StoryStatus; state: StoryState } {
  const { status, ...state } = run.life;
  return { status, state };
}

// ---------------------------------------------------------------------------
// Narrowing and reading

/** Whether `run` is in one of `statuses`' variants. */
function is<S extends Life["status"]>(run: StoryRun, ...statuses: S[]): run is StoryRun<Extract<Life, { status: S }>> {
  return (statuses as string[]).includes(run.life.status);
}

/** `run` as one of `statuses`' variants; throws naming the story when it is in another, a step taken out of order. */
export function narrow<S extends Life["status"]>(run: StoryRun, ...statuses: S[]): StoryRun<Extract<Life, { status: S }>> {
  if (!is(run, ...statuses)) throw new Error(`${run.id} is ${run.life.status}, not ${statuses.join(" or ")}`);
  return run;
}

/** `run` as an open story, one a hold, a stop, a park or `takenUp` may be set on; throws when it is done. */
export function asOpen(run: StoryRun): StoryRun<Open> {
  return narrow(run, "todo", "planned", "running", "finishing");
}

/** The stop on `life`; none on a done story. */
export function stopOf(life: Life): Open["stop"] {
  return life.status === "done" ? undefined : life.stop;
}

/** The park on `life`; none on a done story. */
export function parkOf(life: Life): Open["park"] {
  return life.status === "done" ? undefined : life.park;
}

/** The hold on `life`; none on a done story. */
export function heldOf(life: Life): Open["held"] {
  return life.status === "done" ? undefined : life.held;
}

/** The phase `life` runs next, or ran last while it merges; none before it is planned or once it is done. */
export function phaseOf(life: Life): string | undefined {
  return life.status === "todo" || life.status === "done" ? undefined : life.phase;
}

/** The phases `life` finished; none before it runs. */
export function finishedOf(life: Life): string[] {
  return life.status === "todo" || life.status === "planned" ? [] : (life.finished ?? []);
}

/** Story `run` as a `Story`: its spec with its status. */
export function storyOf(run: StoryRun): Story {
  return { ...run.spec, status: run.life.status } as Story;
}

// ---------------------------------------------------------------------------
// Transitions

function withLife<L extends Life>(run: { id: string; spec: StorySpec }, life: L): StoryRun<L> {
  return { id: run.id, spec: run.spec, life };
}

/** `value` without its keys set to undefined. */
function defined<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;
}

/**
 * A todo story planned, or a planned one planned again (a recheck, a trim): its phases, the first to run as a fresh
 * phase, and whether the plan is a small one. Its history, stop, park and hold stay, and a plan trimmed before stays trimmed.
 * `carryover`, the id of the carryover story the planner handed back, is recorded; a replan that hands nothing back
 * keeps the one recorded before.
 */
export function toPlanned(run: StoryRun<Todo | Planned>, plan: { phases: string[]; small: boolean; carryover?: string | undefined }): StoryRun<Planned> {
  const first = plan.phases[0];
  if (first === undefined) throw new Error(`${run.id}: a plan with no phase`);
  const { spent, sessions, takenUp, stops, stop, park, held } = run.life;
  const carryover = plan.carryover ?? run.life.carryover;
  const trimmed = run.life.status === "planned" ? run.life.trimmed : undefined;
  const kept = defined({ spent, sessions, takenUp, stops, carryover, stop, park, held, trimmed });
  return withLife(run, { ...kept, status: "planned", phases: [...plan.phases], phase: first, rest: false, ...(plan.small ? { small: true } : {}) });
}

/** A planned story started: its first phase fresh unless it was started before, none finished. */
export function toRunning(run: StoryRun<Planned>): StoryRun<Running> {
  const { status: _status, ...kept } = run.life;
  return withLife(run, { ...kept, status: "running", rest: kept.rest ?? false, finished: [] });
}

/** A running story whose phases are done, to merge: a drift hold lifts, since merging first costs the other story only a rebase. */
export function toFinishing(run: StoryRun<Running>): StoryRun<Finishing> {
  const { status: _status, held, ...kept } = run.life;
  return withLife(run, { ...kept, status: "finishing", ...(held && held.why !== "drift" ? { held: { ...held, why: held.why } } : {}) });
}

/** A merged story: its phase, merge step, journal entry, stop, park and hold go; its history and a reload owed stay. */
export function toDone(run: StoryRun<Finishing>): StoryRun<Done> {
  const { status: _status, phase: _phase, rest: _rest, merge: _merge, end: _end, stop: _stop, park: _park, held: _held, ...kept } = run.life;
  return withLife(run, { ...kept, status: "done" });
}

/** Why a story in variant `L` may be held: a drift hold only while it runs its phases. */
export type HoldWhy<L extends Open> = NonNullable<L["held"]>["why"];

/** Story `run` held for story `by` on `paths`, `why`, on the date of `at`. A story is never held for itself. */
export function holdFor<L extends Open>(run: StoryRun<L>, by: string, paths: string[], why: HoldWhy<L>, at: Date): StoryRun<L> {
  if (by === run.id) throw new Error(`${run.id}: a story is never held for itself`);
  return withLife(run, { ...run.life, held: { by, paths: [...paths], why, at: at.toISOString().slice(0, 10) } });
}

/** Story `run` with no hold. */
export function liftHold<L extends Open>(run: StoryRun<L>): StoryRun<L> {
  const { held: _held, ...life } = run.life;
  return withLife(run, life as L);
}

/** Story `run` stopped at `at`, for `reason`; `parked` for a blocking decision the runner passes over. Its `stops` count goes up by one. */
export function recordStop<L extends Open>(run: StoryRun<L>, reason: string, at: Date, parked = false): StoryRun<L> {
  const stops = (run.life.stops ?? 0) + 1;
  return withLife(run, { ...run.life, stops, stop: { reason, at: at.toISOString(), ...(parked ? { parked: true } : {}) } });
}

/** Story `run` going on: its stop cleared, its `stops` count kept. */
export function clearStop<L extends Open>(run: StoryRun<L>): StoryRun<L> {
  const { stop: _stop, ...life } = run.life;
  return withLife(run, life as L);
}

/** `park` as it is set, checked: its decisions numbered from 1 in order. Throws when they are not. */
export function newPark(park: NewPark): Park {
  const wrong = park.decisions.findIndex((d, i) => d.n !== i + 1);
  if (wrong >= 0) throw new Error(`decision ${wrong + 1} of the park is numbered ${park.decisions[wrong]!.n}: a park numbers its decisions from 1 in order`);
  return { ...park, decisions: park.decisions.map((d) => ({ ...d })) };
}

/**
 * `park` with decision `n` answered by `answer`; when that was the last one open, `lifted` is set to the answer's time.
 * Throws when the park has no decision `n` or it is answered already.
 */
export function answeredIn(park: Park, n: number, answer: Answer): Park {
  const decision = park.decisions.find((d) => d.n === n);
  if (decision === undefined) throw new Error(`the park has no decision ${n}`);
  if (decision.answer !== undefined) throw new Error(`decision ${n} is answered already`);
  const decisions = park.decisions.map((d) => (d.n === n ? { ...d, answer: { ...answer } } : d));
  return { ...park, decisions, ...(decisions.every((d) => d.answer !== undefined) ? { lifted: answer.at } : {}) };
}

/** Story `run` parked on `park`; its stop and hold stay. Throws when it is parked already. */
export function setPark<L extends Open>(run: StoryRun<L>, park: NewPark): StoryRun<L> {
  if (run.life.park !== undefined) throw new Error(`${run.id} is parked already`);
  return withLife(run, { ...run.life, park: newPark(park) });
}

/** Story `run` with decision `n` of its park answered (`answeredIn`). Throws when it is not parked. */
export function answerDecision<L extends Open>(run: StoryRun<L>, n: number, answer: Answer): StoryRun<L> {
  if (run.life.park === undefined) throw new Error(`${run.id} is not parked`);
  return withLife(run, { ...run.life, park: answeredIn(run.life.park, n, answer) });
}

/** Story `run` with its park removed, once every decision is answered. Throws when it has no park, or one not lifted. */
export function clearPark<L extends Open>(run: StoryRun<L>): StoryRun<L> {
  if (run.life.park === undefined) throw new Error(`${run.id} is not parked`);
  if (run.life.park.lifted === undefined) throw new Error(`${run.id}'s park is not lifted: a decision is unanswered`);
  const { park: _park, ...life } = run.life;
  return withLife(run, life as L);
}

/** Phase `name` counted among the phases `run` has finished, once. */
export function addFinished(run: StoryRun<Running>, name: string): StoryRun<Running> {
  if (run.life.finished.includes(name)) return run;
  return withLife(run, { ...run.life, finished: [...run.life.finished, name] });
}

/** Story `run` to run phase `name` next, as a fresh phase. */
export function toPhase(run: StoryRun<Running>, name: string): StoryRun<Running> {
  return withLife(run, { ...run.life, phase: name, rest: false });
}

/** Story `run`'s phase started, so a later pass resumes it (`--rest`) rather than starting it fresh. */
export function markStarted(run: StoryRun<Running>): StoryRun<Running> {
  return withLife(run, { ...run.life, rest: true });
}

/** A finished phase's cost added to `run`'s, for the per-phase forecast. */
export function addCost(run: StoryRun<Running>, cost: PhaseCost): StoryRun<Running> {
  return withLife(run, { ...run.life, costs: [...(run.life.costs ?? []), { ...cost }] });
}

/** Story `run`'s plan trimmed, so a second miss of the plan budget check stops instead. */
export function markTrimmed(run: StoryRun<Planned>): StoryRun<Planned> {
  return withLife(run, { ...run.life, trimmed: true });
}

/** The outcome of the refill story `run` is, for the refinement report's last-refill line and the runner UI. */
export function setRefill<L extends Running | Finishing>(run: StoryRun<L>, refill: Refill): StoryRun<L> {
  return withLife(run, { ...run.life, refill: { ...refill } });
}

/** Step `step` of `run`'s merge ended, so a resumed merge goes on from the one after it. */
export function toMergeStep(run: StoryRun<Finishing>, step: MergeStep): StoryRun<Finishing> {
  return withLife(run, { ...run.life, merge: step });
}

/**
 * Step `entry.step` of `run`'s end about to run, recorded in its journal (`end`): a later step, or the recorded one
 * again, which it replaces. Throws for a step before the recorded one.
 */
export function beginStep(run: StoryRun<Finishing>, entry: JournalEntry): StoryRun<Finishing> {
  const recorded = run.life.end;
  if (recorded !== undefined && JOURNAL_STEPS.indexOf(entry.step) < JOURNAL_STEPS.indexOf(recorded.step)) throw new Error(`${run.id} began step ${recorded.step} already: ${entry.step} comes before it`);
  return withLife(run, { ...run.life, end: { ...entry } });
}

/** Story `run` owing the runner a reload, for `owed.why`; one owed before is replaced. */
export function oweReload<L extends Finishing | Done>(run: StoryRun<L>, owed: ReloadOwed): StoryRun<L> {
  return withLife(run, { ...run.life, reloadOwed: { ...owed } });
}

/** Story `run` with the reload it owed done. Throws when it owes none. */
export function clearReload<L extends Finishing | Done>(run: StoryRun<L>): StoryRun<L> {
  if (run.life.reloadOwed === undefined) throw new Error(`${run.id} owes no reload`);
  const { reloadOwed: _owed, ...life } = run.life;
  return withLife(run, life as L);
}

/** Story `run` taken up by the runner at `at` (an ISO time). */
export function takeUp<L extends Open>(run: StoryRun<L>, at: string): StoryRun<L> {
  return withLife(run, { ...run.life, takenUp: at });
}

/** One step's usage as a story keeps it: a `StepCost` with the id its writer gave it. */
export type SpentEntry = z.infer<typeof stepCostSchema>;

/** The id `writer`'s next entry in `spent` takes: `<writer>-<n>`, `n` one above the highest that writer has there, from 1. */
export function nextSpentId(spent: readonly SpentEntry[], writer: string): string {
  const prefix = `${writer}-`;
  const counts = spent.flatMap(({ id }) => (id?.startsWith(prefix) && /^\d+$/.test(id.slice(prefix.length)) ? [Number(id.slice(prefix.length))] : []));
  return `${prefix}${Math.max(0, ...counts) + 1}`;
}

/**
 * One step's usage added to `run`'s, after the steps before it. An entry that comes with no `id` gets `writer`'s next
 * one (`nextSpentId`), so the entries two writers add apart, a cloud session and the store's side, never share an id.
 */
export function addSpent<L extends Life>(run: StoryRun<L>, entry: SpentEntry, writer: string): StoryRun<L> {
  const spent = run.life.spent ?? [];
  return withLife(run, { ...run.life, spent: [...spent, { ...entry, id: entry.id ?? nextSpentId(spent, writer) }] });
}

/** A claude session `run` started, once. */
export function addSession<L extends Life>(run: StoryRun<L>, session: string): StoryRun<L> {
  if (run.life.sessions?.includes(session)) return run;
  return withLife(run, { ...run.life, sessions: [...(run.life.sessions ?? []), session] });
}

// ---------------------------------------------------------------------------
// Across stories

function heldBy(life: Life): string | undefined {
  switch (life.status) {
    case "todo":
    case "planned":
    case "running":
    case "finishing":
      return life.held?.by;
    case "done":
      return undefined;
    default: {
      const never: never = life;
      return never;
    }
  }
}

/**
 * What is wrong across the open stories of `runs` (done ones are passed over): a loop of holds, which would leave
 * every story in it waiting forever, and a `takenUp` two stories share, which leaves their order undecided.
 */
export function backlogProblems(runs: StoryRun[]): string[] {
  const open = runs.filter((r) => r.life.status !== "done");
  const byId = new Map(open.map((r) => [r.id, r]));
  const waitsFor = (id: string): string | undefined => {
    const life = byId.get(id)?.life;
    return life && heldBy(life);
  };
  const problems: string[] = [];
  const looped = new Set<string>();
  for (const run of open) {
    if (looped.has(run.id)) continue;
    const chain = [run.id];
    let next = waitsFor(run.id);
    while (next !== undefined && !chain.includes(next)) {
      chain.push(next);
      next = waitsFor(next);
    }
    // A story held for itself is the run schema's to refuse, and a chain into a loop elsewhere is reported from that loop.
    if (next !== run.id || chain.length < 2) continue;
    chain.forEach((id) => looped.add(id));
    problems.push(`a loop of holds: ${[...chain, run.id].join(" waits for ")}`);
  }
  const stamps = new Map<string, string[]>();
  for (const run of open) if (run.life.takenUp !== undefined) stamps.set(run.life.takenUp, [...(stamps.get(run.life.takenUp) ?? []), run.id]);
  for (const [at, ids] of stamps) if (ids.length > 1) problems.push(`takenUp ${at} is shared by ${ids.join(", ")}`);
  return problems;
}

/**
 * Whether a phase of `planPhases` is one to run: it has units, or says it has none, so its conductor does its work
 * alone. A folded `Done` bullet is not.
 */
export function runnable(p: RunPhase): boolean {
  switch (p.kind) {
    case "units":
    case "conductor":
      return true;
    case "folded":
      return false;
    default:
      return assertNever(p, "phase kind");
  }
}

/**
 * The phase to run next, of `phases` as `planPhases` gives them: the first `runnable` one whose name is not in
 * `finished`, only past `after` when the list holds it, else from the start; `undefined` when none is left. A phase
 * this story finished is never taken again (`runner-skips-finished-phases.md`).
 */
export function nextPhase<P extends RunPhase>(phases: P[], finished: string[] = [], after?: string): P | undefined {
  const at = after === undefined ? -1 : phases.findIndex((p) => p.name === after);
  return phases.slice(at + 1).find((p) => runnable(p) && !finished.includes(p.name));
}
