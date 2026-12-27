import assert from "node:assert/strict";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";
import type { MainCheckout } from "./checkouts.ts";

import type { Story, StoryStatus } from "./backlog.ts";
import { type StoryFile, writeStoryFile } from "./backlog-files.ts";
import { RunError } from "./run-queue-life.ts";
import { forgetStore, stateOf, storeFor } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { runOf, sendCommand } from "./run-queue-store.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { phaseName, storyId } from "./plan-paths.ts";

const roots: string[] = [];

/** A checkout holding story `id`: its file, and its record at `status` in a store seeded for the checkout. */
function checkout(id: string, status: StoryStatus): MainCheckout {
  const root = tempCheckout("run-store-");
  roots.push(root);
  const file: StoryFile = { id: storyId(id), after: [], related: [], epic: null, size: null, defer_until: null, body: "Body.\n", done: false };
  writeStoryFile(root, file);
  const { done: _done, ...front } = file;
  const story: Story = { ...front, status, priority: null };
  seedRoot(root, [story]);
  return root;
}

describe("commands through the store of a checkout", () => {
  afterEach(() => {
    for (const r of roots.splice(0)) {
      forgetStore(r);
      rmSync(r, { recursive: true, force: true });
    }
  });

  it("sendCommand changes the story's record and returns it, and leaves the story's file as it was", () => {
    const root = checkout("a", "todo");
    const file = join(root, "docs/backlog/stories/a.md");
    const was = readFileSync(file, "utf8");
    const record = sendCommand(root, { kind: "planned", id: "a", phases: [phaseName("1")], small: true }, "runner");
    assert.equal(runOf(root, "a").life.status, "planned");
    assert.deepEqual(stateOf(root, storyId("a")), { phases: ["1"], phase: "1", rest: false, small: true });
    assert.deepEqual(record?.life, runOf(root, "a").life);
    assert.equal(sendCommand(root, { kind: "priority-set", subject: { kind: "story", id: "a" }, value: 3 }, "user"), null);
    assert.equal(runOf(root, "a").spec.priority, 3);
    assert.equal(readFileSync(file, "utf8"), was);
  });

  it("sendCommand throws a RunError naming the file on a refusal, and leaves the store as it was", () => {
    const root = checkout("a", "todo");
    const was = storeFor(root).dump();
    assert.throws(() => sendCommand(root, { kind: "run-started", id: "a" }, "runner"), (e: unknown) => e instanceof RunError && e.file === "docs/backlog/stories/a.md" && /run-started refused/.test(e.issues[0]!));
    assert.throws(() => sendCommand(root, { kind: "priority-set", subject: { kind: "epic", id: "e.md" }, value: "high" as unknown as number }, "user"), (e: unknown) => e instanceof RunError && e.file === "e.md" && e.issues.length === 1);
    assert.deepEqual(storeFor(root).dump(), was);
  });

  it("a done command moves no file: the story's file stays where the run's branch has it", () => {
    const root = checkout("a", "finishing");
    sendCommand(root, { kind: "step-begun", id: "a", step: "cleanup", main: "m", tip: "t", at: "2026-12-05T10:00:00.000Z" }, "runner");
    sendCommand(root, { kind: "done", id: "a" }, "runner");
    assert.equal(runOf(root, "a").life.status, "done");
    assert.equal(readFileSync(join(root, "docs/backlog/stories/a.md"), "utf8").includes("status"), false);
  });
});
