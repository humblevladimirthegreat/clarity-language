/**
 * What `npm run run-queue` keeps per story and the pure decisions the loop makes: a story's run (its story file and
 * its state file), a carryover story, the trial in `queue.json`, how large a plan may be, whether a plan or a phase fits
 * under the ceiling (the plan and phase budget checks), a plan's phase names, a phase report's outcome,
 * and which dirty paths a run may keep going past
 * (docs/meta/procedures/queues.md).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

import { readStoryState, type Story, type StoryState, writeStory } from "./backlog.ts";
import { parsePlan } from "./brief-plan.ts";
import { BACKLOG_QUEUE_FILE, isEditorNote, storyFile } from "./plan-paths.ts";

export type AgentSetting = { model: string; effort: string };

/**
 * One planner trial's outcome, kept when trials repeat (`every`). `a` and `b` are the planners' models, `checkedBy`
 * the models that checked plans A and B, and `rounds` the check rounds each plan took to pass (null when it did
 * not); `judge` is the model that picked, or `none`.
 */
export type TrialResult = {
  story: string;
  a: string;
  b: string;
  checkedBy?: [string, string];
  rounds?: [number | null, number | null];
  winner: string;
  judge: string;
  date: string;
  reason: string;
};

/**
 * Each side of a trial is one model's plan checked by the other model; the judge (else the checker's setting) picks
 * between the plans that passed. A pending trial with `every` stays pending: each story is a trial, the two models
 * swap sides A and B from one trial to the next, and each outcome goes in its story's state file.
 */
export type Trial =
  | { status: "pending"; models: [string, string]; every?: boolean; judge?: AgentSetting }
  | { status: "done"; winner: string; date: string; reason: string };

/** One finished phase's cost, for the per-phase forecast. */
export type PhaseCost = { phase: string; units: number; delta: number };

/**
 * What one step of a story used of the 7-day window (planning, a plan check, a trim, a phase, a rebase, the retro),
 * in points; null when a reading failed or the window reset between the two readings, so the step went unmeasured.
 */
export type StepCost = { step: string; points: number | null };

/**
 * A story the runner works on: its id, its story file as last read (`spec`) and the fields of its state file
 * (`<id>.state.json`), which the loop changes in place and writes back. A status change goes to the story file.
 */
export type StoryRun = StoryState & { id: string; spec: Story };

/** Story `spec`'s run, with the state file the checkout at `root` holds for it. */
export function storyRun(root: string, spec: Story): StoryRun {
  return { ...readStoryState(root, spec.id), id: spec.id, spec };
}

/** The state file's part of a story's run. */
export function runState(run: StoryRun): StoryState {
  const { id: _id, spec: _spec, ...state } = run;
  return state;
}

/** What a planner hands back when it cannot fit the whole of its story: an id and the words for what is left. */
export type Carryover = { id: string; part: string };

/** The planner and plan checker `queue.json` gets when it names neither: Opus plans, Fable checks. */
export const DEFAULT_PLANNER: AgentSetting = { model: "opus", effort: "high" };
export const DEFAULT_CHECKER: AgentSetting = { model: "fable", effort: "high" };

/** A run with no ceiling of its own may fill the 7-day window this many points past its use at launch... */
export const DEFAULT_CEILING_HEADROOM = 20;
/** ...and never past this share. */
export const DEFAULT_CEILING_MAX = 98;

/** The ceiling of a run that sets none: its use at launch plus the headroom, at most the max; the max with no reading. */
export function defaultCeiling(usedAtLaunch: number | null): number {
  return usedAtLaunch === null ? DEFAULT_CEILING_MAX : Math.min(usedAtLaunch + DEFAULT_CEILING_HEADROOM, DEFAULT_CEILING_MAX);
}

export function validCeiling(n: number): boolean {
  return Number.isFinite(n) && n > 0 && n <= 100;
}

export const PLAN_ID = /^[a-z0-9][a-z0-9_-]*$/;

/**
 * Rewrites `queue.json` in the checkout at `root` through `edit`, which changes the parsed file in place: the rest of
 * the file stays as the user left it, so only the keys `edit` touches change.
 */
function editQueueJson(root: string, edit: (raw: Record<string, unknown>) => void): void {
  const file = join(root, BACKLOG_QUEUE_FILE);
  const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
  edit(raw);
  writeFileSync(file, `${JSON.stringify(raw, null, 2)}\n`);
}

/** Sets `queue.json`'s `trial`, and its planner to `planner`, the trial's winning model; nothing else in the file changes. */
export function writeTrial(root: string, trial: Trial, planner: AgentSetting): void {
  editQueueJson(root, (raw) => {
    raw.trial = trial;
    raw.planner = planner;
  });
}

