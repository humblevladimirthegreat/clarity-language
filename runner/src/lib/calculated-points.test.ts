import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { calculatedPoints, cellOf, formatPoints, lineCells, rateOf } from "./calculated-points.ts";

const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

describe("calculated points", () => {
  it("converts each cell at its own rate", () => {
    near(calculatedPoints(10, { "opus/session": 10 }), 0.35);
    near(calculatedPoints(10, { "fable/process": 10 }), 1);
    near(calculatedPoints(20, { "opus/session": 10, "fable/session": 10 }), 0.35 + 0.66);
  });

  it("converts dollars no cell covers at the fallback cell, opus under process", () => {
    near(calculatedPoints(10), 0.47);
    near(calculatedPoints(10, { "opus/session": 4 }), 4 * 0.035 + 6 * 0.047);
    assert.equal(formatPoints(calculatedPoints(10)), "0.47 pts");
  });

  it("converts sonnet, haiku and a family it does not know at opus's rates, and throws on a cell with no transport", () => {
    assert.deepEqual(["sonnet/session", "haiku/process", "newmodel/session"].map(rateOf), [0.035, 0.047, 0.035]);
    assert.throws(() => rateOf("opus"), /names no transport/);
  });

  it("splits a line's dollars by its models under its transport", () => {
    assert.equal(cellOf("claude-fable-5-2", "session"), "fable/session");
    assert.deepEqual(lineCells(3, { "claude-opus-5-5": 1, "claude-fable-5-2": 2 }, "process"), { "opus/process": 1, "fable/process": 2 });
    assert.deepEqual(lineCells(4, { "claude-opus-5-5": 1 }, "session"), { "opus/session": 4 });
    assert.deepEqual(lineCells(2, undefined, "session", "fable"), { "fable/session": 2 });
    assert.deepEqual(lineCells(0, undefined, "process"), {});
  });
});
