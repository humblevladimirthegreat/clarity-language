import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { phaseName } from "./plan-paths.ts";
import type { Life, StoryRun, StorySpec } from "./run-queue-life.ts";
import { lifeSchema } from "./run-queue-life.ts";
import { follow, ImpossibleEvent, isKept, isWritten, moveLife, type Place, placeOf, PLACES, STORY_EVENTS } from "./story-states.ts";
import table from "./story-states.json" with { type: "json" };

const one = phaseName("1");
const T0 = "2026-12-01T08:00:00.000Z";
const RUNNING: Extract<Life, { status: "running" }> = { status: "running", phases: [one], phase: one, rest: false, finished: [] };
const STOP = { stop: { reason: "r", at: T0 } };
const DECISION = { n: 1, text: "A or B?", recommendation: null, confidence: null };
const PARK = { park: { at: T0, by: "planner" as const, decisions: [DECISION] } };
const ANSWERED = { park: { ...PARK.park, decisions: [{ ...DECISION, answer: { text: "A", accepted: false, at: T0 } }], lifted: T0 } };
const end = (step: "audit" | "retro" | "optimize" | "rebase" | "verify" | "merge" | "fold" | "cleanup"): Life => ({ status: "finishing", end: { step, main: "m", tip: "t", at: T0 } });

/** A life at each place a record can hold. */
const LIVES: { [P in Exclude<Place, "paused" | "waiting-for-slot" | "waiting-for-usage" | "waiting-for-driver">]: Life } = {
  waiting: { status: "todo" },
  "taking-up": { status: "todo", takenUp: T0 },
  ready: { status: "planned", phases: [one], phase: one },
  "before-phase": RUNNING,
  "cut-off": { ...RUNNING, place: "cut-off", rest: true },
  rebasing: { ...RUNNING, place: "rebasing" },
  phase: { ...RUNNING, place: "phase" },
  "phase-over": { ...RUNNING, place: "phase-over" },
  gate: { ...RUNNING, place: "gate" },
  fix: { ...RUNNING, place: "fix" },
  "gate-again": { ...RUNNING, place: "gate-again" },
  "gate-owed": { ...RUNNING, gateOwed: true },
  "phases-done": { ...RUNNING, finished: [one] },
  "in-session": { ...RUNNING, place: "in-session" },
  closing: { status: "finishing" },
  audit: end("audit"),
  retro: end("retro"),
  "merge-rebase": end("rebase"),
  "merge-verify": end("verify"),
  merging: end("merge"),
  folding: end("fold"),
  "cleaning-up": end("cleanup"),
  done: { status: "done" },
  optimizing: { status: "done", place: "optimizing" },
  stopped: { ...RUNNING, ...STOP },
  "stopped-and-parked": { ...RUNNING, ...STOP, ...PARK },
  "stopped-and-answered": { ...RUNNING, ...STOP, ...ANSWERED },
  parked: { ...RUNNING, ...PARK },
  answered: { ...RUNNING, ...ANSWERED },
};
const run = (life: Life): StoryRun => ({ id: "s", spec: {} as StorySpec, life });

describe("the table of a story's places", () => {
  it("answers each event at each place once, with a row or with why it can't come", () => {
    const open = PLACES.flatMap((place) => STORY_EVENTS.flatMap((event) => {
      try {
        const follows = follow(place, event);
        return "impossible" in follows && follows.impossible.trim() === "" ? [`${place} ${event}: no reason`] : [];
      } catch (e) {
        return [(e as Error).message];
      }
    }));
    assert.deepEqual(open, []);
  });

  it("names only its own places and acts, and each place and act it lists is used", () => {
    const nexts = new Set<string>([...PLACES, "same", "back", "copied"]);
    assert.deepEqual(table.rows.filter((r) => !nexts.has(r.next)), []);
    const acts = new Set<string>(table.rows.flatMap((r) => r.acts));
    assert.deepEqual([...acts].sort(), Object.keys(table.acts).sort());
  });

  it("has a way into each place and, but for `done`, a way out of it", () => {
    const ways = PLACES.flatMap((at) => STORY_EVENTS.flatMap((event) => {
      const follows = follow(at, event);
      return "impossible" in follows || follows.next === "same" || follows.next === at ? [] : [{ at, next: follows.next }];
    }));
    assert.deepEqual(PLACES.filter((place) => !ways.some((way) => way.next === place)), []);
    assert.deepEqual(PLACES.filter((place) => !ways.some((way) => way.at === place)), ["done"]);
  });

  it("says what a restart does at each place, and never sends it to a step that was cut off", () => {
    for (const place of PLACES) {
      const follows = follow(place, "restart");
      assert.ok("next" in follows, `${place} has no row for a restart`);
      const at = follows.next === "same" ? place : follows.next;
      assert.ok(at === "back" || !isWritten(at as Place) || at === "cut-off" || at === "in-session", `a restart leaves a story at ${at}, whose step no longer runs`);
    }
  });
});

describe("a life's place", () => {
  it("is read from each life a record can hold, and named in it just where the table says it is written", () => {
    assert.deepEqual(Object.keys(LIVES).sort(), PLACES.filter(isKept).sort());
    for (const [place, life] of Object.entries(LIVES)) {
      assert.equal(placeOf(lifeSchema.parse(life)), place);
      assert.equal("place" in life, isWritten(place as Place), place);
      const { status } = table.places[place as Place];
      assert.ok(status === "open" || status === life.status, place);
    }
  });

  it("is the rebase's for an older runner's `optimize` step, which came before it", () => {
    assert.equal(placeOf(end("optimize")), "merge-rebase");
  });
});

describe("a life moved by the table", () => {
  it("takes the row's place, written where no other field says it", () => {
    const rebasing = moveLife(run(RUNNING), "rebase-started").life;
    assert.deepEqual(rebasing, { ...RUNNING, place: "rebasing" });
    assert.deepEqual(moveLife(run(rebasing), "rebased").life, RUNNING);
  });

  it("goes back to the place under a stop or a park once it is over", () => {
    const { stop: _stop, ...under } = { ...LIVES.gate, ...STOP };
    assert.equal(placeOf(moveLife(run({ ...LIVES.gate, ...STOP } as Life), "resumed", (r) => ({ ...r, life: under as Life })).life), "gate");
  });

  it("refuses an event that can't come there, naming the pair and why", () => {
    assert.throws(() => moveLife(run(RUNNING), "merged"), (e) => e instanceof ImpossibleEvent && e.message === "`merged` can't come at `before-phase`: the story's phases are not over");
  });

  it("fails when the change leaves the life elsewhere than the row says", () => {
    assert.throws(() => moveLife(run(LIVES.ready), "run-started"), /s: `run-started` at `ready` leads to `before-phase` by story-states\.json, and the change left it at `ready`/);
  });
});