/**
 * Writes the carryover story of `parent` (`docs/meta/procedures/backlog.md#carryover-stories`): the parent's epic (none for a lone
 * parent) and priority, `from` and `after` naming the parent, and the planner's words as its body, with a lone
 * parent's **Design authority:** line, which a lone story needs to be ready. A taken id gets `-2`, `-3`, … Its id joins
 * each standing request in `queue.json` that lists the parent. Returns the story and the repo-relative files written.
 */
export function writeCarryover(root: string, parent: Story, carryover: Carryover): { story: Story; files: string[] } {
  let id = carryover.id;
  for (let n = 2; existsSync(storyFile(root, id)); n++) id = `${carryover.id}-${n}`;
  const authority = parent.epic === null ? parent.body.match(/^\*\*Design authority:\*\*.*$/m)?.[0] : undefined;
  const body = `${carryover.part.trim()}\n${authority ? `\n${authority}\n` : ""}`;
  const story: Story = { id, status: "todo", epic: parent.epic, priority: parent.priority, after: [parent.id], related: [], from: parent.id, size: null, defer_until: null, body };
  writeStory(root, story);
  editQueueJson(root, (raw) => {
    for (const r of (raw.standingRequests ?? []) as { stories?: string[] }[]) if (r.stories?.includes(parent.id) && !r.stories.includes(id)) r.stories.push(id);
  });
  return { story, files: [relative(root, storyFile(root, id)), BACKLOG_QUEUE_FILE] };
}

/** What the planner's budget and the plan budget check weigh: a phase's forecast price and the ceiling, both in 7-day points. */
export type Limits = { phasePrice: number; ceiling: number };

/**
 * How many phases the planner may plan: the room left under the ceiling, in phases. When not even one phase fits,
 * the planner plans for a fresh window (`fresh`), and the plan budget check then stops the runner before the run.
 */
export function plannerBudget(used: number, settings: Limits): { maxPhases: number; fresh: boolean } {
  const room = Math.floor((settings.ceiling - used) / settings.phasePrice);
  if (room >= 1) return { maxPhases: room, fresh: false };
  return { maxPhases: Math.max(1, Math.floor(settings.ceiling / settings.phasePrice)), fresh: true };
}

export type PlanCheck = { fits: true; forecast: number } | { fits: false; forecast: number; room: number };

/** The plan budget check: whether a plan of `phases` phases fits under the ceiling; `room` is how many phases would fit now. */
export function planBudgetCheck(used: number, phases: number, settings: Limits): PlanCheck {
  const forecast = phases * settings.phasePrice;
  if (used + forecast <= settings.ceiling) return { fits: true, forecast };
  return { fits: false, forecast, room: Math.max(0, Math.floor((settings.ceiling - used) / settings.phasePrice)) };
}

/** The per-phase limit of the phase budget check (docs/meta/procedures/runs.md#phase-budget-check). */
export const PHASE_LIMIT = 99;

/** The cost of a unit over the finished phases given: their deltas summed over their units summed; 0 with none. */
function pooledUnitCost(costs: PhaseCost[]): number {
  const usable = costs.filter((c) => c.units > 0);
  const units = usable.reduce((n, c) => n + c.units, 0);
  return units ? usable.reduce((n, c) => n + c.delta, 0) / units : 0;
}

/**
 * The phase budget check's forecast for the next phase: its unit count times the pooled cost of a unit, plus a
 * quarter. The 7-day window reads in whole points, so one phase's delta is often 0; pooling evens that out as phases
 * add up. The cost of a unit is this run's, else earlier stories' when this run's is still 0; 1 point
 * when both are 0, as with no history.
 */
export function phaseForecast(units: number, runCosts: PhaseCost[], earlierCosts: PhaseCost[]): number {
  const perUnit = pooledUnitCost(runCosts) || pooledUnitCost(earlierCosts);
  if (perUnit <= 0) return 1;
  return Math.max(units, 1) * perUnit * 1.25;
}

/** A number of 7-day window points to one decimal place. */
export function points(n: number): string {
  return (Math.round(n * 10) / 10).toFixed(1);
}

