/**
 * What `npm run run-queue` keeps per story and the pure decisions the loop makes: the cost records of a story's run
 * (its run is `run-queue-life.ts`), a carryover story, how large a plan may be, whether a plan or a phase fits
 * under the ceiling (the plan and phase budget checks), a plan's phase names, a phase report's outcome,
 * and which dirty paths a run may keep going past
 * (docs/meta/procedures/queues.md).
 */
import { existsSync, readdirSync } from "node:fs";
import { relative } from "node:path";

import { assertNever } from "./assert-never.ts";
import { findPhase, parsePlan } from "./brief-plan.ts";
import { isEditorNote, runLogFile, runRecordFile, runStateDir } from "./plan-paths.ts";

export type AgentSetting = { model: string; effort: string };

/**
 * One finished phase's cost, for the per-phase forecast: its units, its dollars (`usd`, the phase step's), and its
 * 7-day window points (`delta`, missing on a phase whose readings straddled a reset). `model` is the conductor's
 * resolved model for the phase; missing on a phase recorded before the runner kept it, which counts as `opus`.
 */
export type PhaseCost = { phase: string; units: number; delta?: number | undefined; usd?: number | undefined; model?: string | undefined };

/** One usage reading as a step record keeps it: the 7-day window's used share, and its reset time as an ISO string. */
export type StepReading = { used: number; resets_at: string | null };

/** A usage reading (`Reading`, `run-queue-procs.ts`, whose `resetsAt` is in epoch seconds) as a step record keeps it. */
export function stepReading(r: { used: number; resetsAt: number }): StepReading {
  return { used: r.used, resets_at: Number.isFinite(r.resetsAt) ? new Date(r.resetsAt * 1000).toISOString() : null };
}

/**
 * What one step of a story used (planning, a plan check's revision, a trim, a phase, a rebase, the retro): its usage
 * readings before and after, each missing when that reading failed; of the 7-day window in points, null when a reading
 * failed or the window reset between the two readings, so the step went unmeasured, and missing on an entry that keeps
 * only its readings; and in dollars, the `total_cost_usd` its sessions recorded.
 */
export type StepCost = {
  step: string;
  points?: number | null | undefined;
  before?: StepReading | undefined;
  after?: StepReading | undefined;
  /** The step's dollar cost (`stepCost`); missing on a step recorded before the runner kept costs. */
  usd?: number | undefined;
  /** Set when another slot was busy while the step ran: the step's window reading covers that slot's work too. */
  shared?: true | undefined;
  /** The step's exit code, when it matters later (the retro's: `optimize` runs only after a retro that exited 0). */
  exit?: number | undefined;
  /**
   * Set on a `retro` entry the retro gate (`retroGate`, `retro-gate.ts`) skipped, with `usd: 0`: why, as
   * `small story, no incident` or `skipRetro`. It stands for the retro and the optimize both done.
   */
  skipped?: string | undefined;
  /** The resolved model of the step's agent: the conductor's on a phase step, the planner's on planning and a trim; missing on other steps and older entries. */
  model?: string | undefined;
};

/** What a planner hands back when it cannot fit the whole of its story: an id and the words for what is left. */
export type Carryover = { id: string; part: string };

/** The planner and checker when the settings file names neither (`run-queue-settings.ts`): Opus plans, merges, audits and writes the retro. */
export const DEFAULT_PLANNER: AgentSetting = { model: "opus", effort: "high" };
export const DEFAULT_CHECKER: AgentSetting = { model: "opus", effort: "high" };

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

/** The cost of a unit over the finished phases given that have a delta: their deltas summed over their units summed; 0 with none. */
function pooledUnitCost(costs: PhaseCost[]): number {
  const usable = costs.filter((c): c is PhaseCost & { delta: number } => c.units > 0 && c.delta !== undefined);
  const units = usable.reduce((n, c) => n + c.units, 0);
  return units ? usable.reduce((n, c) => n + c.delta, 0) / units : 0;
}

/**
 * The phase budget check's forecast for the next phase: its unit count times the pooled cost of a unit, plus a
 * quarter. The 7-day window reads in whole points, so one phase's delta is often 0; pooling evens that out as phases
 * add up. Only phases recorded on the conductor model `model` count (a phase with no model counts as `opus`), since
 * other models cost differently. The cost of a unit is this run's, else earlier stories' when this run's is still 0;
 * `fallback` when both are 0, as with no history on that model.
 */
