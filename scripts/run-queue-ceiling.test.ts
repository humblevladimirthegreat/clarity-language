import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { limitsOf, putStory, storyOf, world, type World } from "./lib/run-queue-world.ts";
import { QueueRun } from "./run-queue.ts";

/** A world for story `alpha` (two phases), with `size` when given, under a 50% ceiling with the 7-day window at `used`%. */
function at(used: number, size: number | null = null): World {
  const w = world(["alpha"]);
  if (size !== null) putStory(w.root, storyOf("alpha", { size }));
  w.limits = limitsOf({ ceiling: 50 });
  w.usage = [used];
  return w;
}

/** The line that logs phase `phase` of story `alpha` starting. */
function startLine(w: World, phase: string): string {
  const line = w.lines.find((l) => l.startsWith(`run-queue: alpha phase ${phase} (cap 6) starts:`));
  assert.ok(line, w.lines.join("\n"));
  return line;
}

const WINDOW_STOP = (used: number): string => `window: the 7-day window is at ${used}%, ceiling 50%. Resume after the window frees up`;

describe("the ceiling check", () => {
  it("starts each phase, the story's first included, while the reading is below the ceiling, with no forecast", async () => {
    const w = at(49.9, 12);
    // Phase lines in the main checkout, which an older runner priced phases from: they change nothing.
    mkdirSync(join(w.root, "tmp", "state"), { recursive: true });
    writeFileSync(join(w.root, "tmp", "state", "full-runs.jsonl"), `${JSON.stringify({ role: "phase", cost_usd: 400, owner_model: "opus" })}\n`);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
    assert.equal(startLine(w, "1"), "run-queue: alpha phase 1 (cap 6) starts: 7d 49.9% (ceiling 50%)");
    assert.equal(startLine(w, "2"), "run-queue: alpha phase 2 (cap 6) starts: 7d 49.9% (ceiling 50%)");
    assert.ok(!w.lines.some((l) => /forecast|budget/.test(l)), w.lines.join("\n"));
  });

  it("stops the story before its first phase when the reading is at the ceiling", async () => {
    const w = at(50);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").stop!.reason, WINDOW_STOP(50));
    assert.deepEqual(w.started, []);
  });

  it("stops the story before a later phase when the reading has passed the ceiling", async () => {
    const w = at(10);
    w.usageAt = (label) => (label === "before alpha.md phase 2" ? { used: 50.5, resetsAt: 1 } : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").stop!.reason, WINDOW_STOP(50.5));
    assert.deepEqual(w.started, ["alpha:1"]);
  });

  it("reads the ceiling at each phase, so lowering it in the settings file stops the story at its next phase", async () => {
    const w = at(30);
    w.afterPhase = (n) => n === 1 && (w.limits = limitsOf({ ceiling: 30 }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").stop!.reason, "window: the 7-day window is at 30%, ceiling 30%. Resume after the window frees up");
    assert.deepEqual(w.started, ["alpha:1"]);
  });
});
