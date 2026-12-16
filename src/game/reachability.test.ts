import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { QUESTS } from "./quests.js";
import { checkReachability, type QuestModel } from "./reachability.js";

describe("checkReachability", () => {
  it("finds every quest's goal reachable from every reachable state", () => {
    for (const quest of QUESTS) {
      const { goalFromStart, deadEnds } = checkReachability(quest.model);
      assert.deepEqual({ goalFromStart, deadEnds }, { goalFromStart: true, deadEnds: [] }, quest.id);
    }
  });

  it("finds a dead end", () => {
    const model: QuestModel = {
      start: { key: "whole" },
      actions: [
        { name: "burn the key", pre: { key: "whole" }, post: { key: "ash" } },
        { name: "open the door", pre: { key: "whole" }, post: { door: "open" } },
      ],
      goal: { door: "open" },
    };
    assert.deepEqual(checkReachability(model), { states: 4, goalFromStart: true, deadEnds: [{ key: "ash" }] });
  });
});
