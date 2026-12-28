import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import { Worker } from "node:worker_threads";

import {
  createStore,
  memoryStore,
  openStore,
  type Records,
  type Store,
  type StoreDump,
  type StoreEvent,
  StoreMissingError,
  StoreRecordError,
  type StoreRules,
  type StoreUpgrade,
  StoreUpgradeStepError,
  storeVersion,
  StoreVersionError,
  STORE_VERSION,
  type Subject,
  upgradeStore,
} from "./backlog-store.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/backlog-store.ts";
import { NO_RUN_KEYS, NO_STANDING } from "./run-queue-settings.ts";
import { storyId, epicFile } from "./plan-paths.ts";
import { parseStory } from "./backlog-record.ts";

// --- Toy rules: every record is a counter, and the counters of the whole set may not sum past a ceiling. ---

type Counter = { n: number };
type Kind = Exclude<Subject["kind"], "settings">;
type Command =
  | { type: "add"; kind: Kind; id: string; amount: number }
  | { type: "remove"; kind: Kind; id: string }
  | { type: "boom" }
  // Raises `good` and makes `bad` a record no counter parser accepts.
  | { type: "spoil"; good: string; bad: string };

const CEILING = 10;
const GROUP = { story: "stories", epic: "epics" } as const;

function counter(what: string, id: string, value: unknown): Counter {
  const n = (value as { n?: unknown } | null)?.n;
  if (typeof n !== "number") throw new Error(`${what} ${id}: n must be a number`);
  return { n };
}

const rules: StoreRules<Counter, Counter, Command> = {
  story: (id, value) => counter("story", id, value),
  epic: (file, value) => counter("epic", file, value),
  setting: (key, value) => value,
  apply(records, command) {
    const next: Records<Counter, Counter> = { stories: { ...records.stories }, epics: { ...records.epics }, settings: { ...records.settings } };
    if (command.type === "boom") throw new Error("boom");
    if (command.type === "spoil") {
      const good = storyId(command.good);
      next.stories[good] = { n: (records.stories[good]?.n ?? 0) + 1 };
      next.stories[storyId(command.bad)] = { n: "not a number" } as unknown as Counter;
      return { ok: true, records: next, subject: { kind: "story", id: good } };
    }
    const group: Record<string, Counter> = next[GROUP[command.kind]];
    const subject: Subject = command.kind === "story" ? { kind: "story", id: storyId(command.id) } : { kind: "epic", id: epicFile(command.id) };
    if (command.type === "remove") {
      if (!group[command.id]) return { ok: false, refusal: `there is no ${command.kind} ${command.id}` };
      delete group[command.id];
      return { ok: true, records: next, subject };
    }
    group[command.id] = { n: (group[command.id]?.n ?? 0) + command.amount };
    const sum = [...Object.values(next.stories), ...Object.values(next.epics)].reduce((total, c) => total + c.n, 0);
    if (sum > CEILING) return { ok: false, refusal: `the sum ${sum} is over the ceiling ${CEILING}` };
    return { ok: true, records: next, subject };
  },
};

/** Rules that accept any record, to put one in a store that the counter rules refuse. */
const laxRules: StoreRules<unknown, unknown, Command> = {
  story: (_id, value) => value,
  epic: (_file, value) => value,
  setting: (_key, value) => value,
  apply: () => ({ ok: false, refusal: "the lax rules change nothing" }),
};

const add = (id: string, amount: number, kind: Kind = "story"): Command => ({ type: "add", kind, id, amount });
const emptyDump = (version = STORE_VERSION): StoreDump => ({ version, stories: {}, epics: {}, events: [] });

/** A clock that gives a later second each time it is read. */
function ticking(): () => Date {
  let second = 0;
  return () => new Date(Date.UTC(2026, 0, 1, 0, 0, second++));
}

const sampleDump = (): StoreDump => ({
  version: STORE_VERSION,
  stories: { a: { n: 2 }, b: { n: 1 } },
  epics: { "e.md": { n: 3 } },
  events: [
    { seq: 3, at: "2026-01-01T00:00:00.000Z", by: "user", subject: { kind: "story", id: "a" }, command: add("a", 2) },
    { seq: 4, at: "2026-01-02T00:00:00.000Z", by: "agent", subject: { kind: "epic", id: "e.md" }, command: add("e.md", 3, "epic") },
    { seq: 7, at: "2026-02-01T00:00:00.000Z", by: "runner", subject: { kind: "story", id: "b" }, command: add("b", 1) },
  ],
});

// --- What each test made, removed after it ---

const dirs: string[] = [];
const stores: { close(): void }[] = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "backlog-store-"));
  dirs.push(dir);
  return dir;
}

function track<T extends { close(): void }>(store: T): T {
  stores.push(store);
  return store;
}

function cleanup(): void {
  for (const store of stores.splice(0)) store.close();
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
}

type CounterStore = Store<Counter, Counter, Command>;
const make = (dump: StoreDump | null): CounterStore => track(memoryStore(rules, dump, { now: ticking() }));

