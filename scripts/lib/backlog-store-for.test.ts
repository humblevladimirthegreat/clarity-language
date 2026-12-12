import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { type Story, type StoryState, storyText } from "./backlog.ts";
import { backlogRules, type Command } from "./backlog-commands.ts";
import { createStore, memoryStore, StoreRecordError } from "./backlog-store.ts";
import { CloneStoreError } from "./backlog-store-clone.ts";
import { type BacklogStore, forgetStore, provideStore, recordsOf, stateOf, storeFor } from "./backlog-store-for.ts";
import { seedDump, seedRoot } from "./backlog-store-seed.ts";
import { STORIES_DIR, phaseName, storyId, epicFile } from "./plan-paths.ts";
import { SNAPSHOT_REF } from "./backlog-snapshot.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { Checkout, MainCheckout } from "./checkouts.ts";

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

function story(id: string, front: Partial<Story> = {}): Story {
  return { id: storyId(id), status: "todo", epic: null, priority: null, after: [], related: [], size: null, defer_until: null, body: `# ${id}\n`, ...front };
}

/** Writes a story file with its state in its frontmatter, as a clone that was never migrated holds it. */
function put(s: Story): void {
  mkdirSync(join(root, STORIES_DIR), { recursive: true });
  writeFileSync(join(root, STORIES_DIR, `${s.id}.md`), storyText(s));
}

/** Gives the checkout `at` a store at `file` (by default in its own `.git` folder), with a record for each of `stories`. */
function makeStore(at: Checkout, stories: Story[] = [], states: Record<string, StoryState> = {}, file = join(at, ".git", "backlog", "store.db")): void {
  const seeded = seedRoot(at, stories, states);
  const dump = seeded.dump();
  seeded.close();
  forgetStore(at);
  mkdirSync(dirname(file), { recursive: true });
  createStore(file, backlogRules, dump).close();
}

const RUNNING: StoryState = { phases: ["1", "2"], phase: "2", rest: true, finished: ["1"] };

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

  it("opens the clone's store when none was provided, once, after the clone's one line while it had none, and a provided store wins over it", () => {
    // The git of a new checkout with no remote, each answer as git prints it there.
    const noOrigin = "fatal: 'origin' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.";
    const run = mockGit({ "rev-parse --git-common-dir": ".git\n", "ls-files": "", "for-each-ref": "", fetch: gitFail(noOrigin) });
    const problemOf = (): string => {
      try {
        storeFor(root, { git: run });
      } catch (e) {
        assert.ok(e instanceof CloneStoreError, String(e));
        return e.problem;
      }
      return "opened";
    };
    assert.equal(problemOf(), "empty");
    // A story file that still holds its status makes the folder a clone to migrate.
    put(story("gamma", { priority: 2 }));
    assert.equal(problemOf(), "unmigrated");

    makeStore(root, [story("alpha", { priority: 2 }), story("beta", { status: "running" })], { beta: RUNNING });
    const store = storeFor(root, { git: run });
    const where = "rev-parse --git-common-dir";
    const asked = [where, "ls-files -z -- :(glob)docs/backlog/**/*.state.json", `for-each-ref --format=%(refname) %(objectname) ${SNAPSHOT_REF}`, `fetch --no-tags origin ${SNAPSHOT_REF}:${SNAPSHOT_REF}`];
    assert.deepEqual(gitCalls(run), [...asked, where, where]);
    assert.equal(storeFor(root), store);
    const { stories } = store.all();
    assert.deepEqual(
      Object.entries(stories).map(([id, r]) => [id, r.life.status, r.priority?.value ?? null, r.skipRetro]),
      [
        ["alpha", "todo", 2, false],
        ["beta", "running", null, false],
      ],
    );
    assert.deepEqual(stateOf(root, storyId("beta")), RUNNING);

    const provided = memory();
    provideStore(root, provided);
    assert.equal(storeFor(root), provided);
    assert.equal(storeFor(root).story(storyId("alpha")), null);
    provided.close();
  });

  it("finds the clone's store through the git it is given", () => {
    const common = join(root, "common");
    makeStore(root, [story("alpha", { priority: 2 })], {}, join(common, "backlog", "store.db"));
    const run = mockGit({ "rev-parse --git-common-dir": `${common}\n` });
    const store = storeFor(root, { git: run });
    assert.deepEqual(Object.keys(store.all().stories), ["alpha"]);
    assert.deepEqual(gitCalls(run), ["rev-parse --git-common-dir"]);
    // Opened once: a later call, with or without a git, is handed the same store.
    assert.equal(storeFor(root), store);
    assert.equal(run.mock.callCount(), 1);
  });

  it("throws when none was provided and the default is set to none", () => {
    process.env[DEFAULT_ENV] = "none";
    assert.throws(() => storeFor(root), (e: unknown) => e instanceof Error && e.message.includes(root) && /BACKLOG_STORE_DEFAULT=none/.test(e.message) && /seedRoot/.test(e.message));
    assert.throws(() => stateOf(root, storyId("alpha")), /BACKLOG_STORE_DEFAULT=none/);
    const store = memory();
    provideStore(root, store);
    assert.equal(storeFor(root), store);
    store.close();
  });

  it("keeps one store per root, and forgets one root's store or every root's", () => {
    const other = tempCheckout("backlog-store-for-other-");
    try {
      const [a, b] = [memory(), memory()];
      provideStore(root, a);
      provideStore(other, b);
      assert.deepEqual([storeFor(root), storeFor(other)], [a, b]);
      // With no default store, a forgotten root's store is not found.
      process.env[DEFAULT_ENV] = "none";
      forgetStore(root);
      assert.throws(() => storeFor(root), /BACKLOG_STORE_DEFAULT=none/);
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
    assert.deepEqual(Object.keys(records.stories), ["alpha", "beta"]);
  });

  it("reads the records asked for one by one when one does not parse, and lists that one", () => {
    const good = seedRoot(root, [story("alpha", { priority: 2 }), story("beta")]).dump();
    seedDump(root, { stories: { ...good.stories, mixed: { ...(good.stories["beta"] as object), life: { status: "todo", phases: ["1"], phase: "1" } } } });
    const { records, bad } = recordsOf(root, [storyId("alpha"), storyId("mixed"), storyId("missing")], [epicFile("e.md")]);
    assert.deepEqual(Object.keys(records.stories), ["alpha"]);
    assert.equal(records.stories[storyId("alpha")]?.priority?.value, 2);
    assert.deepEqual(records.epics, {});
    assert.equal(bad.length, 1);
    assert.deepEqual(bad[0]?.subject, { kind: "story", id: "mixed" });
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
    assert.deepEqual(stateOf(root, storyId("beta")), {});
    store.close();
  });

  it("throws StoreRecordError for a record that does not parse", () => {
    seedDump(root, { stories: { mixed: { life: { status: "todo", phases: ["1"], phase: "1" } } } });
    assert.throws(() => stateOf(root, storyId("mixed")), (e: unknown) => e instanceof StoreRecordError && e.subject.id === "mixed");
  });
});
