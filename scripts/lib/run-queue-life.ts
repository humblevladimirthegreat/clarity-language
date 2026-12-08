/**
 * A story's run as one value, and its lifecycle as a type per status (`queues.md`). A story's status lives in its
 * story file and the rest of its run in `<id>.state.json`; `loadRun` reads both and parses them together through one
 * zod schema, and `saveParts` splits a run back into the two. `Life` is `z.infer` of `lifeSchema`, a variant per
 * status that holds only the fields that status may have, so a step that changes a run is a function from the
 * variants it is defined on to the next one (`toPlanned`, `holdFor`, ...), and a caller narrows first. Rules a type
 * cannot state are the schemas' `superRefine` (one story) and `backlogProblems` (across stories). The store that
 * writes runs is `run-queue-store.ts`.
 */
import { existsSync, readFileSync } from "node:fs";
import { relative } from "node:path";
import { z } from "zod";

import { readStory, type Story, type StoryStatus } from "./backlog.ts";
import { storyFile, storyStateFile } from "./plan-paths.ts";
import { nextPhase } from "./run-queue-state.ts";

// ---------------------------------------------------------------------------
// The state file

const phaseCostSchema = z.strictObject({ phase: z.string(), units: z.number(), delta: z.number() });

const stepCostSchema = z.strictObject({
  step: z.string(),
  points: z.number().nullable(),
  shared: z.literal(true).optional(),
  exit: z.number().optional(),
});

const stopSchema = z.strictObject({ reason: z.string(), at: z.string(), parked: z.boolean().optional() });

const refillSchema = z.strictObject({ at: z.string(), written: z.number(), auto: z.number() });

/** Why a story waits for another: the hold a plan's footprint or its planner's `overlaps` makes, and the drift a phase finds. */
const HOLD_WHYS = ["footprint", "overlaps", "drift"] as const;

const heldSchema = <const W extends readonly [string, ...string[]]>(whys: W) => z.strictObject({ by: z.string(), paths: z.array(z.string()), why: z.enum(whys), at: z.string() });

/** The last step of a merge that ended, in their order. */
export const MERGE_STEPS = ["rebased", "merged", "folded", "cleaned"] as const;

/**
 * `<id>.state.json`, field for field as `StoryState` (`backlog.ts`) describes it, every field optional: what any
 * status may hold. `lifeSchema` says which status holds which.
 */
export const stateFileSchema = z.strictObject({
  phases: z.array(z.string()).optional(),
  phase: z.string().optional(),
  rest: z.boolean().optional(),
  trimmed: z.boolean().optional(),
  small: z.boolean().optional(),
  costs: z.array(phaseCostSchema).optional(),
  finished: z.array(z.string()).optional(),
  merge: z.enum(MERGE_STEPS).optional(),
  spent: z.array(stepCostSchema).optional(),
  sessions: z.array(z.string()).optional(),
  stop: stopSchema.optional(),
  refill: refillSchema.optional(),
  held: heldSchema(HOLD_WHYS).optional(),
  takenUp: z.string().optional(),
  cloudLog: z.array(z.string()).optional(),
});

export type StateFile = z.infer<typeof stateFileSchema>;

// ---------------------------------------------------------------------------
// The lifecycle

/** What every status keeps from the story's history: the steps' usage, the claude sessions, when it was taken up, a cloud run's log. */
const history = {
  spent: z.array(stepCostSchema).optional(),
  sessions: z.array(z.string()).optional(),
  takenUp: z.string().optional(),
  cloudLog: z.array(z.string()).optional(),
};

/** A hold made at planning, which a story keeps until it lifts, into its merge: never a drift hold. */
const planHeld = heldSchema(["footprint", "overlaps"]).optional();

/** Not planned yet. A stop, or a hold the footprint check made before the plan was accepted, may be on it. */
const todoSchema = z.strictObject({ status: z.literal("todo"), ...history, stop: stopSchema.optional(), held: planHeld });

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
  held: heldSchema(HOLD_WHYS).optional(),
});

/**
 * Its phases done, the merge under way: `merge` is the last of its steps that ended. The phase fields stay from the
 * run until the merge ends. A drift hold is lifted before the merge, so only a planning hold may be on it.
 */
const mergingSchema = z.strictObject({
  status: z.literal("merging"),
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
  stop: stopSchema.optional(),
  held: planHeld,
});

/** Merged: the history refinement and the forecasts read. No phase, merge step, stop or hold is left on it. */
const doneSchema = z.strictObject({
  status: z.literal("done"),
  ...history,
  phases: z.array(z.string()).optional(),
  finished: z.array(z.string()).optional(),
  small: z.boolean().optional(),
  trimmed: z.boolean().optional(),
  costs: z.array(phaseCostSchema).optional(),
  refill: refillSchema.optional(),
});

/**
 * A story's lifecycle, a variant per status. A stop and a hold occur together only as a stop recorded while the story
 * was held: the hold's date is not after the stop's.
 */
export const lifeSchema = z.discriminatedUnion("status", [todoSchema, plannedSchema, runningSchema, mergingSchema, doneSchema]).superRefine((life, ctx) => {
  if (life.status === "done" || !life.stop || !life.held) return;
  if (life.held.at > life.stop.at.slice(0, 10)) ctx.addIssue({ code: "custom", path: ["held"], message: `held on ${life.held.at}, after the stop recorded at ${life.stop.at}: a stopped story is not held` });
});

