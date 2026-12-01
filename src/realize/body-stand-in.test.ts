/** The stand-in words (body-stand-in.ts): the word on `/b/`, its clause after the body, and the checks on them. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { standInWords } from "./body-stand-in.js";
import { Unrealized } from "./gaps.js";
import type { MeaningReading, MeaningTerm } from "./meaning.js";

const inner = { id: "r2" } as unknown as MeaningReading;
const view = { links: [{ kind: "standIn", key: "standIn:1", to: "r2", values: { gloss: "that" } }] } as unknown as MeaningReading;
const clause = { kind: "clause", reading: inner } as unknown as MeaningTerm;

describe("standInWords", () => {
  it("writes the stand-in word on /b/ and keeps its clause for after the body", () => {
    const words = standInWords(view, () => "clause");
    assert.equal(words.phrase(clause, "b"), "b-that");
    assert.deepEqual(words.trailing, ["clause"]);
    words.check(["z-dog", "b-that"]);
    assert.throws(() => words.check(["b-that", "z-dog"]), Unrealized);
  });

  it("leaves other phrases to the caller", () => {
    const words = standInWords(view, () => "clause");
    assert.equal(words.phrase(clause, "z"), undefined);
    assert.equal(words.phrase({ kind: "thing" } as unknown as MeaningTerm, "b"), undefined);
    assert.throws(() => words.skipUnwritten(), Unrealized);
  });
});
