/**
 * The queue file of `npm run run-queue` and the pure decisions the loop makes on it: which entry is next, how
 * large a plan may be, whether a plan or a phase fits the usage window, a plan's phase names, a phase report's
 * outcome, and which dirty paths a run may keep going past (docs/meta/procedures/run-queue.md).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { parsePlan } from "./brief-plan.ts";

export type AgentSetting = { model: string; effort: string };

export type Trial = { status: "pending"; models: [string, string] } | { status: "done"; winner: string; date: string; reason: string };

export type QueueSettings = {
  /** The user's standing request to plan and run every entry: its date and wording. */
  standingRequest: { date: string; text: string };
  planner: AgentSetting;
  reviewer: AgentSetting;
  /** The 7-day window points one phase is forecast to cost, for the whole-plan gate. */
  phaseCost: number;
  /** The share of the 7-day window, in percent, that queued plans may fill; `--target` overrides it; a run needs it or `--plans`, and 98 applies with only `--plans`. */
  target?: number;
  /** A planner trial: the first entry planned while it is pending is planned by both models, and the reviewer picks. */
  trial?: Trial;
};

export type Stage = "todo" | "planned" | "running" | "merging" | "done";

/** One finished phase's cost, for the per-phase forecast. */
export type PhaseCost = { phase: string; units: number; delta: number };

export type QueueEntry = {
  /** The plan's file name without `.md`, the run branch `run/<id>` and the run checkout `.claude/worktrees/<id>`. */
  id: string;
  /** What the stage covers, for the planner: its scope, its sources (backtick filenames), anything settled for it alone. */
  brief: string;
  stage: Stage;
  /** Phase names as the plan gives them, set when the plan passes review. */
  phases?: string[];
  /** The next phase to run, and whether it was started before (`--rest`). */
  phase?: string;
  rest?: boolean;
  /** Set when the plan was split once to fit the window, so a second miss stops instead. */
  resplit?: boolean;
  costs?: PhaseCost[];
  /** Every claude session the entry started (planners, reviewers, executors, merger), for the token report. */
  sessions?: string[];
  /** Why the queue stopped on this entry; cleared by `--resume`. */
  stop?: { reason: string; at: string };
};

export type Queue = { settings: QueueSettings; entries: QueueEntry[] };

/** The share of the 7-day window queued plans fill when neither `--target` nor the queue file names one. */
export const DEFAULT_TARGET = 98;

export function validTarget(n: number): boolean {
  return Number.isFinite(n) && n > 0 && n <= 100;
}

const STAGES: readonly Stage[] =["todo", "planned", "running", "merging", "done"];
export const PLAN_ID = /^[a-z0-9][a-z0-9_-]*$/;

/** Checks a parsed queue file; throws an Error naming the first problem. */
export function validateQueue(value: unknown): Queue {
  const q = value as Queue;
  const fail = (what: string) => {
    throw new Error(`queue file: ${what}`);
  };
  if (!q || typeof q !== "object" || !q.settings || !Array.isArray(q.entries)) fail("needs `settings` and `entries`");
  const s = q.settings;
  if (!s.standingRequest?.date || !s.standingRequest?.text) fail("settings.standingRequest needs `date` and `text`");
  for (const key of ["planner", "reviewer"] as const) if (!s[key]?.model || !s[key]?.effort) fail(`settings.${key} needs \`model\` and \`effort\``);
  if (!(s.phaseCost > 0)) fail("settings.phaseCost must be a positive number");
  if (s.target !== undefined && !validTarget(s.target)) fail("settings.target must be a percentage");
  const ids = new Set<string>();
  for (const e of q.entries) {
    if (!PLAN_ID.test(e.id ?? "")) fail(`entry id \`${e.id}\` is not a plan file name`);
    if (ids.has(e.id)) fail(`entry id \`${e.id}\` appears twice`);
    ids.add(e.id);
    if (!e.brief) fail(`entry \`${e.id}\` has no brief`);
    if (!STAGES.includes(e.stage)) fail(`entry \`${e.id}\` has stage \`${e.stage}\``);
  }
  return q;
}

export function loadQueue(file: string): Queue {
  return validateQueue(JSON.parse(readFileSync(file, "utf8")));
}