describe("the store", () => {
  afterEach(cleanup);

  it("lands a command with one event whose seq rises by one", () => {
    const store = make(null);
    assert.deepEqual(store.all(), { stories: {}, epics: {}, settings: {} });
    assert.equal(store.story(storyId("a")), null);
    const first = store.apply(add("a", 2), "user");
    const event: StoreEvent<Command> = { seq: 1, at: "2026-01-01T00:00:00.000Z", by: "user", subject: { kind: "story", id: storyId("a") }, command: add("a", 2) };
    assert.deepEqual(first, { ok: true, event });
    assert.deepEqual(store.story(storyId("a")), { n: 2 });
    assert.deepEqual(store.events(), [event]);
    const second = store.apply(add("e.md", 1, "epic"), "agent");
    assert.deepEqual(second.ok && [second.event.seq, second.event.at], [2, "2026-01-01T00:00:01.000Z"]);
    assert.deepEqual(store.epic(epicFile("e.md")), { n: 1 });
    assert.equal(store.epic(epicFile("a")), null);
    assert.deepEqual(store.all(), { stories: { a: { n: 2 } }, epics: { "e.md": { n: 1 } }, settings: {} });
  });

  it("refuses a command that breaks a rule over the whole set, writing nothing", () => {
    const store = make(sampleDump());
    const before = store.dump();
    // Each counter alone is small; only the sum of the stories and the epic is past the ceiling.
    assert.deepEqual(store.apply(add("c", 5), "user"), { ok: false, refusal: "the sum 11 is over the ceiling 10" });
    assert.deepEqual(store.dump(), before);
    assert.ok(store.apply(add("c", 4), "user").ok);
  });

  it("writes nothing when the rules throw, and goes on working", () => {
    const store = make(sampleDump());
    const before = store.dump();
    assert.throws(() => store.apply({ type: "boom" }, "user"), /boom/);
    assert.deepEqual(store.dump(), before);
    // The next event is numbered after the dump's last.
    const next = store.apply(add("a", 1), "user");
    assert.equal(next.ok && next.event.seq, 8);
  });

  it("rolls back a command's first write when a later record of it is refused", () => {
    const store = make(sampleDump());
    const before = store.dump();
    assert.throws(
      () => store.apply({ type: "spoil", good: "a", bad: "z" }, "user"),
      (e: unknown) => e instanceof StoreRecordError && e.subject.kind === "story" && e.subject.id === "z",
    );
    assert.deepEqual(store.dump(), before);
    assert.deepEqual(store.story(storyId("a")), { n: 2 });
  });

  it("deletes a record whose key the command dropped, keeping its events, which filter by subject", () => {
    const store = make(sampleDump());
    assert.ok(store.apply({ type: "remove", kind: "story", id: "a" }, "user").ok);
    assert.deepEqual(store.dump().stories, { b: { n: 1 } });
    assert.deepEqual(store.all(), { stories: { b: { n: 1 } }, epics: { "e.md": { n: 3 } }, settings: {} });
    assert.deepEqual(store.events().map((e) => e.seq), [3, 4, 7, 8]);
    assert.deepEqual(store.events({ kind: "story", id: storyId("a") }).map((e) => e.seq), [3, 8]);
    assert.deepEqual(store.events({ kind: "epic", id: epicFile("e.md") }), [sampleDump().events[1]]);
    // A story and an epic of the same id are different subjects.
    assert.deepEqual(store.events({ kind: "epic", id: epicFile("a") }), []);
  });
});

describe("a store's file", () => {
  afterEach(cleanup);

  it("is not made by openStore, which throws when it is missing", () => {
    const dir = tempDir();
    const file = join(dir, "backlog", "store.db");
    assert.throws(() => openStore(file, rules), (e: unknown) => e instanceof StoreMissingError && e.file === file);
    assert.throws(() => storeVersion(file), StoreMissingError);
    assert.throws(() => upgradeStore(file), StoreMissingError);
    assert.deepEqual(readdirSync(dir), []);
    // The same in a folder that exists.
    assert.throws(() => openStore(join(dir, "store.db"), rules), StoreMissingError);
    assert.deepEqual(readdirSync(dir), []);
  });

  it("is made by createStore, with its folder, and reopened with what it held", () => {
    const file = join(tempDir(), "backlog", "store.db");
    createStore(file, rules, sampleDump()).close();
    assert.equal(storeVersion(file), STORE_VERSION);
    const store = track(openStore(file, rules, { now: ticking() }));
    assert.deepEqual(store.dump(), sampleDump());
    assert.deepEqual(store.all(), { stories: { a: { n: 2 }, b: { n: 1 } }, epics: { "e.md": { n: 3 } }, settings: {} });
  });

  it("is never replaced by createStore", () => {
    const file = join(tempDir(), "store.db");
    createStore(file, rules, sampleDump()).close();
    const bytes = readFileSync(file);
    assert.throws(() => createStore(file, rules, emptyDump()), /already a store/);
    assert.ok(bytes.equals(readFileSync(file)));
  });

  it("is not made when the rules refuse a record of the dump, or the dump is not sound", () => {
    const dir = tempDir();
    const file = join(dir, "store.db");
    const bad: StoreDump = { ...sampleDump(), epics: { "e.md": { n: "three" } } };
    assert.throws(
      () => createStore(file, rules, bad),
      (e: unknown) => e instanceof StoreRecordError && e.subject.kind === "epic" && e.subject.id === "e.md" && /n must be a number/.test(e.message),
    );
    const twice: StoreDump = { ...sampleDump(), events: [sampleDump().events[0]!, sampleDump().events[0]!] };
    assert.throws(() => createStore(file, rules, twice), /two events with seq 3/);
    assert.throws(
      () => createStore(file, rules, emptyDump(STORE_VERSION + 1)),
      (e: unknown) => e instanceof StoreVersionError && e.stored === STORE_VERSION + 1 && e.expected === STORE_VERSION,
    );
    assert.deepEqual(readdirSync(dir), []);
    assert.throws(() => memoryStore(rules, bad), StoreRecordError);
  });

  it("throws on a read of a stored record the rules refuse, naming its kind and id", () => {
    const file = join(tempDir(), "store.db");
    const dump: StoreDump = { ...emptyDump(), stories: { a: { n: 1 }, bad: { n: "one" } }, epics: { "e.md": { count: 1 } } };
    createStore(file, laxRules, dump).close();
    const store = track(openStore(file, rules));
    assert.deepEqual(store.story(storyId("a")), { n: 1 });
    assert.throws(
      () => store.story(storyId("bad")),
      (e: unknown) => e instanceof StoreRecordError && e.subject.kind === "story" && e.subject.id === "bad" && /story bad/.test(e.message),
    );
    assert.throws(() => store.epic(epicFile("e.md")), (e: unknown) => e instanceof StoreRecordError && e.subject.kind === "epic" && e.subject.id === "e.md");
    assert.throws(() => store.all(), StoreRecordError);
    // A command reads every record first, so it is refused the same way and writes nothing.
    assert.throws(() => store.apply(add("a", 1), "user"), StoreRecordError);
    assert.deepEqual(store.dump(), dump);
  });

  it("lives under the git folder the clone's worktrees share, resolving one git prints relative to the checkout", () => {
    const { result, root } = replay(SCENES, "place");
    const file = join(root, ".git", "backlog", "store.db");
    // From `sub/`, git prints `../.git`. Asking where the store is makes nothing.
    assert.deepEqual(result, { main: file, sub: file, worktree: file, made: false });
  });

  it("throws where git finds no repository", () => {
    const { result, root } = replay(SCENES, "noRepo");
    assert.equal(result, `cannot find the git folder of ${root} (other): fatal: not a git repository (or any of the parent directories): .git`);
  });
});

