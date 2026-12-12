import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import type { Command } from "./backlog-commands.ts";
import type { StoryRecord } from "./backlog-record.ts";
import { branchFileText, createBranchStore, openBranchStore, recordOfBranchFile } from "./backlog-store-branch.ts";
import { type StoreDump, StoreMissingError, StoreRecordError, StoreVersionError, STORE_VERSION } from "./backlog-store.ts";
import { phaseName, storyId, epicFile } from "./plan-paths.ts";

const EMPTY: StoreDump = { version: STORE_VERSION, stories: {}, epics: {}, events: [] };
const START = Date.parse("2026-12-07T10:00:00.000Z");

/** A clock of its own count: each call gives a minute more than the last, from `START`. */
function clock(): () => Date {
  let calls = 0;
  return () => new Date(START + 60_000 * calls++);
}

/** A run's first commands on story `s`, and one on an epic. */
const COMMANDS: readonly Command[] = [
  { kind: "planned", id: "s", phases: [phaseName("1"), phaseName("2")], small: false },
  { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 2 },
  { kind: "run-started", id: "s" },
  { kind: "phase-started", id: "s", session: "sess-1" },
];

/** A planned story's record, as the local store holds it when the story is sent to a session. */
const PLANNED: StoryRecord = {
  life: { status: "planned", phases: [phaseName("1"), phaseName("2")], phase: phaseName("1"), rest: false },
  priority: { value: 3, by: "user", at: "2026-12-01T08:00:00.000Z" },
  skipRetro: false,
  created: "2026-12-01T08:00:00.000Z",
  staged: {},
};

/** `record` with a `cloud` part. The cast keeps this file compiling whether or not the record's type names the part. */
function withCloud(record: StoryRecord, cloud: unknown): StoryRecord {
  const out: Record<string, unknown> = { ...record, cloud };
  return out as unknown as StoryRecord;
}

