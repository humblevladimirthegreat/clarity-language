/**
 * What `npm run run-queue` keeps per story and the pure decisions the loop makes: the cost records of a story's run
 * (its run is `run-queue-life.ts`), the ceiling the ceiling check reads, a phase report's outcome,
 * and which dirty paths a run may keep going past (runner/docs/queues.md). An old plan's phases are
 * `old-plans.ts`'s.
 */
import { existsSync, readdirSync } from "node:fs";
import { relative } from "node:path";

import type { SpentStep, StoredStep } from "./backlog-schemas.ts";
import { matchesAny } from "./path-patterns.ts";
import { PROJECT } from "./this-project.ts";
import { isNoLinkPath, type PhaseName, runLogFile, runRecordFile, runStateDir } from "./plan-paths.ts";
import { type Checkout, checkoutAt } from "./checkouts.ts";
import { addCell, addCells, type Cells, cellOf, FALLBACK_TRANSPORT, roundCells } from "./calculated-points.ts";
import { UNRECORDED_MODEL } from "./models/names.ts";


/**
 * One finished phase's cost: its units (0 under a phase owner; an older phase's planned units), its dollars (`usd`,
 * the phase step's), and its 7-day window points (`delta`, missing on a phase whose readings straddled a reset).
 * `model` is the phase owner's resolved model (an older phase's conductor's); missing on a phase recorded before the
 * runner kept it, which counts as `UNRECORDED_MODEL`.
 */
export type PhaseCost = { phase: PhaseName; units: number; delta?: number | undefined; usd?: number | undefined; model?: string | undefined };

/** A step's cost as the runner writes it: its step one it writes today (`SpentStep`). */
export type NewStepCost = Omit<StepCost, "step"> & { step: SpentStep };

/** One usage reading as a step record keeps it: the 7-day window's used share, and its reset time as an ISO string. */
export type StepReading = { used: number; resets_at: string | null };

/** A usage reading (`Reading`, `run-queue-procs.ts`, whose `resetsAt` is in epoch seconds) as a step record keeps it. */
export function stepReading(r: { used: number; resetsAt: number }): StepReading {
  return { used: r.used, resets_at: Number.isFinite(r.resetsAt) ? new Date(r.resetsAt * 1000).toISOString() : null };
}

/**
 * What one step of a story used (a phase, a rebase, the retro; planning, a plan check's revision or a trim on an older story): its usage
 * readings before and after, each missing when that reading failed; of the 7-day window in points, null when a reading
 * failed or the window reset between the two readings, so the step went unmeasured, and missing on an entry that keeps
 * only its readings; and in dollars, the `total_cost_usd` its sessions recorded.
 */
export type StepCost = {
  step: StoredStep;
  points?: number | null | undefined;
  before?: StepReading | undefined;
  after?: StepReading | undefined;
  /** The step's dollar cost (`stepCost`); missing on a step recorded before the runner kept costs. */
  usd?: number | undefined;
  /** The step's dollars by cell (`stepCost`); missing on a step recorded before the runner kept cells, which `stepCells` then infers. */
  cells?: Cells | undefined;
  /** Set when another slot was busy while the step ran: the step's window reading covers that slot's work too. */
  shared?: true | undefined;
  /** The step's exit code, when it matters later (the retro's: `optimize` runs only after a retro that exited 0). */
  exit?: number | undefined;
  /**
   * Set on a `retro` entry the retro gate (`retroGate`, `retro-gate.ts`) skipped, with `usd: 0`: why, as
   * `small story, no incident` or `skipRetro`. It stands for the retro and the optimize both done.
   */
  skipped?: string | undefined;
  /** The resolved model of the step's agent: the phase owner's on a phase step (an older one's conductor's), the planner's on an older story's planning and trim; missing on other steps and older entries. */
  model?: string | undefined;
  /** Set on a phase owner's or a fix's step that ended partway, with no report, because its driver was lost: its spend is what it used before it ended. */
  interrupted?: true | undefined;
};

/**
 * The phase owner's tier for a story whose front matter names no `model`, resolved and then moved by `modelOverrides`
 * (`ownerModel`): its effort is always the story's own `effort`.
 */
export const OWNER_MODEL = "deep";
/** The tier and effort of the agents that go over a run's work (the run merger, the auditor, the retro), the tier resolved through `modelOverrides` (`checkerAgent`). */
export const CHECKER: { readonly model: string; readonly effort: string } = { model: "deep", effort: "high" };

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

