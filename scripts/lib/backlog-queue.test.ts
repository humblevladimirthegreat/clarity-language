import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type Backlog, type Story, type StoryState, type StoryStatus, STORY_STATUSES } from "./backlog.ts";
import { allUnderWay, areaFirst, fillSlots, nextUp, pickStory, queueAhead, underWayNow } from "./backlog-queue.ts";
import { type Backlog as B, explainNext, next } from "./backlog.ts";
import type { Park } from "./backlog-schemas.ts";
import type { BlockedState } from "./run-queue-slots.ts";
import type { Prioritize } from "./run-queue-settings.ts";
import { checkoutAt } from "./checkouts.ts";
import { REPO_ROOT } from "../../src/repo-paths.ts";
import { phaseName, storyId } from "./plan-paths.ts";
import { seedRoot } from "./backlog-store-seed.ts";

/** A lone story with `status`, ready but for its status. */
function story(id: string, status: StoryStatus): Story {
  return { id: storyId(id), status, epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, body: "The spec.\n" };
}

// The pick reads which stories are in the cloud or claimed from the root's store: an empty one, never the clone's own.
seedRoot(checkoutAt(REPO_ROOT), []);

/** A backlog of one story per status, `s-<status>`, read from no checkout. */
function backlog(): Backlog {
  return { root: checkoutAt(REPO_ROOT), stories: STORY_STATUSES.map((s) => story(`s-${s}`, s)), epics: new Map(), problems: [], unparsed: [], today: "2026-12-07" };
}

const ids = (stories: readonly Story[]): string[] => stories.map((s) => s.id).sort();
const stateFrom = (states: Record<string, StoryState>) => (s: Story): StoryState => states[s.id] ?? {};
const stopped = (): StoryState => ({ stop: { reason: "a failed verify", at: "2026-12-01T00:00:00Z" } });
/** A phase's park of one decision, answered and lifted when `lifted`. */
function park(lifted: boolean): Park {
  const answer = { text: "yes", accepted: true, at: "2026-12-02T00:00:00Z" };
  const decision = { n: 1, text: "Which way?", recommendation: "this way", confidence: "high" as const };
  return { at: "2026-12-01T00:00:00Z", by: "phase", phase: phaseName("1"), decisions: [lifted ? { ...decision, answer } : decision], ...(lifted ? { lifted: answer.at } : {}) };
}
const parked = (lifted: boolean): BlockedState => ({ park: park(lifted) });
const every = (state: StoryState): Record<string, StoryState> => Object.fromEntries(STORY_STATUSES.map((s) => [`s-${s}`, state]));

/** A ready lone story at `priority`, a refill story of `opt.md` when `refill`; a running one with `running`. */
function ready(id: string, priority: number, refill = false, running = false): Story {
  const body = "The spec.\n\n**Design authority:** *none*.\n\n## Definition of Done\n\n- The spec holds.\n";
  return { ...story(id, running ? "running" : "todo"), priority, body, ...(refill ? { kind: "refill", standing: "opt.md" } : {}) };
}

/** A backlog of `stories`, read from no checkout. */
const of = (...stories: Story[]): Backlog => ({ ...backlog(), stories });

/** The pick's reads with no story busy: no record but `states`, `parallel` slots, `prioritize` as given. */
const ctx = (parallel = 1, prioritize: Prioritize | null = null, states: Record<string, BlockedState> = {}) => ({ busy: [] as Story[], stateOf: stateFrom(states), parallel, prioritize });

