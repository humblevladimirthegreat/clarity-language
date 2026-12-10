/**
 * The prices the runner learns from past runs, and the forecasts it builds from them. A price is learned in USD
 * from the phase lines of `tmp/state/full-runs.jsonl` and the planning steps, pooled only over records on one
 * model family, and turned into calculated points when it is read. Pure but for `readPhaseLines`.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { findPhase, parsePlan } from "./brief-plan.ts";
import {
  calculatedPoints,
  DEFAULT_CONDUCTOR_USD,
  DEFAULT_PLANNING_USD,
  DEFAULT_UNIT_USD,
  MODEL_FAMILIES,
  type ModelFamily,
  modelFamily,
  nearestPriced,
} from "./calculated-points.ts";

/** One planned unit on a phase line: the workers that ran it, their dollars and their model. */
export type PhaseUnit = { id?: string; workers?: number; cost_usd?: number | null; model?: string | null };

/** The fields of a full-runs phase line that the prices read. */
export type PhaseLine = {
  role: string;
  units?: PhaseUnit[];
  /** The conductor's own dollars: the session's `cost_usd` less every subagent's. */
  conductor_usd?: number;
  /** The conductor's resolved model; missing on older lines. */
  conductor_model?: string;
  /** The session's dollars by model name, subagents included. */
  models?: Record<string, number>;
};

/** The phase lines of `<root>/tmp/state/full-runs.jsonl` in file order; [] when the file is missing. */
export function readPhaseLines(root: string): PhaseLine[] {
  const file = join(root, "tmp/state/full-runs.jsonl");
  if (!existsSync(file)) return [];
  const lines: PhaseLine[] = [];
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    if (!raw.trim()) continue;
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      continue;
    }
    if (parsed && typeof parsed === "object" && (parsed as { role?: unknown }).role === "phase") lines.push(parsed as PhaseLine);
  }
  return lines;
}

/** A recorded planning step: its dollars and the planner's model (missing on older records). */
export type PlanningStep = { usd?: number; model?: string };

/** The learned prices in USD by family; a family with no history has no entry. */
export type PriceBook = {
  unit: Partial<Record<ModelFamily, number>>;
  conductor: Partial<Record<ModelFamily, number>>;
  planning: Partial<Record<ModelFamily, number>>;
  /** The mean of the most recent planning steps that record no model; null when there are none. */
  planningUnmodelled: number | null;
};

export type Price = {
  usd: number;
  points: number;
  /** The family the price is for. */
  family: ModelFamily;
  from: "own" | "unmodelled" | "nearest" | "default";
  /** For a `nearest` price, the family whose history gave it. */
  source?: ModelFamily;
};

export type PriceWindows = { units: number; phases: number; planning: number };

const DEFAULT_WINDOWS: PriceWindows = { units: 60, phases: 20, planning: 20 };

/** A unit's family: its model's, `opus` when it records none. */
function unitFamily(unit: PhaseUnit): ModelFamily {
  return modelFamily(unit.model) ?? "opus";
}

function priced(unit: PhaseUnit): boolean {
  return (unit.workers ?? 0) > 0 && typeof unit.cost_usd === "number";
}

/**
 * A phase line's conductor family: its `conductor_model`; else the family with the most dollars in `models` once
 * the line's units' dollars are taken off; else `opus`.
 */
export function conductorFamily(line: PhaseLine): ModelFamily {
  const named = modelFamily(line.conductor_model);
  if (named) return named;
  const left = new Map<ModelFamily, number>();
  for (const [name, usd] of Object.entries(line.models ?? {})) {
    const family = modelFamily(name);
    if (family) left.set(family, (left.get(family) ?? 0) + usd);
  }
  for (const unit of line.units ?? []) {
    if (typeof unit.cost_usd !== "number") continue;
    const family = unitFamily(unit);
    if (left.has(family)) left.set(family, left.get(family)! - unit.cost_usd);
  }
  let best: ModelFamily | null = null;
  for (const [family, usd] of left) if (usd > 0 && (best === null || usd > left.get(best)!)) best = family;
  return best ?? "opus";
}

function byFamily<T>(items: T[], family: (item: T) => ModelFamily | null): Map<ModelFamily, T[]> {
  const out = new Map<ModelFamily, T[]>();
  for (const item of items) {
    const f = family(item);
    if (f === null) continue;
    const list = out.get(f) ?? [];
    list.push(item);
    out.set(f, list);
  }
  return out;
}

