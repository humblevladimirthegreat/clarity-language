import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { calculatedPoints, formatPoints } from "./calculated-points.ts";

describe("calculated points", () => {
  it("converts USD at the measured rate, or at a given one", () => {
    assert.ok(Math.abs(calculatedPoints(10) - 0.81) < 1e-12);
    assert.ok(Math.abs(calculatedPoints(10, 0.1) - 1) < 1e-12);
    assert.equal(formatPoints(calculatedPoints(3)), "0.24 pts");
  });
});
