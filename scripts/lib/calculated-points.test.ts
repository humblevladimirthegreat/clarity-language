import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { calculatedPoints, formatPoints, modelFamily, nearestPriced, POINTS_PER_USD } from "./calculated-points.ts";

describe("calculated points", () => {
  it("converts USD at the measured rate, or at a given one", () => {
    assert.equal(POINTS_PER_USD, 0.081);
    assert.ok(Math.abs(calculatedPoints(10) - 0.81) < 1e-12);
    assert.ok(Math.abs(calculatedPoints(10, 0.1) - 1) < 1e-12);
    assert.equal(formatPoints(calculatedPoints(3)), "0.24 pts");
  });

  it("gives a record's USD two point figures at two rates: points are never stored", () => {
    const record = { usd: 4 };
    const before = calculatedPoints(record.usd, 0.081);
    const after = calculatedPoints(record.usd, 0.1);
    assert.notEqual(before, after);
    assert.deepEqual(record, { usd: 4 });
  });

  it("finds the model family in a name", () => {
    assert.equal(modelFamily("claude-opus-5-5"), "opus");
    assert.equal(modelFamily("fable-5-2"), "fable");
    assert.equal(modelFamily("sonnet"), "sonnet");
    assert.equal(modelFamily("gpt-9"), null);
    assert.equal(modelFamily(null), null);
    assert.equal(modelFamily(undefined), null);
  });

  it("picks the nearest priced family, the dearer on a tie", () => {
    assert.deepEqual(nearestPriced("sonnet", { opus: 1, haiku: 2 }), { family: "opus", value: 1 });
    assert.deepEqual(nearestPriced("haiku", { fable: 3 }), { family: "fable", value: 3 });
    assert.deepEqual(nearestPriced("opus", { opus: 5, fable: 3 }), { family: "opus", value: 5 });
    assert.equal(nearestPriced("sonnet", {}), null);
  });
});
