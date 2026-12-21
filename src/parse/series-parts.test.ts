import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { jobOfParts, PARTS_SETS, partsOf } from "./series-parts.js";
import { membersByJob, defaultFormInventory } from "../forms/inventory.js";

describe("the parts of the whole-spelled join words", () => {
  it("names parts for every member of each set, and finds each member back by its parts", () => {
    for (const set of PARTS_SETS) {
      for (const job of Object.keys(membersByJob(defaultFormInventory(), set))) {
        const parts = partsOf(set, job);
        assert.ok(parts, `${set}.${job} has parts`);
        assert.deepEqual(jobOfParts([set], parts.series, parts.ending), { set, job }, `${set}.${job}'s parts name no other member`);
      }
    }
  });

  it("gives no two act, stance or polar words the same parts", () => {
    const acts = ["closed.turn", "closed.stance", "closed.polar"] as const;
    const seen = new Map<string, string>();
    for (const set of acts) {
      for (const job of Object.keys(membersByJob(defaultFormInventory(), set))) {
        const { series, ending } = partsOf(set, job)!;
        const key = `${series} ${ending}`;
        assert.equal(seen.get(key), undefined, `${set}.${job} shares its parts with ${seen.get(key)}`);
        seen.set(key, `${set}.${job}`);
      }
    }
  });
});