describe("a store's version", () => {
  afterEach(cleanup);

  it("stops openStore when it is not the code's, leaving the file's bytes as they were", () => {
    const dir = tempDir();
    const file = join(dir, "store.db");
    const other = STORE_VERSION + 4;
    createStore(file, rules, { ...sampleDump(), version: other }, { version: other }).close();
    const before = readFileSync(file);
    assert.throws(
      () => openStore(file, rules),
      (e: unknown) =>
        e instanceof StoreVersionError &&
        e.stored === other &&
        e.expected === STORE_VERSION &&
        e.message.includes(`version ${other}`) &&
        e.message.includes(`version ${STORE_VERSION}`),
    );
    assert.deepEqual(readdirSync(dir), ["store.db"]);
    assert.ok(before.equals(readFileSync(file)));
  });

  it("refuses a command through a handle that opened the store before an upgrade raised it, writing nothing", () => {
    const file = join(tempDir(), "store.db");
    createStore(file, rules, sampleDump()).close();
    const first = track(openStore(file, rules));
    const to = STORE_VERSION + 1;
    assert.deepEqual(upgradeStore(file, { version: to, steps: { [STORE_VERSION]: () => {} } }), { from: STORE_VERSION, to, lines: [] });
    const second = track(openStore(file, rules, { version: to }));
    const before = second.dump();
    assert.throws(
      () => first.apply(add("a", 1), "user"),
      (e: unknown) => e instanceof StoreVersionError && e.stored === to && e.expected === STORE_VERSION,
    );
    assert.deepEqual(second.dump(), before);
    // The handle on the new version writes, and the old one still reads.
    assert.ok(second.apply(add("a", 1), "user").ok);
    assert.deepEqual(first.story(storyId("a")), second.story(storyId("a")));
  });

  it("is raised by an upgrade that lands every step", () => {
    const file = join(tempDir(), "store.db");
    createStore(file, rules, sampleDump()).close();
    const to = STORE_VERSION + 2;
    const result = upgradeStore(file, {
      version: to,
      steps: {
        // Doubles every story's counter.
        [STORE_VERSION]: (up) => {
          for (const [id, value] of Object.entries(up.records().stories)) up.put({ kind: "story", id }, { n: (value as Counter).n * 2 });
        },
        // Sees the first step's work, drops story b and adds an epic.
        [STORE_VERSION + 1]: (up) => {
          assert.deepEqual(up.records().stories, { a: { n: 4 }, b: { n: 2 } });
          up.remove({ kind: "story", id: "b" });
          up.put({ kind: "epic", id: "new.md" }, { n: 0 });
        },
      },
    });
    assert.deepEqual(result, { from: STORE_VERSION, to, lines: [] });
    assert.equal(storeVersion(file), to);
    assert.throws(() => openStore(file, rules), StoreVersionError);
    const store = track(openStore(file, rules, { version: to }));
    assert.deepEqual(store.all(), { stories: { a: { n: 4 } }, epics: { "e.md": { n: 3 }, "new.md": { n: 0 } }, settings: {} });
    assert.deepEqual(store.dump().events, sampleDump().events);
    // A second upgrade finds nothing to do.
    assert.deepEqual(upgradeStore(file, { version: to, steps: {} }), { from: to, to, lines: [] });
  });

  it("stays, with the records and the events, when an upgrade's second step throws", () => {
    const file = join(tempDir(), "store.db");
    createStore(file, rules, sampleDump()).close();
    const to = STORE_VERSION + 2;
    const first = (up: StoreUpgrade): void => {
      up.put({ kind: "story", id: "a" }, { n: 9 });
      up.remove({ kind: "epic", id: "e.md" });
      up.sql("CREATE TABLE extra (x)");
    };
    assert.throws(
      () =>
        upgradeStore(file, {
          version: to,
          steps: {
            [STORE_VERSION]: first,
            [STORE_VERSION + 1]: () => {
              throw new Error("step two failed");
            },
          },
        }),
      /step two failed/,
    );
    assert.equal(storeVersion(file), STORE_VERSION);
    // A version with no step is refused the same way, after the step before it ran.
    assert.throws(() => upgradeStore(file, { version: to, steps: { [STORE_VERSION]: first } }), (e: unknown) => e instanceof StoreUpgradeStepError && e.from === STORE_VERSION + 1 && /no upgrade step from store version/.test(e.message));
    assert.equal(storeVersion(file), STORE_VERSION);
    const store = track(openStore(file, rules));
    assert.deepEqual(store.dump(), sampleDump());
    store.close();
    // The table the first step made went with the rollback: the same step can make it again.
    assert.deepEqual(upgradeStore(file, { version: STORE_VERSION + 1, steps: { [STORE_VERSION]: first } }), { from: STORE_VERSION, to: STORE_VERSION + 1, lines: [] });
  });

  it("refuses an upgrade of a store newer than the code", () => {
    const file = join(tempDir(), "store.db");
    const newer = STORE_VERSION + 1;
    createStore(file, rules, emptyDump(newer), { version: newer }).close();
    assert.throws(() => upgradeStore(file), (e: unknown) => e instanceof StoreVersionError && e.stored === newer && e.expected === STORE_VERSION);
    assert.equal(storeVersion(file), newer);
  });

  it("is read by storeVersion, openStore and upgradeStore once a lock another connection holds is let go", async () => {
    const file = join(tempDir(), "store.db");
    createStore(file, rules, sampleDump()).close();
    // The lock is held on a thread of its own, since each read blocks this one while it waits.
    const held = async (): Promise<Worker> => {
      const worker = new Worker(LOCK_HOLDER, { eval: true, workerData: { file, ms: 200 } });
      await new Promise((go) => worker.once("message", go));
      return worker;
    };
    const ended = (worker: Worker) => new Promise((go) => worker.once("exit", go));
    let worker = await held();
    assert.equal(storeVersion(file), STORE_VERSION);
    await ended(worker);
    worker = await held();
    openStore(file, rules).close();
    await ended(worker);
    worker = await held();
    assert.deepEqual(upgradeStore(file, { steps: {} }), { from: STORE_VERSION, to: STORE_VERSION, lines: [] });
    await ended(worker);
  });
});

