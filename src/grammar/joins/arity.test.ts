// The arity grid (arity.ts): each cell names a join series and appears once per ending and item count.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isMemberJob, memberText } from "../../parse/set-jobs.js";
import { JOIN_ARITY } from "./arity.js";

describe("JOIN_ARITY", () => {
  it("names only join series, each vowel × ending × item count once", () => {
    const seen = new Set<string>();
    for (const c of JOIN_ARITY) {
      assert.ok(isMemberJob("parser.JOIN_SERIES_CONSTRUCTIONS", c.series), `${c.series} is not a join series`);
      const key = `${c.series} ${c.ending}/${c.items}`;
      assert.ok(!seen.has(key), `${key} twice`);
      seen.add(key);
    }
  });

  it("puts the -r ending on one-vowel joins only", () => {
    for (const c of JOIN_ARITY) if (c.ending === "resume") assert.equal(memberText("parser.JOIN_SERIES_CONSTRUCTIONS", c.series).length, 1, `z${memberText("parser.JOIN_SERIES_CONSTRUCTIONS", c.series)}r`);
  });
});
