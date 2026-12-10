import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { calculatedPoints, formatPoints, POINTS_PER_USD } from "./calculated-points.ts";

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

});
