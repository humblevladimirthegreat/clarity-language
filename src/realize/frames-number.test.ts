/** A number on `/th/` (frames-number.ts): its stance word, from the number and ending the view keeps. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { MeaningFrame } from "./meaning.js";
import { isStanceNumber, numberStanceGloss } from "./frames-number.js";

const frame = (values: Record<string, string>): MeaningFrame => ({ family: "stance", key: "lexReading:number:th", values, member: "number" });

describe("numberStanceGloss", () => {
  it("writes a digitless stance number by what it says, on its ending's suffix", () => {
    assert.equal(numberStanceGloss(frame({ ending: "l", number: "-e-" })), "th-virtually");
    assert.equal(numberStanceGloss(frame({ ending: "m", number: "-e-" })), "th-virtually.about");
    assert.equal(numberStanceGloss(frame({ ending: "l", number: "+e" })), "th-certain");
  });
  it("writes a digitless `+-` / `_-` with an exponent as the glosser does, its marker and exponent", () => {
    assert.equal(numberStanceGloss(frame({ ending: "l", number: "+-0e", marker: "+-" })), "th-+--0e");
    assert.equal(numberStanceGloss(frame({ ending: "l", number: "_-0e", marker: "_-" })), "th-_--0e");
  });
  it("writes a rank as a hand and a count as a likelihood", () => {
    assert.equal(numberStanceGloss(frame({ ending: "l", number: "#2" })), "th-2nd-hand");
    assert.equal(numberStanceGloss(frame({ ending: "l", number: "+70" })), "th-70-percent-likely");
    assert.equal(numberStanceGloss(frame({ ending: "l", number: "+0" })), "th-0-percent-likely");
    assert.throws(() => numberStanceGloss(frame({ ending: "l", number: "#0" })), /a stance number #0/);
  });
  it("is a gap with no number in the view", () => {
    assert.throws(() => numberStanceGloss(frame({ ending: "l" })), /no number in the view/);
  });
  it("knows its key", () => {
    assert.equal(isStanceNumber(frame({})), true);
  });
});
