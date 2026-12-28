// What a step entry of a story's record used of the 7-day window, from what the entry keeps.

import type { StepCost } from "./run-queue-state.ts";

/**
 * A step's points: the entry's `points` when it has them (an older entry, or one the runner measured), else the
 * difference of its two readings, rounded to a tenth as the runner rounds it, when both are there and the window did
 * not reset between them; null when the step went unmeasured.
 */
export function stepPoints(entry: Pick<StepCost, "points" | "before" | "after">): number | null {
  if (typeof entry.points === "number") return entry.points;
  const { before, after } = entry;
  if (!before || !after || before.resets_at !== after.resets_at) return null;
  return Math.round((after.used - before.used) * 10) / 10;
}
