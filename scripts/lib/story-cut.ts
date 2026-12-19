/**
 * A cut and a pause of a story under way (`npm run backlog -- cut`, `pause`, queues.md#cutting-a-story): marks on the
 * story's record in the store (`cut`, `paused`, `backlog-record.ts`), outside its `life`, which the runner reads before
 * each phase. A cut's next fresh phase runs as the story's final phase (`conduct --final --cut`), whose owner lands the
 * branch at a landable cut and moves the rest into a new story, as at the phase cap (conducting.md#cap-cut). The runner
 * writes the phase it cut at into the mark; a later phase, which the cut phase handed off to without reaching a
 * landable cut, stops the story. The mark goes once the cut phase reports `DONE`. A pause holds the story at its next
 * step boundary, its slot freed, until it is taken off; a pause with `now` ends the step under way at once first.
 */
import { CUT_RESTS, type CutMark, type CutRest, type Pause, type Who } from "./backlog-record.ts";
import { storeFor } from "./backlog-store-for.ts";
import type { Checkout } from "./checkouts.ts";
import { storyId } from "./plan-paths.ts";
import { sendCommand } from "./run-queue-store.ts";

export { CUT_RESTS, type CutMark, type CutRest };

/** Story `id`'s cut mark in the store of the checkout at `root`, or null when it has none. */
export function readCut(root: Checkout, id: string): CutMark | null {
  return storeFor(root).story(storyId(id))?.cut ?? null;
}

/** Writes story `id`'s cut mark, replacing one there, as `by` (the runner, when it records the phase it cut at). */
export function writeCut(root: Checkout, id: string, mark: CutMark, by: Who = "runner"): void {
  sendCommand(root, { kind: "cut-set", id, mark }, by);
}

/** Removes story `id`'s cut mark as `by`; true when there was one. */
export function clearCut(root: Checkout, id: string, by: Who = "runner"): boolean {
  if (readCut(root, id) === null) return false;
  sendCommand(root, { kind: "cut-cleared", id }, by);
  return true;
}

/** Story `id`'s pause in the store of the checkout at `root`, or null when it has none. */
export function readPause(root: Checkout, id: string): Pause | null {
  return storeFor(root).story(storyId(id))?.paused ?? null;
}

/** Pauses story `id` (`on`), with `now` ending its step under way at once, or takes its pause off, as `by`. */
export function setPause(root: Checkout, id: string, on: boolean, by: Who, now = false): void {
  sendCommand(root, { kind: "pause-set", id, on, ...(on && now ? { now: true as const } : {}) }, by);
}