describe("the backlog store on a branch file", () => {
  let folder: string;
  let file: string;

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "backlog-store-branch-"));
    file = join(folder, "run-state", "s", "record.json");
  });

  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  const text = (): string => readFileSync(file, "utf8");

  /** Makes the file at `at` with a clock of its own, sends it `commands`, closes the store, and gives the file's text. */
  function run(at: string, commands: readonly Command[]): string {
    const store = createBranchStore(at, null, { now: clock() });
    try {
      for (const command of commands) assert.deepEqual(store.apply(command, "runner").ok, true, command.kind);
    } finally {
      store.close();
    }
    return readFileSync(at, "utf8");
  }

  it("holds the same records and events when it is opened again on the file", () => {
    const first = createBranchStore(file, null, { now: clock() });
    for (const command of COMMANDS) assert.equal(first.apply(command, "runner").ok, true, command.kind);
    const records = first.all();
    const events = first.events();
    const dump = first.dump();
    first.close();
    assert.equal(events.length, COMMANDS.length);
    assert.equal(records.stories[storyId("s")]?.life.status, "running");

    const again = openBranchStore(file);
    try {
      assert.deepEqual(again.all(), records);
      assert.deepEqual(again.story(storyId("s")), records.stories[storyId("s")]);
      assert.deepEqual(again.epic(epicFile("big.md")), records.epics[epicFile("big.md")]);
      assert.deepEqual(again.events(), events);
      assert.deepEqual(again.events({ kind: "epic", id: epicFile("big.md") }), [events[1]]);
      assert.deepEqual(again.dump(), dump);

      // The opened store goes on where the first one stopped.
      const next = again.apply({ kind: "skip-retro-set", id: "s", on: true }, "runner");
      assert.equal(next.ok && next.event.seq, events.at(-1)!.seq + 1);
    } finally {
      again.close();
    }
    const third = openBranchStore(file);
    try {
      assert.equal(third.story(storyId("s"))?.skipRetro, true);
      assert.equal(third.events().length, COMMANDS.length + 1);
    } finally {
      third.close();
    }
  });

  it("writes the same text for the same commands: the store's dump as JSON at two spaces, with a final newline", () => {
    const one = run(file, COMMANDS);
    const two = run(join(folder, "other", "record.json"), COMMANDS);
    assert.equal(one, two);

    const store = openBranchStore(file);
    try {
      assert.equal(one, `${JSON.stringify(store.dump(), null, 2)}\n`);
      assert.deepEqual(Object.keys(JSON.parse(one) as object), ["version", "stories", "epics", "events"]);
    } finally {
      store.close();
    }
    assert.notEqual(run(join(folder, "fewer", "record.json"), COMMANDS.slice(0, 2)), one);
  });

  it("writes the file after each applied command, and nothing after a refused one", () => {
    const store = createBranchStore(file, null, { now: clock() });
    try {
      assert.deepEqual(JSON.parse(text()), EMPTY, "a new file is an empty store's dump");
      for (const command of COMMANDS) {
        const before = text();
        assert.equal(store.apply(command, "runner").ok, true, command.kind);
        assert.notEqual(text(), before, `${command.kind} was written`);
        assert.deepEqual(JSON.parse(text()), store.dump());
      }

      const before = text();
      const inode = statSync(file).ino;
      const refused = store.apply({ kind: "done", id: "s" }, "runner");
      assert.deepEqual(refused, { ok: false, refusal: "story s: done refused: s is running, not finishing" });
      assert.equal(text(), before);
      // A write puts a new file in the old one's place, so the same file means no write.
      assert.equal(statSync(file).ino, inode);
      assert.deepEqual(readdirSync(join(file, "..")), ["record.json"], "no temp file is left beside it");
    } finally {
      store.close();
    }
  });

  it("throws on a missing file, and makes none", () => {
    assert.throws(
      () => openBranchStore(file),
      (e: unknown) => e instanceof StoreMissingError && e.file === file && e.message === `there is no store at ${file}`,
    );
    assert.equal(existsSync(file), false);
    assert.equal(existsSync(join(file, "..")), false);
  });

  it("refuses a file of another version, and leaves it as it was", () => {
    createBranchStore(file, null, { version: STORE_VERSION + 1 }).close();
    const before = text();
    assert.equal((JSON.parse(before) as StoreDump).version, STORE_VERSION + 1);
    assert.throws(
      () => openBranchStore(file),
      (e: unknown) => e instanceof StoreVersionError && e.stored === STORE_VERSION + 1 && e.expected === STORE_VERSION && e.message.startsWith(`${file} is at version `),
    );
    assert.equal(text(), before);
    openBranchStore(file, { version: STORE_VERSION + 1 }).close();
  });

  it("refuses a file whose text is no dump or holds a record the rules refuse, naming the file", () => {
    mkdirSync(join(file, ".."), { recursive: true });
    /** Writes `content` as the file; opening it must throw `problem` after the file's name, and leave the file as it was. */
    const noDump = (content: string, problem: RegExp): void => {
      writeFileSync(file, content);
      const named = `${file} is no branch file: `;
      assert.throws(() => openBranchStore(file), (e: unknown) => e instanceof Error && e.message.startsWith(named) && problem.test(e.message.slice(named.length)), content);
      assert.equal(text(), content);
    };
    noDump("", /^it is not JSON \(/);
    noDump("[]\n", /^it is not a store's dump: it is not a JSON object$/);
    noDump(JSON.stringify({ ...EMPTY, version: "1" }), /^it is not a store's dump: "version" is "1", not a whole number$/);
    noDump(JSON.stringify({ version: STORE_VERSION, epics: {}, events: [] }), /^it is not a store's dump: "stories" is not an object$/);
    noDump(JSON.stringify({ ...EMPTY, epics: [] }), /^it is not a store's dump: "epics" is not an object$/);
    noDump(JSON.stringify({ ...EMPTY, events: {} }), /^it is not a store's dump: "events" is not a list$/);

    const broken = JSON.stringify({ ...EMPTY, stories: { s: { ...PLANNED, life: { status: "planned" } } } });
    writeFileSync(file, broken);
    assert.throws(
      () => openBranchStore(file),
      (e: unknown) => e instanceof StoreRecordError && e.subject.id === "s" && /the stored story s is not valid: story s: .*phases/s.test(e.message),
    );
    assert.equal(text(), broken);
  });

  it("makes a file from a dump, and never replaces a file", () => {
    const dump: StoreDump = { ...EMPTY, stories: { s: PLANNED } };
    const store = createBranchStore(file, dump, { now: clock() });
    try {
      assert.deepEqual(store.story(storyId("s")), PLANNED);
      assert.deepEqual(JSON.parse(text()), dump);
    } finally {
      store.close();
    }
    const before = text();
    assert.throws(() => createBranchStore(file, null), /there is already a file at .*record\.json; createBranchStore never replaces one/);
    assert.equal(text(), before);

    const bad = join(folder, "bad", "record.json");
    assert.throws(() => createBranchStore(bad, { ...EMPTY, stories: { s: { ...PLANNED, life: { status: "planned" } } } }), StoreRecordError);
    assert.equal(existsSync(bad), false, "a dump the rules refuse makes no file");
  });

  it("leaves a command that could not be written out of its records and events too", () => {
    const store = createBranchStore(file, null, { now: clock() });
    try {
      assert.equal(store.apply(COMMANDS[0]!, "runner").ok, true);
      const records = store.all();
      const events = store.events();
      const before = text();

      // A folder with a file in it stands where the branch file was, so the next write cannot take its place.
      rmSync(file);
      mkdirSync(file);
      writeFileSync(join(file, "in-the-way"), "x\n");
      assert.throws(() => store.apply(COMMANDS[2]!, "runner"), (e: unknown) => e instanceof Error && typeof (e as NodeJS.ErrnoException).code === "string");
      assert.deepEqual(store.all(), records);
      assert.deepEqual(store.events(), events);

      // With the file back, the same command lands, and as the event the failed one would have been.
      rmSync(file, { recursive: true });
      writeFileSync(file, before);
      const landed = store.apply(COMMANDS[2]!, "runner");
      assert.equal(landed.ok && landed.event.seq, events.at(-1)!.seq + 1);
      assert.deepEqual(JSON.parse(text()), store.dump());
      assert.equal(store.story(storyId("s"))?.life.status, "running");
    } finally {
      store.close();
    }
  });
});

describe("a branch file's text", () => {
  let folder: string;

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), "backlog-store-branch-text-"));
  });

  afterEach(() => rmSync(folder, { recursive: true, force: true }));

  it("is a dump of the one record with no event, and leaves `cloud` out", () => {
    const cloud = { session: "sess-9", url: "https://example.test/sess-9", fired: "2026-12-07T09:00:00.000Z" };
    const seeded = branchFileText("s", withCloud(PLANNED, cloud));
    assert.equal(seeded, `${JSON.stringify({ ...EMPTY, stories: { s: PLANNED } }, null, 2)}\n`);
    assert.doesNotMatch(seeded, /cloud|sess-9/);
    assert.equal(branchFileText("s", PLANNED), seeded, "a record with no `cloud` gives the same text");
    assert.deepEqual(recordOfBranchFile(seeded, "s"), { ok: true, record: PLANNED });
  });

  it("opens as a store that holds the record and takes the session's commands from event 1", () => {
    const file = join(folder, "record.json");
    writeFileSync(file, branchFileText("s", PLANNED));
    const store = openBranchStore(file, { now: clock() });
    try {
      assert.deepEqual(store.all(), { stories: { s: PLANNED }, epics: {}, settings: {} });
      assert.deepEqual(store.events(), []);
      const started = store.apply({ kind: "run-started", id: "s" }, "runner");
      assert.equal(started.ok && started.event.seq, 1);
    } finally {
      store.close();
    }
    const read = recordOfBranchFile(readFileSync(file, "utf8"), "s");
    assert.deepEqual(read, { ok: true, record: { ...PLANNED, life: { status: "running", phases: ["1", "2"], phase: "1", rest: false, finished: [] } } });
  });

  it("gives the problem for text that is no dump", () => {
    const problem = (content: string): string => {
      const read = recordOfBranchFile(content, "s");
      assert.equal(read.ok, false, content);
      return read.ok ? "" : read.problem;
    };
    assert.match(problem(""), /^the text is no branch file: it is not JSON \(/);
    assert.match(problem("# Not a dump\n"), /^the text is no branch file: it is not JSON \(/);
    assert.equal(problem("null"), "the text is no branch file: it is not a store's dump: it is not a JSON object");
    assert.equal(problem(JSON.stringify(PLANNED)), `the text is no branch file: it is not a store's dump: "version" is undefined, not a whole number`);
    assert.equal(problem(JSON.stringify({ version: STORE_VERSION, stories: [], epics: {}, events: [] })), `the text is no branch file: it is not a store's dump: "stories" is not an object`);
  });

  it("gives the problem for a dump that holds no record of the id, or one the rules refuse", () => {
    const seeded = branchFileText("s", PLANNED);
    assert.deepEqual(recordOfBranchFile(seeded, "t"), { ok: false, problem: "the branch file holds no record of t: it holds s" });
    assert.deepEqual(recordOfBranchFile(`${JSON.stringify(EMPTY)}\n`, "s"), { ok: false, problem: "the branch file holds no record of s: it holds no story" });

    const broken = JSON.stringify({ ...EMPTY, stories: { s: { ...PLANNED, life: { status: "planned" } } } });
    const read = recordOfBranchFile(broken, "s");
    assert.equal(read.ok, false);
    assert.match(read.ok ? "" : read.problem, /^the branch file's record is not valid: story s: .*phases/s);
  });

  it("refuses a dump of another version, naming both", () => {
    const other = JSON.stringify({ ...(JSON.parse(branchFileText("s", PLANNED)) as StoreDump), version: STORE_VERSION + 1 });
    assert.deepEqual(recordOfBranchFile(other, "s"), {
      ok: false,
      problem: `the branch file is at version ${STORE_VERSION + 1} and this code is at version ${STORE_VERSION}`,
    });
  });
});