/** A wall-clock span in milliseconds as the queue's log gives it: `42s` under a minute, else `16m06s`. */
export function duration(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m${String(s % 60).padStart(2, "0")}s`;
}

/** A dollar amount as the queue's log gives it: `$1.23`. */
export function dollars(n: number): string {
  return `$${n.toFixed(2)}`;
}

/** One session's recorded dollars, and the same dollars by cell (`lineCells`). */
export type SessionUsd = { usd: number; cells: Cells };

/**
 * A step's dollar cost from the story's session costs at its begin (`before`) and its end (`after`), by session: what
 * each session added, so a session resumed in this step counts only its new cost, and the same by cell. Rounded to the cent.
 */
export function stepCost(before: Map<string, SessionUsd>, after: Map<string, SessionUsd>): SessionUsd {
  let sum = 0;
  let cells: Cells = {};
  for (const [session, now] of after) {
    const then = before.get(session);
    sum += Math.max(0, now.usd - (then?.usd ?? 0));
    for (const [cell, usd] of Object.entries(now.cells)) addCell(cells, cell, Math.max(0, usd - (then?.cells[cell] ?? 0)));
  }
  cells = roundCells(cells);
  return { usd: Math.round(sum * 100) / 100, cells };
}

/**
 * A priced step's dollars by cell: its `cells`, else all its dollars in the cell of its `model` (else `UNRECORDED_MODEL`) under
 * `session` for a session build's entry and `process` for any other, since every entry before cells were kept ran so.
 */
export function stepCells(step: Pick<StepCost, "usd" | "cells" | "model"> & { sessionBuild?: true | undefined }): Cells {
  if (step.cells) return step.cells;
  if (!step.usd) return {};
  return { [cellOf(step.model ?? UNRECORDED_MODEL,step.sessionBuild ? "session" : FALLBACK_TRANSPORT)]: step.usd };
}

/** What a list of steps cost in all: dollars, the same by cell, and how many steps were recorded before the runner kept costs. */
export type CostTotal = { usd: number; unpriced: number; cells: Cells };

/** The dollars a list of steps cost in all, by cell too, and how many of them were recorded before the runner kept costs. */
export function costTotal(steps: StepCost[]): CostTotal {
  let usd = 0;
  let unpriced = 0;
  let cells: Cells = {};
  for (const s of steps) {
    if (s.usd === undefined) unpriced++;
    else {
      usd += s.usd;
      cells = addCells(cells, stepCells(s));
    }
  }
  return { usd, unpriced, cells };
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
 * What is left once a phase of story `current` ends: `phasesLeft` phases of its forecast (its `size` less the phases
 * run, at least one while it is not done), then the stories in `after` (the open stories the runner would take next),
 * with the phases those under way have run. `limitNote` adds the stories limit when it ends the run sooner.
 */
export function remainingLine(after: { phases?: string[] | undefined }[], current: string, phasesLeft: number, limitNote = ""): string {
  const started = after.filter((t) => t.phases?.length);
  const ran = started.reduce((n, t) => n + t.phases!.length, 0);
  const waiting = after.length - started.length;
  const parts = [started.length ? `${started.length} under way, ${ran} phase(s) in` : "", waiting ? `${waiting} not started` : ""].filter(Boolean);
  const rest = after.length ? `${storiesWord(after.length)} after it (${parts.join(", ")})` : "no story after it";
  return `left: about ${phasesLeft} phase(s) of ${current}; ${rest}${limitNote}`;
}

/** A phase owner's outcome, or an older conductor's (`PARTIAL`, `BLOCKED`), which old reports still hold. */
export type Outcome = "DONE" | "HANDOFF" | "PARKED" | "PARTIAL" | "BLOCKED";

const OUTCOME_WORDS = "DONE|HANDOFF|PARKED|PARTIAL|BLOCKED";

/**
 * A phase report's outcome: its first line's word (`DONE`, `HANDOFF` or `PARKED`, a phase owner's, bold or in
 * backticks), else its **Outcome:** field (an older conductor's `DONE`, `PARTIAL` or `BLOCKED`); null for any other word.
 */
export function reportOutcome(report: string): Outcome | null {
  const first = new RegExp(`^[\\s*\`#]*(${OUTCOME_WORDS})\\b`).exec(report.trimStart().split("\n")[0] ?? "");
  const m =
    first ?? new RegExp(`\\*\\*Outcome:?\\*\\*:?\\s*\`?(${OUTCOME_WORDS})\\b`).exec(report) ?? new RegExp(`^[-*]?\\s*Outcome:\\s*\`?(${OUTCOME_WORDS})\\b`, "m").exec(report);
  if (!m) return null;
  return m[1] as Outcome;
}

