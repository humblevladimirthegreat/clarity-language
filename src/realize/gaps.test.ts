/**
 * Where a gap was raised (docs/meta/realizer.md#round-trip): `gapSite` names the first `src/realize/` frames of the
 * `Unrealized` behind a gap, past the helpers that only pass a part on, and `keepError` keeps that error out of sight.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { gapSite, keepError, Unrealized } from "./gaps.js";

/** A stub call chain: `outer` passes through `term` to `decide`, which throws. */
function decide(): never {
  throw new Unrealized("noRule", "a stub part");
}
function term(): never {
  return decide();
}
function outer(): never {
  return term();
}

function thrown(write: () => unknown): Error {
  try {
    write();
  } catch (error) {
    return error as Error;
  }
  throw new Error("nothing thrown");
}

describe("gapSite", () => {
  it("names the frame that threw, then its callers, past term", () => {
    const site = gapSite(thrown(outer));
    assert.match(site ?? "", /^at decide \(gaps\.test\.ts:\d+\) < outer \(gaps\.test\.ts:\d+\)/);
    assert.doesNotMatch(site ?? "", /\bterm \(/);
  });

  it("skips gaps.ts, term, attempt, noRule and later closures, and keeps three frames", () => {
    const stack = [
      "Error: a calendar date or a special value",
      "    at new Unrealized (/w/src/realize/gaps.ts:12:5)",
      "    at noRule (/w/src/realize/numbers.ts:10:47)",
      "    at fromStem (/w/src/realize/numbers.ts:37:72)",
      "    at term (/w/src/realize/terms.ts:40:10)",
      "    at attempt (/w/src/realize/gaps.ts:40:12)",
      "    at /w/src/realize/terms.ts:245:20",
      "    at Array.map (<anonymous>)",
      "    at numberTermLeaf (file:///w/src/realize/numbers.ts:125:3)",
      "    at Object.claimGloss (/w/src/realize/claim.ts:9:1)",
      "    at realize (/w/src/realize/realize.ts:51:12)",
    ].join("\n");
    const error = Object.assign(new Error("x"), { stack });
    assert.equal(gapSite(error), "at fromStem (numbers.ts:37) < numberTermLeaf (numbers.ts:125) < claimGloss (claim.ts:9)");
  });

  it("keeps a closure that threw itself", () => {
    const stack = ["Error: x", "    at /w/src/realize/terms.ts:183:36", "    at adjective (/w/src/realize/terms.ts:250:3)"].join("\n");
    assert.equal(gapSite(Object.assign(new Error("x"), { stack })), "at <anonymous> (terms.ts:183) < adjective (terms.ts:250)");
  });

  it("is undefined with no src/realize/ frame", () => {
    const stack = ["Error: x", "    at run (/w/scripts/realize.ts:4:1)", "    at node:internal/main:1:1"].join("\n");
    assert.equal(gapSite(Object.assign(new Error("x"), { stack })), undefined);
  });
});

describe("keepError", () => {
  it("keeps the error where JSON and deep equality do not see it", () => {
    const error = new Unrealized("noRule", "a stub part");
    const gap = keepError({ kind: "noRule" as const, key: "claim", detail: "claim: a stub part" }, error);
    assert.equal(gap.error, error);
    assert.deepEqual(gap, { kind: "noRule", key: "claim", detail: "claim: a stub part" });
    assert.equal(JSON.stringify(gap), '{"kind":"noRule","key":"claim","detail":"claim: a stub part"}');
  });
});
