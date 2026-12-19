import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { limitsOf, putStory, storyOf, until, world, type World } from "./lib/run-queue-world.ts";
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

/** The words after *waiting* of a story held in its slot by the ceiling, with the window at `used`% of a `ceiling`% ceiling. */
const AT_CEILING = (used: number, ceiling = 50): string => `for the ceiling: the 7-day window is at ${used}%, ceiling ${ceiling}%`;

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

  it("holds the story in its slot before its first phase, with nothing recorded, while the reading is at the ceiling, and starts it within a poll of a raised ceiling", async () => {
    const w = at(50);
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    assert.deepEqual([w.started, w.waitMarks, w.story("alpha").stop], [[], [`alpha ${AT_CEILING(50)}`], undefined]);
    assert.ok(w.lines.includes(`run-queue: alpha waits in its slot ${AT_CEILING(50)}: phase 1 starts once the window is below the ceiling`), w.lines.join("\n"));
    w.limits = limitsOf({ ceiling: 60 });
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual([w.phases, w.waitMarks], [["alpha:1", "alpha:2"], [`alpha ${AT_CEILING(50)}`, "alpha -"]]);
    assert.equal(startLine(w, "1"), "run-queue: alpha phase 1 (cap 6) starts: 7d 50% (ceiling 60%)");
  });

  it("reads the ceiling at each phase, so lowering it in the settings holds the story at its next phase till the window is below it", async () => {
    const w = at(30);
    w.afterPhase = (n) => n === 1 && (w.limits = limitsOf({ ceiling: 30 }));
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.waitMarks.length > 0);
    assert.deepEqual([w.started, w.waitMarks, w.story("alpha").stop], [["alpha:1"], [`alpha ${AT_CEILING(30, 30)}`], undefined]);
    // The window frees up: the next poll's reading is below the ceiling.
    w.usage = [20];
    w.tickNow();
    assert.equal(await run, 0, w.lines.join("\n"));
    assert.deepEqual(w.started, ["alpha:1", "alpha:2"]);
  });
});
