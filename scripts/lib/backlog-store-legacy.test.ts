import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { parseStoryText, type Story, type StoryState, storyText } from "./backlog.ts";
import type { Command } from "./backlog-commands.ts";
import { StoreRecordError } from "./backlog-store.ts";
import type { BacklogStore } from "./backlog-store-for.ts";
import { legacyStore } from "./backlog-store-legacy.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyDir } from "./plan-paths.ts";

const NOW = new Date("2026-03-04T05:06:07.000Z");
const AT = NOW.toISOString();

let root = "";
const makeRoot = (): void => {
  root = mkdtempSync(join(tmpdir(), "backlog-store-legacy-"));
};
const removeRoot = (): void => rmSync(root, { recursive: true, force: true });

const open = (): BacklogStore => legacyStore(root, { now: () => NOW });

function story(id: string, front: Partial<Story> = {}): Story {
  return { id, status: "todo", epic: null, priority: null, after: [], related: [], size: null, defer_until: null, body: `# ${id}\n`, ...front };
}

/** Writes a story file where its status belongs, and its state file beside it when `state` is given. */
function put(s: Story, state?: StoryState): void {
  const dir = join(root, storyDir(s.status));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${s.id}.md`), storyText(s));
  if (state) writeFileSync(join(dir, `${s.id}.state.json`), `${JSON.stringify(state, null, 2)}\n`);
}

/** Writes a story file as text, in `stories/`. */
function putText(id: string, text: string): void {
  mkdirSync(join(root, STORIES_DIR), { recursive: true });
  writeFileSync(join(root, STORIES_DIR, `${id}.md`), text);
}

function putEpic(dir: string, name: string, text: string): void {
  mkdirSync(join(root, dir), { recursive: true });
  writeFileSync(join(root, dir, name), text);
}

const front = (dir: string, id: string): Record<string, unknown> => parseStoryText(readFileSync(join(root, dir, `${id}.md`), "utf8")).front;
const state = (dir: string, id: string): unknown => JSON.parse(readFileSync(join(root, dir, `${id}.state.json`), "utf8"));

function ok(store: BacklogStore, command: Command, by = "runner"): void {
  const result = store.apply(command, by);
  assert.ok(result.ok, result.ok ? "" : result.refusal);
}

const RUNNING: StoryState = { phases: ["1", "2"], phase: "2", rest: true, finished: ["1"], spent: [{ step: "plan", points: 1 }] };

describe("the store over the backlog's files reads them", () => {
  beforeEach(makeRoot);
  afterEach(removeRoot);

  it("reads each story's status, priority, skipRetro and state, and each epic's priority line", () => {
    put(story("alpha", { priority: 2, epic: "big.md" }));
    put(story("beta", { status: "running", priority: 1.5 }), RUNNING);
    put(story("gamma", { status: "done", skipRetro: true }), { phases: ["1"], finished: ["1"] });
    putEpic(EPICS_READY_DIR, "big.md", "# Big\n\n**Status:** ready\n\n**Priority:** 3 after the rest\n");
    putEpic(EPICS_REFINING_DIR, "vague.md", "# Vague\n");
    assert.deepEqual(open().all(), {
      stories: {
        alpha: { life: { status: "todo" }, priority: { value: 2, by: "user", at: AT }, skipRetro: false, created: null, staged: {} },
        beta: { life: { status: "running", ...RUNNING }, priority: { value: 1.5, by: "user", at: AT }, skipRetro: false, created: null, staged: {} },
        gamma: { life: { status: "done", phases: ["1"], finished: ["1"] }, priority: null, skipRetro: true, created: null, staged: {} },
      },
      epics: {
        "big.md": { priority: { value: 3, by: "user", at: AT }, created: null },
        "vague.md": { priority: null, created: null },
      },
    });
  });

  it("reads one story or one epic, and null for one with no file", () => {
    put(story("beta", { status: "running" }), RUNNING);
    putEpic(EPICS_READY_DIR, "big.md", "# Big\n\n**Priority:** 3\n");
    const store = open();
    assert.deepEqual(store.story("beta")?.life, { status: "running", ...RUNNING });
    assert.equal(store.story("missing"), null);
    assert.deepEqual(store.epic("big.md")?.priority?.value, 3);
    assert.equal(store.epic("missing.md"), null);
  });

  it("reads the files again on every call", () => {
    put(story("alpha", { priority: 2 }));
    const store = open();
    assert.equal(store.story("alpha")?.priority?.value, 2);
    put(story("alpha", { priority: 5 }), { stop: { reason: "why", at: AT } });
    assert.equal(store.story("alpha")?.priority?.value, 5);
    assert.deepEqual(store.story("alpha")?.life, { status: "todo", stop: { reason: "why", at: AT } });
  });

  it("reads a story file with no status key as todo with no priority", () => {
    putText("bare", `---\n${JSON.stringify({ epic: null, after: [], related: [] }, null, 2)}\n---\n# bare\n`);
    assert.deepEqual(open().all().stories, { bare: { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged: {} } });
  });

  it("throws StoreRecordError naming a story whose two files do not parse together", () => {
    put(story("alpha"));
    put(story("mixed"), { phases: ["1"], phase: "1" });
    const store = open();
    for (const read of [() => store.all(), () => store.story("mixed"), () => store.dump()]) {
      assert.throws(read, (e: unknown) => e instanceof StoreRecordError && e.subject.kind === "story" && e.subject.id === "mixed" && /mixed/.test(e.message));
    }
    assert.equal(store.story("alpha")?.life.status, "todo");
  });

  it("throws StoreRecordError for a state file that is not JSON", () => {
    put(story("broken"));
    writeFileSync(join(root, STORIES_DIR, "broken.state.json"), "{ not json");
    assert.throws(() => open().story("broken"), (e: unknown) => e instanceof StoreRecordError && e.subject.id === "broken" && /not JSON/.test(e.message));
  });

  it("has no record for a file that is no story file", () => {
    put(story("alpha"));
    putText("torn", "no frontmatter here\n");
    putText("odd", `---\n${JSON.stringify({ status: "todo", epic: 5, priority: null })}\n---\n`);
    const store = open();
    assert.deepEqual(Object.keys(store.all().stories), ["alpha"]);
    assert.equal(store.story("torn"), null);
    assert.equal(store.story("odd"), null);
  });
});

