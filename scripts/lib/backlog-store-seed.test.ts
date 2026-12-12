import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import type { Story, StoryState } from "./backlog.ts";
import { backlogRules, type Command } from "./backlog-commands.ts";
import { memoryStore, StoreRecordError } from "./backlog-store.ts";
import { forgetStore, provideStore, stateOf, storeFor } from "./backlog-store-for.ts";
import { SEED_AT, seedCloud, seedDump, seedPriority, seedRoot, seedState } from "./backlog-store-seed.ts";
import { RunError } from "./run-queue-life.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { MainCheckout } from "./checkouts.ts";
import { phaseName, storyId, epicFile } from "./plan-paths.ts";

let root: MainCheckout;
const makeRoot = (): void => {
  root = tempCheckout("backlog-store-seed-");
};
const removeRoot = (): void => {
  forgetStore(root);
  rmSync(root, { recursive: true, force: true });
};

function story(id: string, front: Partial<Story> = {}): Story {
  return { id: storyId(id), status: "todo", epic: null, priority: null, after: [], related: [], size: null, defer_until: null, body: `# ${id}\n`, ...front };
}

const RUNNING: StoryState = { phases: ["1", "2"], phase: "2", rest: true, finished: ["1"] };

describe("seedRoot", () => {
  beforeEach(makeRoot);
  afterEach(removeRoot);

  it("builds a record per story and per epic, and provides the store for the root", () => {
    const store = seedRoot(
      root,
      [story("alpha", { priority: 2 }), story("beta", { status: "running", skipRetro: true }), story("gamma", { status: "done" })],
      { beta: RUNNING, gamma: { phases: ["1"], finished: ["1"] } },
      { "big.md": 3, vague: null },
    );
    assert.equal(storeFor(root), store);
    assert.deepEqual(store.all(), {
      stories: {
        alpha: { life: { status: "todo" }, priority: { value: 2, by: "user", at: SEED_AT }, skipRetro: false, created: SEED_AT, staged: {} },
        beta: { life: { status: "running", ...RUNNING }, priority: null, skipRetro: true, created: SEED_AT, staged: {} },
        gamma: { life: { status: "done", phases: ["1"], finished: ["1"] }, priority: null, skipRetro: false, created: SEED_AT, staged: {} },
      },
      epics: {
        "big.md": { priority: { value: 3, by: "user", at: SEED_AT }, created: SEED_AT },
        "vague.md": { priority: null, created: SEED_AT },
      },
      settings: {},
    });
    assert.deepEqual(store.events(), []);
    assert.deepEqual(stateOf(root, storyId("beta")), RUNNING);
  });

  it("writes no file", () => {
    seedRoot(root, [story("alpha", { status: "running" })], { alpha: RUNNING });
    assert.deepEqual(readdirSync(root).filter((name) => name !== ".git"), []);
  });

  it("runs commands on a fixed clock", () => {
    const store = seedRoot(root, [story("alpha")]);
    const command: Command = { kind: "planned", id: "alpha", phases: [phaseName("1")], small: true };
    const result = store.apply(command, "runner");
    assert.ok(result.ok, result.ok ? "" : result.refusal);
    assert.deepEqual(store.events(), [{ seq: 1, at: SEED_AT, by: "runner", subject: { kind: "story", id: "alpha" }, command }]);
    assert.equal(store.story(storyId("alpha"))?.life.status, "planned");
  });

  it("stamps a hold with the clock a seed names, also after a refill, and with `SEED_AT` when it names none", () => {
    const stories = [story("alpha", { status: "running" }), story("beta", { status: "running" }), story("gamma", { status: "running" })];
    const states = { alpha: RUNNING, beta: RUNNING, gamma: RUNNING };
    /** Holds `id` for alpha in the root's store, and gives the hold's date. */
    const heldAt = (id: string): string | undefined => {
      const result = storeFor(root).apply({ kind: "held", id, for: "alpha", paths: ["a.ts"], why: "drift" }, "runner");
      assert.ok(result.ok, result.ok ? "" : result.refusal);
      return stateOf(root, storyId(id)).held?.at;
    };

    const store = seedRoot(root, stories, states, {}, { now: () => new Date("2026-03-04T05:06:07.000Z") });
    assert.equal(heldAt("beta"), "2026-03-04");
    assert.equal(store.events().at(-1)?.at, "2026-03-04T05:06:07.000Z");
    assert.equal(store.story(storyId("beta"))?.created, SEED_AT, "the clock stamps no seeded record");
    seedState(root, "gamma", RUNNING);
    assert.equal(storeFor(root), store);
    assert.equal(heldAt("gamma"), "2026-03-04");

    const records = store.all().stories;
    seedDump(root, { stories: { alpha: records[storyId("alpha")], beta: { ...records[storyId("beta")], life: { status: "running", ...RUNNING } }, gamma: records[storyId("gamma")] } }, { now: () => new Date("2026-05-06T07:08:09.000Z") });
    assert.equal(stateOf(root, storyId("beta")).held, undefined);
    assert.equal(heldAt("beta"), "2026-05-06");
    seedPriority(root, { kind: "story", id: storyId("gamma") }, 4, "ui");
    assert.equal(stateOf(root, storyId("gamma")).held?.at, "2026-03-04", "a refill keeps the records");
    seedState(root, "gamma", RUNNING);
    assert.equal(heldAt("gamma"), "2026-05-06");

    seedRoot(root, stories, states);
    assert.equal(heldAt("beta"), SEED_AT.slice(0, 10));
    seedState(root, "gamma", RUNNING);
    assert.equal(heldAt("gamma"), SEED_AT.slice(0, 10));
    seedDump(root, { stories: storeFor(root).all().stories });
    seedState(root, "beta", RUNNING);
    assert.equal(heldAt("beta"), SEED_AT.slice(0, 10));
  });

  it("starts over when a root is seeded again", () => {
    const first = seedRoot(root, [story("alpha", { priority: 2 })]);
    const second = seedRoot(root, [story("beta")]);
    assert.equal(storeFor(root), second);
    assert.deepEqual(Object.keys(second.all().stories), ["beta"]);
    assert.deepEqual(Object.keys(first.all().stories), ["alpha"]);
  });

  it("fails loudly on a seed no story can be in", () => {
    assert.throws(() => seedRoot(root, [story("alpha")], { alpha: RUNNING }), RunError);
    assert.throws(() => seedRoot(root, [story("alpha", { status: "running" })]), RunError);
    assert.throws(() => seedRoot(root, [story("alpha", { status: "running" })], { alpha: { ...RUNNING, held: { by: "alpha", paths: [], why: "drift", at: "2026-01-01" } } }), /held for itself/);
    assert.throws(() => seedRoot(root, [story("alpha")], { beta: {} }), /a state for beta/);
    assert.throws(() => seedRoot(root, [story("alpha"), story("alpha")]), /listed twice/);
    assert.throws(() => seedRoot(root, [story("alpha", { priority: 1e-9 })]), /priority must be a plain decimal/);
  });
});

