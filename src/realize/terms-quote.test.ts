/** Cites as role terms (terms-quote.ts): the role letter and the quoted sentence in square brackets. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { MeaningReading } from "./meaning.js";
import { citeGloss } from "./terms-quote.js";
import { Unrealized } from "./gaps.js";

const reading = (id: string): MeaningReading => ({ id, frames: [], order: [], unordered: [], claim: { roles: {}, predicate: [], details: [] }, links: [] }) as MeaningReading;
const write = (r: MeaningReading): string => `z-${r.id} | v-sleep`;

describe("citeGloss", () => {
  it("writes the quoted sentence in square brackets after the role letter (spans.md#writing)", () => {
    assert.equal(citeGloss("d", [reading("Alazun")], write), "d-CITE[z-Alazun | v-sleep]");
  });
  it("has no rule for a cite of several sentences", () => {
    assert.throws(() => citeGloss("d", [reading("A"), reading("B")], write), Unrealized);
  });
});