function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** The prices learned from phase lines (in file order) and planning steps (oldest first), over the most recent records of each family. */
export function priceBook(lines: PhaseLine[], planning: PlanningStep[], windows: PriceWindows = DEFAULT_WINDOWS): PriceBook {
  const book: PriceBook = { unit: {}, conductor: {}, planning: {}, planningUnmodelled: null };
  const units = lines.flatMap((line) => (line.units ?? []).filter(priced));
  for (const [family, list] of byFamily(units, unitFamily)) {
    const recent = list.slice(-windows.units);
    book.unit[family] = recent.reduce((sum, u) => sum + (u.cost_usd as number), 0) / recent.length;
  }
  const phases = lines.filter((line) => typeof line.conductor_usd === "number");
  for (const [family, list] of byFamily(phases, conductorFamily)) {
    book.conductor[family] = mean(list.slice(-windows.phases).map((line) => line.conductor_usd as number));
  }
  const steps = planning.filter((step) => typeof step.usd === "number");
  for (const [family, list] of byFamily(steps, (step) => modelFamily(step.model))) {
    book.planning[family] = mean(list.slice(-windows.planning).map((step) => step.usd as number));
  }
  const unmodelled = steps.filter((step) => modelFamily(step.model) === null);
  if (unmodelled.length) book.planningUnmodelled = mean(unmodelled.slice(-windows.planning).map((step) => step.usd as number));
  return book;
}

function lookup(learned: Partial<Record<ModelFamily, number>>, family: ModelFamily, unmodelled: number | null, fallback: number): Price {
  const make = (usd: number, from: Price["from"], source?: ModelFamily): Price => ({ usd, points: calculatedPoints(usd), family, from, ...(source ? { source } : {}) });
  const own = learned[family];
  if (own !== undefined) return make(own, "own");
  if (unmodelled !== null) return make(unmodelled, "unmodelled");
  const near = nearestPriced(family, learned);
  if (near) return make(near.value, "nearest", near.family);
  return make(fallback, "default");
}

/** The learned price of one unit on `family`. */
export function unitPrice(book: PriceBook, family: ModelFamily): Price {
  return lookup(book.unit, family, null, DEFAULT_UNIT_USD);
}

/** The learned price of one phase's conductor on `family`. */
export function conductorPrice(book: PriceBook, family: ModelFamily): Price {
  return lookup(book.conductor, family, null, DEFAULT_CONDUCTOR_USD);
}

/** The learned price of one planning step on `family`; steps with no model stand in when the family has none. */
export function planningPrice(book: PriceBook, family: ModelFamily): Price {
  return lookup(book.planning, family, book.planningUnmodelled, DEFAULT_PLANNING_USD);
}

/**
 * The family each unit of phase `phase` runs on, its wave then its tail: the `model:` its agent line names,
 * `opus` when it names none or an unknown one, and `opus` read as `fable` while `fableOverride` is on.
 */
export function planUnitModels(planText: string, phase: string, fableOverride: boolean): ModelFamily[] {
  const plan = parsePlan(planText);
  const found = findPhase(plan, phase);
  if (!found) return [];
  return [...found.wave, ...found.tail].map((id) => {
    const line = plan.units.find((unit) => unit.id === id)?.agentLine ?? "";
    const family = modelFamily(/\bmodel:\s*([\w.-]+)/.exec(line)?.[1]) ?? "opus";
    return family === "opus" && fableOverride ? "fable" : family;
  });
}

/** How much a phase forecast adds over its prices, for what they miss. */
const PHASE_MARGIN = 1.25;

function priceNote(price: Price): string {
  if (price.from === "nearest") return ` (from ${price.source})`;
  if (price.from === "default") return " (default)";
  return "";
}

/**
 * A phase's forecast: (the conductor price + each unit's price) × 1.25. `text` names the models priced for,
 * with each price in points before the margin: `conductor fable 0.28 + 4 unit(s): fable×3 0.56, sonnet×1 0.01`.
 */
export function forecastPhase(book: PriceBook, conductor: ModelFamily, units: ModelFamily[]): { usd: number; points: number; text: string } {
  const lead = conductorPrice(book, conductor);
  let usd = lead.usd;
  const groups: string[] = [];
  for (const family of MODEL_FAMILIES) {
    const count = units.filter((u) => u === family).length;
    if (!count) continue;
    const price = unitPrice(book, family);
    usd += price.usd * count;
    groups.push(`${family}×${count} ${(price.points * count).toFixed(2)}${priceNote(price)}`);
  }
  usd *= PHASE_MARGIN;
  const unitsText = `${units.length} unit(s)${groups.length ? `: ${groups.join(", ")}` : ""}`;
  const text = `conductor ${conductor} ${lead.points.toFixed(2)}${priceNote(lead)} + ${unitsText}`;
  return { usd, points: calculatedPoints(usd), text };
}

/** A plan's forecast in points: each phase's forecast, plus one planning price when `planning` names the planner's family. */
export function forecastPlan(book: PriceBook, conductor: ModelFamily, phases: ModelFamily[][], planning: ModelFamily | null): number {
  const phasePoints = phases.reduce((sum, units) => sum + forecastPhase(book, conductor, units).points, 0);
  return phasePoints + (planning ? planningPrice(book, planning).points : 0);
}

/** How many leading phases fit together in `room` points. */
export function fittingPhases(phasePoints: number[], room: number): number {
  let used = 0;
  let count = 0;
  for (const points of phasePoints) {
    if (used + points > room) break;
    used += points;
    count++;
  }
  return count;
}
