import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { INPUT_USD_PER_TOKEN } from "../token-report-story.js";
import { guardSpend, OverCapError, priceUsd, SPENDING_CAP_USD, spentLine } from "./spending.js";

describe("design-search spending guard", () => {
  it("prices input and output at the token report's rates", () => {
    assert.equal(priceUsd("claude-sonnet-5-5", 1000, 100), 1500 * INPUT_USD_PER_TOKEN["sonnet"]!);
    assert.throws(() => priceUsd("claude-newmodel-1", 1, 1), /no price for model/);
  });

  it("prints the estimate first, proceeds under the cap, and refuses above it without --over-cap", () => {
    const lines: string[] = [];
    guardSpend("probe", 1.5, false, (l) => lines.push(l));
    assert.deepEqual(lines, ["probe: estimated $1.50 (cap $100.00)"]);
    lines.length = 0;
    assert.throws(() => guardSpend("probe", SPENDING_CAP_USD + 1, false, (l) => lines.push(l)), OverCapError);
    assert.equal(lines.length, 1);
    guardSpend("probe", SPENDING_CAP_USD + 1, true, (l) => lines.push(l));
    assert.match(lines.at(-1)!, /--over-cap/);
    assert.equal(spentLine("probe", 1.5, 1.25), "probe: spent $1.25, estimated $1.50");
  });
});
