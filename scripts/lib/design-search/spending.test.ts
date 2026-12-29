import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { loadModels } from "../models/registry.js";
import { INPUT_USD_PER_TOKEN } from "../../../.runner/node_modules/story-runner/src/exports/spend.ts";
import { callTokens, CostUnknownError, estimateCallUsd, guardSpend, helperUsd, logCall, OverCapError, SPENDING_CAP_USD, spentLine } from "./spending.js";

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

  it("prices a tier as its concrete id, and refuses before any call a model whose cost would be unknown", () => {
    const calls = [{ promptChars: 4000, output: 100 }];
    const isolated = { env: {}, dotenv: {} };
    assert.equal(estimateCallUsd("standard", calls, isolated), estimateCallUsd("claude-sonnet-5-5", calls, isolated));
    assert.equal(estimateCallUsd("sonnet", calls, isolated), estimateCallUsd("claude-sonnet-5-5", calls, isolated));
    const file = loadModels();
    file.aliases["unpriced"] = { provider: "lm-studio", id: "some-model", price: null };
    file.aliases["free"] = { provider: "lm-studio", id: "some-model", price: { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 } };
    assert.throws(() => estimateCallUsd("unpriced", calls, { ...isolated, file }), (e: Error) => e instanceof CostUnknownError && /model unpriced/.test(e.message));
    assert.ok(Math.abs(estimateCallUsd("free", calls, { ...isolated, file }) - helperUsd(4000)) < 1e-12);
  });

  it("estimates the logged fixtures at no less than they spent", () => {
    // The 2026-12-20 fixture: 5 calls of 6,373 prompt characters and 260 output tokens guessed, $0.0911 spent.
    assert.ok(estimateCallUsd("standard", Array.from({ length: 5 }, () => ({ promptChars: 6373, output: 260 }))) >= 0.0911);
    // The 2026-12-21 fixture: 5 calls of 62,764 prompt characters and 1,000 output tokens guessed, $0.5921 spent.
    assert.ok(estimateCallUsd("standard", Array.from({ length: 5 }, () => ({ promptChars: 62764, output: 1000 }))) >= 0.5921);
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
    const reply = { text: "", model: "claude-sonnet-5-5", models: ["claude-sonnet-5-5", "claude-haiku-5-5"], cost: 0.01, tokens: { input: 903, cacheRead: 0, cacheWrite: 900, output: 40 }, usage, turns: 2 };
    logCall("probe", { input: 800, output: 30 }, reply, 1, file);
    logCall("probe", { input: 800, output: 30 }, reply, 2, file);
    const lines = readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l));
    assert.deepEqual(lines.map((l) => l.attempt), [1, 2]);
    assert.deepEqual(lines[0].usage, usage);
    assert.equal(lines[0].turns, 2);
    assert.equal(lines[0].model, "claude-sonnet-5-5,claude-haiku-5-5");
    const { models: _, ...single } = reply;
    logCall("probe", { input: 800, output: 30 }, single, 1, file);
    assert.equal(JSON.parse(readFileSync(file, "utf8").trim().split("\n").at(-1)!).model, "claude-sonnet-5-5");
    assert.deepEqual(lines[0].estimate, { input: 800, output: 30 });
  });
});
