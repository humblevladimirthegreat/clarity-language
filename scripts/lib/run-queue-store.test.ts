import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { mainCheckout, type MainCheckout } from "./checkouts.ts";

import { readStory, readStoryState, type StoryStatus, writeStory } from "./backlog.ts";
import { storyFile, storyStateFile } from "./plan-paths.ts";
import { holdFor, RunError, type StoryRun, toDone, toPlanned } from "./run-queue-life.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { pathsLeft, RunStore, sendCommand } from "./run-queue-store.ts";

const NOW = new Date("2026-12-07T10:00:00.000Z");
const roots: string[] = [];

/** A checkout holding stories `ids`, each with `status` and, when given, a state file. */
function checkout(stories: { id: string; status: StoryStatus; state?: object }[]): MainCheckout {
  const root = mainCheckout(mkdtempSync(join(tmpdir(), "run-store-")));
  roots.push(root);
  for (const s of stories) {
    writeStory(root, { id: s.id, status: s.status, after: [], related: [], epic: null, priority: null, size: null, defer_until: null, body: "Body.\n" });
    if (s.state) writeFileSync(storyStateFile(root, s.id), `${JSON.stringify(s.state, null, 2)}\n`);
  }
  return root;
}

/** Both files of story `id`, as text (null when one is missing), to show a refused change left them alone. */
const files = (root: string, id: string) => [storyFile(root, id), storyStateFile(root, id)].map((f) => (existsSync(f) ? readFileSync(f, "utf8") : null));

/** The run's life narrowed to `status`, as a step does before it calls a transition. */
function narrow<S extends StoryRun["life"]["status"]>(run: StoryRun, status: S): StoryRun<Extract<StoryRun["life"], { status: S }>> {
  assert.equal(run.life.status, status);
  return run as StoryRun<Extract<StoryRun["life"], { status: S }>>;
}

describe("RunStore", () => {
  afterEach(() => roots.splice(0).forEach((r) => rmSync(r, { recursive: true, force: true })));

  it("gets a run from its two files, and names the file a bad one fails on", () => {
    const root = checkout([{ id: "a", status: "todo" }, { id: "b", status: "running", state: { phases: ["1"], phase: "1", rest: true } }]);
    const store = new RunStore(root);
    assert.deepEqual(store.get("a").life, { status: "todo" });
    assert.deepEqual(store.get("b").life, { status: "running", phases: ["1"], phase: "1", rest: true, finished: [] });
    writeFileSync(storyStateFile(root, "b"), JSON.stringify({ phases: ["1"] }));
    assert.throws(() => store.get("b"), (e: unknown) => e instanceof RunError && e.file === "docs/backlog/stories/b.state.json" && e.issues[0]!.startsWith("phase: "));
  });

  it("writes an update's status to the story file and the rest to the state file, and moves both at done", () => {
    const root = checkout([{ id: "a", status: "todo", state: { takenUp: NOW.toISOString() } }]);
    const store = new RunStore(root);
    const { run, left } = store.update("a", (r) => toPlanned(narrow(r, "todo"), { phases: ["P1"], small: true }));
    assert.deepEqual(left, []);
    assert.equal(readStory(root, "a").status, "planned");
    assert.deepEqual(readStoryState(root, "a"), { takenUp: NOW.toISOString(), phases: ["P1"], phase: "P1", rest: false, small: true });
    assert.deepEqual(store.get("a"), run);
    const finishing: StoryRun = { ...run, life: { status: "finishing", phases: ["P1"], phase: "P1", merge: "cleaned", takenUp: NOW.toISOString() } };
    store.update("a", () => finishing);
    const done = store.update("a", (r) => toDone(narrow(r, "finishing")));
    assert.deepEqual(done.left.map((f) => f.slice(root.length + 1)).sort(), ["docs/backlog/stories/a.md", "docs/backlog/stories/a.state.json"]);
    assert.ok(storyFile(root, "a").includes("/done/"));
    assert.deepEqual(readStoryState(root, "a"), { takenUp: NOW.toISOString(), phases: ["P1"] });
  });

  it("refuses a run the schema refuses, and leaves both files as they were", () => {
    const root = checkout([{ id: "a", status: "planned", state: { phases: ["1"], phase: "1" } }]);
    const store = new RunStore(root);
    const was = files(root, "a");
    assert.throws(() => store.update("a", (r) => ({ ...r, life: { status: "running", phases: ["1"] } }) as unknown as StoryRun), (e: unknown) => e instanceof RunError && e.issues.some((i) => i.startsWith("phase: ")));
    assert.throws(() => store.update("a", (r) => ({ ...r, life: { ...r.life, held: { by: "a", paths: [], why: "footprint", at: "2026-12-07" } } }) as StoryRun), /a is held for itself/);
    assert.deepEqual(files(root, "a"), was);
  });

  it("refuses a hold that closes a loop, and leaves both files as they were", () => {
    const held = (by: string) => ({ by, paths: ["x.ts"], why: "footprint", at: "2026-12-07" });
    const root = checkout([
      { id: "a", status: "planned", state: { phases: ["1"], phase: "1", held: held("b") } },
      { id: "b", status: "planned", state: { phases: ["1"], phase: "1", held: held("c") } },
      { id: "c", status: "planned", state: { phases: ["1"], phase: "1" } },
    ]);
    const store = new RunStore(root);
    const was = files(root, "c");
    assert.throws(() => store.update("c", (r) => holdFor(narrow(r, "planned"), "a", ["x.ts"], "footprint", NOW)), (e: unknown) => e instanceof RunError && e.file === "docs/backlog/stories/c.state.json" && e.issues[0] === "a loop of holds: a waits for b waits for c waits for a");
    assert.deepEqual(files(root, "c"), was);
    // A change that adds no problem goes through.
    store.update("c", (r) => holdFor(narrow(r, "planned"), "d", ["x.ts"], "overlaps", NOW));
    assert.equal(readStoryState(root, "c").held?.by, "d");
  });
});

