/**
 * Calculated points: a dollar figure turned into usage-window points at the time it is read.
 * Records store USD; every reader converts with `calculatedPoints`, so a new rate reprices all of them.
 * Browser-safe: it imports nothing, so the runner UI bundles it for the page.
 */

/**
 * Usage-window points per USD of runner sessions. Measured from 2026-12-17T21:38Z to 2026-12-18T13:45Z,
 * after the window dropped from 78 to 33 with no reset: the runner moved the 7-day window from 33 to 47
 * (14 points) for $355 of runner sessions, 14 / 355 ≈ 0.039. The window reads in whole points, so the rate
 * is good to about ±7%; `npm run run-stats` reports dollars per point, and that figure is how the rate is
 * retuned.
 */
export const POINTS_PER_USD = 0.04;

/** The calculated points of `usd` dollars at `rate` points per dollar. */
export function calculatedPoints(usd: number, rate = POINTS_PER_USD): number {
  return usd * rate;
}

/** Points written to two decimals with their unit: `0.24 pts`. */
export function formatPoints(points: number): string {
  return `${points.toFixed(2)} pts`;
}
