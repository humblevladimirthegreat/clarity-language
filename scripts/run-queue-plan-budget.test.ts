import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { calculatedPoints, DEFAULT_PLANNING_USD, formatPoints } from "./lib/calculated-points.ts";
import { addLone, limitsOf, world, type World } from "./lib/run-queue-world.ts";
import { QueueRun } from "./run-queue.ts";

/** Yields to the event loop until `done` holds, failing after many turns. */
async function until(done: () => boolean): Promise<void> {
  for (let i = 0; i < 1000 && !done(); i++) await new Promise((resolve) => setImmediate(resolve));
  assert.ok(done(), "the condition never held");
}

/**
 * Writes the world's `tmp/state/full-runs.jsonl` with one phase on each of `opus` and `fable`: an `opus` unit and
 * conductor at $10 each, a `fable` one at $20 each. No planning step is on record, so planning is at its default.
 */
function priced(w: World): void {
  const file = join(w.root, "tmp/state/full-runs.jsonl");
  mkdirSync(join(w.root, "tmp/state"), { recursive: true });
  const lines = [
    { role: "phase", conductor_usd: 10, conductor_model: "opus", units: [{ id: "A1", workers: 1, cost_usd: 10, model: "opus" }] },
    { role: "phase", conductor_usd: 20, conductor_model: "fable", units: [{ id: "B1", workers: 1, cost_usd: 20, model: "fable" }] },
  ];
  writeFileSync(file, lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
}

/** A world's planned phase of two `opus` units: (the conductor + two units) × 1.25, in points. */
const OPUS_PHASE = calculatedPoints((10 + 2 * 10) * 1.25);
const FABLE_PHASE = calculatedPoints((20 + 2 * 20) * 1.25);
const PLANNING = calculatedPoints(DEFAULT_PLANNING_USD);

function planner(w: World, n = 0): string {
  return w.agents.filter((a) => a.role === "planner")[n]!.prompt;
}

describe("the planner's budget in calculated points", () => {
  it("is the room under the ceiling less the planning price, with each model's prices", async () => {
    const w = world(["alpha"], { planPhases: 2 });
    priced(w);
    w.limits = limitsOf({ ceiling: 50, stories: 1 });
    w.usage = [10];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    const room = 50 - 10 - PLANNING;
    assert.ok(planner(w).includes(`Budget: a room of ${formatPoints(room)} in calculated points, what is left under the 50% ceiling`), planner(w));
    assert.ok(planner(w).includes("fable 1.62 pts, opus 0.81 pts, sonnet 0.81 pts, haiku 0.81 pts; one phase's conductor, on opus, at 0.81 pts."), planner(w));
    assert.ok(w.lines.includes(`run-queue: alpha planning: 7d 10%, ceiling 50%, planning ${formatPoints(PLANNING)} on opus: a room of ${formatPoints(room)}; waves of at most 4 unit(s)`), w.lines.join("\n"));
    assert.ok(w.lines.includes(`run-queue: alpha plan budget ok: 2 phase(s) forecast at ${formatPoints(2 * OPUS_PHASE)} (conductor opus, 4 unit(s): opus×4); 7d 10%, ceiling 50%`), w.lines.join("\n"));
  });

  it("plans for a fresh window when less than one phase of one unit fits, and stops before the run", async () => {
    const w = world(["alpha"], { planPhases: 2 });
    priced(w);
    w.limits = limitsOf({ ceiling: 50 });
    w.usage = [49];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.ok(planner(w).includes(`so plan for a fresh window: a room of ${formatPoints(50 - PLANNING)}, the 50% ceiling`), planner(w));
    assert.ok(w.lines.some((l) => l.includes("less than one phase (conductor opus, 1 unit) fits")), w.lines.join("\n"));
    assert.match(w.story("alpha").stop!.reason, /^window: 2 phase\(s\) forecast at .*the 7-day window is at 49%, ceiling 50%\. The plan is kept/);
    assert.deepEqual(w.phases, []);
  });

  it("sends a plan whose forecast is over the room back to the planner", async () => {
    const w = world(["alpha"], { planPhases: 4 });
    priced(w);
    w.limits = limitsOf({ ceiling: 50 });
    w.usage = [40];
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const issue = `the plan forecasts at ${formatPoints(4 * OPUS_PHASE)} (conductor opus, 8 unit(s): opus×8), over the room of ${formatPoints(50 - 40 - PLANNING)}`;
    assert.ok(planner(w, 1).includes(`- ${issue}: hand the rest back as a carryover story`), planner(w, 1));
    assert.ok(w.story("alpha").stop!.reason.includes(issue), w.story("alpha").stop!.reason);
  });

  it("trims a plan over the ceiling to the phases that fit the room left", async () => {
    const w = world(["alpha"], { planPhases: 4 });
    priced(w);
    w.limits = limitsOf({ ceiling: 50, stories: 1 });
    // The plan fits the planner's room at 10%; by the plan budget check the window reads 45%, and one phase fits.
    w.usage = [10, 45];
    await new QueueRun(w.deps, { resume: false }).run();
    const why = `4 phase(s) forecast at ${formatPoints(4 * OPUS_PHASE)} (conductor opus, 8 unit(s): opus×8); the 7-day window is at 45%, ceiling 50%`;
    assert.ok(w.lines.includes(`run-queue: alpha plan over budget (${why}); trimming to the 1 phase(s) that fit the room of ${formatPoints(5)}`), w.lines.join("\n"));
    const trim = w.agents.find((a) => a.tag === "trim")!;
    assert.ok(trim.prompt.includes(`Budget: a room of ${formatPoints(5)} in calculated points`), trim.prompt);
    assert.equal(w.story("alpha").trimmed, true);
    assert.ok(w.lines.includes(`run-queue: alpha plan budget ok: 1 phase(s) forecast at ${formatPoints(OPUS_PHASE)} (conductor opus, 2 unit(s): opus×2); 7d 45%, ceiling 50%`), w.lines.join("\n"));
  });

  it("prices opus units and the conductor at the fable price while the override is on", async () => {
    const off = world(["alpha"], { planPhases: 2 });
    priced(off);
    off.limits = limitsOf({ ceiling: 50, stories: 1 });
    off.usage = [10];
    await new QueueRun(off.deps, { resume: false }).run();
    const on = world(["alpha"], { planPhases: 2, settings: { fableOverride: true } });
    priced(on);
    on.limits = limitsOf({ ceiling: 50, stories: 1 }, { fableOverride: true });
    on.usage = [10];
    await new QueueRun(on.deps, { resume: false }).run();
    assert.ok(planner(off).includes("opus 0.81 pts, sonnet"), planner(off));
    assert.ok(planner(on).includes("opus 1.62 pts (runs on fable), sonnet"), planner(on));
    assert.ok(planner(on).includes("one phase's conductor, on fable, at 1.62 pts."), planner(on));
    assert.ok(on.lines.some((l) => l.includes(`plan budget ok: 2 phase(s) forecast at ${formatPoints(2 * FABLE_PHASE)} (conductor fable, 4 unit(s): fable×4)`)), on.lines.join("\n"));
    assert.ok(on.lines.some((l) => l.includes(`planning ${formatPoints(PLANNING)} on fable`)), on.lines.join("\n"));
  });
});

describe("the other slots' remaining forecasts", () => {
  /** A world with `parallel` 2 whose backlog holds lone stories `one` and `two`, prices on record. */
  function slots(): World {
    const w = world([], { settings: { parallel: 2 } });
    addLone(w, "one", 1);
    addLone(w, "two", 2);
    priced(w);
    w.limits = limitsOf({ ceiling: 50 }, { parallel: 2 });
    w.usage = [10];
    return w;
  }

  it("count another slot's phases not done", async () => {
    const w = slots();
    const { agent } = w.deps;
    w.deps.agent = async (launch) => {
      if (launch.id === "two" && launch.role === "planner" && !launch.tag) await until(() => w.started.includes("one:P1"));
      return agent(launch);
    };
    const release = w.gate("one", "P1");
    const run = new QueueRun(w.deps, { resume: false }).run();
    await until(() => w.lines.some((l) => l.includes("two plan budget ok")));
    release();
    assert.equal(await run, 0, w.lines.join("\n"));
    const also = ` plus ${formatPoints(2 * OPUS_PHASE)} left in one's plan (conductor opus, 4 unit(s): opus×4)`;
    assert.ok(w.lines.some((l) => l.includes(`two plan budget ok: 2 phase(s) forecast at ${formatPoints(2 * OPUS_PHASE)} (conductor opus, 4 unit(s): opus×4); 7d 10%${also}, ceiling 50%`)), w.lines.join("\n"));
  });

  it("count an unplanned slot's planning price", async () => {
    const w = slots();
    const { agent } = w.deps;
    w.deps.agent = async (launch) => {
      if (launch.id === "one" && launch.role === "planner" && !launch.tag) await until(() => w.lines.some((l) => l.includes("two planning:")));
      return agent(launch);
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    const also = ` plus ${formatPoints(PLANNING)} left in one's plan (conductor opus, 0 unit(s), planning opus)`;
    const room = 50 - (10 + PLANNING) - PLANNING;
    assert.ok(w.lines.some((l) => l.includes(`two planning: 7d 10%${also}, ceiling 50%, planning ${formatPoints(PLANNING)} on opus: a room of ${formatPoints(room)}`)), w.lines.join("\n"));
  });
});
