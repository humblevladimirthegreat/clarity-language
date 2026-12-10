import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import type { PhaseLine } from "./lib/learned-prices.ts";
import { narrow } from "./lib/run-queue-life.ts";
import { QueueRun } from "./run-queue.ts";
import { limitsOf, world, type World } from "./lib/run-queue-world.ts";

/** A plan of two phases, each with an `opus` unit and a `sonnet` unit. */
const PLAN = `# Plan

**Status:** READY

## Implementation plan

### Phases

- **P1, part 1 (wave: U1a, U1b).** Text.
- **P2, part 2 (wave: U2a, U2b).** Text.

### Units

**U1a one.** Agent \`worker\`, \`model: opus\`, effort \`high\`.

**U1b two.** Agent \`worker\`, \`model: sonnet\`, effort \`high\`.

**U2a one.** Agent \`worker\`, \`model: opus\`, effort \`high\`.

**U2b two.** Agent \`worker\`, \`model: sonnet\`, effort \`high\`.
`;

/** Phase history: an `opus` conductor at $4 with an `opus` unit at $2 and a `sonnet` unit at $0.40; a `fable` conductor at $6 with a `fable` unit at $3. */
const HISTORY: PhaseLine[] = [
  {
    role: "phase",
    conductor_usd: 4,
    conductor_model: "opus",
    units: [
      { id: "A1", workers: 1, cost_usd: 2, model: "opus" },
      { id: "A2", workers: 1, cost_usd: 0.4, model: "sonnet" },
    ],
  },
  { role: "phase", conductor_usd: 6, conductor_model: "fable", units: [{ id: "B1", workers: 1, cost_usd: 3, model: "fable" }] },
];

/** Writes `lines` as the phase lines of the world's `tmp/state/full-runs.jsonl`. */
function writeHistory(w: World, lines: PhaseLine[]): void {
  mkdirSync(join(w.root, "tmp", "state"), { recursive: true });
  writeFileSync(join(w.root, "tmp", "state", "full-runs.jsonl"), lines.map((l) => JSON.stringify(l)).join("\n") + "\n");
}

/** A world for story `alpha` whose planner writes `PLAN`, with the 7-day window at 10%. */
function planned(): World {
  const w = world(["alpha"]);
  w.planHook = () => ({ plan: PLAN });
  w.usage = [10];
  return w;
}

/** The line that logs phase `phase`'s start. */
function startLine(w: World, phase: string): string {
  const line = w.lines.find((l) => l.startsWith(`run-queue: alpha phase ${phase} of 2 starts:`));
  assert.ok(line, w.lines.join("\n"));
  return line;
}

// (4 + 2 + 0.40) × 1.25 = $8: 0.648 points.
const OPUS_TEXT = "conductor opus 0.32 + 2 unit(s): opus×1 0.16, sonnet×1 0.03";

describe("the phase budget check", () => {
  it("forecasts a phase as one conductor price and each unit's own price, from the main checkout's phase lines", async () => {
    const w = planned();
    writeHistory(w, HISTORY);
    // The conductor of each phase records $2.
    const phase = w.deps.phase;
    w.deps.phase = async (cwd, id, name, rest, model, fableOverride) => {
      const run = await phase(cwd, id, name, rest, model, fableOverride);
      w.costs.set(id, new Map([...(w.costs.get(id) ?? []), [`phase ${name}`, 2]]));
      return run;
    };
    // The phase's cost as the runner records it, read once phase P1 has ended.
    let costs: unknown;
    const log = w.deps.log;
    w.deps.log = (line) => {
      if (line === "run-queue: alpha phase P1 DONE") costs = narrow(w.run("alpha"), "running").life.costs;
      log(line);
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.equal(startLine(w, "P1"), `run-queue: alpha phase P1 of 2 starts: forecast 0.65 pts (${OPUS_TEXT}), 7d 10% (ceiling 98%)`);
    assert.deepEqual(costs, [{ phase: "P1", units: 2, usd: 2, model: "opus" }], "the cost records USD and no delta");
  });

  it("prices the next phase on fable once fableOverride is turned on between two phases", async () => {
    const w = planned();
    writeHistory(w, HISTORY);
    w.afterPhase = (n) => n === 1 && (w.limits = limitsOf({ ceiling: 98 }, { fableOverride: true }));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    assert.match(startLine(w, "P1"), new RegExp(`forecast 0\\.65 pts \\(${OPUS_TEXT.replace(/[()+.×]/g, "\\$&")}\\)`));
    // (6 + 3 + 0.40) × 1.25 = $11.75: 0.95 points; the sonnet unit stays on its own model.
    assert.match(startLine(w, "P2"), /starts: forecast 0\.95 pts \(conductor fable 0\.49 \+ 2 unit\(s\): fable×1 0\.24, sonnet×1 0\.03\),/);
    assert.deepEqual(w.conductors.map((c) => c.model), ["opus", "fable"]);
  });

  it("stops the story when the forecast passes the ceiling, naming the forecast", async () => {
    const w = planned();
    writeHistory(w, HISTORY);
    w.usageAt = (label) => (label === "before alpha.md phase P1" ? { used: 97.5, resetsAt: 1 } : null);
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.equal(w.story("alpha").stop!.reason, `phase budget check: the 7-day window is at 97.5%, and phase P1 is forecast at 0.65 pts (${OPUS_TEXT}); ceiling 98%`);
    assert.deepEqual(w.started, []);
  });

  it("forecasts on the no-history defaults when the main checkout has no phase lines", async () => {
    const w = planned();
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0, w.lines.join("\n"));
    // ($3.50 + 2 × $2.50) × 1.25 = $10.625: 0.86 points.
    assert.equal(startLine(w, "P1"), "run-queue: alpha phase P1 of 2 starts: forecast 0.86 pts (conductor opus 0.28 (default) + 2 unit(s): opus×1 0.20 (default), sonnet×1 0.20 (default)), 7d 10% (ceiling 98%)");
  });
});
