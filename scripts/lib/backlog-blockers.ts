/**
 * What keeps a story from moving, read from its record and its epic's: a park (the user's decision is open, on the
 * story or on its epic), a stop (a step failed) and a hold (it waits on another story's merge). The three are
 * independent fields, and a story may have more than one; every view and the runner's loop read them through
 * `blockers`.
 */
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import type { Park } from "./backlog-schemas.ts";
import { heldOf, type Open, parkOf, stopOf } from "./run-queue-life.ts";

/** One thing a story waits on: a park on it or on its epic, a stop, or a hold. */
export type Blocker = { kind: "parked"; on: "story" | "epic"; park: Park } | { kind: "stopped"; stop: NonNullable<Open["stop"]> } | { kind: "held"; held: NonNullable<Open["held"]> };

/**
 * What blocks the story of `record`, whose epic's record is `epic` (null for a lone story or an epic with no record):
 * its park unless lifted, its epic's park unless lifted, its stop, its hold, in that order. A done story has none. A
 * stop that marks a decision as `parked` reads as a stop.
 */
export function blockers(record: StoryRecord, epic: EpicRecord | null): Blocker[] {
  const out: Blocker[] = [];
  const park = parkOf(record.life);
  if (park !== undefined && park.lifted === undefined) out.push({ kind: "parked", on: "story", park });
  if (record.life.status !== "done" && epic?.park !== undefined && epic.park.lifted === undefined) out.push({ kind: "parked", on: "epic", park: epic.park });
  const stop = stopOf(record.life);
  if (stop !== undefined) out.push({ kind: "stopped", stop });
  const held = heldOf(record.life);
  if (held !== undefined) out.push({ kind: "held", held });
  return out;
}
