import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { treeCost } from "./launch-cost.ts";
import type { Transcript } from "./token-report-parse.ts";

/** A transcript of one API call per model, each billed 1,000 input tokens. */
function transcript(models: string[]): Transcript {
  const lines = models.map((model, i) => JSON.stringify({ type: "assistant", timestamp: "2026-12-19T00:00:00Z", message: { id: `m${i}`, model, usage: { input_tokens: 1000 } } }));
  return { session: "s", sub: false, lines, start: "2026-12-19T00:00:00Z", id: "", desc: "", type: "", parent: null } as Transcript;
}

describe("launch cost", () => {
  it("prices every call it has a price for, and names the models it has none for in place of a cost", () => {
    const priced = treeCost([transcript(["claude-opus-5-5", "claude-haiku-5-5"])]);
    assert.deepEqual([priced["cost_usd"], priced["models"], priced["unpriced_models"]], [0.005, { "claude-opus-5-5": 0.004, "claude-haiku-5-5": 0.001 }, undefined]);
    const unpriced = treeCost([transcript(["claude-opus-5-5", "claude-newmodel-1"])]);
    assert.deepEqual([unpriced["cost_usd"], unpriced["models"], unpriced["unpriced_models"]], [undefined, { "claude-opus-5-5": 0.004 }, ["claude-newmodel-1"]]);
  });
});
