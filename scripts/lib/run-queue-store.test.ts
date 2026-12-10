import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { mainCheckout, type MainCheckout } from "./checkouts.ts";

import { readStory, readStoryState, type StoryStatus, writeStory } from "./backlog.ts";
import { storyFile, storyStateFile } from "./plan-paths.ts";
import { RunError } from "./run-queue-life.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { moveToDone, pathsLeft, runOf, sendCommand } from "./run-queue-store.ts";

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
    assert.deepEqual(record?.life, runOf(root, "a").life);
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

  it("moveToDone moves a done story's file when the store moved none, and does nothing when it is moved already", () => {
    const root = checkout([{ id: "a", status: "finishing" }]);
    seedRoot(root, [{ ...readStory(root, "a"), status: "finishing" }], { a: { phases: ["P1"] } });
    const left = pathsLeft(root, "a", () => {
      sendCommand(root, { kind: "done", id: "a" }, "runner");
      moveToDone(root, "a");
    });
    assert.deepEqual(left, ["docs/backlog/stories/a.md"]);
    assert.equal(storyFile(root, "a"), join(root, "docs/backlog/done/a.md"));
    assert.equal(runOf(root, "a").life.status, "done");
    assert.doesNotThrow(() => moveToDone(root, "a"));
    assert.ok(existsSync(join(root, "docs/backlog/done/a.md")));
  });
});
