import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { INPUT_USD_PER_TOKEN } from "../token-report-story.js";
import { callTokens, estimateCallUsd, guardSpend, helperUsd, logCall, OverCapError, SPENDING_CAP_USD, spentLine } from "./spending.js";

describe("design-search spending guard", () => {
  it("prices a call's input as a 1 h cache write and its output at its weight, at the token report's rates", () => {
    const { input } = callTokens(4000, 100);
    const price = INPUT_USD_PER_TOKEN["sonnet"]!;
    const one = estimateCallUsd("claude-sonnet-5-5", [{ promptChars: 4000, output: 100 }]);
    assert.ok(Math.abs(one - ((2 * input + 5 * 100) * price + helperUsd(4000))) < 1e-12);
    assert.ok(helperUsd(62764) > helperUsd(6373));
    assert.ok(Math.abs(estimateCallUsd("claude-sonnet-5-5", [{ promptChars: 4000, output: 100 }, { promptChars: 4000, output: 100 }]) - 2 * one) < 1e-12);
    assert.throws(() => estimateCallUsd("claude-newmodel-1", [{ promptChars: 1, output: 1 }]), /no price for model/);
  });

  it("estimates the logged fixtures at no less than they spent", () => {
    // The 2026-12-20 fixture: 5 calls of 6,373 prompt characters and 260 output tokens guessed, $0.0911 spent.
    assert.ok(estimateCallUsd("claude-sonnet-5-5", Array.from({ length: 5 }, () => ({ promptChars: 6373, output: 260 }))) >= 0.0911);
    // The 2026-12-21 fixture: 5 calls of 62,764 prompt characters and 1,000 output tokens guessed, $0.5921 spent.
    assert.ok(estimateCallUsd("claude-sonnet-5-5", Array.from({ length: 5 }, () => ({ promptChars: 62764, output: 1000 }))) >= 0.5921);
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

  it("logs one JSON line per attempt with the raw usage, the turns and the estimate", () => {
    const file = join(mkdtempSync(join(tmpdir(), "calls-")), "calls.jsonl");
    const usage = { input_tokens: 3, cache_creation: { ephemeral_1h_input_tokens: 900 }, output_tokens: 40 };
    const reply = { text: "", models: ["claude-sonnet-5-5"], cost: 0.01, tokens: { input: 903, output: 40 }, usage, turns: 2 };
    logCall("probe", { input: 800, output: 30 }, reply, 1, file);
    logCall("probe", { input: 800, output: 30 }, reply, 2, file);
    const lines = readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l));
    assert.deepEqual(lines.map((l) => l.attempt), [1, 2]);
    assert.deepEqual(lines[0].usage, usage);
    assert.equal(lines[0].turns, 2);
    assert.equal(lines[0].model, "claude-sonnet-5-5");
    assert.deepEqual(lines[0].estimate, { input: 800, output: 30 });
  });
});