/**
 * A worker's code: it takes the write lock of the store at `workerData.file` in exclusive locking mode, so another
 * connection's read finds the file locked; posts a message; and lets the lock go after `workerData.ms`.
 */
const LOCK_HOLDER = `const { DatabaseSync } = require("node:sqlite");
const { parentPort, workerData } = require("node:worker_threads");
const db = new DatabaseSync(workerData.file);
db.exec("PRAGMA locking_mode = EXCLUSIVE; BEGIN EXCLUSIVE; CREATE TABLE held (x)");
parentPort.postMessage("held");
setTimeout(() => {
  db.exec("ROLLBACK");
  db.close();
}, workerData.ms);`;

describe("the upgrade from version 1 to 2", () => {
  afterEach(cleanup);

  const entry = (step: string, more: Record<string, unknown> = {}): Record<string, unknown> => ({ step, points: 3, ...more });
  /** A store's stories as version 1 kept them: with spent entries that have no id, and a cloud run's log. */
  const oldStories = (): Record<string, unknown> => ({
    both: {
      life: { status: "doing", spent: [entry("plan", { usd: 1.5 }), entry("phase 1", { model: "opus", exit: 0 }), entry("retro", { points: null, skipped: "skipRetro" })], sessions: ["s1"], cloudLog: ["one", "two"], stops: 2 },
      priority: { value: 3, by: "user", at: "2026-01-01T00:00:00.000Z" },
      skipRetro: false,
      created: "2026-01-01T00:00:00.000Z",
      staged: {},
    },
    "log-only": { life: { status: "done", cloudLog: [] }, priority: null, skipRetro: true, created: "2026-01-02T00:00:00.000Z", staged: {} },
    "spent-only": { life: { status: "todo", spent: [entry("plan")] }, priority: null, skipRetro: false, created: "2026-01-03T00:00:00.000Z", staged: {} },
    "no-spent": { life: { status: "todo", spent: [] }, priority: null, skipRetro: false, created: "2026-01-04T00:00:00.000Z", staged: {} },
    plain: { life: { status: "todo" }, priority: null, skipRetro: false, created: "2026-01-05T00:00:00.000Z", staged: {} },
  });
  const oldDump = (stories: Record<string, unknown> = oldStories()): StoreDump => ({ ...sampleDump(), version: 1, stories, epics: { "e.md": { priority: null } } });

  function oldStore(dump: StoreDump): string {
    const file = join(tempDir(), "store.db");
    createStore(file, laxRules, dump, { version: 1 }).close();
    return file;
  }

  function dumpOf(file: string, version: number): StoreDump {
    const store = openStore(file, laxRules, { version });
    try {
      return store.dump();
    } finally {
      store.close();
    }
  }

  it("numbers every spent entry in order, drops each cloud log and keeps every other value", () => {
    const file = oldStore(oldDump());
    assert.deepEqual(upgradeStore(file, { version: 2 }), { from: 1, to: 2, lines: [] });
    assert.equal(storeVersion(file), 2);
    const after = dumpOf(file, 2);

    // What the step should leave, built from the old stories by hand.
    const want = oldStories() as Record<string, { life: { spent?: Record<string, unknown>[]; cloudLog?: string[] } }>;
    for (const story of Object.values(want)) {
      delete story.life.cloudLog;
      story.life.spent?.forEach((e, i) => (e["id"] = `runner-${i + 1}`));
    }
    assert.deepEqual(after, { ...oldDump(want), version: 2 });
  });

  it("leaves the store at version 1, with every record, when the step throws", () => {
    // The step rewrites the stories before `zz-broken` and then meets a spent list it cannot number.
    const stories = { ...oldStories(), "zz-broken": { life: { status: "todo", spent: "none" } } };
    const broken = oldStore(oldDump(stories));
    assert.throws(() => upgradeStore(broken, { version: 2 }), /zz-broken: life\.spent is not a list of entries/);
    assert.deepEqual(dumpOf(broken, 1), oldDump(stories));
  });
});