/**
 * The value of one field of a phase report (`runs.md#phase-report`): the first line that starts, not indented, with an
 * optional list marker and then the field's name, bold or plain, its colon inside the bold or after it. A mention of the
 * field further into a line is prose, not the field. The value is trimmed, and loses a backtick pair around the whole of
 * it only when it holds no other backtick, so two names in backticks keep theirs. Empty when the field has no value, null
 * when the report has no such line.
 */
export function reportField(report: string, name: string): string | null {
  const m = new RegExp(`^(?:[-*][ \\t]+)?(?:\\*\\*${name}(?::\\*\\*|\\*\\*:)|${name}:)(.*)$`, "m").exec(report);
  return m ? m[1]!.trim().replace(/^`([^`]*)`$/, "$1").trim() : null;
}

/**
 * A phase report's *Split* field (`final-phase.md#cap-cut`): the id of the story a final phase cut the rest of its story
 * into, every backtick dropped; empty when the field names nothing, null when the report has no such line.
 */
export function reportSplit(report: string): string | null {
  return reportField(report, "Split")?.replaceAll("`", "").trim() ?? null;
}

/**
 * A phase report's *Incidents* field: the continuations, failed or restarted units and plan changes it names, or `none`.
 * Null when the report has no such line; the retro gate (`retro-gate.ts`) reads it.
 */
export function reportIncidents(report: string): string | null {
  return reportField(report, "Incidents");
}

/** A phase report's *Inefficient* field, for the retro; `none` when it is missing or empty. */
export function reportInefficient(report: string): string {
  return reportField(report, "Inefficient") || "none";
}

/**
 * A phase report's *Same fix again* field (`conducting.md#same-fix-again`), the root-cause ideas its owner wrote, for the
 * retro; `none` when it is missing, as in a report written before the line was asked for, or empty.
 */
export function reportSameFix(report: string): string {
  return reportField(report, "Same fix again") || "none";
}

/**
 * A phase report's *Resized* field (`runs.md#phase-report`), phase 1's resize of its own story from its map: the old and
 * the new size, the cost the map found and the open stories like it, for the retro; `none` when it is missing, as in a
 * later phase's report or one written before the line was asked for, or empty.
 */
export function reportResized(report: string): string {
  return reportField(report, "Resized") || "none";
}

/**
 * The dirty paths of a checkout's status entries (`statusEntries`) that stop a run
 * (runner/docs/runs.md#after-each-phase): every path but the Markdown files that no check reads, those of the backlog
 * and the plans and those the `full` check ignores (`ignores`), that are not the story's handoff and that the handoff does not name, and the story's own record and log files on its branch
 * (`runRecordFile`, `runLogFile`), which the runner writes: in a cloud run the run tree is the checkout that holds
 * them. Their folder is passed over too when git lists it as one entry, as it does a folder it tracks nothing of,
 * while it holds no other file. `root` is the checkout the entries come from; the current directory when not given.
 */
export function blockingDirtyPaths(status: readonly { code: string; path: string }[], planId: string, handoffText: string, root: Checkout = checkoutAt("."), ignores: readonly string[] = PROJECT.checks.full.ignores): string[] {
  const own = [runRecordFile(root, planId), runLogFile(root, planId)].map((file) => relative(root, file));
  const dir = runStateDir(root, planId);
  const ownDir = `${relative(root, dir)}/`;
  return status
    .map((e) => e.path)
    .filter((path) => {
      if (own.includes(path)) return false;
      if (path === ownDir && existsSync(dir) && readdirSync(dir).every((name) => own.includes(`${ownDir}${name}`))) return false;
      if (!path.endsWith(".md") || !(isNoLinkPath(path) || matchesAny(ignores, path))) return true;
      if (path.endsWith(`/${planId}.md`)) return true;
      return handoffText.includes(path);
    });
}

export { EFFORTS, type Effort } from "./agent-words.ts";