export function phaseForecast(
  units: number,
  runCosts: PhaseCost[],
  earlierCosts: PhaseCost[],
  model = "opus",
  fallback = 1,
): number {
  const same = (costs: PhaseCost[]) => costs.filter((c) => (c.model ?? "opus") === model);
  const perUnit = pooledUnitCost(same(runCosts)) || pooledUnitCost(same(earlierCosts));
  if (perUnit <= 0) return fallback;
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

/** A dollar amount as the queue's log gives it: `$1.23`. */
export function dollars(n: number): string {
  return `$${n.toFixed(2)}`;
}

/**
 * A step's dollar cost from the story's session costs at its begin (`before`) and its end (`after`), by session: what
 * each session added, so a session resumed in this step counts only its new cost. Rounded to the cent.
 */
export function stepCost(before: Map<string, number>, after: Map<string, number>): number {
  let sum = 0;
  for (const [session, usd] of after) sum += Math.max(0, usd - (before.get(session) ?? 0));
  return Math.round(sum * 100) / 100;
}

/** The dollars a list of steps cost in all, and how many of them were recorded before the runner kept costs. */
export function costTotal(steps: StepCost[]): { usd: number; unpriced: number } {
  let usd = 0;
  let unpriced = 0;
  for (const s of steps) {
    if (s.usd === undefined) unpriced++;
    else usd += s.usd;
  }
  return { usd, unpriced };
}

/** `$N` plus, when some steps have no cost recorded, how many, since the total then falls short. */
function totalText(steps: StepCost[]): string {
  const t = costTotal(steps);
  return `${dollars(t.usd)}${t.unpriced ? ` (${t.unpriced} step(s) with no cost recorded, so at least that)` : ""}`;
}

/** One story's cost: its total, then each step's, `?` for a step with no cost recorded. */
export function storySpentLine(run: { id: string; spent?: StepCost[] | undefined }): string {
  const steps = run.spent ?? [];
  if (!steps.length) return `${run.id} has no cost recorded`;
  return `${run.id} cost ${totalText(steps)}: ${steps.map((s) => `${s.step} ${s.usd === undefined ? "?" : dollars(s.usd)}`).join(", ")}`;
}

const storiesWord = (n: number): string => `${n} ${n === 1 ? "story" : "stories"}`;

/** The cost over every story whose state records steps, and how many stories those are. */
export function backlogSpentLine(states: { spent?: StepCost[] | undefined }[]): string {
  const used = states.filter((t) => t.spent?.length);
  return `${totalText(used.flatMap((t) => t.spent!))} over ${storiesWord(used.length)}`;
}

/**
 * What is left once a phase of story `current` ends: `phasesLeft` phases of its plan, then the stories in `after`
 * (the open stories the runner would take next), with the phases of those already planned. `limitNote` adds the stories
 * limit when it ends the run sooner.
 */
export function remainingLine(after: { phases?: string[] | undefined; phase?: string | undefined }[], current: string, phasesLeft: number, limitNote = ""): string {
  const planned = after.filter((t) => t.phases?.length);
  const phases = planned.reduce((n, t) => n + t.phases!.length - Math.max(0, t.phases!.indexOf(t.phase ?? "")), 0);
  const unplanned = after.length - planned.length;
  const parts = [planned.length ? `${planned.length} planned with ${phases} phase(s)` : "", unplanned ? `${unplanned} not planned yet` : ""].filter(Boolean);
  const rest = after.length ? `${storiesWord(after.length)} after it (${parts.join(", ")})` : "no story after it";
  return `left: ${phasesLeft} phase(s) of ${current}; ${rest}${limitNote}`;
}

/**
 * A phase of a plan, as `planPhases` reads it: one with units (`units` counts the wave and the tail; `wave` only the
 * units that run at once, which the unit cap bounds), one that says it has none (`no units`, `no unit`) so its
 * conductor works alone, or a folded `Done` bullet, which names no units and says neither.
 */
export type RunPhase = { name: string } & ({ kind: "units"; units: number; wave: number } | { kind: "conductor" } | { kind: "folded" });

/** The phases of a plan, by the names `conduct` takes: `P1` when the plan writes `**P1`, else `1`. */
export function planPhases(text: string): RunPhase[] {
  const plan = parsePlan(text);
  return plan.phases.map((p): RunPhase => {
    const prefixed = new RegExp(`^\\s*[-*]\\s+\\*\\*P${p.id}\\b`, "m").test(text);
    const name = prefixed ? `P${p.id}` : p.id;
    const units = p.wave.length + p.tail.length;
    // A phase that says `no wave` but names a tail runs that tail: it has units.
    if (units > 0) return { name, kind: "units", units, wave: p.wave.length };
    return { name, kind: p.noWave ? "conductor" : "folded" };
  });
}

/** How many units a phase runs (the wave and the tail), 0 when it has none. */
export function phaseUnits(p: RunPhase): number {
  switch (p.kind) {
    case "units":
      return p.units;
    case "conductor":
    case "folded":
      return 0;
    default:
      return assertNever(p, "phase kind");
  }
}

/** How many units a phase runs at once, which the unit cap bounds; 0 when it has no wave. */
export function phaseWave(p: RunPhase): number {
  switch (p.kind) {
    case "units":
      return p.wave;
    case "conductor":
    case "folded":
      return 0;
    default:
      return assertNever(p, "phase kind");
  }
}

export type Outcome = "DONE" | "PARTIAL" | "BLOCKED";

/** A phase report's outcome: its **Outcome:** field, `DONE`, `PARTIAL` or `BLOCKED`; null for any other word. */
export function reportOutcome(report: string): Outcome | null {
  const words = "DONE|PARTIAL|BLOCKED";
  const m = new RegExp(`\\*\\*Outcome:?\\*\\*:?\\s*\`?(${words})\\b`).exec(report) ?? new RegExp(`^[-*]?\\s*Outcome:\\s*\`?(${words})\\b`, "m").exec(report);
  if (!m) return null;
  return m[1] as Outcome;
}

/**
 * A phase report's **Incidents:** field, bold or plain, trimmed, a backtick pair around the whole of it dropped: the continuations, failed or restarted units and plan
 * changes it names, or `none`. Null when the report has no such line; the retro gate (`retro-gate.ts`) reads it.
 */
export function reportIncidents(report: string): string | null {
  const m = /\*\*Incidents:?\*\*:?[ \t]*(.*)$/m.exec(report) ?? /^[-*]?[ \t]*Incidents:[ \t]*(.*)$/m.exec(report);
  return m ? m[1]!.trim().replace(/^`(.*)`$/, "$1").trim() : null;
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
 * The dirty paths of a checkout's status entries (`statusEntries`) that stop a run
 * (docs/meta/procedures/runs.md#after-each-phase, step 3): every path but Markdown editor notes that are not the
 * running plan and that the plan does not name, and the story's own record and log files on its branch
 * (`runRecordFile`, `runLogFile`), which the runner writes: in a cloud run the run tree is the checkout that holds
 * them. Their folder is passed over too when git lists it as one entry, as it does a folder it tracks nothing of,
 * while it holds no other file. `root` is the checkout the entries come from; the current directory when not given.
 */
export function blockingDirtyPaths(status: readonly { code: string; path: string }[], planId: string, planText: string, root = "."): string[] {
  const own = [runRecordFile(root, planId), runLogFile(root, planId)].map((file) => relative(root, file));
  const dir = runStateDir(root, planId);
  const ownDir = `${relative(root, dir)}/`;
  return status
    .map((e) => e.path)
    .filter((path) => {
      if (own.includes(path)) return false;
      if (path === ownDir && existsSync(dir) && readdirSync(dir).every((name) => own.includes(`${ownDir}${name}`))) return false;
      if (!(isEditorNote(path) && path.endsWith(".md"))) return true;
      if (path.endsWith(`/${planId}.md`)) return true;
      return planText.includes(path);
    });
}

/** Whether a change to these paths reaches the build (anything but editor notes and root Markdown). */
export function buildReads(paths: string[]): boolean {
  return paths.some((p) => p && !isEditorNote(p) && !/^[^/]+\.md$/.test(p));
}

/** The unit ids of phase `phase` in the plan's text, its wave then its tail; [] when the plan does not list the phase. */
export function phaseUnitIds(text: string, phase: string): string[] {
  const found = findPhase(parsePlan(text), phase);
  return found ? [...found.wave, ...found.tail] : [];
}