describe("the upgrade from version 2 to 3", () => {
  afterEach(cleanup);

  const at = "2026-02-01T00:00:00.000Z";
  /** A store's stories as version 2 kept them: a parked stop is a stop with `parked: true`. */
  const oldStories = (): Record<string, unknown> => ({
    parked: {
      life: { status: "running", stop: { reason: "Which form should the guide use?", at, parked: true }, stops: 2, sessions: ["s1"] },
      priority: { value: 3, by: "user", at: "2026-01-01T00:00:00.000Z" },
      skipRetro: false,
      created: "2026-01-01T00:00:00.000Z",
      staged: {},
    },
    "planned-parked": { life: { status: "planned", stop: { reason: "Two designs.", at, parked: true }, stops: 1 }, priority: null, skipRetro: false, created: "2026-01-02T00:00:00.000Z", staged: {} },
    stopped: { life: { status: "running", stop: { reason: "the phase failed", at }, stops: 1 }, priority: null, skipRetro: false, created: "2026-01-03T00:00:00.000Z", staged: {} },
    "not-parked": { life: { status: "todo", stop: { reason: "no budget", at, parked: false } }, priority: null, skipRetro: false, created: "2026-01-04T00:00:00.000Z", staged: {} },
    plain: { life: { status: "done" }, priority: null, skipRetro: true, created: "2026-01-05T00:00:00.000Z", staged: {} },
    merging: { life: { status: "finishing", phases: ["1"], merge: "merged", stop: { reason: "the merge failed", at } }, priority: null, skipRetro: false, created: "2026-01-06T00:00:00.000Z", staged: {} },
  });
  const oldDump = (stories: Record<string, unknown> = oldStories()): StoreDump => ({ ...sampleDump(), version: 2, stories, epics: { "e.md": { priority: null } } });

  function oldStore(dump: StoreDump): string {
    const file = join(tempDir(), "store.db");
    createStore(file, laxRules, dump, { version: 2 }).close();
    return file;
  }

  function dumpOf(file: string, version: number): StoreDump {
    const store = openStore(file, laxRules, { version });
    try {
      return store.dump();
    } finally {
      store.close();
    }
  }

  const park = (text: string) => ({ at, by: "phase", decisions: [{ n: 1, text, recommendation: null, confidence: null }] });

  it("turns each parked stop into a park, keeps its stop count and every other value", () => {
    const file = oldStore(oldDump());
    assert.deepEqual(upgradeStore(file, { version: 3 }), { from: 2, to: 3, lines: [] });
    assert.equal(storeVersion(file), 3);
    const after = dumpOf(file, 3);

    // What the step should leave, built from the old stories by hand.
    const want = oldStories() as Record<string, { life: Record<string, unknown> }>;
    for (const id of ["parked", "planned-parked"]) {
      const life = want[id]!.life;
      life["park"] = park((life["stop"] as { reason: string }).reason);
      delete life["stop"];
    }
    delete (want["not-parked"]!.life["stop"] as Record<string, unknown>)["parked"];
    delete want["merging"]!.life["merge"];
    assert.deepEqual(after, { ...oldDump(want), version: 3 });
  });

  it("leaves the store at version 2, with every record, when the step throws", () => {
    // The step rewrites the stories before `zz-broken` and then meets a parked stop with no reason.
    const stories = { ...oldStories(), "zz-broken": { life: { status: "running", stop: { at, parked: true } } } };
    const broken = oldStore(oldDump(stories));
    assert.throws(() => upgradeStore(broken, { version: 3 }), /zz-broken: life\.stop is parked but has no time or reason/);
    assert.deepEqual(dumpOf(broken, 2), oldDump(stories));
  });
});

describe("the upgrade from version 3 to 4", () => {
  afterEach(cleanup);

  it("keeps every record as it was, an entry with only the old fields included", () => {
    const spent = [{ id: "runner-1", step: "planning", points: 1.5, usd: 4 }];
    const stories = { a: { life: { status: "running", spent, costs: [{ phase: "1", units: 2, delta: 3 }] }, priority: null, skipRetro: false, created: "2026-01-01T00:00:00.000Z", staged: {} } };
    const dump: StoreDump = { ...sampleDump(), version: 3, stories };
    const file = join(tempDir(), "store.db");
    createStore(file, laxRules, dump, { version: 3 }).close();
    assert.deepEqual(upgradeStore(file, { version: 4 }), { from: 3, to: 4, lines: [] });
    const store = openStore(file, laxRules, { version: 4 });
    try {
      assert.deepEqual(store.dump(), { ...dump, version: 4 });
    } finally {
      store.close();
    }
  });
});

