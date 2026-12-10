import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { calculatedPoints, DEFAULT_CONDUCTOR_USD, DEFAULT_PLANNING_USD, DEFAULT_UNIT_USD } from "./calculated-points.ts";
import {
  conductorFamily,
  conductorPrice,
  fittingPhases,
  forecastPhase,
  forecastPlan,
  type PhaseLine,
  type PhaseUnit,
  planningPrice,
  planUnitModels,
  priceBook,
  readPhaseLines,
  unitPrice,
} from "./learned-prices.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

const unit = (model: string | null, cost_usd: number | null, workers = 1): PhaseUnit => ({ id: "A1", workers, cost_usd, model });
const phase = (units: PhaseUnit[], conductor_usd?: number, conductor_model?: string, models?: Record<string, number>): PhaseLine => ({
  role: "phase",
  units,
  ...(conductor_usd === undefined ? {} : { conductor_usd }),
  ...(conductor_model === undefined ? {} : { conductor_model }),
  ...(models === undefined ? {} : { models }),
});

const PLAN = `# Plan

## Phases

- **Phase 1.** Units: A1, A2. Tail: S1.
- **Phase 2.** Units: B1.

## Units

**A1 First** (phase 1).
Agent \`worker\`, \`model: opus\`, effort \`high\`.
**May edit:** \`a.ts\`.

**A2 Second** (phase 1).
Agent \`worker\`, \`model: sonnet\`, effort \`medium\`.
**May edit:** \`b.ts\`.

**S1 Tail** (phase 1).
Agent \`worker\`, effort \`medium\`.
**May edit:** \`c.ts\`.

**B1 Later** (phase 2).
Agent \`worker\`, \`model: claude-haiku-4-5\`, effort \`low\`.
**May edit:** \`d.ts\`.
`;

describe("readPhaseLines", () => {
  it("reads the phase lines in file order, [] when the file is missing", () => {
    const root = mkdtempSync(join(tmpdir(), "learned-prices-"));
    assert.deepEqual(readPhaseLines(root), []);
    mkdirSync(join(root, "tmp/state"), { recursive: true });
    const rows = [{ role: "planner", cost_usd: 4 }, { role: "phase", conductor_usd: 1 }, { role: "retro" }, { role: "phase", conductor_usd: 2 }];
    writeFileSync(join(root, "tmp/state/full-runs.jsonl"), `${rows.map((r) => JSON.stringify(r)).join("\n")}\nnot json\n`);
    assert.deepEqual(
      readPhaseLines(root).map((l) => l.conductor_usd),
      [1, 2],
    );
  });
});

describe("unit prices", () => {
  it("pools USD per unit over only the unit's own family", () => {
    const book = priceBook([phase([unit("claude-opus-5-5", 1), unit("claude-fable-5-2", 3)]), phase([unit("claude-opus-5-5", 2)])], []);
    const price = unitPrice(book, "opus");
    near(price.usd, 1.5);
    near(price.points, calculatedPoints(1.5));
    assert.equal(price.from, "own");
    near(unitPrice(book, "fable").usd, 3);
  });

  it("pools over only the most recent `units` units of a longer history", () => {
    const lines = [phase([unit("opus", 10), unit("opus", 10)]), phase([unit("opus", 1), unit("opus", 3)])];
    near(unitPrice(priceBook(lines, [], { units: 2, phases: 20, planning: 20 }), "opus").usd, 2);
    near(unitPrice(priceBook(lines, []), "opus").usd, 6);
  });

  it("skips a unit no worker ran and one with no USD", () => {
    const book = priceBook([phase([unit("opus", 9, 0), unit("opus", null), unit("opus", 2)])], []);
    near(unitPrice(book, "opus").usd, 2);
  });

  it("prices a sonnet unit under an opus conductor at the sonnet price", () => {
    const line = phase([unit("claude-opus-5-5", 1), unit("claude-sonnet-4-5", 0.2)], 1.5, "opus");
    const book = priceBook([line], []);
    near(unitPrice(book, "sonnet").usd, 0.2);
    assert.equal(unitPrice(book, "sonnet").from, "own");
  });

  it("prices a haiku unit with no haiku history from the nearest family, the dearer first", () => {
    const book = priceBook([phase([unit("opus", 1), unit("fable", 3)])], []);
    const price = unitPrice(book, "haiku");
    near(price.usd, 1);
    assert.equal(price.from, "nearest");
    assert.equal(price.source, "opus");
    assert.equal(price.family, "haiku");
    const tie = priceBook([phase([unit("opus", 1), unit("haiku", 0.1)])], []);
    near(unitPrice(tie, "sonnet").usd, 1);
  });

  it("falls back to the defaults with no history at all", () => {
    const book = priceBook([], []);
    assert.deepEqual(unitPrice(book, "opus"), { usd: DEFAULT_UNIT_USD, points: calculatedPoints(DEFAULT_UNIT_USD), family: "opus", from: "default" });
    near(conductorPrice(book, "fable").usd, DEFAULT_CONDUCTOR_USD);
    near(planningPrice(book, "opus").usd, DEFAULT_PLANNING_USD);
  });
});

