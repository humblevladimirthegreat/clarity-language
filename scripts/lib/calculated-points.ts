/**
 * Calculated points: a dollar figure turned into usage-window points at the time it is read.
 * Records store USD; every reader converts with `calculatedPoints`, so a new rate reprices all of them.
 * Browser-safe: it imports nothing, so the runner UI bundles it for the page.
 */

/**
 * Usage-window points per USD of runner sessions. Measured on 2026-12-09: 11 stories run back to back
 * moved the 7-day window from 39 to 60 (21 points) for $259.17 of runner sessions, 21 / 259.17 ≈ 0.081.
 * The window reads in whole points, so the rate is good to about ±5%; `npm run run-stats` reports
 * dollars per point, and that figure is how the rate is retuned.
 */
export const POINTS_PER_USD = 0.081;

/** The calculated points of `usd` dollars at `rate` points per dollar. */
export function calculatedPoints(usd: number, rate = POINTS_PER_USD): number {
  return usd * rate;
}

/** Points written to two decimals with their unit: `0.24 pts`. */
export function formatPoints(points: number): string {
  return `${points.toFixed(2)} pts`;
}

/** The model families in price order, dearest first. */
export const MODEL_FAMILIES = ["fable", "opus", "sonnet", "haiku"] as const;

export type ModelFamily = (typeof MODEL_FAMILIES)[number];

/** The family a model name belongs to (`claude-opus-5-5`, `opus`, `fable-5-2`), or null when it names none. */
export function modelFamily(name: string | null | undefined): ModelFamily | null {
  if (!name) return null;
  const m = /fable|opus|sonnet|haiku/.exec(name.toLowerCase());
  return m ? (m[0] as ModelFamily) : null;
}

/**
 * The value of the family nearest to `family` in price order that has one (the family itself first),
 * a tie going to the dearer family; null when no family has a value.
 */
export function nearestPriced<T>(family: ModelFamily, learned: Partial<Record<ModelFamily, T>>): { family: ModelFamily; value: T } | null {
  const at = MODEL_FAMILIES.indexOf(family);
  for (let distance = 0; distance < MODEL_FAMILIES.length; distance++) {
    for (const i of [at - distance, at + distance]) {
      const near = MODEL_FAMILIES[i];
      if (near !== undefined && learned[near] !== undefined) return { family: near, value: learned[near] as T };
    }
  }
  return null;
}

/** The no-history defaults, in USD so a new rate reprices them: a unit, a phase's conductor, a planning step. */
export const DEFAULT_UNIT_USD = 2.5;
export const DEFAULT_CONDUCTOR_USD = 3.5;
export const DEFAULT_PLANNING_USD = 5;
