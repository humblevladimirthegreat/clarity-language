/**
 * The queue file of `npm run run-queue` and the pure decisions the loop makes on it: which ticket is next, how
 * large a plan may be, whether a plan or a phase fits under the ceiling (the plan and phase budget checks), a
 * plan's phase names, a phase report's outcome, and which dirty paths a run may keep going past
 * (docs/meta/procedures/run-queue.md).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { parsePlan } from "./brief-plan.ts";
import { isEditorNote } from "./plan-paths.ts";

export type AgentSetting = { model: string; effort: string };

export type Trial = { status: "pending"; models: [string, string] } | { status: "done"; winner: string; date: string; reason: string };

export type QueueSettings = {
  /** The user's standing request to plan and run every ticket: its date and wording. */
  standingRequest: { date: string; text: string };
  planner: AgentSetting;
  reviewer: AgentSetting;
  /** The 7-day window points one phase is forecast to cost, for the plan budget check. */
  phasePrice: number;
  /** The share of the 7-day window, in percent, that queued plans may fill; `--ceiling` overrides it; a run needs it or `--plans`, and 98 applies with only `--plans`. */
  ceiling?: number;
  /** A planner trial: the first ticket planned while it is pending is planned by both models, and the reviewer picks. */
  trial?: Trial;
};

export type TicketStatus = "todo" | "planned" | "running" | "merging" | "done";

/** One finished phase's cost, for the per-phase forecast. */
export type PhaseCost = { phase: string; units: number; delta: number };

export type Ticket = {
  /** The plan's file name without `.md`, the run branch `run/<id>` and the run worktree `.claude/worktrees/<id>`. */
  id: string;
  /** The ready proposal to plan from, by file name (`name.md`). */
  proposal: string;
  /** The part of the proposal to plan; the whole proposal when absent. */
  part?: string;
  status: TicketStatus;
  /** Phase names as the plan gives them, set when the plan passes review. */
  phases?: string[];
  /** The next phase to run, and whether it was started before (`--rest`). */
  phase?: string;
  rest?: boolean;
  /** Set when the plan was trimmed once to fit the window, so a second miss stops instead. */
  trimmed?: boolean;
  costs?: PhaseCost[];
  /** Every claude session the ticket started (planners, reviewers, executors, merger), for the token report. */
  sessions?: string[];
  /** Why the queue stopped on this ticket; cleared by `--resume`. */
  stop?: { reason: string; at: string };
};

/** What a planner hands back when it cannot fit the whole of its ticket: the rest of the same proposal. */
export type Carryover = { id: string; part: string };

export type Queue = { settings: QueueSettings; tickets: Ticket[] };

/** The share of the 7-day window queued plans fill when neither `--ceiling` nor the queue file names one. */
export const DEFAULT_CEILING = 98;

export function validCeiling(n: number): boolean {
  return Number.isFinite(n) && n > 0 && n <= 100;
}

const STATUSES: readonly TicketStatus[] = ["todo", "planned", "running", "merging", "done"];
export const PLAN_ID = /^[a-z0-9][a-z0-9_-]*$/;
/** A proposal's file name, with or without `.md`. */
const PROPOSAL_NAME = /^[a-z0-9][a-z0-9_-]*(\.md)?$/;

/** A proposal's file name with `.md`. */
export function proposalName(proposal: string): string {
  return proposal.endsWith(".md") ? proposal : `${proposal}.md`;
}

/** Checks a parsed queue file; throws an Error naming the first problem. */
export function validateQueue(value: unknown): Queue {
  const q = value as Queue;
  const fail = (what: string) => {
    throw new Error(`queue file: ${what}`);
  };
  if (!q || typeof q !== "object" || !q.settings || !Array.isArray(q.tickets)) fail("needs `settings` and `tickets`");
  const s = q.settings;
  if (!s.standingRequest?.date || !s.standingRequest?.text) fail("settings.standingRequest needs `date` and `text`");
  for (const key of ["planner", "reviewer"] as const) if (!s[key]?.model || !s[key]?.effort) fail(`settings.${key} needs \`model\` and \`effort\``);
  if (!(s.phasePrice > 0)) fail("settings.phasePrice must be a positive number");
  if (s.ceiling !== undefined && !validCeiling(s.ceiling)) fail("settings.ceiling must be a percentage");
  const ids = new Set<string>();
  for (const t of q.tickets) {
    if (!PLAN_ID.test(t.id ?? "")) fail(`ticket id \`${t.id}\` is not a plan file name`);
    if (ids.has(t.id)) fail(`ticket id \`${t.id}\` appears twice`);
    ids.add(t.id);
    if (!PROPOSAL_NAME.test(t.proposal ?? "")) fail(`ticket \`${t.id}\` needs \`proposal\`, a proposal's file name`);
    if (t.part !== undefined && (typeof t.part !== "string" || !t.part.trim())) fail(`ticket \`${t.id}\` has an empty \`part\``);
    if (!STATUSES.includes(t.status)) fail(`ticket \`${t.id}\` has status \`${t.status}\``);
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

/** The first ticket not done. */
export function nextTicket(queue: Queue): Ticket | undefined {
  return queue.tickets.find((t) => t.status !== "done");
}

/** Inserts a carryover ticket, for the same proposal, right after the ticket it came from; a taken id gets `-2`, `-3`, … */
export function insertCarryover(queue: Queue, afterId: string, carryover: Carryover): Ticket {
  let id = carryover.id;
  for (let n = 2; queue.tickets.some((t) => t.id === id); n++) id = `${carryover.id}-${n}`;
  const at = queue.tickets.findIndex((t) => t.id === afterId);
  const ticket: Ticket = { id, proposal: queue.tickets[at]!.proposal, part: carryover.part, status: "todo" };
  queue.tickets.splice(at + 1, 0, ticket);
  return ticket;
}

/** What the planner's budget and the plan budget check weigh: a phase's forecast price and the ceiling, both in 7-day points. */
export type Limits = { phasePrice: number; ceiling: number };

/**
 * How many phases the planner may plan: the room left under the ceiling, in phases. When not even one phase fits,
 * the planner plans for a fresh window (`fresh`), and the plan budget check then stops the queue before the run.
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

/** The per-phase limit of the phase budget check (docs/meta/procedures/full-execution.md#usage-gate). */
export const PHASE_LIMIT = 99;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/**
 * The phase budget check's forecast for the next phase: its unit count times the median cost of a unit over the
 * finished phases given (this run's first, else the queue's earlier tickets'), plus a quarter; 1 point with no history.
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

export type Outcome = "DONE" | "PARTIAL" | "BLOCKED";

/** The former spellings a report may still use: `SPLIT` is `PARTIAL`, `STOPPED` is `BLOCKED`. */
const FORMER_OUTCOME: Record<string, Outcome> = { SPLIT: "PARTIAL", STOPPED: "BLOCKED" };

/** A phase report's outcome: its **Outcome:** field, with a former spelling read as the current one. */
export function reportOutcome(report: string): Outcome | null {
  const words = "DONE|PARTIAL|BLOCKED|SPLIT|STOPPED";
  const m = new RegExp(`\\*\\*Outcome:?\\*\\*:?\\s*\`?(${words})\\b`).exec(report) ?? new RegExp(`^[-*]?\\s*Outcome:\\s*\`?(${words})\\b`, "m").exec(report);
  if (!m) return null;
  return FORMER_OUTCOME[m[1]!] ?? (m[1] as Outcome);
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
 * The dirty paths of `git status --short` that stop a run (docs/meta/procedures/full-execution.md#after-each-phase,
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