describe("underWayNow", () => {
  it("carries on with each status past todo, never a todo story with no stop and never a done one", () => {
    const u = underWayNow(backlog(), [], stateFrom({}), new Set());
    assert.deepEqual(ids(u.inSlot), ["s-finishing", "s-planned", "s-running"]);
    assert.deepEqual(u.waiting, []);
    assert.deepEqual(u.cloud, []);
  });

  it("carries on with a stopped story of each open status", () => {
    assert.deepEqual(ids(underWayNow(backlog(), [], stateFrom(every(stopped())), new Set()).inSlot), ["s-finishing", "s-planned", "s-running", "s-todo"]);
  });

  it("carries on with no story whose record holds an open park, stopped too or not, and with one whose park is lifted", () => {
    assert.deepEqual(ids(underWayNow(backlog(), [], stateFrom(every(parked(false))), new Set()).inSlot), []);
    assert.deepEqual(ids(underWayNow(backlog(), [], stateFrom(every({ ...stopped(), ...parked(false) })), new Set()).inSlot), []);
    assert.deepEqual(ids(underWayNow(backlog(), [], stateFrom(every(parked(true))), new Set()).inSlot), ["s-finishing", "s-planned", "s-running"]);
  });

  it("keeps a story of each open status the lock or the cloud names, and drops a done one", () => {
    const all = STORY_STATUSES.map((s) => `s-${s}`);
    const inLock = underWayNow(backlog(), all, stateFrom(every(stopped())), new Set());
    assert.deepEqual(ids(inLock.inSlot), ["s-finishing", "s-planned", "s-running", "s-todo"]);
    const inCloud = underWayNow(backlog(), [], stateFrom({}), new Set(all));
    assert.deepEqual(ids(inCloud.cloud), ["s-finishing", "s-planned", "s-running", "s-todo"]);
    assert.deepEqual(ids(inCloud.inSlot), []);
    assert.deepEqual(ids(allUnderWay(inCloud)), ["s-finishing", "s-planned", "s-running", "s-todo"]);
  });

  it("counts each open story an interactive session claimed under `here`, never in a slot, and drops a done one", () => {
    const all = STORY_STATUSES.map((s) => `s-${s}`);
    const claimed = underWayNow(backlog(), [], stateFrom(every(stopped())), new Set(), new Set(all));
    assert.deepEqual(ids(claimed.here), ["s-finishing", "s-planned", "s-running", "s-todo"]);
    assert.deepEqual(ids(claimed.inSlot), []);
    assert.deepEqual(claimed.cloud, []);
    assert.deepEqual(ids(allUnderWay(claimed)), ["s-finishing", "s-planned", "s-running", "s-todo"]);
  });

  it("holds a story of each open status off a slot while it waits for one in the lock, and never a done one", () => {
    const b = backlog();
    b.stories.push(story("s-holder", "running"));
    const held: StoryState = { held: { by: "s-holder", paths: ["scripts/a.ts"], why: "footprint", at: "2026-12-06T11:00:00Z" } };
    const u = underWayNow(b, ["s-holder"], stateFrom(every(held)), new Set());
    assert.deepEqual(
      u.waiting.map((w) => [w.story.id, w.by]).sort(),
      [["s-finishing", "s-holder"], ["s-planned", "s-holder"], ["s-running", "s-holder"], ["s-todo", "s-holder"]],
    );
    assert.deepEqual(ids(u.inSlot), ["s-holder"]);
  });

  it("fillSlots: prefers a ready story whose areas are free over a higher-priority one sharing an area with a story under way", () => {
    const busy: Story = { ...ready("w", 1, false, true), areas: ["workflow"] };
    const shares: Story = { ...ready("a", 2), areas: ["workflow", "tooling"] };
    const free: Story = { ...ready("b", 3), areas: ["language"] };
    const slots = fillSlots(of(busy, shares, free), { ...ctx(2), busy: [busy] });
    assert.deepEqual(slots.map((s) => (s.kind === "none" ? null : s.story.id)), ["w", "b"]);
    const pick = slots[1]!;
    assert.ok(pick.kind === "story" && !pick.fallback);
    assert.match(explainNext(pick.kind === "story" ? pick.result! : (null as never)), /a {31} blocked area workflow: w under way/);
  });

  it("fillSlots: falls back to the higher-priority story when every ready story shares an area, naming the area", () => {
    const busy: Story = { ...ready("w", 1, false, true), areas: ["workflow", "language"] };
    const a: Story = { ...ready("a", 2), areas: ["language"] };
    const b: Story = { ...ready("b", 3), areas: ["workflow"] };
    const slots = fillSlots(of(busy, a, b), { ...ctx(2), busy: [busy] });
    const pick = slots[1]!;
    assert.ok(pick.kind === "story");
    assert.equal(pick.story.id, "a");
    assert.deepEqual(pick.fallback?.shares, { area: "language", with: "w" });
    assert.equal(pick.fallback?.firstPass.story, null);
    assert.match(explainNext(pick.fallback!.firstPass), /b {31} blocked area workflow: w under way/);
  });

  it("areaFirst: a story under way with no areas shares none, a global one shares every area, and one pass runs with none under way", () => {
    const pick = (b: B) => (ex: (s: Story) => string | null) => next(b, { exclude: ex });
    const old: Story = ready("o", 1, false, true);
    const global: Story = { ...ready("g", 1, false, true), global: true };
    const a: Story = { ...ready("a", 2), areas: ["engine"] };
    const b1 = of(old, a);
    assert.deepEqual(areaFirst(b1, [old], () => null, pick(b1)).fallback, undefined);
    const b2 = of(global, a);
    assert.deepEqual(areaFirst(b2, [global], () => null, pick(b2)).fallback?.shares, { area: "engine", with: "g" });
    let calls = 0;
    areaFirst(b1, [], () => null, (ex) => (calls++, next(b1, { exclude: ex })));
    assert.equal(calls, 1);
  });

  it("fillSlots: starts no story beside a refill story it picks", () => {
    const slots = fillSlots(of(ready("r", 1, true), ready("a", 2)), ctx(2));
    assert.deepEqual(
      slots.map((s) => (s.kind === "none" ? s.reason : s.story.id)),
      ["r", "no story starts beside a refill"],
    );
  });

  it("fillSlots: passes a refill story over while a story is under way", () => {
    const busy = ready("b", 0.5, false, true);
    const slots = fillSlots(of(busy, ready("r", 1, true), ready("a", 2)), { ...ctx(2), busy: [busy] });
    assert.deepEqual(
      slots.map((s) => (s.kind === "none" ? s.reason : s.story.id)),
      ["b", "a"],
    );
    const pick = slots[1]!;
    assert.ok(pick.kind === "story");
    assert.deepEqual(pick.result!.passedOver.find((i) => i.name === "r")?.stories[0]?.blocks, ["a refill"]);
  });

  it("queueAhead: ends the list at a refill story", () => {
    const ahead = queueAhead(of(ready("a", 0.5), ready("r", 1, true), ready("c", 2)), 3, [], ctx()).picks;
    assert.deepEqual(
      ahead.map((p) => (p.kind === "under-way" ? "" : p.story.id)),
      ["a", "r"],
    );
  });
});

