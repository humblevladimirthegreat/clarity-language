import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { calculatedPoints, DEFAULT_PHASE_USD, formatPoints } from "./lib/calculated-points.ts";
import { PHASE_WINDOW, type PhaseLine } from "./lib/learned-prices.ts";
import { addLone, limitsOf, putStory, storyOf, world, type World } from "./lib/run-queue-world.ts";
import { QueueRun } from "./run-queue.ts";

/** Yields to the event loop until `done` holds, failing after many turns. */
async function until(done: () => boolean): Promise<void> {
  for (let i = 0; i < 1000 && !done(); i++) await new Promise((resolve) => setImmediate(resolve));
  assert.ok(done(), "the condition never held");
}

/** Writes `lines` as the phase lines of the world's `tmp/state/full-runs.jsonl`. */
function writeHistory(w: World, lines: PhaseLine[]): void {
  mkdirSync(join(w.root, "tmp/state"), { recursive: true });
  writeFileSync(join(w.root, "tmp/state/full-runs.jsonl"), lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
}

/** Phase history: two `opus` phases at $4 and $8 (a mean of $6), and one `fable` phase at $20. */
const HISTORY: PhaseLine[] = [
  { role: "phase", cost_usd: 4, owner_model: "opus" },
  { role: "phase", cost_usd: 20, owner_model: "fable" },
  { role: "phase", cost_usd: 8, owner_model: "opus" },
];

const DEFAULT = calculatedPoints(DEFAULT_PHASE_USD);
const OPUS = calculatedPoints(6);
const FABLE = calculatedPoints(20);

/** A world for story `alpha`, with `size` when given, under a 50% ceiling with the 7-day window at `used`%. */
function sized(size: number | null, used: number, settings: { fableOverride?: boolean } = {}): World {
  const w = world(["alpha"], { settings });
  if (size !== null) putStory(w.root, storyOf("alpha", { size }));
  w.limits = limitsOf({ ceiling: 50 }, settings);
  w.usage = [used];
  return w;
}

/** The plan budget check's log line for story `id`, once it passed, from the story's id on (a slot's line has a `[id]` tag before it). */
function okLine(w: World, id = "alpha"): string {
  const line = w.lines.find((l) => l.includes(`${id} plan budget ok:`));
  assert.ok(line, w.lines.join("\n"));
  return line.slice(line.indexOf(`${id} plan budget ok:`));
}

describe("the plan budget check", () => {
  it("forecasts one phase at the default price for a story with no size and no phase history", async () => {
    const w = sized(null, 10);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.equal(okLine(w), `alpha plan budget ok: 1 phase(s) forecast at ${formatPoints(DEFAULT)} (phase price ${formatPoints(DEFAULT)} on opus (default)); 7d 10%, ceiling 50%`);
  });

  it("forecasts the story's size times the mean of the owner family's phase lines", async () => {
    const w = sized(3, 10);
    writeHistory(w, HISTORY);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.equal(okLine(w), `alpha plan budget ok: 3 phase(s) forecast at ${formatPoints(3 * OPUS)} (3 × phase price ${formatPoints(OPUS)} on opus); 7d 10%, ceiling 50%`);
  });

  it("learns the price from the family's last lines only", async () => {
    const w = sized(null, 10);
    // An old $100 phase falls out of the window behind the recent $6 ones.
    writeHistory(w, [{ role: "phase", cost_usd: 100, owner_model: "opus" }, ...Array.from({ length: PHASE_WINDOW }, () => ({ role: "phase", cost_usd: 6, owner_model: "opus" }))]);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.ok(okLine(w).includes(`(phase price ${formatPoints(OPUS)} on opus)`), okLine(w));
  });

  it("prices the owner on fable while the override is on", async () => {
    const w = sized(2, 10, { fableOverride: true });
    writeHistory(w, HISTORY);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.ok(okLine(w).includes(`2 phase(s) forecast at ${formatPoints(2 * FABLE)} (2 × phase price ${formatPoints(FABLE)} on fable)`), okLine(w));
  });

  it("stops the story before its first phase when the forecast passes the ceiling", async () => {
    // Three default phases (2.43 pts) on a window at 48% pass the 50% ceiling.
    const w = sized(3, 48);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").stop!.reason, `window: 3 phase(s) forecast at ${formatPoints(3 * DEFAULT)} (3 × phase price ${formatPoints(DEFAULT)} on opus (default)); the 7-day window is at 48%, ceiling 50%. Resume after the window frees up`);
    assert.deepEqual(w.started, []);
  });

  it("proceeds on the same window when the story's one phase fits", async () => {
    const w = sized(null, 48);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.ok(okLine(w).includes("1 phase(s) forecast"), okLine(w));
    assert.deepEqual(w.phases, ["alpha:1", "alpha:2"]);
  });
});

describe("the other slots' remaining forecasts", () => {
  it("count another slot's phases not done", async () => {
    // Lone stories hold no Definition of Done, so each runs one phase to `DONE`.
    const w = world([], { phases: 1, settings: { parallel: 2 } });
    addLone(w, "one", 1);
    addLone(w, "two", 2);
    w.limits = limitsOf({ ceiling: 50 }, { parallel: 2 });
    w.usage = [10];
    const release = w.gate("one", "1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes("two plan budget ok")));
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    const also = ` plus ${formatPoints(DEFAULT)} left in one (1 phase(s))`;
    assert.equal(okLine(w, "two"), `two plan budget ok: 1 phase(s) forecast at ${formatPoints(DEFAULT)} (phase price ${formatPoints(DEFAULT)} on opus (default)); 7d 10%${also}, ceiling 50%`);
  });
});
