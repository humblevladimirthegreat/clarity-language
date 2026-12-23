import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { afterEach, describe, it } from "node:test";

import { type Backlog, type EpicInfo, type Story, type StoryState, type StoryStatus, STORY_STATUSES } from "./backlog.ts";
import { allUnderWay, areaFirst, CLOUD_TAKEN, CLOUD_WAITS, cloudPick, NOT_CLOUD_SAFE, fillSlots, firstToEnd, focusOff, focusUnderWay, focusWaits, forceNextWaits, forecast, LAST_TAKEN, LAST_WAITS, type NextCase, PARALLEL_TAKEN, PARALLEL_ZERO, parallelWaits, pickStory, queueAhead, sharedAreasText, type SlotPick, underWayNow, whenEachEnds } from "./backlog-queue.ts";
import { nextLines, queueLines } from "./backlog-views.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedSessionBuild, seedSettings } from "./backlog-store-seed.ts";
import type { MainCheckout } from "./checkouts.ts";
import { limitsOf } from "./run-queue-world.ts";
import type { Parallel } from "./run-queue-settings.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { type Backlog as B, explainNext, next } from "./backlog.ts";
import type { Park } from "./backlog-schemas.ts";
import type { BlockedState } from "./run-queue-slots.ts";
import type { Prioritize } from "./run-queue-settings.ts";
import { checkoutAt } from "./checkouts.ts";
import { REPO_ROOT } from "../../src/repo-paths.ts";
import { type EpicFile, epicFile, phaseName, storyId } from "./plan-paths.ts";
import { seedRoot } from "./backlog-store-seed.ts";

/**
 * A lone story with `status`, ready but for its status. Every story has the one `created`, so a tie on priority is
 * settled by the name and `next` asks git for no file's first commit.
 */