describe("the upgrade from version 5 to 6", () => {
  afterEach(cleanup);

  const story = (life: Record<string, unknown>): Record<string, unknown> => ({ life, priority: null, skipRetro: false, created: "2026-01-01T00:00:00.000Z", staged: {} });
  const park = (phase: string): Record<string, unknown> => ({ at: "2026-01-02T00:00:00.000Z", by: "phase", phase, decisions: [{ n: 1, text: "d", recommendation: null, confidence: null }] });
  const oldStore = (stories: Record<string, unknown>): { file: string; dump: StoreDump } => {
    const dump: StoreDump = { ...sampleDump(), version: 5, stories };
    const file = join(tempDir(), "store.db");
    createStore(file, laxRules, dump, { version: 5 }).close();
    return { file, dump };
  };
  const dumpOf = (file: string, version: number): StoreDump => {
    const store = openStore(file, laxRules, { version });
    try {
      return store.dump();
    } finally {
      store.close();
    }
  };

  it("writes each older `P2` as `2`, in the phase fields, the costs, the park and the steps, and keeps every other value", () => {
    const spent = (p: string) => [
      { id: "runner-1", step: "planning", points: 1 },
      { id: "runner-2", step: `rebase before phase ${p}1`, points: 0 },
      { id: "runner-3", step: `phase ${p}1`, points: 2 },
      { id: "runner-4", step: `phase ${p}1 fix`, points: 1 },
      { id: "runner-5", step: `rebase before phase ${p}2, the user's decisions`, points: 0 },
      { id: "runner-6", step: "retro", points: 1 },
    ];
    const life = (p: string) => ({ status: "running", phases: [`${p}1`, `${p}2`], phase: `${p}2`, rest: true, finished: [`${p}1`], costs: [{ phase: `${p}1`, units: 0 }], park: park(`${p}2`), spent: spent(p) });
    const { file, dump } = oldStore({ old: story(life("P")), new: story(life("")), plain: story({ status: "todo" }) });
    assert.deepEqual(upgradeStore(file, { version: 6 }), { from: 5, to: 6, lines: [] });
    assert.deepEqual(dumpOf(file, 6), { ...dump, version: 6, stories: { old: story(life("")), new: story(life("")), plain: story({ status: "todo" }) } });
  });

  it("leaves the store at version 5, with every record, when a spent entry names a step no runner writes", () => {
    const broken = oldStore({ a: story({ status: "todo", spent: [{ id: "runner-1", step: "phase P1" }] }), b: story({ status: "todo", spent: [{ id: "runner-1", step: "phse 1" }] }) });
    assert.throws(() => upgradeStore(broken.file, { version: 6 }), /the stored story b: a spent entry names the step "phse 1", which no runner writes/);
    assert.deepEqual(dumpOf(broken.file, 5), broken.dump);
  });
});

describe("the upgrade from version 7 to 8", () => {
  afterEach(cleanup);

  const story = (life: Record<string, unknown>): Record<string, unknown> => ({ life, priority: null, skipRetro: false, created: "2026-01-01T00:00:00.000Z", staged: {} });
  const owed = { why: "story flag", at: "2026-01-02T00:00:00.000Z" };
  const stories = { "a-done": story({ status: "done", reloadOwed: owed }), "b-finishing": story({ status: "finishing", reloadOwed: owed }), plain: story({ status: "todo" }) };
  const dropped = { "a-done": story({ status: "done" }), "b-finishing": story({ status: "finishing" }), plain: story({ status: "todo" }) };
  /** A version 7 store with `stories`, and the path of the runner's old settings file beside it, holding `text` when given. */
  const oldStore = (text?: string): { file: string; settingsFile: string; dump: StoreDump } => {
    const dir = tempDir();
    const dump: StoreDump = { ...sampleDump(), version: 7, stories };
    const file = join(dir, "store.db");
    createStore(file, laxRules, dump, { version: 7 }).close();
    const settingsFile = join(dir, "runner.settings.json");
    if (text !== undefined) writeFileSync(settingsFile, text);
    return { file, settingsFile, dump };
  };
  const dumpOf = (file: string): StoreDump => {
    const store = openStore(file, laxRules, { version: 8 });
    try {
      return store.dump();
    } finally {
      store.close();
    }
  };

  it("imports a settings file that parses, every key a row, and removes the file", () => {
    const { file, settingsFile, dump } = oldStore('{"ceiling": 90, "stories": 2, "reload": true, "parallel": 2, "planner": {"model": "opus", "effort": "high"}}');
    const result = upgradeStore(file, { version: 8, settingsFile });
    assert.deepEqual(result, { from: 7, to: 8, lines: [`imported the runner's settings from ${settingsFile} into the store, and removed the file`] });
    const settings = { ...NO_STANDING, ...NO_RUN_KEYS, ceiling: 90, stories: 2, reload: true, parallel: 2 };
    assert.deepEqual(dumpOf(file), { ...dump, version: 8, stories: dropped, settings }, "an older runner's planner is not imported");
    assert.equal(existsSync(settingsFile), false);
  });

  it("leaves the settings file for a read-only copy's upgrade", () => {
    const { file, settingsFile } = oldStore('{"ceiling": 90}');
    upgradeStore(file, { version: 8, settingsFile, copy: true });
    assert.equal(dumpOf(file).settings?.["ceiling"], 90);
    assert.ok(existsSync(settingsFile), "a copy's upgrade removes nothing outside it");
  });

  it("keeps the defaults and the file, and logs why, when the file does not parse", () => {
    const { file, settingsFile, dump } = oldStore('{"stories": "two"}');
    const { lines } = upgradeStore(file, { version: 8, settingsFile });
    assert.equal(lines.length, 1);
    assert.match(lines[0]!, new RegExp(`^the runner settings file at ${settingsFile} does not parse \\(stories must be .*\\);.* the file is left as it is$`));
    assert.deepEqual(dumpOf(file), { ...dump, version: 8, stories: dropped }, "no settings: the store holds none until a launch");
    assert.equal(readFileSync(settingsFile, "utf8"), '{"stories": "two"}');
  });

  it("keeps the defaults, and logs why, with no file", () => {
    const { file, settingsFile, dump } = oldStore();
    assert.deepEqual(upgradeStore(file, { version: 8, settingsFile }).lines, [`there is no runner settings file at ${settingsFile}; the runner's settings start at their defaults`]);
    assert.deepEqual(dumpOf(file), { ...dump, version: 8, stories: dropped });
  });
});

