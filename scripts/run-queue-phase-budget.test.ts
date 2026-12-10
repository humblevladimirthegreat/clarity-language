import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { calculatedPoints, DEFAULT_PHASE_USD, formatPoints } from "./lib/calculated-points.ts";
import type { PhaseLine } from "./lib/learned-prices.ts";
import { narrow } from "./lib/run-queue-life.ts";
import { QueueRun } from "./run-queue.ts";
import { limitsOf, putStory, storyOf, world, type World } from "./lib/run-queue-world.ts";

/** Phase history: two `opus` phases at $4 and $8 (a mean of $6), and one `fable` phase at $20. */
const HISTORY: PhaseLine[] = [
  { role: "phase", cost_usd: 4, owner_model: "opus" },
  { role: "phase", cost_usd: 20, owner_model: "fable" },
  { role: "phase", cost_usd: 8, owner_model: "opus" },
];

/** Writes `lines` as the phase lines of the world's `tmp/state/full-runs.jsonl`. */
function writeHistory(w: World, lines: PhaseLine[]): void {
  mkdirSync(join(w.root, "tmp", "state"), { recursive: true });
  writeFileSync(join(w.root, "tmp", "state", "full-runs.jsonl"), lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
}

/** A world for story `alpha`, of two phases, with the 7-day window at 10%. */
function twoPhases(): World {
  const w = world(["alpha"]);
  w.usage = [10];
  return w;
}

/** The line that logs phase `phase`'s start. */
function startLine(w: World, phase: string): string {
  const line = w.lines.find((l) => l.startsWith(`run-queue: alpha phase ${phase} (cap 6) starts:`));
  assert.ok(line, w.lines.join("\n"));
  return line;
}

const OPUS = formatPoints(calculatedPoints(6));
const FABLE = formatPoints(calculatedPoints(20));
const DEFAULT = formatPoints(calculatedPoints(DEFAULT_PHASE_USD));

describe("the phase budget check", () => {
  it("forecasts each phase at one phase price, from the main checkout's phase lines, whatever the story's size", async () => {
    const w = twoPhases();
    putStory(w.root, storyOf("alpha", { size: 3 }));
    writeHistory(w, HISTORY);
    // The owner of each phase records $2.
    const phase = w.deps.phase;
    w.deps.phase = async (cwd, id, name, launch) => {
      const run = await phase(cwd, id, name, launch);
      w.costs.set(id, new Map([...(w.costs.get(id) ?? []), [`phase ${name}`, 2]]));
      return run;
    };
    // The phase's cost as the runner records it, read once phase 1 has ended.
    let costs: unknown;
    const log = w.deps.log;
    w.deps.log = (line) => {
      if (line === "run-queue: alpha phase 1 HANDOFF") costs = narrow(w.run("alpha"), "running").life.costs;
      log(line);
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.equal(startLine(w, "1"), `run-queue: alpha phase 1 (cap 6) starts: forecast ${OPUS} (phase price ${OPUS} on opus), 7d 10% (ceiling 98%)`);
    assert.equal(startLine(w, "2"), `run-queue: alpha phase 2 (cap 6) starts: forecast ${OPUS} (phase price ${OPUS} on opus), 7d 10% (ceiling 98%)`);
    assert.deepEqual(costs, [{ phase: "1", units: 0, usd: 2, model: "opus" }], "the cost records USD and no delta");
  });

  it("prices the next phase on fable once fableOverride is turned on between two phases", async () => {
    const w = twoPhases();
    writeHistory(w, HISTORY);
    w.afterPhase = (n) => n === 1 && (w.limits = limitsOf({ ceiling: 98 }, { fableOverride: true }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.ok(startLine(w, "1").includes(`forecast ${OPUS} (phase price ${OPUS} on opus),`), startLine(w, "1"));
    assert.ok(startLine(w, "2").includes(`forecast ${FABLE} (phase price ${FABLE} on fable),`), startLine(w, "2"));
    assert.deepEqual(w.owners.map((o) => o.model), ["opus", "fable"]);
  });

  it("stops the story when the forecast passes the ceiling, naming the forecast", async () => {
    const w = twoPhases();
    writeHistory(w, HISTORY);
    w.usageAt = (label) => (label === "before alpha.md phase 1" ? { used: 97.6, resetsAt: 1 } : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").stop!.reason, `phase budget check: the 7-day window is at 97.6%, and phase 1 is forecast at ${OPUS} (phase price ${OPUS} on opus); ceiling 98%`);
    assert.deepEqual(w.started, []);
  });

  it("forecasts on the default price when the main checkout has no phase lines", async () => {
    const w = twoPhases();
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.equal(startLine(w, "1"), `run-queue: alpha phase 1 (cap 6) starts: forecast ${DEFAULT} (phase price ${DEFAULT} on opus (default)), 7d 10% (ceiling 98%)`);
  });
});