describe("the store over the backlog's files writes a command back", () => {
  beforeEach(makeRoot);
  afterEach(removeRoot);

  it("lands a planned command in the story file and the state file", () => {
    put(story("alpha", { priority: 2 }));
    const store = open();
    const command: Command = { kind: "planned", id: "alpha", phases: ["1", "2"], small: false };
    const result = store.apply(command, "runner");
    assert.ok(result.ok, result.ok ? "" : result.refusal);
    assert.deepEqual(result.event, { seq: 1, at: AT, by: "runner", subject: { kind: "story", id: "alpha" }, command });
    assert.equal(front(STORIES_DIR, "alpha").status, "planned");
    assert.equal(front(STORIES_DIR, "alpha").priority, 2);
    assert.deepEqual(state(STORIES_DIR, "alpha"), { phases: ["1", "2"], phase: "1", rest: false });
    assert.deepEqual(store.story("alpha")?.life, { status: "planned", phases: ["1", "2"], phase: "1", rest: false });
    // Another store over the same folder reads what this one wrote.
    assert.deepEqual(open().story("alpha")?.life, store.story("alpha")?.life);
  });

  it("moves both files to done/ when a story is done", () => {
    put(story("beta", { status: "finishing" }), { ...RUNNING, merge: "cleaned" });
    const store = open();
    ok(store, { kind: "done", id: "beta" });
    assert.ok(!existsSync(join(root, STORIES_DIR, "beta.md")) && !existsSync(join(root, STORIES_DIR, "beta.state.json")));
    assert.equal(front(DONE_STORIES_DIR, "beta").status, "done");
    assert.deepEqual(state(DONE_STORIES_DIR, "beta"), { phases: ["1", "2"], finished: ["1"], spent: RUNNING.spent });
    assert.equal(store.story("beta")?.life.status, "done");
  });

  it("writes a state change with no status change to the state file only", () => {
    put(story("beta", { status: "running" }), RUNNING);
    const before = readFileSync(join(root, STORIES_DIR, "beta.md"), "utf8");
    const store = open();
    ok(store, { kind: "stopped", id: "beta", reason: "the window ran out" });
    assert.equal(readFileSync(join(root, STORIES_DIR, "beta.md"), "utf8"), before);
    assert.deepEqual(state(STORIES_DIR, "beta"), { ...RUNNING, stop: { reason: "the window ran out", at: AT }, stops: 1 });
  });

  it("writes a story's priority and skipRetro to its frontmatter and keeps who set the priority", () => {
    put(story("alpha", { priority: 2 }));
    const store = open();
    ok(store, { kind: "priority-set", subject: { kind: "story", id: "alpha" }, value: 1.5 }, "ui");
    ok(store, { kind: "skip-retro-set", id: "alpha", on: true }, "user");
    assert.equal(front(STORIES_DIR, "alpha").priority, 1.5);
    assert.equal(front(STORIES_DIR, "alpha").skipRetro, true);
    assert.deepEqual(store.story("alpha"), { life: { status: "todo" }, priority: { value: 1.5, by: "ui", at: AT }, skipRetro: true, created: null, staged: {} });
    // Who set it is this instance's memory: a file holds the number alone.
    assert.deepEqual(open().story("alpha")?.priority, { value: 1.5, by: "user", at: AT });
    ok(store, { kind: "priority-set", subject: { kind: "story", id: "alpha" }, value: null }, "ui");
    ok(store, { kind: "skip-retro-set", id: "alpha", on: false }, "user");
    assert.equal(front(STORIES_DIR, "alpha").priority, null);
    assert.ok(!Object.hasOwn(front(STORIES_DIR, "alpha"), "skipRetro"));
    assert.equal(store.story("alpha")?.priority, null);
  });

  it("writes an epic's priority to its Priority line", () => {
    putEpic(EPICS_READY_DIR, "big.md", "# Big\n\n**Status:** ready\n");
    const store = open();
    ok(store, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 4 }, "agent");
    assert.match(readFileSync(join(root, EPICS_READY_DIR, "big.md"), "utf8"), /^\*\*Priority:\*\* 4$/m);
    assert.deepEqual(store.epic("big.md"), { priority: { value: 4, by: "agent", at: AT }, created: null });
    ok(store, { kind: "removed", subject: { kind: "epic", id: "big.md" } }, "user");
    assert.doesNotMatch(readFileSync(join(root, EPICS_READY_DIR, "big.md"), "utf8"), /Priority/);
    assert.deepEqual(store.epic("big.md"), { priority: null, created: null });
  });

  it("gives a story file with no status key its keys when a command changes the story", () => {
    putText("bare", `---\n${JSON.stringify({ epic: null, after: [], related: [], size: 2 }, null, 2)}\n---\n# bare\n`);
    const store = open();
    ok(store, { kind: "stopped", id: "bare", reason: "waits" });
    assert.deepEqual(store.story("bare")?.life, { status: "todo", stop: { reason: "waits", at: AT }, stops: 1 });
    ok(store, { kind: "stop-cleared", id: "bare" });
    ok(store, { kind: "planned", id: "bare", phases: ["1"], small: true });
    assert.deepEqual(front(STORIES_DIR, "bare"), { status: "planned", epic: null, priority: null, after: [], related: [], size: 2 });
    assert.equal(readFileSync(join(root, STORIES_DIR, "bare.md"), "utf8").split("\n---\n")[1], "# bare\n");
    assert.equal(store.story("bare")?.life.status, "planned");
  });

  it("keeps a staged priority in memory only, and gives it to its story when the staging one is done", () => {
    put(story("beta", { status: "finishing" }), { ...RUNNING, merge: "cleaned" });
    put(story("carry"));
    const store = open();
    ok(store, { kind: "priority-staged", id: "beta", story: "carry", value: 3 }, "runner-carryover");
    assert.deepEqual(store.story("beta")?.staged, { carry: { value: 3, by: "runner-carryover", at: AT } });
    assert.doesNotMatch(readFileSync(join(root, STORIES_DIR, "beta.md"), "utf8") + readFileSync(join(root, STORIES_DIR, "beta.state.json"), "utf8"), /carry|staged/);
    assert.deepEqual(open().story("beta")?.staged, {});
    ok(store, { kind: "done", id: "beta" });
    assert.deepEqual(store.story("beta")?.staged, {});
    assert.equal(front(STORIES_DIR, "carry").priority, 3);
    assert.deepEqual(store.story("carry")?.priority, { value: 3, by: "runner-carryover", at: AT });
  });

  it("refuses what the rules refuse and changes nothing", () => {
    put(story("beta", { status: "running" }), RUNNING);
    const store = open();
    const files = (): string => readFileSync(join(root, STORIES_DIR, "beta.md"), "utf8") + readFileSync(join(root, STORIES_DIR, "beta.state.json"), "utf8");
    const before = files();
    const result = store.apply({ kind: "planned", id: "beta", phases: ["1"], small: false }, "runner");
    assert.ok(!result.ok);
    assert.match(result.refusal, /story beta: planned refused: .*running/);
    assert.equal(files(), before);
    assert.deepEqual(store.events(), []);
  });

  it("refuses a command that would make a record where no file is", () => {
    put(story("alpha"));
    const store = open();
    for (const command of [
      { kind: "priority-set", subject: { kind: "story", id: "ghost" }, value: 1 },
      { kind: "priority-set", subject: { kind: "epic", id: "ghost.md" }, value: 1 },
    ] satisfies Command[]) {
      const result = store.apply(command, "user");
      assert.ok(!result.ok);
      assert.match(result.refusal, /ghost(\.md)?: priority-set refused: .*file/);
    }
    assert.deepEqual(store.events(), []);
    assert.deepEqual(Object.keys(store.all().stories), ["alpha"]);
  });

  it("deletes a removed story's state file and leaves its story file to the caller", () => {
    put(story("beta", { status: "running" }), RUNNING);
    const store = open();
    ok(store, { kind: "removed", subject: { kind: "story", id: "beta" } }, "user");
    assert.ok(!existsSync(join(root, STORIES_DIR, "beta.state.json")));
    assert.ok(existsSync(join(root, STORIES_DIR, "beta.md")));
  });

  it("lists this instance's events, all or one subject's, and dumps the records with them", () => {
    put(story("alpha"));
    put(story("beta"));
    const store = open();
    const first: Command = { kind: "priority-set", subject: { kind: "story", id: "alpha" }, value: 1 };
    const second: Command = { kind: "planned", id: "beta", phases: ["1"], small: true };
    ok(store, first, "user");
    ok(store, second);
    const events = [
      { seq: 1, at: AT, by: "user", subject: { kind: "story", id: "alpha" }, command: first },
      { seq: 2, at: AT, by: "runner", subject: { kind: "story", id: "beta" }, command: second },
    ];
    assert.deepEqual(store.events(), events);
    assert.deepEqual(store.events({ kind: "story", id: "beta" }), [events[1]]);
    assert.deepEqual(store.events({ kind: "epic", id: "beta" }), []);
    assert.deepEqual(open().events(), []);
    const dump = store.dump();
    assert.deepEqual({ stories: dump.stories, epics: dump.epics }, store.all());
    assert.deepEqual(dump.events, events);
    store.close();
  });
});