describe("conductor prices", () => {
  it("reads the conductor family from conductor_model", () => {
    const line = phase([unit("opus", 5)], 2, "fable", { "claude-opus-5-5": 7 });
    assert.equal(conductorFamily(line), "fable");
    const book = priceBook([line, phase([], 4, "fable"), phase([], 1, "opus")], []);
    near(conductorPrice(book, "fable").usd, 3);
    near(conductorPrice(book, "opus").usd, 1);
  });

  it("on a line without it, takes the family with the most dollars in models less the units' dollars", () => {
    const line = phase([unit("claude-opus-5-5", 2.5)], 1, undefined, { "claude-opus-5-5": 3, "claude-fable-5-2": 1 });
    assert.equal(conductorFamily(line), "fable");
    assert.equal(conductorFamily(phase([], 1)), "opus");
    near(conductorPrice(priceBook([line], []), "fable").usd, 1);
  });

  it("means over only the most recent `phases` lines of the family", () => {
    const lines = [phase([], 10, "opus"), phase([], 1, "opus"), phase([], 3, "opus")];
    near(conductorPrice(priceBook(lines, [], { units: 60, phases: 2, planning: 20 }), "opus").usd, 2);
  });
});

describe("planning prices", () => {
  it("uses a step with no model only when the family has no planning history", () => {
    const steps = [{ usd: 4, model: "claude-opus-5-5" }, { usd: 8 }, { usd: 6, model: "opus" }];
    const book = priceBook([], steps);
    near(planningPrice(book, "opus").usd, 5);
    assert.equal(planningPrice(book, "opus").from, "own");
    const fable = planningPrice(book, "fable");
    near(fable.usd, 8);
    assert.equal(fable.from, "unmodelled");
    const nearest = planningPrice(priceBook([], [{ usd: 4, model: "opus" }]), "fable");
    assert.equal(nearest.from, "nearest");
    near(nearest.usd, 4);
  });
});

describe("forecasts", () => {
  const book = priceBook(
    [phase([unit("opus", 1), unit("fable", 2), unit("sonnet", 0.2)], 1, "opus"), phase([], 3, "fable")],
    [{ usd: 5, model: "opus" }],
  );

  it("reads each unit's model from its agent line, opus as fable under the override", () => {
    assert.deepEqual(planUnitModels(PLAN, "1", false), ["opus", "sonnet", "opus"]);
    assert.deepEqual(planUnitModels(PLAN, "P1", true), ["fable", "sonnet", "fable"]);
    assert.deepEqual(planUnitModels(PLAN, "2", true), ["haiku"]);
    assert.deepEqual(planUnitModels(PLAN, "9", false), []);
    near(forecastPhase(book, "opus", planUnitModels(PLAN, "1", false)).usd, (1 + 1 + 0.2 + 1) * 1.25);
    near(forecastPhase(book, "opus", planUnitModels(PLAN, "1", true)).usd, (1 + 2 + 0.2 + 2) * 1.25);
  });

  it("forecasts a phase as the conductor plus each unit, × 1.25", () => {
    const f = forecastPhase(book, "fable", ["fable", "fable", "fable", "sonnet"]);
    near(f.usd, (3 + 2 * 3 + 0.2) * 1.25);
    near(f.points, calculatedPoints(f.usd));
    assert.equal(f.text, "conductor fable 0.24 + 4 unit(s): fable×3 0.49, sonnet×1 0.02");
    assert.equal(forecastPhase(priceBook([], []), "opus", ["haiku"]).text, "conductor opus 0.28 (default) + 1 unit(s): haiku×1 0.20 (default)");
  });

  it("forecasts a plan as its phases plus one planning price", () => {
    const phases = [["opus"], ["opus", "sonnet"]] as const;
    const sum = forecastPhase(book, "opus", [...phases[0]]).points + forecastPhase(book, "opus", [...phases[1]]).points;
    near(forecastPlan(book, "opus", phases.map((p) => [...p]), null), sum);
    near(forecastPlan(book, "opus", phases.map((p) => [...p]), "opus"), sum + calculatedPoints(5));
  });

  it("counts the leading phases that fit together", () => {
    assert.equal(fittingPhases([1, 2, 3], 3), 2);
    assert.equal(fittingPhases([1, 2, 3], 0.5), 0);
    assert.equal(fittingPhases([1, 2, 3], 10), 3);
    assert.equal(fittingPhases([], 1), 0);
  });
});