/** A wall-clock span in milliseconds as the queue's log gives it: `42s` under a minute, else `16m06s`. */
export function duration(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m${String(s % 60).padStart(2, "0")}s`;
}

/** The points a list of steps used in all, and how many of them went unmeasured. */
export function spentTotal(steps: StepCost[]): { points: number; unmeasured: number } {
  let sum = 0;
  let unmeasured = 0;
  for (const s of steps) {
    if (s.points === null) unmeasured++;
    else sum += s.points;
  }
  return { points: sum, unmeasured };
}

/** `N points` plus, when some steps went unmeasured, how many, since the total then falls short. */
function totalText(steps: StepCost[]): string {
  const t = spentTotal(steps);
  return `${points(t.points)} points${t.unmeasured ? ` (${t.unmeasured} step(s) unmeasured, so at least that)` : ""}`;
}

/** One story's usage: its total, then each step's points, `?` for an unmeasured one. */
export function storySpentLine(run: { id: string; spent?: StepCost[] }): string {
  const steps = run.spent ?? [];
  if (!steps.length) return `${run.id} has no usage measured`;
  return `${run.id} used ${totalText(steps)}: ${steps.map((s) => `${s.step} ${s.points === null ? "?" : points(s.points)}`).join(", ")}`;
}

const storiesWord = (n: number): string => `${n} ${n === 1 ? "story" : "stories"}`;

/** The usage over every story whose state file records steps, and how many stories those are. */
export function backlogSpentLine(states: { spent?: StepCost[] }[]): string {
  const used = states.filter((t) => t.spent?.length);
  return `${totalText(used.flatMap((t) => t.spent!))} over ${storiesWord(used.length)}`;
}

/**
 * What is left once a phase of story `current` ends: `phasesLeft` phases of its plan, then the stories in `after`
 * (the open stories the runner would take next), with the phases of those already planned. `limitNote` adds the plans
 * limit when it ends the run sooner.
 */
export function remainingLine(after: { phases?: string[]; phase?: string }[], current: string, phasesLeft: number, limitNote = ""): string {
  const planned = after.filter((t) => t.phases?.length);
  const phases = planned.reduce((n, t) => n + t.phases!.length - Math.max(0, t.phases!.indexOf(t.phase ?? "")), 0);
  const unplanned = after.length - planned.length;
  const parts = [planned.length ? `${planned.length} planned with ${phases} phase(s)` : "", unplanned ? `${unplanned} not planned yet` : ""].filter(Boolean);
  const rest = after.length ? `${storiesWord(after.length)} after it (${parts.join(", ")})` : "no story after it";
  return `left: ${phasesLeft} phase(s) of ${current}; ${rest}${limitNote}`;
}

/**
 * The phases of a plan, by the names `conduct` takes: `P1` when the plan writes `**P1`, else `1`. `units` counts the
 * wave and the tail; `wave` only the units that run at once, which the unit cap bounds.
 */
export function planPhases(text: string): { name: string; units: number; wave: number }[] {
  const plan = parsePlan(text);
  return plan.phases.map((p) => {
    const prefixed = new RegExp(`^\\s*[-*]\\s+\\*\\*P${p.id}\\b`, "m").test(text);
    return { name: prefixed ? `P${p.id}` : p.id, units: p.wave.length + p.tail.length, wave: p.wave.length };
  });
}

export type Outcome = "DONE" | "PARTIAL" | "BLOCKED";

/** A phase report's outcome: its **Outcome:** field, `DONE`, `PARTIAL` or `BLOCKED`; null for any other word. */
export function reportOutcome(report: string): Outcome | null {
  const words = "DONE|PARTIAL|BLOCKED";
  const m = new RegExp(`\\*\\*Outcome:?\\*\\*:?\\s*\`?(${words})\\b`).exec(report) ?? new RegExp(`^[-*]?\\s*Outcome:\\s*\`?(${words})\\b`, "m").exec(report);
  if (!m) return null;
  return m[1] as Outcome;
}

/** A phase report's unit count (its **Units:** field), 0 when it has none. */
export function reportUnits(report: string): number {
  const m = /\*?\*?Units:?\*?\*?:?\s*(\d+)/.exec(report);
  return m ? Number(m[1]) : 0;
}

/** A phase report's *Inefficient* line, for the retro. */
export function reportInefficient(report: string): string {
  const m = /^.*Inefficient:?\**:?\s*(.*)$/m.exec(report);
  return m?.[1]?.trim() || "none";
}

/**
 * The dirty paths of `git status --short` that stop a run (docs/meta/procedures/runs.md#after-each-phase,
 * step 3): every path but Markdown editor notes that are not the running plan and that the plan does not name.
 */
export function blockingDirtyPaths(status: string, planId: string, planText: string): string[] {
  return status
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => l.slice(3).replace(/^.* -> /, "").trim())
    .filter((path) => {
      if (!(isEditorNote(path) && path.endsWith(".md"))) return true;
      if (path.endsWith(`/${planId}.md`)) return true;
      return planText.includes(path);
    });
}

/** Whether a change to these paths reaches the build (anything but editor notes and root Markdown). */
export function buildReads(paths: string[]): boolean {
  return paths.some((p) => p && !isEditorNote(p) && !/^[^/]+\.md$/.test(p));
}
