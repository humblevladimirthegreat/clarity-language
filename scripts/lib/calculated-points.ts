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