describe("seedState", () => {
  beforeEach(makeRoot);
  afterEach(removeRoot);

  it("replaces one story's lifecycle and keeps the rest", () => {
    const store = seedRoot(root, [story("alpha", { priority: 2 }), story("beta", { status: "running", priority: 1 })], { beta: RUNNING });
    const planned = store.apply({ kind: "planned", id: "alpha", phases: [phaseName("1")], small: false }, "runner");
    assert.ok(planned.ok);
    const state: StoryState = { ...RUNNING, finished: ["1"], stop: { reason: "a decision", at: SEED_AT }, stops: 1 };
    seedState(root, "beta", state);
    assert.equal(storeFor(root), store);
    assert.deepEqual(stateOf(root, storyId("beta")), state);
    assert.deepEqual(store.story(storyId("beta"))?.priority, { value: 1, by: "user", at: SEED_AT });
    assert.equal(store.story(storyId("alpha"))?.life.status, "planned");
    assert.deepEqual(store.events(), [planned.event]);
  });

  it("takes a status with the state, and makes a record for a story with none", () => {
    const store = seedRoot(root, [story("alpha", { status: "running" })], { alpha: RUNNING });
    seedState(root, "alpha", RUNNING, "finishing");
    assert.deepEqual(store.story(storyId("alpha"))?.life, { status: "finishing", ...RUNNING });
    seedState(root, "new", { stop: { reason: "why", at: SEED_AT } });
    assert.deepEqual(store.story(storyId("new")), { life: { status: "todo", stop: { reason: "why", at: SEED_AT } }, priority: null, skipRetro: false, created: SEED_AT, staged: {} });
  });

  it("refuses a lifecycle no story can be in, and a root with no seeded store", () => {
    const store = seedRoot(root, [story("alpha")]);
    assert.throws(() => seedState(root, "alpha", RUNNING), RunError);
    assert.deepEqual(store.story(storyId("alpha"))?.life, { status: "todo" });
    // A store that no seed made, provided in the seeded one's place.
    const plain = memoryStore(backlogRules, null);
    provideStore(root, plain);
    assert.throws(() => seedState(root, "alpha", {}), /no seeded store/);
    assert.throws(() => seedPriority(root, { kind: "story", id: storyId("alpha") }, 1, "ui"), /no seeded store/);
    plain.close();
  });
});