describe("commands through the store of a folder's files", () => {
  const DEFAULT_ENV = "BACKLOG_STORE_DEFAULT";
  let setting: string | undefined;
  /** These tests are about the store built over the files, so they allow it whatever the environment says. */
  beforeEach(() => {
    setting = process.env[DEFAULT_ENV];
    delete process.env[DEFAULT_ENV];
  });
  afterEach(() => {
    for (const r of roots.splice(0)) {
      forgetStore(r);
      rmSync(r, { recursive: true, force: true });
    }
    if (setting !== undefined) process.env[DEFAULT_ENV] = setting;
  });

  it("sendCommand writes the files an update writes, and returns the story's record", () => {
    const root = checkout([{ id: "a", status: "todo" }]);
    const record = sendCommand(root, { kind: "planned", id: "a", phases: ["P1"], small: true }, "runner");
    assert.equal(readStory(root, "a").status, "planned");
    assert.deepEqual(readStoryState(root, "a"), { phases: ["P1"], phase: "P1", rest: false, small: true });
    assert.deepEqual(record?.life, new RunStore(root).get("a").life);
    assert.equal(sendCommand(root, { kind: "priority-set", subject: { kind: "story", id: "a" }, value: 3 }, "user"), null);
    assert.equal(readStory(root, "a").priority, 3);
  });

  it("sendCommand throws a RunError naming the file on a refusal, and leaves both files as they were", () => {
    const root = checkout([{ id: "a", status: "todo" }]);
    const was = files(root, "a");
    assert.throws(() => sendCommand(root, { kind: "run-started", id: "a" }, "runner"), (e: unknown) => e instanceof RunError && e.file === "docs/backlog/stories/a.md" && /run-started refused/.test(e.issues[0]!));
    assert.throws(() => sendCommand(root, { kind: "priority-set", subject: { kind: "epic", id: "e.md" }, value: "high" as unknown as number }, "user"), (e: unknown) => e instanceof RunError && e.file === "e.md" && e.issues.length === 1);
    assert.deepEqual(files(root, "a"), was);
  });

  it("pathsLeft names where a story's files were before a command moved them", () => {
    const root = checkout([{ id: "a", status: "finishing", state: { phases: ["P1"] } }]);
    assert.deepEqual(pathsLeft(root, "a", () => {}), []);
    const left = pathsLeft(root, "a", () => void sendCommand(root, { kind: "done", id: "a" }, "runner"));
    assert.deepEqual(left.sort(), ["docs/backlog/stories/a.md", "docs/backlog/stories/a.state.json"]);
    assert.ok(storyFile(root, "a").includes("/done/"));
    assert.equal(readStory(root, "a").status, "done");
  });
});
