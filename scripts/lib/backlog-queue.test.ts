import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type Backlog, type Story, type StoryState, type StoryStatus, STORY_STATUSES } from "./backlog.ts";
import { allUnderWay, underWayNow } from "./backlog-queue.ts";

/** A lone story with `status`, ready but for its status. */
function story(id: string, status: StoryStatus): Story {
  return { id, status, epic: null, priority: 1, after: [], related: [], size: 1, defer_until: null, body: "The spec.\n" };
}

/** A backlog of one story per status, `s-<status>`, read from no checkout. */
function backlog(): Backlog {
  return { root: "", stories: STORY_STATUSES.map((s) => story(`s-${s}`, s)), epics: new Map(), problems: [], unparsed: [], today: "2026-12-07" };
}

const ids = (stories: readonly Story[]): string[] => stories.map((s) => s.id).sort();
const stateFrom = (states: Record<string, StoryState>) => (s: Story): StoryState => states[s.id] ?? {};
const stopped = (parked: boolean): StoryState => ({ stop: { reason: "a failed verify", at: "2026-12-01T00:00:00Z", ...(parked ? { parked: true } : {}) } });
const every = (state: StoryState): Record<string, StoryState> => Object.fromEntries(STORY_STATUSES.map((s) => [`s-${s}`, state]));

describe("underWayNow", () => {
  it("carries on with each status past todo, never a todo story with no stop and never a done one", () => {
    const u = underWayNow(backlog(), [], stateFrom({}), new Set());
    assert.deepEqual(ids(u.inSlot), ["s-finishing", "s-planned", "s-running"]);
    assert.deepEqual(u.waiting, []);
    assert.deepEqual(u.cloud, []);
  });

  it("carries on with a stopped story of each open status, and with none parked", () => {
    assert.deepEqual(ids(underWayNow(backlog(), [], stateFrom(every(stopped(false))), new Set()).inSlot), ["s-finishing", "s-planned", "s-running", "s-todo"]);
    assert.deepEqual(ids(underWayNow(backlog(), [], stateFrom(every(stopped(true))), new Set()).inSlot), []);
  });

  it("keeps a story of each open status the lock or the cloud names, and drops a done one", () => {
    const all = STORY_STATUSES.map((s) => `s-${s}`);
    const inLock = underWayNow(backlog(), all, stateFrom(every(stopped(true))), new Set());
    assert.deepEqual(ids(inLock.inSlot), ["s-finishing", "s-planned", "s-running", "s-todo"]);
    const inCloud = underWayNow(backlog(), [], stateFrom({}), new Set(all));
    assert.deepEqual(ids(inCloud.cloud), ["s-finishing", "s-planned", "s-running", "s-todo"]);
    assert.deepEqual(ids(inCloud.inSlot), []);
    assert.deepEqual(ids(allUnderWay(inCloud)), ["s-finishing", "s-planned", "s-running", "s-todo"]);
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
});
