import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkReachability, type Model, type ModelState } from "./reachability.js";

describe("checkReachability", () => {
  it("finds a dead end", () => {
    const whenWhole = (post: ModelState) => (from: ModelState) => (from["key"] === "whole" ? { ...from, ...post } : undefined);
    const model: Model<ModelState> = {
      start: { key: "whole" },
      actions: [
        { name: "burn the key", next: whenWhole({ key: "ash" }) },
        { name: "open the door", next: whenWhole({ door: "open" }) },
      ],
      facts: (state) => state,
      goal: { door: "open" },
    };
    assert.deepEqual(checkReachability(model), { states: 4, goalFromStart: true, deadEnds: [{ key: "ash" }] });
  });
});
