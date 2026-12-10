/**
 * The phase price the runner learns from past runs, and the forecasts it builds from it. A price is learned in USD
 * from the phase lines of `tmp/state/full-runs.jsonl`, pooled only over lines on one model family, and turned into
 * calculated points when it is read. Pure but for `readPhaseLines`.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { calculatedPoints, DEFAULT_PHASE_USD, type ModelFamily, modelFamily, nearestPriced } from "./calculated-points.ts";

/** One planned unit on an older phase line: its dollars and its model. */
export type PhaseUnit = { id?: string; workers?: number; cost_usd?: number | null; model?: string | null };

/** The fields of a full-runs phase line that the price reads. */
export type PhaseLine = {
  role: string;
  /** The session's dollars, subagents included. */
  cost_usd?: number;
  /** The phase owner's resolved model (`fable` under `--fable-override`, else its `--model`). */
  owner_model?: string;
  /** An older line's conductor model, read as the phase's model. */
  conductor_model?: string;
  /** The session's dollars by model name, subagents included. */
  models?: Record<string, number>;
  /** An older line's planned units. */
  units?: PhaseUnit[];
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

/** The learned phase price in USD by family; a family with no history has no entry. */
export type PriceBook = { phase: Partial<Record<ModelFamily, number>> };

export type Price = {
  usd: number;
  points: number;
  /** The family the price is for. */
  family: ModelFamily;
  from: "own" | "nearest" | "default";
  /** For a `nearest` price, the family whose history gave it. */
  source?: ModelFamily;
};

/** How many of a family's most recent phases its price is the mean of. */
export const PHASE_WINDOW = 20;

/**
 * A phase line's family: its `owner_model`, else an older line's `conductor_model`; else the family with the most
 * dollars in `models` once the line's units' dollars are taken off; else `opus`.
 */
export function phaseFamily(line: PhaseLine): ModelFamily {
  const named = modelFamily(line.owner_model) ?? modelFamily(line.conductor_model);
  if (named) return named;
  const left = new Map<ModelFamily, number>();
  for (const [name, usd] of Object.entries(line.models ?? {})) {
    const family = modelFamily(name);
    if (family) left.set(family, (left.get(family) ?? 0) + usd);
  }
  for (const unit of line.units ?? []) {
    if (typeof unit.cost_usd !== "number") continue;
    const family = modelFamily(unit.model) ?? "opus";
    if (left.has(family)) left.set(family, left.get(family)! - unit.cost_usd);
  }
  let best: ModelFamily | null = null;
  for (const [family, usd] of left) if (usd > 0 && (best === null || usd > left.get(best)!)) best = family;
  return best ?? "opus";
}

/** The phase price learned from phase lines (in file order): per family, the mean `cost_usd` of its most recent `window` lines. */
export function priceBook(lines: PhaseLine[], window = PHASE_WINDOW): PriceBook {
  const book: PriceBook = { phase: {} };
  const byFamily = new Map<ModelFamily, number[]>();
  for (const line of lines) {
    if (typeof line.cost_usd !== "number") continue;
    const family = phaseFamily(line);
    byFamily.set(family, [...(byFamily.get(family) ?? []), line.cost_usd]);
  }
  for (const [family, costs] of byFamily) {
    const recent = costs.slice(-window);
    book.phase[family] = recent.reduce((a, b) => a + b, 0) / recent.length;
  }
  return book;
}

/** The price of one phase on `family`: its own history, else the nearest family's, else `DEFAULT_PHASE_USD`. */
export function phasePrice(book: PriceBook, family: ModelFamily): Price {
  const make = (usd: number, from: Price["from"], source?: ModelFamily): Price => ({ usd, points: calculatedPoints(usd), family, from, ...(source ? { source } : {}) });
  const own = book.phase[family];
  if (own !== undefined) return make(own, "own");
  const near = nearestPriced(family, book.phase);
  if (near) return make(near.value, "nearest", near.family);
  return make(DEFAULT_PHASE_USD, "default");
}

/** A price's note for the log: ` (from opus)`, ` (default)`, or nothing for its own. */
export function priceNote(price: Price): string {
  if (price.from === "nearest") return ` (from ${price.source})`;
  if (price.from === "default") return " (default)";
  return "";
}

/** A story's forecast: `phases` (its `size`, one when it has none) × the phase price on `family`. */
export function forecastStory(book: PriceBook, family: ModelFamily, phases: number | null): { points: number; phases: number; price: Price } {
  const count = phases && phases > 0 ? phases : 1;
  const price = phasePrice(book, family);
  return { points: price.points * count, phases: count, price };
}
