import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { type Story, type StoryState, storyText } from "./backlog.ts";
import { backlogRules, type Command } from "./backlog-commands.ts";
import { memoryStore, StoreRecordError } from "./backlog-store.ts";
import { type BacklogStore, forgetStore, provideStore, recordsOf, stateOf, storeFor, storeIsLegacy } from "./backlog-store-for.ts";
import { STORIES_DIR } from "./plan-paths.ts";

const NOW = new Date("2026-03-04T05:06:07.000Z");
const DEFAULT_ENV = "BACKLOG_STORE_DEFAULT";

let root = "";
let setting: string | undefined;
/** A temp folder, with the default store allowed whatever the environment says; `restore` puts the setting back. */
const setUp = (): void => {
  root = mkdtempSync(join(tmpdir(), "backlog-store-for-"));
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
  return { id, status: "todo", epic: null, priority: null, after: [], related: [], size: null, defer_until: null, body: `# ${id}\n`, ...front };
}

/** Writes a story file, and its state file when `state` is given, the way a test that seeds files does. */
function put(s: Story, state?: StoryState | string): void {
  mkdirSync(join(root, STORIES_DIR), { recursive: true });
  writeFileSync(join(root, STORIES_DIR, `${s.id}.md`), storyText(s));
  if (state !== undefined) writeFileSync(join(root, STORIES_DIR, `${s.id}.state.json`), typeof state === "string" ? state : JSON.stringify(state));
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

  it("has a provided store win over the files, and over a store built before it", () => {
    put(story("alpha", { priority: 2 }));
    const built = storeFor(root);
    assert.equal(built.story("alpha")?.priority?.value, 2);
    const store = memory();
    provideStore(root, store);
    assert.equal(storeFor(root), store);
    assert.equal(storeFor(root).story("alpha"), null);
    const other = memory();
    provideStore(root, other);
    assert.equal(storeFor(root), other);
    store.close();
    other.close();
  });

  it("builds a store over the folder's files when none was provided, once", () => {
    put(story("alpha", { priority: 2 }));
    put(story("beta", { status: "running" }), RUNNING);
    const store = storeFor(root);
    assert.equal(storeFor(root), store);
    const { stories } = store.all();
    assert.deepEqual(
      Object.entries(stories).map(([id, r]) => [id, r.life.status, r.priority?.value ?? null, r.skipRetro]),
      [
        ["alpha", "todo", 2, false],
        ["beta", "running", null, false],
      ],
    );
    assert.deepEqual(stories.beta?.life, { status: "running", ...RUNNING });
  });

  it("keeps one store per root", () => {
    const other = mkdtempSync(join(tmpdir(), "backlog-store-for-other-"));
    try {
      put(story("alpha"));
      assert.notEqual(storeFor(root), storeFor(other));
      assert.equal(storeFor(root).story("alpha")?.life.status, "todo");
      assert.equal(storeFor(other).story("alpha"), null);
    } finally {
      forgetStore(other);
      rmSync(other, { recursive: true, force: true });
    }
  });

  it("throws when none was provided and the default is set to none", () => {
    process.env[DEFAULT_ENV] = "none";
    assert.throws(() => storeFor(root), (e: unknown) => e instanceof Error && e.message.includes(root) && /BACKLOG_STORE_DEFAULT=none/.test(e.message) && /seedRoot/.test(e.message));
    assert.throws(() => stateOf(root, "alpha"), /BACKLOG_STORE_DEFAULT=none/);
    const store = memory();
    provideStore(root, store);
    assert.equal(storeFor(root), store);
    store.close();
  });

  it("forgets one root's store, or every root's", () => {
    const other = mkdtempSync(join(tmpdir(), "backlog-store-for-other-"));
    try {
      const [a, b] = [memory(), memory()];
      provideStore(root, a);
      provideStore(other, b);
      forgetStore(root);
      assert.notEqual(storeFor(root), a);
      assert.equal(storeFor(other), b);
      provideStore(root, a);
      forgetStore();
      assert.notEqual(storeFor(root), a);
      assert.notEqual(storeFor(other), b);
      // A provided store is its provider's: forgetting it does not close it.
      assert.deepEqual(a.all(), { stories: {}, epics: {} });
      a.close();
      b.close();
    } finally {
      forgetStore(other);
      rmSync(other, { recursive: true, force: true });
    }
  });
});

describe("storeIsLegacy", () => {
  beforeEach(setUp);
  afterEach(restore);

  it("is true for the store built over a folder's files, and false once one is provided", () => {
    put(story("alpha", { priority: 2 }));
    assert.equal(storeIsLegacy(root), true);
    assert.equal(storeIsLegacy(`${root}/`), true);
    const store = memory();
    provideStore(root, store);
    assert.equal(storeIsLegacy(root), false);
    forgetStore(root);
    assert.equal(storeIsLegacy(root), true);
    store.close();
  });

  it("asks for the root's store, so it throws when the default is set to none", () => {
    process.env[DEFAULT_ENV] = "none";
    assert.throws(() => storeIsLegacy(root), /BACKLOG_STORE_DEFAULT=none/);
    const store = memory();
    provideStore(root, store);
    assert.equal(storeIsLegacy(root), false);
    store.close();
  });
});

describe("recordsOf", () => {
  beforeEach(setUp);
  afterEach(restore);

  it("is every record of the store when all of them parse", () => {
    put(story("alpha", { priority: 2 }));
    put(story("beta", { status: "running" }), RUNNING);
    const { records, bad } = recordsOf(root, ["alpha"], []);
    assert.deepEqual(bad, []);
    assert.deepEqual(records, storeFor(root).all());
    assert.deepEqual(Object.keys(records.stories), ["alpha", "beta"]);
  });

  it("reads the records asked for one by one when one does not parse, and lists that one", () => {
    put(story("alpha", { priority: 2 }));
    put(story("beta"));
    put(story("mixed"), { phases: ["1"], phase: "1" });
    const { records, bad } = recordsOf(root, ["alpha", "mixed", "missing"], ["e.md"]);
    assert.deepEqual(Object.keys(records.stories), ["alpha"]);
    assert.equal(records.stories.alpha?.priority?.value, 2);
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
    assert.deepEqual(stateOf(root, "alpha"), {});
  });

  it("is a record's lifecycle without its status", () => {
    const store = memory();
    provideStore(root, store);
    for (const command of [
      { kind: "planned", id: "alpha", phases: ["1", "2"], small: true },
      { kind: "run-started", id: "alpha" },
      { kind: "stopped", id: "alpha", reason: "the window ran out" },
    ] satisfies Command[]) {
      const result = store.apply(command, "runner");
      assert.ok(result.ok, result.ok ? "" : result.refusal);
    }
    assert.deepEqual(stateOf(root, "alpha"), { phases: ["1", "2"], phase: "1", rest: false, small: true, finished: [], stop: { reason: "the window ran out", at: NOW.toISOString() }, stops: 1 });
    assert.deepEqual(stateOf(root, "beta"), {});
    store.close();
  });

  it("reads the files of a folder with no store provided", () => {
    put(story("beta", { status: "running" }), RUNNING);
    assert.deepEqual(stateOf(root, "beta"), RUNNING);
    assert.deepEqual(stateOf(root, "missing"), {});
  });

  it("throws StoreRecordError for a record that does not parse", () => {
    put(story("mixed"), { phases: ["1"], phase: "1" });
    assert.throws(() => stateOf(root, "mixed"), (e: unknown) => e instanceof StoreRecordError && e.subject.id === "mixed");
  });
});