function story(id: string, status: StoryStatus): Story {
  return { id: storyId(id), status, epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, created: "2026-12-01", body: "The spec.\n" };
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
    assert.deepEqual([ids(u.inSlot), u.cloud], [["s-finishing", "s-planned", "s-running"], []]);
  });

  it("keeps a stopped story of each open status out of a slot, in `stopped`, which `allUnderWay` counts", () => {
    const u = underWayNow(backlog(), [], stateFrom(every(stopped())), new Set());
    assert.deepEqual([ids(u.inSlot), ids(u.stopped), ids(allUnderWay(u))], [[], ["s-finishing", "s-planned", "s-running", "s-todo"], ["s-finishing", "s-planned", "s-running", "s-todo"]]);
  });

  it("carries on with no story whose record holds an open park, stopped too or not, and with one whose park is lifted", () => {
    assert.deepEqual(ids(underWayNow(backlog(), [], stateFrom(every(parked(false))), new Set()).inSlot), []);
    const both = underWayNow(backlog(), [], stateFrom(every({ ...stopped(), ...parked(false) })), new Set());
    assert.deepEqual([both.inSlot, both.stopped], [[], []]);
    assert.deepEqual(ids(underWayNow(backlog(), [], stateFrom(every(parked(true))), new Set()).inSlot), ["s-finishing", "s-planned", "s-running"]);
  });

  it("keeps a story of each open status the lock or the cloud names, and drops a done one", () => {
    const all = STORY_STATUSES.map((s) => `s-${s}`);
    const inLock = underWayNow(backlog(), all, stateFrom({}), new Set());
    assert.deepEqual(ids(inLock.inSlot), ["s-finishing", "s-planned", "s-running", "s-todo"]);
    const stoppedInLock = underWayNow(backlog(), all, stateFrom(every(stopped())), new Set());
    assert.deepEqual([stoppedInLock.inSlot, ids(stoppedInLock.stopped)], [[], ["s-finishing", "s-planned", "s-running", "s-todo"]]);
    const inCloud = underWayNow(backlog(), [], stateFrom({}), new Set(all));
    assert.deepEqual([ids(inCloud.cloud), ids(inCloud.inSlot), ids(allUnderWay(inCloud))], [["s-finishing", "s-planned", "s-running", "s-todo"], [], ["s-finishing", "s-planned", "s-running", "s-todo"]]);
  });

  it("counts each open story a session build claimed under `sessionBuilds`, never in a slot, and drops a done one", () => {
    const all = STORY_STATUSES.map((s) => `s-${s}`);
    const claimed = underWayNow(backlog(), [], stateFrom(every(stopped())), new Set(), new Set(all));
    assert.deepEqual([ids(claimed.sessionBuilds), ids(claimed.inSlot), claimed.stopped, claimed.cloud, ids(allUnderWay(claimed))], [["s-finishing", "s-planned", "s-running", "s-todo"], [], [], [], ["s-finishing", "s-planned", "s-running", "s-todo"]]);
  });

  it("fillSlots: prefers a ready story whose areas are free over a higher-priority one sharing an area with a story under way", () => {
    const busy: Story = { ...ready("w", 1, false, true), areas: ["workflow"] };
    const shares: Story = { ...ready("a", 2), areas: ["workflow", "tooling"] };
    const free: Story = { ...ready("b", 3), areas: ["language"] };
    const slots = fillSlots(of(busy, shares, free), { ...ctx(2), busy: [busy] }, []);
    assert.deepEqual(slots.map((s) => (s.kind === "none" ? null : s.story.id)), ["w", "b"]);
    const pick = slots[1]!;
    assert.ok(pick.kind === "story" && !pick.fallback);
    assert.match(explainNext(pick.kind === "story" ? pick.result! : (null as never)), /a {31} blocked area workflow: w under way/);
  });

  it("fillSlots: falls back to the higher-priority story when every ready story shares an area, naming the area", () => {
    const busy: Story = { ...ready("w", 1, false, true), areas: ["workflow", "language"] };
    const a: Story = { ...ready("a", 2), areas: ["language"] };
    const b: Story = { ...ready("b", 3), areas: ["workflow"] };
    const slots = fillSlots(of(busy, a, b), { ...ctx(2), busy: [busy] }, []);
    const pick = slots[1]!;
    assert.ok(pick.kind === "story");
    assert.equal(pick.story.id, "a");
    assert.deepEqual(pick.fallback?.shares, [{ area: "language", with: "w" }]);
    assert.equal(pick.fallback?.firstPass.story, null);
    assert.match(explainNext(pick.fallback!.firstPass), /b {31} blocked area workflow: w under way/);
  });

  it("fillSlots: with every ready story sharing an area, prefers the one sharing the fewest, then priority order", () => {
    const busy: Story = { ...ready("w", 1, false, true), areas: ["language", "engine"] };
    const both: Story = { ...ready("a", 2), areas: ["language", "engine"] };
    const one: Story = { ...ready("b", 3), areas: ["language"] };
    const oneLater: Story = { ...ready("c", 4), areas: ["engine", "tooling"] };
    const pick = fillSlots(of(busy, both, one, oneLater), { ...ctx(2), busy: [busy] }, [])[1]!;
    assert.ok(pick.kind === "story");
    assert.equal(pick.story.id, "b");
    assert.deepEqual(pick.fallback?.shares, [{ area: "language", with: "w" }]);
    assert.match(explainNext(pick.fallback!.firstPass), /a {31} blocked area language: w under way; area engine: w under way/);
    assert.equal(sharedAreasText([{ area: "language", with: "w" }, { area: "engine", with: "w" }, { area: "tooling", with: "v" }]), "areas language, engine with w; tooling with v");
  });

  it("areaFirst: a story under way with no areas shares none, a global one shares every area, and one pass runs with none under way", () => {
    const pick = (b: B) => (ex: (s: Story) => string | null) => next(b, { exclude: ex });
    const old: Story = ready("o", 1, false, true);
    const global: Story = { ...ready("g", 1, false, true), global: true };
    const a: Story = { ...ready("a", 2), areas: ["engine"] };
    const b1 = of(old, a);
    assert.deepEqual(areaFirst(b1, [old], () => null, pick(b1)).fallback, undefined);
    const b2 = of(global, a);
    assert.deepEqual(areaFirst(b2, [global], () => null, pick(b2)).fallback?.shares, [{ area: "engine", with: "g" }]);
    let calls = 0;
    areaFirst(b1, [], () => null, (ex) => (calls++, next(b1, { exclude: ex })));
    assert.equal(calls, 1);
  });

  it("fillSlots: starts a story beside a refill story it picks, but not one of the epic it refills", () => {
    const slots = fillSlots(of(ready("r", 1, true), ready("a", 2)), ctx(2), []);
    assert.deepEqual(
      slots.map((s) => (s.kind === "none" ? s.reason : s.story.id)),
      ["r", "a"],
    );
    const own = fillSlots(of(ready("r", 1, true), { ...ready("o", 2), epic: "opt.md" }), ctx(2), []);
    assert.deepEqual(
      own.map((s) => (s.kind === "none" ? s.reason : s.story.id)),
      ["r", "no story passes the slot checks"],
    );
  });

  it("fillSlots: starts a refill story beside a story under way", () => {
    const busy = ready("b", 0.5, false, true);
    const slots = fillSlots(of(busy, ready("r", 1, true), ready("a", 2)), { ...ctx(2), busy: [busy] }, []);
    assert.deepEqual(
      slots.map((s) => (s.kind === "none" ? s.reason : s.story.id)),
      ["b", "r"],
    );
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

  it("carries on a story under way outside the slots before it starts one, by priority, a hold an older runner recorded counting for nothing", () => {
    const held: StoryState = { held: { by: "x", paths: ["a.ts"], why: "footprint", at: "2026-12-06T11:00:00Z" } };
    const b = of(ready("a", 1), ready("h", 2, false, true), ready("r", 3, false, true));
    assert.equal(picked(b, ctx(1, null, { h: held })), "carry h");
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

  it("with `resumable`, carries on the highest-priority stopped story first, whatever the file order", () => {
    const b = of(ready("a-low", 4, false, true), ready("z-high", 0, false, true));
    assert.equal(picked(b, { ...ctx(1, null, { "a-low": stopped(), "z-high": stopped() }), resumable: () => true }), "carry z-high");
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

  it("starts the story the most others wait on first under `prioritize` blocking, skipping the area preference", () => {
    const busy: Story = { ...ready("w", 1, false, true), areas: ["workflow"] };
    const free: Story = { ...ready("free", 2), areas: ["language"] };
    const gate: Story = { ...ready("gate", 3), areas: ["workflow"] };
    const b = of(busy, free, gate, sized("waits", 4, 1, ["gate"]));
    assert.equal(picked(b, { ...ctx(2), busy: [busy] }), "start free", "the area preference: free's areas are free");
    assert.equal(picked(b, { ...ctx(2, "largest"), busy: [busy] }), "start free", "largest keeps the area preference");
    const { pick } = pickStory(b, { ...ctx(2, "blocking"), busy: [busy] });
    assert.equal(pick.kind === "start" && pick.story.id, "gate", "gate shares workflow with w, but unblocks waits");
    assert.ok(pick.kind === "start" && pick.fallback === undefined);
    assert.equal(pick.kind === "start" && pick.result.why, "prioritize blocking: taking gate (blocks 1) before free (blocks 0)");
  });

  it("starts the `forceNext` story ahead of priority order and `prioritize` once it is ready, and the plain pick while it is not", () => {
    const b = of(sized("first", 1, 1), sized("big", 2, 3), sized("forced", 3, 1), sized("waits", 4, 1, ["big"]));
    const { pick } = pickStory(b, { ...ctx(1, "largest"), forceNext: "forced" });
    assert.equal(pick.kind === "start" && pick.story.id, "forced");
    assert.equal(pick.kind === "start" && pick.result.why, "force next: taking forced before big");
    assert.deepEqual(pick.kind === "start" && pick.result.passedOver, []);
    assert.equal(picked(b, { ...ctx(), forceNext: "first" }), "start first", "the plain pick itself");
    assert.equal(picked(b, { ...ctx(), forceNext: "waits" }), "start first", "a story not ready waits");
    assert.equal(picked(of(ready("a", 1), { ...ready("np", 1), priority: null }), { ...ctx(), forceNext: "np" }), "start np", "the mark stands in for a priority");
    assert.equal(picked(b, { ...ctx(), forceNext: "gone" }), "start first", "a story that does not exist");
    assert.equal(picked(b, { ...ctx(1, null, { forced: stopped() }), forceNext: "forced" }), "start first", "a stopped story waits for resume");
    const r = ready("r", 9, true);
    assert.equal(picked(of(ready("a", 1), r), { ...ctx(), busy: [{ ...ready("x", 5), epic: "opt.md" }], forceNext: "r" }), "start a", "the slot checks still hold it");
  });

  it("starts a story marked last only once no other story can start, even one sharing every area, and then by priority", () => {
    const last = (id: string, priority: number): Story => ({ ...ready(id, priority), last: true });
    const { pick } = pickStory(of(last("z", 0), ready("a", 5)), ctx());
    assert.equal(pick.kind === "start" && pick.story.id, "a");
    assert.ok(pick.kind === "start" && pick.result.passedOver.some((i) => i.stories.some((s) => s.id === "z" && s.blocks.some((b) => b.text === LAST_WAITS))));
    const only = pickStory(of(last("z", 2), last("y", 1)), ctx()).pick;
    assert.equal(only.kind === "start" && only.story.id, "y");
    assert.equal(only.kind === "start" && only.result.why, LAST_TAKEN);
    const busy: Story = { ...ready("w", 1, false, true), areas: ["language", "engine"] };
    const shares: Story = { ...ready("s", 5), areas: ["language", "engine"] };
    const free: Story = { ...last("f", 0), areas: ["tooling"] };
    assert.equal(picked(of(busy, shares, free), { ...ctx(2), busy: [busy] }), "start s", "a story sharing every area goes before a last one");
    assert.equal(picked(of(last("a", 1)), { ...ctx(), forceNext: "a" }), "start a", "forceNext takes a last story");
  });

  it("while cloudCap is above 0 passes over a cloud-safe story, taking one only when no other story can start, before a last one", () => {
    const cloudy = (id: string, priority: number): Story => ({ ...ready(id, priority), cloud: true });
    const { pick } = pickStory(of(cloudy("c", 0), ready("a", 5)), { ...ctx(), cloudCap: 2 });
    assert.equal(pick.kind === "start" && pick.story.id, "a");
    assert.ok(pick.kind === "start" && pick.result.passedOver.some((i) => i.stories.some((s) => s.id === "c" && s.blocks.some((b) => b.text === CLOUD_WAITS))));
    const only = pickStory(of(cloudy("c", 2), { ...ready("z", 1), last: true }), { ...ctx(), cloudCap: 1 }).pick;
    assert.deepEqual(only.kind === "start" && [only.story.id, only.result.why], ["c", CLOUD_TAKEN], "a cloud-safe story before a last one");
    const refill: Story = { ...ready("r", 0, true), cloud: true };
    const local = pickStory(of(refill, ready("a", 5)), { ...ctx(), cloudCap: 2 }).pick;
    assert.equal(local.kind === "start" && local.story.id, "r", "a refill never runs in the cloud, so it is not passed over");
  });

  it("at cloudCap 0, or with none set, picks a cloud-safe story as any other", () => {
    const b = of({ ...ready("c", 0), cloud: true }, ready("a", 5));
    for (const c of [ctx(), { ...ctx(), cloudCap: 0 }]) {
      const { pick } = pickStory(b, c);
      assert.deepEqual(pick.kind === "start" && [pick.story.id, pick.result.why], ["c", undefined]);
    }
  });

  it("cloudPick takes a new cloud-safe story the slot checks let start, passing over the rest, and never carries one on", () => {
    const epic: [EpicFile, EpicInfo] = [epicFile("e.md"), { name: "e.md", found: true, status: "READY", priority: 1, dependsOn: [], standing: null }];
    const cloudy = (id: string, priority: number, front: Partial<Story> = {}): Story => ({ ...ready(id, priority), cloud: true, ...front });
    const busy: Story = { ...ready("w", 1, false, true), epic: "e.md" };
    const b: Backlog = { ...of(ready("a", 0), cloudy("held", 1, { epic: "e.md" }), cloudy("c", 2), cloudy("d", 3), { ...ready("run", 0, false, true), cloud: true }), epics: new Map([epic]) };
    const pick = cloudPick(b, { ...ctx(2), busy: [busy] });
    assert.equal(pick.kind === "start" && pick.story.id, "c", "a local story, one the slot checks hold beside w and one under way are passed over");
    const blocks = (id: string) => (pick.kind === "start" ? pick.result.passedOver.flatMap((i) => i.stories).find((s) => s.id === id)?.blocks.map((x) => x.text) : null);
    assert.deepEqual(blocks("a"), [NOT_CLOUD_SAFE]);
    const next = cloudPick(b, { ...ctx(2), busy: [busy] }, (s) => (s.id === "c" ? "refused" : null));
    assert.equal(next.kind === "start" && next.story.id, "d", "a story passOver names waits");
    assert.equal(cloudPick(of(ready("a", 0)), ctx()).kind, "none");
  });

  it("starts a story marked last when every other waits on a story under way: after it, or in its epic", () => {
    const epic: [EpicFile, EpicInfo] = [epicFile("e.md"), { name: "e.md", found: true, status: "READY", priority: 1, dependsOn: [], standing: null }];
    const busy: Story = { ...ready("w", 1, false, true), epic: "e.md" };
    const after: Story = { ...ready("a", 1), after: [storyId("w")] };
    const sameEpic: Story = { ...ready("b", 1), epic: "e.md" };
    const b: Backlog = { ...of(busy, after, sameEpic, { ...ready("z", 9), last: true }), epics: new Map([epic]) };
    const { pick } = pickStory(b, { ...ctx(2), busy: [busy] });
    assert.equal(pick.kind === "start" && pick.story.id, "z");
    assert.equal(pick.kind === "start" && pick.result.why, LAST_TAKEN);
    assert.equal(picked({ ...b, stories: b.stories.filter((s) => s.id !== "z") }, { ...ctx(2), busy: [busy] }), "none");
  });

  describe("the focus epic", () => {
    const epic = (name: string, extra: Partial<EpicInfo> = {}): [EpicFile, EpicInfo] => [epicFile(name), { name, found: true, status: "READY", priority: 1, dependsOn: [], standing: null, ...extra }];
    /** A ready story of epic `in`, running with `running`. */
    const of_ = (id: string, priority: number, inEpic = "f.md", running = false): Story => ({ ...ready(id, priority, false, running), epic: inEpic });
    /** `stories` with the top epic `t.md` at priority 1 and the focus epic `f.md` at 5, `focus` over its defaults. */
    const world = (stories: Story[], focus: Partial<EpicInfo> = {}): Backlog => ({ ...of(...stories), epics: new Map([epic("t.md"), epic("f.md", { priority: 5, ...focus })]) });
    const focused = (c: Parameters<typeof pickStory>[1]) => ({ ...c, focusEpic: "f.md" });

    it("starts the focus epic's story ahead of a higher-priority item's, naming the pick it went before", () => {
      const b = world([of_("a", 1, "t.md"), of_("f1", 1)]);
      assert.equal(picked(b, ctx()), "start a");
      const { pick } = pickStory(b, focused(ctx()));
      assert.equal(pick.kind === "start" && pick.story.id, "f1");
      assert.equal(pick.kind === "start" && pick.result.why, "focus f.md: taking f1 before a");
      assert.deepEqual(pick.kind === "start" && pick.result.passedOver, []);
      assert.equal(picked(world([of_("f1", 1)]), focused(ctx())), "start f1", "the plain pick itself carries no focus line");
    });

    it("starts it ahead of the area preference and of `prioritize`", () => {
      const busy: Story = { ...ready("w", 1, false, true), areas: ["workflow"] };
      const free: Story = { ...ready("b", 1), areas: ["language"] };
      const shares: Story = { ...of_("fs", 1), areas: ["workflow"] };
      const b = world([busy, free, shares]);
      assert.equal(picked(b, { ...ctx(2), busy: [busy] }), "start b");
      const { pick } = pickStory(b, focused({ ...ctx(2), busy: [busy] }));
      assert.equal(pick.kind === "start" && pick.story.id, "fs");
      assert.ok(pick.kind === "start" && pick.fallback !== undefined, "the area preference falls back within the epic");
      const sizedIn = (id: string, size: number, inEpic: string): Story => ({ ...of_(id, 1, inEpic), size });
      const ranked = world([sizedIn("big", 3, "t.md"), sizedIn("small", 1, "f.md")]);
      assert.equal(picked(ranked, ctx(1, "largest")), "start big");
      assert.equal(picked(ranked, focused(ctx(1, "largest"))), "start small");
      assert.equal(picked(ranked, focused(ctx(1, "blocking"))), "start small");
    });

    it("lets `forceNext`'s story win over the focus", () => {
      const b = world([of_("a", 1, "t.md"), of_("f1", 1), ready("forced", 9)]);
      assert.equal(picked(b, { ...focused(ctx()), forceNext: "forced" }), "start forced");
    });

    it("is off for an epic that is not parallel while one of its stories is in a slot, idle, stopped, parked, in the cloud or claimed", () => {
      const run = of_("f0", 1, "f.md", true);
      const b = world([of_("a", 1, "t.md"), run, of_("f2", 2)]);
      assert.equal(picked(b, focused({ ...ctx(2), busy: [run] })), "start a", "in a slot");
      assert.equal(picked(b, focused(ctx(1, null, { f0: stopped() }))), "start a", "stopped");
      const parkedAtTodo = world([of_("a", 1, "t.md"), of_("f0", 1), of_("f2", 2)]);
      assert.equal(picked(parkedAtTodo, focused(ctx(1, null, { f0: parked(false) }))), "start a", "parked: the slot checks alone would let f2 start");
      const todo = world([of_("f0", 1), of_("f2", 2)]);
      const none = (): string | null => null;
      assert.equal(focusOff(todo, "f.md", focusUnderWay(none, stateFrom({}))), null);
      assert.equal(focusOff(world([of_("f0", 1)], { found: false }), "f.md", focusUnderWay(none, stateFrom({}))), "no such epic");
      assert.equal(focusOff(todo, "f.md", focusUnderWay((s) => (s.id === "f0" ? "in cloud" : null), stateFrom({}))), "f0 under way", "in the cloud");
      assert.equal(focusOff(todo, "f.md", focusUnderWay((s) => (s.id === "f0" ? "claimed by a session build" : null), stateFrom({}))), "f0 under way", "claimed");
      assert.equal(focusOff(world([of_("f0", 1, "f.md", true)]), "f.md", focusUnderWay(none, stateFrom({}))), "f0 under way", "idle off a slot: past todo");
      assert.equal(focusOff(todo, "gone.md", focusUnderWay(none, stateFrom({}))), "no story names it");
    });

    it("takes a parallel epic's ready story in every free slot, whatever of it is under way", () => {
      const run = of_("f0", 1, "f.md", true);
      const b = world([of_("a", 1, "t.md"), run, of_("f2", 2)], { parallel: "yes" });
      assert.equal(picked(b, focused({ ...ctx(2), busy: [run] })), "start f2");
      const slots = fillSlots(world([of_("a", 1, "t.md"), of_("f1", 1), of_("f2", 2)], { parallel: "yes" }), focused(ctx(2)), []);
      assert.deepEqual(slots.map((s) => (s.kind === "none" ? null : s.story.id)), ["f1", "f2"]);
    });

    describe("a parallel epic out of focus", () => {
      const run = of_("f0", 1, "f.md", true);
      const f2 = of_("f2", 2);
      const parallel = (...others: Story[]) => world([run, f2, ...others], { parallel: "yes", priority: 1 });
      const beside = (c: Parameters<typeof pickStory>[1] = ctx(2)) => ({ ...c, busy: [run] });
      const startOf = (b: Backlog, c: Parameters<typeof pickStory>[1]) => {
        const { pick } = pickStory(b, c);
        return pick.kind === "start" ? [pick.story.id, pick.result.why] : [pick.kind];
      };

      it("starts a second story only when no other story can start, even a lower-priority one sharing every area", () => {
        const work = { areas: ["workflow" as const] };
        const b = world([{ ...run, ...work }, { ...f2, areas: ["language"] }, { ...ready("z", 9), ...work }], { parallel: "yes", priority: 1 });
        const c = { ...ctx(2), busy: [b.stories[0]!] };
        const { pick } = pickStory(b, c);
        assert.equal(pick.kind === "start" && pick.story.id, "z");
        assert.ok(pick.kind === "start" && pick.result.passedOver.some((p) => JSON.stringify(p).includes(parallelWaits("f0"))), "names what it waits beside");
        assert.equal(picked(b, { ...c, prioritize: "blocking" }), "start z", "with no area preference too");
        assert.deepEqual(startOf(parallel(), beside()), ["f2", PARALLEL_TAKEN]);
      });

      it("ranks as any epic while none of its stories is under way, and shares the slots once nothing else is left", () => {
        const b = world([of_("f1", 1), f2, of_("f3", 3), ready("z", 9)], { parallel: "yes", priority: 1 });
        assert.deepEqual(fillSlots(b, ctx(3), []).map((s) => (s.kind === "none" ? null : s.story.id)), ["f1", "z", "f2"]);
      });

      it("lets a cloud-safe story in before it and a last one after it", () => {
        assert.deepEqual(startOf(parallel({ ...ready("c", 9), cloud: true }), beside({ ...ctx(2), cloudCap: 1 })), ["c", CLOUD_TAKEN]);
        assert.deepEqual(startOf(parallel({ ...ready("l", 0), last: true }), beside()), ["f2", PARALLEL_TAKEN]);
      });

      it("waits beside no story of its own epic once the epic is the focus", () => {
        assert.deepEqual(startOf(parallel(ready("z", 0)), focused(beside())), ["f2", "focus f.md: taking f2 before z"]);
        assert.deepEqual(startOf(parallel(), focused(beside())), ["f2", undefined]);
      });
    });

    it("makes nothing ready: an epic with no priority or refining, and no ready story in it, leave the plain pick", () => {
      const stories = [of_("a", 1, "t.md"), of_("f1", 1)];
      assert.equal(picked(world(stories, { priority: null }), focused(ctx())), "start a", "no epic priority");
      assert.equal(picked(world(stories, { status: "REFINING" }), focused(ctx())), "start a", "refining");
      assert.equal(picked(world([of_("a", 1, "t.md"), { ...of_("f1", 1), priority: null }]), focused(ctx())), "start a", "no story priority");
      assert.equal(picked(world([of_("a", 1, "t.md"), of_("f1", 1), { ...of_("f2", 1), after: [storyId("f1")] }], { parallel: "yes" }), focused(ctx(2))), "start f1", "f2 waits on its `after`, so the focus takes f1, not a");
    });

    it("keeps the slot checks: an `after` path to a story under way, a global story, a story beside a refill of its standing epic", () => {
      const x: Story = { ...ready("x", 1, false, true), after: [storyId("fa")] };
      assert.equal(picked(world([x, ready("a", 1), of_("fa", 1)]), focused({ ...ctx(2), busy: [x] })), "start a", "after path");
      const w = ready("w", 1, false, true);
      assert.equal(picked(world([w, ready("a", 1), { ...of_("fg", 1), global: true }]), focused({ ...ctx(2), busy: [w] })), "start a", "global");
      const refill: Story = { ...ready("r", 1, true, true) };
      const b: Backlog = { ...of(refill, ready("a", 1), of_("o1", 1, "opt.md")), epics: new Map([epic("opt.md", { priority: 5 })]) };
      assert.equal(picked(b, { ...ctx(2), busy: [refill], focusEpic: "opt.md" }), "start a", "beside its refill");
    });

    it("holds a last story of the focus epic back while a story outside it can start", () => {
      const last: Story = { ...of_("fl", 1), last: true };
      assert.equal(picked(world([of_("a", 1, "t.md"), last]), focused(ctx())), "start a");
      assert.equal(picked(world([last]), focused(ctx())), "start fl", "with no other story, it starts");
    });

    it("focusWaits says why the focus gives no start", () => {
      const off = focusUnderWay(() => null, stateFrom({}));
      assert.equal(focusWaits(world([of_("f1", 1)], { priority: null }), "f.md", off), "the epic has no priority");
      assert.equal(focusWaits(world([of_("f1", 1)], { status: "REFINING" }), "f.md", off), "the epic is REFINING");
      assert.equal(focusWaits(world([{ ...of_("f1", 1), priority: null }]), "f.md", off), "no story of it is ready");
      assert.equal(focusWaits(world([of_("f1", 1)]), "f.md", off), "held beside the stories under way");
      assert.equal(focusWaits(world([of_("f0", 1, "f.md", true), of_("f1", 1)]), "f.md", off), "f0 under way");
      assert.equal(focusWaits(world([]), "zz.md", off), "no story names it");
    });
  });

  it("forceNextWaits names a forced story's blocks, or none when it is ready", () => {
    const b = of(ready("a", 1), { ...ready("b", 2), after: [storyId("a")] });
    assert.equal(forceNextWaits(b, "a"), null);
    assert.equal(forceNextWaits(b, "b"), "after a (todo)");
    assert.equal(forceNextWaits(b, "zz"), "no open story");
    assert.equal(forceNextWaits(of({ ...ready("np", 1), priority: null }), "np"), null, "a missing priority is no block");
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

  it("gives the result that found none ready", () => {
    const { picks, none } = queueAhead(of(ready("a", 1, false, true)), 1, [], ctx(1, null, { a: stopped() }));
    assert.deepEqual([picks, none?.story], [[], null]);
  });
});

describe("whenEachEnds", () => {
  /** A `READY` epic `name` at priority 1, as the backlog's epic map holds it. */
  const epic = (name: string): [EpicFile, EpicInfo] => [epicFile(name), { name, found: true, status: "READY", priority: 1, dependsOn: [], standing: null }];
  /** `ready`'s story in epic `name`. */
  const inEpic = (s: Story, name: string): Story => ({ ...s, epic: name });
  /** The stories under way in `b` with no lock, cloud or claim, read through `states`. */
  const under = (b: Backlog, states: Record<string, BlockedState> = {}) => underWayNow(b, [], stateFrom(states), new Set());
  /** Each case as `<story under way, or now>: <pick, or none, or stopped>`. */
  const shown = (cases: NextCase[]): string[] =>
    cases.map((c) => `${c.kind === "now" ? "now" : c.ends.id}: ${c.kind === "stopped" ? "stopped" : c.pick.kind === "none" ? "none" : c.pick.story.id}`);
  const cases = (b: Backlog, c = ctx(2)) => whenEachEnds(b, under(b, {}), c);

  it("picks the story outside the epic of the story still under way", () => {
    const b: Backlog = {
      ...of(inEpic(ready("x1", 1, false, true), "e1.md"), inEpic(ready("y1", 1, false, true), "e2.md"), inEpic(ready("x2", 1), "e1.md"), inEpic(ready("y2", 2), "e2.md")),
      epics: new Map([epic("e1.md"), epic("e2.md")]),
    };
    assert.deepEqual(shown(cases(b)), ["x1: x2", "y1: y2"]);
  });

  it("prefers a story whose areas are free beside the story still under way, and names the area it falls back to", () => {
    const w: Story = { ...ready("w", 1, false, true), areas: ["workflow"] };
    const v: Story = { ...ready("v", 1, false, true), areas: ["engine"] };
    const a: Story = { ...ready("a", 2), areas: ["workflow"] };
    assert.deepEqual(shown(cases(of(w, v, a, { ...ready("b", 3), areas: ["language"] }))), ["w: a", "v: b"]);
    const all = cases(of(w, v, a, { ...ready("b", 3), areas: ["workflow"] }));
    assert.deepEqual(shown(all), ["w: a", "v: a"]);
    const fell = all[1]!;
    assert.ok(fell.kind === "ends" && fell.pick.kind === "story");
    assert.deepEqual(fell.pick.fallback?.shares, [{ area: "workflow", with: "w" }]);
  });

  it("picks a story `after` one under way only in the case where that one ends, and names it skipped in the others", () => {
    const u1 = ready("u1", 1, false, true);
    const s: Story = { ...ready("s", 1), after: [storyId("u1")] };
    const all = cases(of(u1, ready("u2", 1, false, true), s, ready("t", 2)));
    assert.deepEqual(shown(all), ["u1: s", "u2: t"]);
    assert.ok(all[0]!.kind === "ends" && all[1]!.kind === "ends");
    assert.deepEqual([all[0]!.skipped, all[1]!.skipped.map((k) => `${k.story.id}<${k.by}`)], [[], ["s<u1"]]);
  });

  it("picks as `pickStory` does under `prioritize`, with its line", () => {
    const u = ready("u", 1, false, true);
    const b = of(u, { ...ready("small", 1), size: 1 }, { ...ready("big", 2), size: 3 });
    const [only] = whenEachEnds(b, under(b), ctx(1, "largest"));
    const merged = { ...b, stories: b.stories.map((x) => (x === u ? { ...x, status: "done" as const } : x)) };
    const { pick } = pickStory(merged, ctx(1, "largest"));
    assert.ok(only?.kind === "ends" && only.pick.kind === "story" && pick.kind === "start");
    assert.deepEqual([only.pick.story.id, only.pick.result?.why], [pick.story.id, pick.result.why]);
    assert.match(only.pick.result?.why ?? "", /^prioritize largest: taking big/);
  });

  it("has one pick, `pickStory`'s, with nothing under way", () => {
    const b = of(ready("a", 2), ready("b", 1));
    const { pick } = pickStory(b, ctx(3));
    assert.deepEqual([shown(cases(b, ctx(3))), pick.kind === "start" && pick.story.id], [["now: b"], "b"]);
  });

  it("gives a stopped story a case with no pick and no slot behind it, last, so a free slot's pick shows beside it", () => {
    const b = of(ready("u", 1, false, true), ready("a", 2));
    const states = { u: stopped() };
    assert.deepEqual(shown(whenEachEnds(b, under(b, states), ctx(1, null, states))), ["now: a", "u: stopped"]);
    const busy = of(ready("u", 1, false, true), ready("v", 1, false, true), ready("a", 2));
    assert.deepEqual(shown(whenEachEnds(busy, under(busy, states), ctx(1, null, states))), ["v: a", "u: stopped"]);
  });

  it("fills a slot beside a stopped story, which `fillSlots` no longer counts as busy", () => {
    const b = of(ready("u", 1, false, true), ready("a", 2));
    const states = { u: stopped() };
    const now = under(b, states);
    const slots = fillSlots(b, { ...ctx(1, null, states), busy: now.inSlot }, []);
    assert.deepEqual(slots.map((s) => (s.kind === "none" ? "none" : `${s.kind} ${s.story.id}`)), ["story a"]);
  });

  it("carries an idle story on, one that gave up its slot, before it starts any new story", () => {
    const b = of(ready("u", 2, false, true), ready("i", 3, false, true), ready("a", 1));
    const idle = (parallel: number) => whenEachEnds(b, underWayNow(b, [], stateFrom({}), new Set(), new Set(), new Set([storyId("i")])), ctx(parallel));
    assert.deepEqual(shown(cases(b, ctx(1))), ["u: none", "i: none"], "with no idle list, each story under way holds a slot");
    assert.deepEqual(shown(idle(1)), ["u: i"]);
    assert.deepEqual(shown(idle(2)), ["now: i", "u: a"]);
  });

  it("puts a free slot's pick first, busy in each case after it", () => {
    const b = of(ready("u", 1, false, true), ready("a", 2), ready("c", 3));
    assert.deepEqual(shown(cases(b)), ["now: a", "u: c"]);
  });

  it("forecast: `next --count 1`'s pick is the `next` case of the story it expects to end first", () => {
    const u1 = ready("u1", 1, false, true);
    const u2 = ready("u2", 1, false, true);
    const s: Story = { ...ready("s", 1), after: [storyId("u2")] };
    const b = of(u1, u2, s, ready("t", 2));
    const states: Record<string, BlockedState> = { u1: { takenUp: "2026-12-01T00:00:00Z" }, u2: { finished: ["1"], takenUp: "2026-12-02T00:00:00Z" } };
    const c = ctx(2, null, states);
    const now = under(b, states);
    assert.deepEqual(firstToEnd(now.inSlot, stateFrom(states)), { story: u2, why: "the furthest through its phases" });
    const { ends, picks } = forecast(b, now, 1, c);
    const line = whenEachEnds(b, now, c).find((x) => x.kind === "ends" && x.ends === u2);
    assert.ok(line?.kind === "ends" && line.pick.kind === "story");
    assert.equal(ends?.story, u2);
    assert.deepEqual(picks.map((p) => p.story.id), [line.pick.story.id]);
    assert.equal(picks[0]!.story.id, "s");
  });
});

describe("the room: parallel 0 and the session builds' claims", () => {
  /** A story a session build claimed. Never ready, since the pure pick reads the claims from the empty store and would start it. */
  const claimed = (id: string): Story => ({ ...story(id, "todo"), priority: null });
  const under = (b: Backlog, claims: readonly Story[] = []) => underWayNow(b, [], stateFrom({}), new Set(), new Set(claims.map((s) => s.id)));
  /** Each case as `<story in a slot, or now>: <pick, or none with why>`. */
  const shown = (cases: NextCase[]): string[] => cases.map((c) => `${c.kind === "now" ? "now" : c.ends.id}: ${c.kind === "stopped" ? "stopped" : c.pick.kind === "none" ? `none, ${c.pick.reason}` : c.pick.story.id}`);
  const slotIds = (slots: SlotPick[]): string[] => slots.map((s) => (s.kind === "none" ? "none" : s.story.id));
  const u = ready("u", 1, false, true);

  it("counts each claim against parallel in every slot and case, and a claim past it ends no story in a slot", () => {
    const c = claimed("c");
    const b = of(u, c, ready("a", 2), ready("d", 3));
    assert.deepEqual([3, 2, 1].map((parallel) => slotIds(fillSlots(b, { ...ctx(parallel), busy: [u] }, [c]))), [["u", "a"], ["u"], ["u"]]);
    assert.deepEqual(shown(whenEachEnds(b, under(b), ctx(2))), ["now: a", "u: d"], "with no claim, a slot is free now");
    assert.deepEqual(shown(whenEachEnds(b, under(b, [c]), ctx(2))), ["u: a"]);
    assert.deepEqual(shown(whenEachEnds(b, under(b, [c]), ctx(1))), ["u: none, session builds hold parallel 1 (c)"]);
    const v = ready("v", 1, false, true);
    const two = of(u, v, c, ready("a", 2));
    const full = "none, the stories in slots and the session builds (c) fill parallel 2";
    assert.deepEqual(shown(whenEachEnds(two, under(two, [c]), ctx(2))), [`u: ${full}`, `v: ${full}`]);
    const alone = of(c, ready("a", 2));
    assert.deepEqual(shown(whenEachEnds(alone, under(alone, [c]), ctx(1))), ["now: none, session builds hold parallel 1 (c)"]);
  });

  it("starts nothing at parallel 0: no free slot, every case none with why, and an empty forecast", () => {
    const b = of(u, ready("a", 2));
    assert.deepEqual(slotIds(fillSlots(b, { ...ctx(0), busy: [u] }, [])), ["u"]);
    assert.deepEqual(shown(whenEachEnds(b, under(b), ctx(0))), [`u: none, ${PARALLEL_ZERO}`]);
    const idle = of(ready("a", 2));
    assert.deepEqual(shown(whenEachEnds(idle, under(idle), ctx(0))), [`now: none, ${PARALLEL_ZERO}`]);
    assert.deepEqual(forecast(b, under(b), 3, ctx(0)), { ends: { story: u, why: "the one story in a slot", pick: { kind: "none", result: null, reason: PARALLEL_ZERO } }, picks: [], none: null });
  });

  describe("next's views, from a store", () => {
    let root: MainCheckout | null = null;
    const clean = (): void => {
      if (root === null) return;
      forgetStore(root);
      rmSync(root, { recursive: true, force: true });
      root = null;
    };
    afterEach(clean);
    /** A backlog of `stories` at a fresh checkout whose store holds them and `parallel`, and a session build's claim on each of `claims`; the last one's checkout is removed first. */
    const at = (stories: Story[], parallel: Parallel, claims: string[] = []): Backlog => {
      clean();
      root = tempCheckout("backlog-queue-");
      seedRoot(root, stories, Object.fromEntries(stories.filter((s) => s.status === "running").map((s) => [s.id, { phases: ["1"], phase: "1" }])));
      seedSettings(root, limitsOf({}, { parallel }));
      for (const id of claims) seedSessionBuild(root, id);
      return { ...of(...stories), root };
    };
    const views = (b: Backlog) => ({
      next: nextLines(b, false),
      explain: nextLines(b, true),
      count: queueLines(b, { explain: false, count: 2, slots: false, parallel: null }),
      slots: queueLines(b, { explain: false, count: 2, slots: true, parallel: null }),
    });

    it("say at parallel 0 that nothing starts, in `next`, `--explain`, `--count` and `--slots`", () => {
      const zero = `no story is listed: ${PARALLEL_ZERO}`;
      assert.deepEqual(views(at([u, ready("a", 2)], 0)), {
        next: [`when u ends: none, ${PARALLEL_ZERO}`],
        explain: [`when u ends: none, ${PARALLEL_ZERO}`],
        count: ["under way: u (lone, p1)", zero],
        slots: ["parallel 0 (settings)", "slot 1: u (lone, p1, areas none) under way", `no free slot: ${PARALLEL_ZERO}`, zero],
      });
      assert.deepEqual(views(at([ready("a", 2)], 0)).next, [`now: none, ${PARALLEL_ZERO}`]);
    });

    it("count a claim against parallel, naming it in `--slots`", () => {
      const held = "session builds hold parallel 1 (c)";
      const { next, slots } = views(at([{ ...story("c", "running") }, ready("a", 2)], 1, ["c"]));
      assert.deepEqual([next, slots], [[`now: none, ${held}`], ["parallel 1 (settings)", "session build: c (lone, p1, areas none), counted against parallel", `no free slot: ${held}`, "then:", "1. a (lone, p2)", "then no story is ready"]]);
    });
  });
});