describe("seedCloud", () => {
  beforeEach(makeRoot);
  afterEach(removeRoot);

  const held = { by: ["beta"], why: "same epic as beta", since: "2026-12-07T09:00:00.000Z", ceiling: 3 };

  it("puts a story in the cloud as a launch that fired, and keeps the rest of its record", () => {
    const store = seedRoot(root, [story("alpha", { status: "running", priority: 2 }), story("beta")], { alpha: RUNNING });
    seedCloud(root, "alpha");
    assert.equal(storeFor(root), store);
    assert.deepEqual(store.story(storyId("alpha")), {
      life: { status: "running", ...RUNNING },
      priority: { value: 2, by: "user", at: SEED_AT },
      skipRetro: false,
      created: SEED_AT,
      staged: {},
      cloud: { session: "session_alpha", url: "https://claude.ai/code/session_alpha", fired: SEED_AT },
    });
    assert.equal(store.story(storyId("beta"))?.cloud, undefined);
    assert.deepEqual(store.events(), []);
  });

  it("takes the fields a test names over the default, and a held launch has not fired", () => {
    const store = seedRoot(root, [story("alpha"), story("beta")]);
    seedCloud(root, "alpha", { fired: "2026-12-07T10:00:00.000Z", tip: "abc", copied: "2026-12-07T10:05:00.000Z", stop: "rebase stopped", landing: "merged" });
    assert.deepEqual(store.story(storyId("alpha"))?.cloud, {
      session: "session_alpha",
      url: "https://claude.ai/code/session_alpha",
      fired: "2026-12-07T10:00:00.000Z",
      tip: "abc",
      copied: "2026-12-07T10:05:00.000Z",
      stop: "rebase stopped",
      landing: "merged",
    });
    seedCloud(root, "alpha", { held });
    assert.deepEqual(store.story(storyId("alpha"))?.cloud, { session: null, url: null, fired: null, held }, "a second seed replaces the first, whole");
    seedCloud(root, "new", { session: null, url: null });
    assert.deepEqual(store.story(storyId("new")), { life: { status: "todo" }, priority: null, skipRetro: false, created: SEED_AT, staged: {}, cloud: { session: null, url: null, fired: SEED_AT } });
  });

  it("leaves a story the store's rules treat as in the cloud, until it is taken out", () => {
    const store = seedRoot(root, [story("alpha")]);
    seedCloud(root, "alpha");
    const local = store.apply({ kind: "planned", id: "alpha", phases: [phaseName("1")], small: false }, "runner");
    assert.deepEqual(local, { ok: false, refusal: "story alpha: planned refused: the story is in the cloud, and its session owns its run" });
    seedState(root, "alpha", RUNNING, "running");
    assert.equal(store.story(storyId("alpha"))?.cloud?.session, "session_alpha", "seeding its state keeps it in the cloud");
    seedCloud(root, "alpha", null);
    assert.deepEqual(store.story(storyId("alpha")), { life: { status: "running", ...RUNNING }, priority: null, skipRetro: false, created: SEED_AT, staged: {} });
    seedCloud(root, "alpha", null);
    assert.equal(store.story(storyId("alpha"))?.cloud, undefined);
    assert.deepEqual(store.events(), []);
  });

  it("refuses a cloud part the record's schema refuses, and a root with no seeded store", () => {
    const store = seedRoot(root, [story("alpha")]);
    assert.throws(() => seedCloud(root, "alpha", { landing: "landed" as "merged" }), /landing/);
    assert.throws(() => seedCloud(root, "alpha", { watcher: 7 } as object), /watcher/);
    assert.equal(store.story(storyId("alpha"))?.cloud, undefined);
    const plain = memoryStore(backlogRules, null);
    provideStore(root, plain);
    assert.throws(() => seedCloud(root, "alpha"), /seedCloud: .* no seeded store/);
    plain.close();
  });
});

