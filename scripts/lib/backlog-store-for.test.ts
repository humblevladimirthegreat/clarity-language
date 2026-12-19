import assert from "node:assert/strict";
import { rmSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import { memoryStore } from "./backlog-store.ts";
import { type BacklogStore, forgetStore, openForReading, provideStore, recordsOf, stateOf, storeFor } from "./backlog-store-for.ts";
import { seedDump, seedRoot } from "./backlog-store-seed.ts";
import { phaseName, storyId, epicFile } from "./plan-paths.ts";
import { SNAPSHOT_REF } from "./backlog-snapshot.ts";
import { replay } from "./git-replay.ts";
import { RUNNING, SCENES, story } from "./git-scenes/backlog-store-for.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { MainCheckout } from "./checkouts.ts";

const NOW = new Date("2026-03-04T05:06:07.000Z");
const DEFAULT_ENV = "BACKLOG_STORE_DEFAULT";

let root: MainCheckout;
let setting: string | undefined;
/** A temp folder, with the default store allowed whatever the environment says; `restore` puts the setting back. */
const setUp = (): void => {
  root = tempCheckout("backlog-store-for-");
  setting = process.env[DEFAULT_ENV];
  delete process.env[DEFAULT_ENV];
};
const restore = (): void => {
  forgetStore(root);
  rmSync(root, { recursive: true, force: true });
  if (setting === undefined) delete process.env[DEFAULT_ENV];
  else process.env[DEFAULT_ENV] = setting;
};

const memory = (): BacklogStore => memoryStore(backlogRules, null, { now: () => NOW });

describe("storeFor", () => {
  beforeEach(setUp);
  afterEach(restore);

  it("returns the store provided for a root, by any spelling of its path", () => {
    const store = memory();
    provideStore(root, store);
    assert.equal(storeFor(root), store);
    assert.equal(storeFor(`${root}/`), store);
    assert.equal(storeFor(join(root, "docs", "..")), store);
    assert.equal(storeFor(relative(process.cwd(), root)), store);
    store.close();
  });

  it("opens a provided store for reading with no upgrade line, and hands it on", () => {
    const store = memory();
    provideStore(root, store);
    assert.deepEqual([openForReading(root), storeFor(root) === store], [null, true]);
    store.close();
  });

  it("opens the clone's store when none was provided, once, after the clone's one line while it had none, and a provided store wins over it", () => {
    const r = replay(SCENES, "opens").result;
    // A new checkout with no remote has no store; a story file that still holds its status makes it a clone to migrate.
    assert.deepEqual([r.empty, r.unmigrated], ["empty", "unmigrated"]);
    const where = "rev-parse --git-common-dir";
    const asked = [where, "ls-files -z -- :(glob)docs/backlog/**/*.state.json", `for-each-ref --format=%(refname) %(objectname) ${SNAPSHOT_REF}`, `fetch --no-tags origin ${SNAPSHOT_REF}:${SNAPSHOT_REF}`];
    assert.deepEqual([r.emptyCalls, r.unmigratedCalls, r.openCalls].map((calls) => calls.map((a) => a.join(" "))), [asked, [where], [where]]);
    assert.equal(r.again, true);
    assert.deepEqual(r.stories, [
      ["alpha", "todo", 2, false],
      ["beta", "running", null, false],
    ]);
    assert.deepEqual(r.beta, RUNNING);
    assert.deepEqual(r.wins, { same: true, alpha: null });
    // Opened for reading at the code's version: no upgrade line, and no git call but the one that finds the store.
    assert.deepEqual(r.reading, { line: null, alpha: 2, calls: [where] });
  });

  it("finds the clone's store through the git it is given", () => {
    // From a worktree, git names the main checkout's git folder, which holds the store.
    const r = replay(SCENES, "worktree").result;
    assert.deepEqual(r.stories, ["alpha"]);
    assert.deepEqual(r.calls, [["rev-parse", "--git-common-dir"]]);
    // Opened once: a later call, with or without a git, is handed the same store.
    assert.deepEqual([r.again, r.laterCalls], [true, 0]);
  });

  it("keeps one store per root, forgets one root's store or every root's, and throws for a root with none when the default is set to none", () => {
    const other = tempCheckout("backlog-store-for-other-");
    try {
      const [a, b] = [memory(), memory()];
      provideStore(root, a);
      provideStore(other, b);
      assert.deepEqual([storeFor(root), storeFor(other)], [a, b]);
      // With no default store, a forgotten root's store is not found.
      process.env[DEFAULT_ENV] = "none";
      forgetStore(root);
      assert.throws(() => storeFor(root), (e: unknown) => e instanceof Error && e.message.includes(root) && /BACKLOG_STORE_DEFAULT=none/.test(e.message) && /seedRoot/.test(e.message));
      assert.throws(() => stateOf(root, storyId("alpha")), /BACKLOG_STORE_DEFAULT=none/);
      assert.equal(storeFor(other), b);
      provideStore(root, a);
      forgetStore();
      assert.throws(() => storeFor(root), /BACKLOG_STORE_DEFAULT=none/);
      assert.throws(() => storeFor(other), /BACKLOG_STORE_DEFAULT=none/);
      // A provided store is its provider's: forgetting it does not close it.
      assert.deepEqual(a.all(), { stories: {}, epics: {}, settings: {} });
      a.close();
      b.close();
    } finally {
      forgetStore(other);
      rmSync(other, { recursive: true, force: true });
    }
  });
});

describe("recordsOf", () => {
  beforeEach(setUp);
  afterEach(restore);

  it("is every record of the store when all of them parse", () => {
    seedRoot(root, [story("alpha", { priority: 2 }), story("beta", { status: "running" })], { beta: RUNNING });
    const { records, bad } = recordsOf(root, [storyId("alpha")], []);
    assert.deepEqual(bad, []);
    assert.deepEqual(records, storeFor(root).all());
  });

  it("reads the records asked for one by one when one does not parse, and lists that one", () => {
    const good = seedRoot(root, [story("alpha", { priority: 2 }), story("beta")]).dump();
    seedDump(root, { stories: { ...good.stories, mixed: { ...(good.stories["beta"] as object), life: { status: "todo", phases: ["1"], phase: "1" } } } });
    const { records, bad } = recordsOf(root, [storyId("alpha"), storyId("mixed"), storyId("missing")], [epicFile("e.md")]);
    assert.deepEqual([records.epics, Object.keys(records.stories), records.stories[storyId("alpha")]?.priority?.value], [{}, ["alpha"], 2]);
    assert.deepEqual(bad.map((b) => b.subject), [{ kind: "story", id: "mixed" }]);
    assert.ok(bad[0]!.problem.length > 0 && !bad[0]!.problem.startsWith("the stored"), bad[0]!.problem);
  });
});

describe("stateOf", () => {
  beforeEach(setUp);
  afterEach(restore);

  it("is empty for a story with no record", () => {
    provideStore(root, memory());
    assert.deepEqual(stateOf(root, storyId("alpha")), {});
  });

  it("is a record's lifecycle without its status", () => {
    const store = memory();
    provideStore(root, store);
    for (const command of [
      { kind: "planned", id: "alpha", phases: [phaseName("1"), phaseName("2")], small: true },
      { kind: "run-started", id: "alpha" },
      { kind: "stopped", id: "alpha", reason: "the window ran out" },
    ] satisfies Command[]) {
      const result = store.apply(command, "runner");
      assert.ok(result.ok, result.ok ? "" : result.refusal);
    }
    assert.deepEqual(stateOf(root, storyId("alpha")), { phases: ["1", "2"], phase: "1", rest: false, small: true, finished: [], stop: { reason: "the window ran out", at: NOW.toISOString() }, stops: 1 });
    store.close();
  });
});
