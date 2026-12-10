import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { calculatedPoints, DEFAULT_PHASE_USD } from "./calculated-points.ts";
import { forecastStory, type PhaseLine, phaseFamily, phasePrice, priceBook, priceNote, readPhaseLines } from "./learned-prices.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

const phase = (cost_usd: number | undefined, owner_model?: string, extra: Partial<PhaseLine> = {}): PhaseLine => ({
  role: "phase",
  ...(cost_usd === undefined ? {} : { cost_usd }),
  ...(owner_model === undefined ? {} : { owner_model }),
  ...extra,
});

describe("readPhaseLines", () => {
  it("reads the phase lines in file order, [] when the file is missing", () => {
    const root = mkdtempSync(join(tmpdir(), "learned-prices-"));
    assert.deepEqual(readPhaseLines(root), []);
    mkdirSync(join(root, "tmp/state"), { recursive: true });
    const rows = [{ role: "planner", cost_usd: 4 }, { role: "phase", cost_usd: 1 }, { role: "retro" }, { role: "phase", cost_usd: 2 }];
    writeFileSync(join(root, "tmp/state/full-runs.jsonl"), `${rows.map((r) => JSON.stringify(r)).join("\n")}\nnot json\n`);
    assert.deepEqual(
      readPhaseLines(root).map((l) => l.cost_usd),
      [1, 2],
    );
  });
});

describe("the phase price", () => {
  it("is learned per model: the mean session cost of that family's phases", () => {
    const book = priceBook([phase(8, "claude-opus-5-5"), phase(30, "fable"), phase(12, "opus"), phase(undefined, "opus")]);
    const opus = phasePrice(book, "opus");
    near(opus.usd, 10);
    near(opus.points, calculatedPoints(10));
    assert.equal(opus.from, "own");
    near(phasePrice(book, "fable").usd, 30);
  });

  it("takes only the most recent 20 phases of a family by default, or the window given", () => {
    const lines = [phase(100, "opus"), ...Array.from({ length: 20 }, () => phase(5, "opus"))];
    near(phasePrice(priceBook(lines), "opus").usd, 5);
    near(phasePrice(priceBook([phase(1, "opus"), phase(3, "opus"), phase(5, "opus")], 2), "opus").usd, 4);
  });

  it("has a default of $10 with no history, and borrows the nearest family's otherwise", () => {
    const none = phasePrice(priceBook([]), "opus");
    assert.deepEqual(none, { usd: DEFAULT_PHASE_USD, points: calculatedPoints(DEFAULT_PHASE_USD), family: "opus", from: "default" });
    assert.equal(DEFAULT_PHASE_USD, 10);
    assert.equal(priceNote(none), " (default)");
    const borrowed = phasePrice(priceBook([phase(6, "opus")]), "sonnet");
    assert.deepEqual([borrowed.usd, borrowed.from, borrowed.source, priceNote(borrowed)], [6, "nearest", "opus", " (from opus)"]);
  });

  it("still reads older lines: a conductor model, else the dearest family left after the units", () => {
    assert.equal(phaseFamily(phase(5, undefined, { conductor_model: "fable" })), "fable");
    const old = phase(10, undefined, { models: { "claude-fable-5-2": 4, "claude-opus-5-5": 6 }, units: [{ cost_usd: 5, model: "claude-opus-5-5" }] });
    assert.equal(phaseFamily(old), "fable");
    assert.equal(phaseFamily(phase(1)), "opus");
    near(phasePrice(priceBook([old]), "fable").usd, 10);
  });
});

describe("forecastStory", () => {
  it("is size × the phase price, one phase when the story has no size", () => {
    const book = priceBook([phase(10, "opus")]);
    const three = forecastStory(book, "opus", 3);
    near(three.points, 3 * calculatedPoints(10));
    assert.equal(three.phases, 3);
    near(forecastStory(book, "opus", null).points, calculatedPoints(10));
    assert.equal(forecastStory(book, "opus", 0).phases, 1);
  });
});