describe("seedPriority and seedDump", () => {
  beforeEach(makeRoot);
  afterEach(removeRoot);

  it("sets who set a priority and when, with no event", () => {
    const store = seedRoot(root, [story("alpha", { priority: 2 })], {}, { "big.md": 3 });
    seedPriority(root, { kind: "story", id: storyId("alpha") }, 1.5, "agent");
    seedPriority(root, { kind: "epic", id: epicFile("big.md") }, 4, "ui", "2026-02-02T00:00:00.000Z");
    seedPriority(root, { kind: "story", id: storyId("new") }, 7, "auditor");
    assert.deepEqual(store.story(storyId("alpha"))?.priority, { value: 1.5, by: "agent", at: SEED_AT });
    assert.deepEqual(store.epic(epicFile("big.md"))?.priority, { value: 4, by: "ui", at: "2026-02-02T00:00:00.000Z" });
    assert.deepEqual(store.story(storyId("new"))?.priority, { value: 7, by: "auditor", at: SEED_AT });
    seedPriority(root, { kind: "story", id: storyId("alpha") }, null, "user");
    assert.equal(store.story(storyId("alpha"))?.priority, null);
    assert.deepEqual(store.events(), []);
  });

  it("seeds records and events as they stand", () => {
    const event = { seq: 4, at: "2026-02-02T00:00:00.000Z", by: "ui", subject: { kind: "story" as const, id: "alpha" }, command: { kind: "priority-set", subject: { kind: "story", id: "alpha" }, value: 2 } };
    const record = { life: { status: "todo" }, priority: { value: 2, by: "ui", at: event.at }, skipRetro: false, created: "2025-12-01T00:00:00.000Z", staged: {} };
    const store = seedDump(root, { stories: { alpha: record }, events: [event] });
    assert.equal(storeFor(root), store);
    assert.deepEqual(store.story(storyId("alpha")), record);
    assert.deepEqual(store.events(), [event]);
    const next = store.apply({ kind: "skip-retro-set", id: "alpha", on: true }, "user");
    assert.ok(next.ok && next.event.seq === 5);
  });

  it("holds a record that does not parse, which throws when it is read", () => {
    const store = seedDump(root, {
      stories: { alpha: { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged: {} }, mixed: { life: { status: "todo", phases: ["1"] }, priority: null, skipRetro: false, created: null } },
      epics: { "odd.md": { priority: 3 } },
    });
    const refused = (kind: string, id: string) => (e: unknown) => e instanceof StoreRecordError && e.subject.kind === kind && e.subject.id === id;
    assert.equal(store.story(storyId("alpha"))?.life.status, "todo");
    assert.throws(() => store.story(storyId("mixed")), refused("story", "mixed"));
    assert.throws(() => stateOf(root, storyId("mixed")), refused("story", "mixed"));
    assert.throws(() => store.epic(epicFile("odd.md")), refused("epic", "odd.md"));
    assert.throws(() => store.all(), StoreRecordError);
    assert.deepEqual(Object.keys(store.dump().stories), ["alpha", "mixed"]);
    // Seeding one story's state leaves the record that does not parse as it stands.
    seedState(root, "alpha", { stop: { reason: "why", at: SEED_AT } });
    assert.throws(() => store.story(storyId("mixed")), refused("story", "mixed"));
    assert.equal(store.story(storyId("alpha"))?.life.status, "todo");
  });
});