describe("the upgrade from version 8 to 9", () => {
  afterEach(cleanup);

  const AT = "2026-01-02T00:00:00.000Z";
  const story = (life: Record<string, unknown>, more: Record<string, unknown> = {}): Record<string, unknown> => ({ life, priority: null, skipRetro: false, created: "2026-01-01T00:00:00.000Z", staged: {}, ...more });
  const claim = { sessions: ["s1", "s2"], claimed: AT, reading: { used: 40, resets_at: AT }, worktree: ".claude/worktrees/c" };
  /** A life with one runner entry and two a session build wrote, under the names `spent` and `id` give them. */
  const life = (flag: string, prefix: string): Record<string, unknown> => ({
    status: "todo",
    spent: [
      { id: "runner-1", step: "planning", usd: 1 },
      { id: `${prefix}-1`, step: "phase 1", usd: 4, [flag]: true },
      { id: `${prefix}-2`, step: "phase 2", usd: 2, [flag]: true },
    ],
  });
  const event = (seq: number, by: string, command: Record<string, unknown>) => ({ seq, at: AT, by, subject: { kind: "story" as const, id: "c" }, command });
  const oldEvents = [
    event(1, "here", { kind: "here-claimed", id: "c", session: "s1", worktree: ".claude/worktrees/c", reading: null }),
    event(2, "here", { kind: "here-spent", id: "c", spent: { step: "phase 1", usd: 4, interactive: true } }),
    event(3, "here", { kind: "here-session-added", id: "c", session: "s2", reading: null }),
    event(4, "runner", { kind: "session-added", id: "c", session: "r1" }),
    event(5, "user", { kind: "marked-done", id: "c", reason: "built here, interactively" }),
  ];
  const newEvents = [
    event(1, "session", { kind: "session-claimed", id: "c", session: "s1", worktree: ".claude/worktrees/c", reading: null }),
    event(2, "session", { kind: "session-spent", id: "c", spent: { step: "phase 1", usd: 4, sessionBuild: true } }),
    event(3, "session", { kind: "session-joined", id: "c", session: "s2", reading: null }),
    event(4, "runner", { kind: "session-added", id: "c", session: "r1" }),
    event(5, "user", { kind: "marked-done", id: "c", reason: "built here, interactively" }),
  ];

  it("renames a claim, its spent entries, its commands and its writer, keeping its sessions, spend and free text", () => {
    const dump: StoreDump = { ...sampleDump(), version: 8, stories: { c: story(life("interactive", "here"), { interactive: claim }), plain: story({ status: "todo" }) }, events: oldEvents };
    const file = join(tempDir(), "store.db");
    createStore(file, laxRules, dump, { version: 8 }).close();
    assert.deepEqual(upgradeStore(file, { version: 9 }), { from: 8, to: 9, lines: ["session build names: 3 event(s) rewritten"] });
    const store = openStore(file, laxRules, { version: 9 });
    try {
      const after = store.dump();
      assert.deepEqual(after, { ...dump, version: 9, stories: { c: story(life("sessionBuild", "session"), { sessionBuild: claim }), plain: story({ status: "todo" }) }, events: newEvents });
      const parsed = parseStory("c", after.stories["c"]);
      assert.deepEqual([parsed.sessionBuild?.sessions, parsed.life.spent?.filter((e) => e.sessionBuild).map((e) => e.usd)], [["s1", "s2"], [4, 2]], "the claim reads under the record's rules");
    } finally {
      store.close();
    }
  });
});

describe("the upgrade from version 9 to 10", () => {
  afterEach(cleanup);

  const AT = "2026-01-02T00:00:00.000Z";
  const launch = { seq: 1, at: AT, by: "user", subject: { kind: "settings" as const, id: "runner" }, command: { kind: "settings-launch", flags: { stories: 1, owner: { model: "opus" } } } };
  /** A version 9 store whose settings hold `settings`, with one launch event that set an owner. */
  const oldStore = (settings: Record<string, unknown>): { file: string; dump: StoreDump } => {
    const dump: StoreDump = { ...sampleDump(), version: 9, settings, events: [launch] };
    const file = join(tempDir(), "store.db");
    createStore(file, laxRules, dump, { version: 9 }).close();
    return { file, dump };
  };
  const dumpOf = (file: string): StoreDump => {
    const store = openStore(file, laxRules, { version: 10 });
    try {
      return store.dump();
    } finally {
      store.close();
    }
  };

  it("removes the owner and checker rows, keeping every other setting and the events", () => {
    const { file, dump } = oldStore({ stories: 2, parallel: 2, owner: { model: "sonnet" }, checker: { model: "opus", effort: "max" } });
    assert.deepEqual(upgradeStore(file, { version: 10 }), { from: 9, to: 10, lines: ["retired settings removed: owner, checker"] });
    assert.deepEqual(dumpOf(file), { ...dump, version: 10, settings: { stories: 2, parallel: 2 } });
  });

  it("changes nothing, and says so, with neither row", () => {
    const { file, dump } = oldStore({ stories: 2 });
    assert.deepEqual(upgradeStore(file, { version: 10 }).lines, ["no retired settings to remove"]);
    assert.deepEqual(dumpOf(file), { ...dump, version: 10 });
  });
});