export type Life = z.infer<typeof lifeSchema>;
export type Todo = Extract<Life, { status: "todo" }>;
export type Planned = Extract<Life, { status: "planned" }>;
export type Running = Extract<Life, { status: "running" }>;
export type Merging = Extract<Life, { status: "merging" }>;
export type Done = Extract<Life, { status: "done" }>;
/** The variants a story may be held or stopped in: every one but `done`. */
export type Open = Todo | Planned | Running | Merging;

/** A story file's frontmatter and body without its status, which is the run's `life.status`. */
export type StorySpec = { [K in keyof Story as K extends "status" ? never : K]: Story[K] };

/** A story's run: its id, its story file but the status (`spec`), and its lifecycle (`life`). */
export type StoryRun<L extends Life = Life> = { id: string; spec: StorySpec; life: L };

/** A run's whole value, checked: its life, and a hold that never names the story itself. */
export const runSchema = z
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

/** Story `id`'s run in the checkout at `root`: its story file and its state file (none reads as `{}`), parsed together. */
export function loadRun(root: string, id: string): RunResult {
  let story: Story;
  try {
    story = readStory(root, id);
  } catch (e) {
    return { ok: false, problem: { file: relative(root, storyFile(root, id)), issues: [(e as Error).message] } };
  }
  const file = storyStateFile(root, id);
  let state: unknown = {};
  if (existsSync(file)) {
    try {
      state = JSON.parse(readFileSync(file, "utf8"));
    } catch (e) {
      return { ok: false, problem: { file: relative(root, file), issues: [`not JSON: ${(e as Error).message}`] } };
    }
  }
  if (typeof state !== "object" || state === null || Array.isArray(state)) return { ok: false, problem: { file: relative(root, file), issues: ["(root): not a JSON object"] } };
  const { status, ...spec } = story;
  return parseRun(root, id, { id, spec, life: { ...state, status } });
}

/** A run split into the two files' parts: the story file's status and the state file's object. */
export function saveParts(run: StoryRun): { status: StoryStatus; state: StateFile } {
  const { status, ...state } = run.life;
  return { status, state: stateFileSchema.parse(state) };
}

// ---------------------------------------------------------------------------
// Transitions

function withLife<L extends Life>(run: { id: string; spec: StorySpec }, life: L): StoryRun<L> {
  return { id: run.id, spec: run.spec, life };
}

/** A todo story planned: its phases, the first to run as a fresh phase, and whether the plan is a small one. */
export function toPlanned(run: StoryRun<Todo>, plan: { phases: string[]; small: boolean }): StoryRun<Planned> {
  const first = plan.phases[0];
  if (first === undefined) throw new Error(`${run.id}: a plan with no phase`);
  const { status: _status, ...kept } = run.life;
  return withLife(run, { ...kept, status: "planned", phases: [...plan.phases], phase: first, rest: false, ...(plan.small ? { small: true } : {}) });
}

/** A planned story started: its first phase fresh unless it was started before, none finished. */
export function toRunning(run: StoryRun<Planned>): StoryRun<Running> {
  const { status: _status, ...kept } = run.life;
  return withLife(run, { ...kept, status: "running", rest: kept.rest ?? false, finished: [] });
}

/** A running story whose phases are done, to merge: a drift hold lifts, since merging first costs the other story only a rebase. */
export function toMerging(run: StoryRun<Running>): StoryRun<Merging> {
  const { status: _status, held, ...kept } = run.life;
  return withLife(run, { ...kept, status: "merging", ...(held && held.why !== "drift" ? { held: { ...held, why: held.why } } : {}) });
}

/** A merged story: its phase, merge step, stop and hold go; its history stays. */
export function toDone(run: StoryRun<Merging>): StoryRun<Done> {
  const { status: _status, phase: _phase, rest: _rest, merge: _merge, stop: _stop, held: _held, ...kept } = run.life;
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

/** Story `run` stopped at `at`, for `reason`; `parked` for a blocking decision the runner passes over. */
export function recordStop<L extends Open>(run: StoryRun<L>, reason: string, at: Date, parked = false): StoryRun<L> {
  return withLife(run, { ...run.life, stop: { reason, at: at.toISOString(), ...(parked ? { parked: true } : {}) } });
}

/** Story `run` going on: its stop cleared. */
export function clearStop<L extends Open>(run: StoryRun<L>): StoryRun<L> {
  const { stop: _stop, ...life } = run.life;
  return withLife(run, life as L);
}

/** Phase `name` counted among the phases `run` has finished, once. */
export function addFinished(run: StoryRun<Running>, name: string): StoryRun<Running> {
  if (run.life.finished.includes(name)) return run;
  return withLife(run, { ...run.life, finished: [...run.life.finished, name] });
}

/**
 * Story `run` moved to the next phase of `phases` (as `planPhases` gives them) to run, as a fresh phase: the first one
 * `nextPhase` takes that it has not finished, past `after` when given; null when none is left.
 */
export function nextPhaseOf(run: StoryRun<Running>, phases: Parameters<typeof nextPhase>[0], after?: string): StoryRun<Running> | null {
  const next = nextPhase(phases, run.life.finished, after);
  return next ? withLife(run, { ...run.life, phase: next.name, rest: false }) : null;
}

// ---------------------------------------------------------------------------
// Across stories

function heldBy(life: Life): string | undefined {
  switch (life.status) {
    case "todo":
    case "planned":
    case "running":
    case "merging":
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