export function saveQueue(file: string, queue: Queue): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(queue, null, 2)}\n`);
}

export function queueExists(file: string): boolean {
  return existsSync(file);
}

/** The first entry not done. */
export function nextEntry(queue: Queue): QueueEntry | undefined {
  return queue.entries.find((e) => e.stage !== "done");
}

/** Inserts the remainder of a split entry right after it; a taken id gets `-2`, `-3`, … */
export function insertAfter(queue: Queue, afterId: string, remainder: { id: string; brief: string }): QueueEntry {
  let id = remainder.id;
  for (let n = 2; queue.entries.some((e) => e.id === id); n++) id = `${remainder.id}-${n}`;
  const entry: QueueEntry = { id, brief: remainder.brief, stage: "todo" };
  const at = queue.entries.findIndex((e) => e.id === afterId);
  queue.entries.splice(at + 1, 0, entry);
  return entry;
}

/** What the planner's budget and the whole-plan gate weigh: a phase's forecast cost and the target, both in 7-day points. */
export type Limits = { phaseCost: number; target: number };

/**
 * How many phases the planner may plan: the room left under the target, in phases. When not even one phase fits,
 * the planner plans for a fresh window (`fresh`), and the whole-plan gate then stops the queue before the run.
 */
export function plannerBudget(used: number, settings: Limits): { maxPhases: number; fresh: boolean } {
  const room = Math.floor((settings.target - used) / settings.phaseCost);
  if (room >= 1) return { maxPhases: room, fresh: false };
  return { maxPhases: Math.max(1, Math.floor(settings.target / settings.phaseCost)), fresh: true };
}

export type PlanGate = { fits: true; forecast: number } | { fits: false; forecast: number; room: number };

/** Whether a plan of `phases` phases fits under the target; `room` is how many phases would fit now. */
export function wholePlanGate(used: number, phases: number, settings: Limits): PlanGate {
  const forecast = phases * settings.phaseCost;
  if (used + forecast <= settings.target) return { fits: true, forecast };
  return { fits: false, forecast, room: Math.max(0, Math.floor((settings.target - used) / settings.phaseCost)) };
}

/** The per-phase limit of the usage gate (docs/meta/procedures/full-execution.md#usage-gate). */
export const PHASE_LIMIT = 99;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/**
 * The usage gate's forecast for the next phase: its unit count times the median cost of a unit over the finished
 * phases given (this run's first, else the queue's earlier entries'), plus a quarter; 1 point with no history.
 */
export function phaseForecast(units: number, runCosts: PhaseCost[], earlierCosts: PhaseCost[]): number {
  const usable = (list: PhaseCost[]) => list.filter((c) => c.units > 0).map((c) => c.delta / c.units);
  const own = usable(runCosts);
  const perUnit = own.length ? own : usable(earlierCosts);
  if (!perUnit.length) return 1;
  return Math.max(units, 1) * median(perUnit) * 1.25;
}

/** The phases of a plan, by the names `phase-exec` takes: `P1` when the plan writes `**P1`, else `1`. */
export function planPhases(text: string): { name: string; units: number }[] {
  const plan = parsePlan(text);
  return plan.phases.map((p) => {
    const prefixed = new RegExp(`^\\s*[-*]\\s+\\*\\*P${p.id}\\b`, "m").test(text);
    return { name: prefixed ? `P${p.id}` : p.id, units: p.wave.length + p.tail.length };
  });
}

export type Outcome = "DONE" | "SPLIT" | "STOPPED";

/** A phase report's outcome: its **Outcome:** field. */
export function reportOutcome(report: string): Outcome | null {
  const m = /\*\*Outcome:?\*\*:?\s*`?(DONE|SPLIT|STOPPED)\b/.exec(report) ?? /^[-*]?\s*Outcome:\s*`?(DONE|SPLIT|STOPPED)\b/m.exec(report);
  return (m?.[1] as Outcome | undefined) ?? null;
}

/** A phase report's unit count (its **Units:** field), 0 when it has none. */
export function reportUnits(report: string): number {
  const m = /\*?\*?Units:?\*?\*?:?\s*(\d+)/.exec(report);
  return m ? Number(m[1]) : 0;
}

/** A phase report's *Inefficient* line, for the run reviewer. */
export function reportInefficient(report: string): string {
  const m = /^.*Inefficient:?\**:?\s*(.*)$/m.exec(report);
  return m?.[1]?.trim() || "none";
}

/**
 * The dirty paths of `git status --short` that stop a run (docs/meta/procedures/full-execution.md#after-each-phase,
 * step 3): every path but Markdown under docs/proposals/ or docs/meta/ that is not the running proposal and that
 * the proposal does not name.
 */
export function blockingDirtyPaths(status: string, proposalId: string, proposalText: string): string[] {
  return status
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => l.slice(3).replace(/^.* -> /, "").trim())
    .filter((path) => {
      const markdown = /^docs\/(proposals|meta)\/.*\.md$/.test(path);
      if (!markdown) return true;
      if (path.endsWith(`/${proposalId}.md`)) return true;
      return proposalText.includes(path);
    });
}

/** Whether a change to these paths reaches the build (anything outside docs/meta/, docs/proposals/ and root Markdown). */
export function buildReads(paths: string[]): boolean {
  return paths.some((p) => p && !/^docs\/(meta|proposals)\//.test(p) && !/^[^/]+\.md$/.test(p));
}
