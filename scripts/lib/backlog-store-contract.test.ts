import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, beforeEach, describe, it } from "node:test";

import { backlogRules } from "./backlog-commands.ts";
import { createBranchStore } from "./backlog-store-branch.ts";
import { type BacklogStore, storeContract } from "./backlog-store-contract.ts";
import { createStore, memoryStore, openStore, type StoreDump, StoreRecordError, type StoreRules, STORE_VERSION } from "./backlog-store.ts";
import { storyId } from "./plan-paths.ts";

const EMPTY: StoreDump = { version: STORE_VERSION, stories: {}, epics: {}, events: [] };

/** A new folder for one database file, removed by its caller. */
const tempFolder = (): string => mkdtempSync(join(tmpdir(), "backlog-store-contract-"));

describe("the backlog store, on a database file, in memory and on a branch file", () => {
  const folders: string[] = [];
  after(() => {
    for (const folder of folders) rmSync(folder, { recursive: true, force: true });
  });

  storeContract("on a database file", (now) => {
    const folder = tempFolder();
    folders.push(folder);
    return createStore(join(folder, "backlog", "store.db"), backlogRules, EMPTY, { now });
  });

  storeContract("in memory", (now) => memoryStore(backlogRules, null, { now }));

  storeContract("on a branch file", (now) => {
    const folder = tempFolder();
    folders.push(folder);
    return createBranchStore(join(folder, "run-state", "record.json"), null, { now });
  });
});

describe("a database file that holds a record its status does not allow", () => {
  /** Rules that take any record and apply nothing, as a store written by other code might have been. */
  const lenient: StoreRules<unknown, unknown, never> = {
    story: (_id, value) => value,
    epic: (_file, value) => value,
    setting: (_key, value) => value,
    apply: () => ({ ok: false, refusal: "these rules apply no command" }),
  };
  const created = "2026-12-01T08:00:00.000Z";
  const dump: StoreDump = {
    ...EMPTY,
    stories: {
      broken: { life: { status: "planned" }, priority: null, skipRetro: false, created, staged: {} },
      good: { life: { status: "todo" }, priority: null, skipRetro: false, created, staged: {} },
    },
  };
  let folder: string;
  let file: string;

  beforeEach(() => {
    folder = tempFolder();
    file = join(folder, "store.db");
    createStore(file, lenient, dump).close();
  });

  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  /** Opens the file with the backlog's rules and runs `use` on it. A refusal may come from the opening or from `use`. */
  function withStore(use: (store: BacklogStore) => void): void {
    const store: BacklogStore = openStore(file, backlogRules);
    try {
      use(store);
    } finally {
      store.close();
    }
  }

  const namesTheStory = (e: unknown): boolean => {
    assert.ok(e instanceof StoreRecordError, String(e));
    assert.deepEqual(e.subject, { kind: "story", id: "broken" });
    assert.match(e.message, /story broken\b.*phases/s);
    return true;
  };

  it("is refused when the store is opened or first read, naming the story", () => {
    assert.throws(() => withStore((store) => void store.all()), namesTheStory);
    assert.throws(() => withStore((store) => void store.story(storyId("broken"))), namesTheStory);
  });

  it("takes no command while the record is there, and is left as it was", () => {
    assert.throws(() => withStore((store) => void store.apply({ kind: "skip-retro-set", id: "good", on: true }, "user")), namesTheStory);
    const again = openStore(file, lenient);
    try {
      assert.deepEqual(again.dump(), dump);
    } finally {
      again.close();
    }
  });
});
