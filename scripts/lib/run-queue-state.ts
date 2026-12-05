/**
 * The queue file of `npm run run-queue` and the pure decisions the loop makes on it: which ticket is next, how
 * large a plan may be, whether a plan or a phase fits under the ceiling (the plan and phase budget checks), a
 * plan's phase names, a phase report's outcome, and which dirty paths a run may keep going past
 * (docs/meta/procedures/queues.md).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { parsePlan } from "./brief-plan.ts";
import { isEditorNote } from "./plan-paths.ts";

export type AgentSetting = { model: string; effort: string };

/**
 * One planner trial's outcome, kept when trials repeat (`every`). `a` and `b` are the planners' models, `checkedBy`
 * the models that checked plans A and B, and `rounds` the check rounds each plan took to pass (null when it did
 * not); `judge` is the model that picked, or `none`.
 */
export type TrialResult = {
  ticket: string;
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
 * between the plans that passed. A pending trial with `every` stays pending: each ticket is a trial, the two models
 * swap sides A and B from one trial to the next, and each outcome is added to `results`.
 */
export type Trial =
  | { status: "pending"; models: [string, string]; every?: boolean; judge?: AgentSetting; results?: TrialResult[] }
  | { status: "done"; winner: string; date: string; reason: string };

export type QueueSettings = {
  /** The user's standing request to plan and run every ticket: its date and wording. */
  standingRequest: { date: string; text: string };
  /** The planner's model and effort; `DEFAULT_PLANNER` when the file leaves it out. */
  planner: AgentSetting;
  /** The plan checker's model and effort, also used for the run merger and the retro; `DEFAULT_CHECKER` when the file leaves it out. */
  checker: AgentSetting;
  /** The 7-day window points one phase is forecast to cost, for the plan budget check. */
  phasePrice: number;
  /** A planner trial, only when the user asks for one: the first ticket planned while it is pending is planned by both models, each plan checked by the other model, and the judge picks. */
  trial?: Trial;
};

export type TicketStatus = "todo" | "planned" | "running" | "merging" | "done";

/** One finished phase's cost, for the per-phase forecast. */
export type PhaseCost = { phase: string; units: number; delta: number };

/**
 * What one step of a ticket used of the 7-day window (planning, a plan check, a trim, a phase, a rebase, the retro),
 * in points; null when a reading failed or the window reset between the two readings, so the step went unmeasured.
 */
export type StepCost = { step: string; points: number | null };

export type Ticket = {
  /** The plan's file name without `.md`, the run branch `run/<id>` and the run worktree `.claude/worktrees/<id>`. */
  id: string;
  /** The ready proposal to plan from, by file name (`name.md`). */
  proposal: string;
  /** The part of the proposal to plan; the whole proposal when absent. */
  part?: string;
  status: TicketStatus;
  /** Phase names as the plan gives them, set when the plan passes the plan check. */
  phases?: string[];
  /** The next phase to run, and whether it was started before (`--rest`). */
  phase?: string;
  rest?: boolean;
  /** Set when the plan was trimmed once to fit the window, so a second miss stops instead. */
  trimmed?: boolean;
  costs?: PhaseCost[];
  /** Every step's usage, in the order the steps ran, for the per-plan and per-queue totals. */
  spent?: StepCost[];
  /** Every claude session the ticket started (planners, plan checkers, conductors, merger, retro), for the token report. */
  sessions?: string[];
  /** Why the queue stopped on this ticket; cleared by `--resume`. */
  stop?: { reason: string; at: string };
};

/** What a planner hands back when it cannot fit the whole of its ticket: the rest of the same proposal. */
export type Carryover = { id: string; part: string };

export type Queue = { settings: QueueSettings; tickets: Ticket[] };

/** The planner and plan checker a queue file that names neither gets: Opus plans, Fable checks. */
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

const STATUSES: readonly TicketStatus[] = ["todo", "planned", "running", "merging", "done"];
export const PLAN_ID = /^[a-z0-9][a-z0-9_-]*$/;
/** A proposal's file name, with or without `.md`. */
const PROPOSAL_NAME = /^[a-z0-9][a-z0-9_-]*(\.md)?$/;

/** A proposal's file name with `.md`. */
export function proposalName(proposal: string): string {
  return proposal.endsWith(".md") ? proposal : `${proposal}.md`;
}

/** Checks a parsed queue file and fills a left-out planner or checker with its default; throws an Error naming the first problem. */
export function validateQueue(value: unknown): Queue {
  const q = value as Queue;
  const fail = (what: string) => {
    throw new Error(`queue file: ${what}`);
  };
  if (!q || typeof q !== "object" || !q.settings || !Array.isArray(q.tickets)) fail("needs `settings` and `tickets`");
  const s = q.settings;
  if (!s.standingRequest?.date || !s.standingRequest?.text) fail("settings.standingRequest needs `date` and `text`");
  s.planner ??= { ...DEFAULT_PLANNER };
  s.checker ??= { ...DEFAULT_CHECKER };
  for (const key of ["planner", "checker"] as const) if (!s[key].model || !s[key].effort) fail(`settings.${key} needs \`model\` and \`effort\``);
  if (!(s.phasePrice > 0)) fail("settings.phasePrice must be a positive number");
  // The ceiling is the run's (`--ceiling`), never the queue file's, so one run's window limit cannot outlive it.
  if ("ceiling" in s) fail("settings.ceiling is not read: give the run `--ceiling PERCENT` or `--plans N` instead");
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
 * add up. The cost of a unit is this run's, else the queue's earlier tickets' when this run's is still 0; 1 point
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

/** One ticket's usage: its total, then each step's points, `?` for an unmeasured one. */
export function ticketSpentLine(ticket: Ticket): string {
  const steps = ticket.spent ?? [];
  if (!steps.length) return `${ticket.id} has no usage measured`;
  return `${ticket.id} used ${totalText(steps)}: ${steps.map((s) => `${s.step} ${s.points === null ? "?" : points(s.points)}`).join(", ")}`;
}

/** The queue's usage over every ticket that has steps recorded, and how many tickets those are. */
export function queueSpentLine(queue: Queue): string {
  const tickets = queue.tickets.filter((t) => t.spent?.length);
  return `${totalText(tickets.flatMap((t) => t.spent!))} over ${tickets.length} ticket(s)`;
}

/**
 * What is left of the queue once a phase of `current` ends: `phasesLeft` phases of its plan, then every ticket after
 * it not yet done, with the phases of those already planned. `limitNote` adds the plans limit when it ends the run sooner.
 */
export function remainingLine(queue: Queue, current: Ticket, phasesLeft: number, limitNote = ""): string {
  const after = queue.tickets.filter((t) => t !== current && t.status !== "done");
  const planned = after.filter((t) => t.phases?.length);
  const phases = planned.reduce((n, t) => n + t.phases!.length - Math.max(0, t.phases!.indexOf(t.phase ?? "")), 0);
  const unplanned = after.length - planned.length;
  const parts = [planned.length ? `${planned.length} planned with ${phases} phase(s)` : "", unplanned ? `${unplanned} not planned yet` : ""].filter(Boolean);
  const rest = after.length ? `${after.length} plan(s) after it (${parts.join(", ")})` : "no plan after it";
  return `left: ${phasesLeft} phase(s) of ${current.id}; ${rest}${limitNote}`;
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