describe("the upgrade from version 13 to 14", () => {
  afterEach(cleanup);

  const record = (more: Record<string, unknown> = {}): Record<string, unknown> => ({ life: { status: "running" }, priority: null, skipRetro: false, created: "2026-01-01T00:00:00.000Z", staged: {}, ...more });
  const mark = { reason: "scope grew", rest: "story", by: "user", at: "2026-12-18T10:00:00.000Z", phase: "2" };
  /** A version 13 store with stories `a` and `b`, and its old cut folder holding `files` (name to text). */
  const oldStore = (files: Record<string, string>): { file: string; cutFolder: string; dump: StoreDump } => {
    const dir = tempDir();
    const dump: StoreDump = { ...sampleDump(), version: 13, stories: { a: record(), b: record() } };
    const file = join(dir, "store.db");
    createStore(file, laxRules, dump, { version: 13 }).close();
    const cutFolder = join(dir, "cut");
    mkdirSync(cutFolder);
    for (const [name, text] of Object.entries(files)) writeFileSync(join(cutFolder, name), text);
    return { file, cutFolder, dump };
  };
  const dumpOf = (file: string): StoreDump => {
    const store = openStore(file, laxRules, { version: 14 });
    try {
      return store.dump();
    } finally {
      store.close();
    }
  };

  it("moves each cut mark into its story's record, leaves out one with no story or that does not read, and removes the folder", () => {
    const { file, cutFolder, dump } = oldStore({ "a.json": JSON.stringify(mark), "gone.json": JSON.stringify(mark), "b.json": "{not json" });
    const { lines } = upgradeStore(file, { version: 14, cutFolder });
    assert.deepEqual(lines.map((l) => l.replace(/: .*/, "")), ["moved the cut mark of a into its record", "the cut mark b.json does not read, so it is left out", "the cut mark gone.json names no stored story, so it is left out"]);
    assert.deepEqual(dumpOf(file), { ...dump, version: 14, stories: { a: record({ cut: mark }), b: record() } });
    assert.equal(existsSync(cutFolder), false);
  });

  it("changes nothing, and says so, with no folder; a copy's upgrade keeps the folder", () => {
    const { file, cutFolder } = oldStore({ "a.json": JSON.stringify(mark) });
    upgradeStore(file, { version: 14, cutFolder, copy: true });
    assert.ok(existsSync(cutFolder), "a copy's upgrade removes nothing outside it");
    const bare = oldStore({});
    rmSync(bare.cutFolder, { recursive: true });
    assert.deepEqual(upgradeStore(bare.file, { version: 14, cutFolder: bare.cutFolder }).lines, ["no cut marks to move into the records"]);
    assert.deepEqual(dumpOf(bare.file), { ...bare.dump, version: 14 });
  });
});

describe("the upgrade from version 15 to 16", () => {
  afterEach(cleanup);

  it("keeps every record as it was, and the new version takes a spent entry marked interrupted", () => {
    const spent = [{ id: "runner-1", step: "phase-2", points: 1.5, usd: 4 }];
    const record = (entries: unknown[]): Record<string, unknown> => ({ life: { status: "running", spent: entries }, priority: null, skipRetro: false, created: "2026-01-01T00:00:00.000Z", staged: {} });
    const dump: StoreDump = { ...sampleDump(), version: 15, stories: { a: record(spent) } };
    const file = join(tempDir(), "store.db");
    createStore(file, laxRules, dump, { version: 15 }).close();
    assert.deepEqual(upgradeStore(file, { version: 16 }), { from: 15, to: 16, lines: [] });
    const marked: StoreDump = { ...dump, version: 16, stories: { a: record([{ ...spent[0], interrupted: true }]) } };
    const next = join(tempDir(), "next.db");
    createStore(next, laxRules, marked, { version: 16 }).close();
    for (const [f, want] of [[file, { ...dump, version: 16 }], [next, marked]] as const) {
      const store = openStore(f, laxRules, { version: 16 });
      try {
        assert.deepEqual(store.dump(), want);
      } finally {
        store.close();
      }
    }
  });
});

describe("the upgrade from version 17 to 18", () => {
  afterEach(cleanup);

  it("places a claimed story and one whose phase ended partway, so that each goes on from where it was, and leaves every other life as it is", () => {
    const record = (life: object, more: object = {}): Record<string, unknown> => ({ life, priority: null, skipRetro: false, created: "2026-01-01T00:00:00.000Z", staged: {}, ...more });
    const running = { status: "running", phases: ["1", "2"], phase: "2", rest: true, finished: ["1"] };
    const partway = { ...running, spent: [{ id: "runner-1", step: "phase 2", usd: 4, interrupted: true }] };
    const claim = { sessionBuild: { sessions: ["h"], claimed: "2026-01-01T00:00:00.000Z", reading: null, worktree: "wt" } };
    const same = {
      waits: record({ status: "todo" }),
      ready: record({ status: "planned", phases: ["1"], phase: "1" }),
      runs: record(running),
      owed: record({ ...partway, gateOwed: true }),
      over: record({ ...partway, finished: ["1", "2"] }, claim),
      ends: record({ status: "finishing" }),
      merged: record({ status: "done" }),
    };
    const stories = { ...same, claimed: record(running, claim), partway: record(partway) };
    const file = join(tempDir(), "store.db");
    createStore(file, laxRules, { ...sampleDump(), version: 17, stories }, { version: 17 }).close();
    assert.deepEqual(upgradeStore(file, { version: 18 }), { from: 17, to: 18, lines: ["claimed is at `in-session`", "partway is at `cut-off`"] });
    const store = openStore(file, laxRules, { version: 18 });
    try {
      assert.deepEqual(store.dump().stories, { ...same, claimed: record({ ...running, place: "in-session" }, claim), partway: record({ ...partway, place: "cut-off" }) });
    } finally {
      store.close();
    }
  });
});
