/**
 * The one way a story's `life` changes (docs/meta/procedures/queues.md#the-loop): `story-states.json` holds every place
 * a story's run can be in, every event, and for each pair the next place and what the runner may then do, or why the
 * pair can't come. `follow` applies the table and nothing else. `moveLife` changes a life by it: it takes the pair's
 * row, runs the change, writes the place where the rest of the life does not say it, and checks that the life then
 * stands where the row says, so the table and the transitions of `run-queue-life.ts` hold each other to account.
 */
import { assertNever, invariant } from "../../src/assert.ts";
import type { JournalStep } from "./backlog-schemas.ts";
import type { Life, StoryRun, WrittenPlace } from "./run-queue-life.ts";
import table from "./story-states.json" with { type: "json" };

/** A place a story's run can be in. */
export type Place = keyof typeof table.places;
/** Something that happens to a story's run. */
export type StoryEvent = keyof typeof table.events;
/** Something the runner does at a place. */
export type StoryAct = keyof typeof table.acts;
/** What begins a wait: the runner's own events, which no record keeps. */
export type WaitEvent = Extract<StoryEvent, "usage-short" | "driver-gone" | "held-back" | "slot-given-up">;
/** A row's next place, or `same` (the place stays), `back` (the place under a stop, a park or a wait) or `copied` (the copied life's own). */
export type Next = Place | "same" | "back" | "copied";
/** What follows an event at a place: the next place and what the runner may then do; or why the pair can't come. */
export type Follows = { next: Next; acts: readonly StoryAct[] } | { impossible: string };

type PlaceRow = { status: string; says: string; written?: boolean; kept?: boolean };

export const PLACES = Object.keys(table.places) as Place[];
export const STORY_EVENTS = Object.keys(table.events) as StoryEvent[];

const placeRow = (place: Place): PlaceRow => table.places[place];

/** Whether a story's record can be at `place`; a wait is only in the runner's memory. */
export const isKept = (place: Place): boolean => placeRow(place).kept !== false;
/** Whether a life at `place` names it in its `place` field, since its other fields do not say it. */
export const isWritten = (place: Place): boolean => placeRow(place).written === true;

/** `names` with each group in `groups` replaced by its members, at any depth; throws on a name neither knows. */
function members(names: readonly string[], groups: Readonly<Record<string, readonly string[]>>, known: object): string[] {
  return names.flatMap((name) => {
    if (Object.hasOwn(groups, name)) return members(groups[name]!, groups, known);
    invariant(Object.hasOwn(known, name), `story-states.json names \`${name}\`, which is no place, event or group`);
    return [name];
  });
}

/** Every pair the table answers, as `place event`; throws on a pair it answers twice. */
function pairsOf(): ReadonlyMap<string, Follows> {
  const pairs = new Map<string, Follows>();
  const answer = ({ at, on }: { at: string[]; on: string[] }, follows: Follows): void => {
    for (const place of members(at, table.groups.places, table.places)) {
      for (const event of members(on, table.groups.events, table.events)) {
        const pair = `${place} ${event}`;
        invariant(!pairs.has(pair), `story-states.json answers \`${event}\` at \`${place}\` twice`);
        pairs.set(pair, follows);
      }
    }
  };
  for (const row of table.rows) answer(row, { next: row.next as Next, acts: row.acts as StoryAct[] });
  for (const row of table.impossible) answer(row, { impossible: row.why });
  return pairs;
}

const PAIRS = pairsOf();

/** What follows `event` at `place`, by the table. */
export function follow(place: Place, event: StoryEvent): Follows {
  const follows = PAIRS.get(`${place} ${event}`);
  invariant(follows !== undefined, `story-states.json has neither a row nor a reason for \`${event}\` at \`${place}\``);
  return follows;
}

/** An event that can't come at the place a story is in: the message names the pair and why. */
export class ImpossibleEvent extends Error {
  constructor(readonly place: Place, readonly event: StoryEvent, why: string) {
    super(`\`${event}\` can't come at \`${place}\`: ${why}`);
    this.name = "ImpossibleEvent";
  }
}

/** The row of `event` at `place`; throws an `ImpossibleEvent` for a pair that has none. */
export function rowOf(place: Place, event: StoryEvent): { next: Next; acts: readonly StoryAct[] } {
  const follows = follow(place, event);
  if ("impossible" in follows) throw new ImpossibleEvent(place, event, follows.impossible);
  return follows;
}

/** The wait `event` leads to from `place`; throws an `ImpossibleEvent` where it can't come. */
export function waitFrom(place: Place, event: WaitEvent): Place {
  const next = rowOf(place, event).next as Place;
  invariant(PLACES.includes(next) && !isKept(next), `\`${event}\` at \`${place}\` leads to \`${next}\` by story-states.json, which is no wait`);
  return next;
}

/** Where a finishing story is, by the step its journal names. An older runner's `optimize` ended before the rebase. */
const END_PLACES: { readonly [S in JournalStep]: Place } = {
  audit: "audit",
  retro: "retro",
  optimize: "merge-rebase",
  rebase: "merge-rebase",
  verify: "merge-verify",
  merge: "merging",
  fold: "folding",
  cleanup: "cleaning-up",
};

/** The place of `life` under its stop and its park. */
export function basePlace(life: Life): Place {
  switch (life.status) {
    case "todo":
      return life.takenUp === undefined ? "waiting" : "taking-up";
    case "planned":
      return "ready";
    case "running":
      if (life.place !== undefined) return life.place;
      if (life.gateOwed) return "gate-owed";
      return life.finished.includes(life.phase) ? "phases-done" : "before-phase";
    case "finishing":
      return life.end === undefined ? "closing" : END_PLACES[life.end.step];
    case "done":
      return life.place ?? "done";
    default:
      return assertNever(life, "story life");
  }
}

/** The place a story with `life` is in: its stop's or its park's while it has one, else its run's. */
export function placeOf(life: Life): Place {
  if (life.status === "done") return basePlace(life);
  const open = life.park !== undefined && life.park.lifted === undefined;
  if (life.stop !== undefined) return life.park === undefined ? "stopped" : open ? "stopped-and-parked" : "stopped-and-answered";
  if (life.park !== undefined) return open ? "parked" : "answered";
  return basePlace(life);
}

/** `life` with `place` in its `place` field when it is written there, and else with none. */
function withPlace(life: Life, place: Place): Life {
  const { place: _place, ...rest } = life as Life & { place?: WrittenPlace };
  return (isWritten(place) ? { ...rest, place } : rest) as Life;
}

/**
 * Story `run` after `event`, by the table: `change`, a transition of `run-queue-life.ts`, makes the new life. Throws an
 * `ImpossibleEvent` when the event can't come where the story is, and an error when the life `change` made stands
 * elsewhere than the row says, which is a fault of the one or the other.
 */
export function moveLife(run: StoryRun, event: StoryEvent, change: (run: StoryRun) => StoryRun = (r) => r): StoryRun {
  const at = placeOf(run.life);
  const { next } = rowOf(at, event);
  const changed = change(run);
  const base = next !== "same" && next !== "back" && next !== "copied" && placeRow(next).status !== "open";
  const life = base ? withPlace(changed.life, next) : changed.life;
  const now = placeOf(life);
  // Under the mark that is over lies the place the story had: `change` may only have taken the mark off.
  const due = next === "same" ? at : next === "copied" ? now : next === "back" ? basePlace(run.life) : next;
  invariant(now === due, `${run.id}: \`${event}\` at \`${at}\` leads to \`${due}\` by story-states.json, and the change left it at \`${now}\``);
  return { ...changed, life };
}