describe("pickStory", () => {
  const sized = (id: string, priority: number, size: number, after: string[] = []): Story => ({ ...ready(id, priority), size, after: after.map(storyId) });
  const picked = (b: Backlog, c: Parameters<typeof pickStory>[1]) => {
    const { pick } = pickStory(b, c);
    return pick.kind === "none" ? "none" : `${pick.kind} ${pick.story.id}`;
  };

  it("carries on a story under way outside the slots before it starts one, one with no hold first", () => {
    const held: StoryState = { held: { by: "x", paths: ["a.ts"], why: "footprint", at: "2026-12-06T11:00:00Z" } };
    const b = of(ready("a", 1), ready("h", 2, false, true), ready("r", 3, false, true));
    assert.equal(picked(b, ctx(1, null, { h: held })), "carry r");
    assert.equal(picked(b, ctx()), "carry h");
  });

  it("never carries on or starts a stopped story unless `resumable` clears its stop", () => {
    const b = of(ready("s", 1), ready("a", 2));
    const states = { s: stopped() };
    const { pick, stopped: passed } = pickStory(b, ctx(1, null, states));
    assert.equal(pick.kind === "start" && pick.story.id, "a");
    assert.deepEqual(ids(passed), ["s"]);
    assert.equal(picked(b, { ...ctx(1, null, states), resumable: () => true }), "carry s");
  });

  it("carries on a story parked mid-run once its park is lifted, and takes one parked at todo back only with `resume`", () => {
    assert.equal(picked(of(ready("a", 1), ready("p", 2, false, true)), ctx(1, null, { p: parked(true) })), "carry p");
    assert.equal(picked(of(ready("a", 2), ready("p", 3)), { ...ctx(1, null, { p: parked(true) }), resume: true }), "back p");
  });

  it("starts the biggest ready story first under `prioritize` largest", () => {
    const b = of(sized("small", 1, 1), sized("big", 2, 3));
    assert.equal(picked(b, ctx()), "start small");
    assert.equal(picked(b, ctx(1, "largest")), "start big");
  });
});

describe("queueAhead", () => {
  it("counts each story under way as merged, so a story after one comes up, but never a stopped one", () => {
    const a = ready("a", 1, false, true);
    const b = { ...ready("b", 1), after: [storyId("a")] };
    const queue = (states: Record<string, BlockedState>) => queueAhead(of(a, b, ready("c", 2)), 2, [a], ctx(1, null, states)).picks.map((p) => p.story.id);
    assert.deepEqual(queue({}), ["b", "c"]);
    assert.deepEqual(queue({ a: stopped() }), ["c"]);
  });

  it("nextUp passes over a story after one under way, and one after that, for the next that waits on none", () => {
    const a = ready("a", 1, false, true);
    const b = { ...ready("b", 1), after: [storyId("a")] };
    const c = { ...ready("c", 2), after: [storyId("b")] };
    const { pick, passed } = nextUp(of(a, b, c, ready("d", 3)), [a], ctx());
    assert.deepEqual([pick?.story.id, passed.map((p) => `${p.story.id}<${p.by}`)], ["d", ["b<a", "c<b"]]);
  });

  it("gives the result that found none ready", () => {
    const { picks, none } = queueAhead(of(ready("a", 1, false, true)), 1, [], ctx(1, null, { a: stopped() }));
    assert.deepEqual([picks, none?.story], [[], null]);
  });
});
