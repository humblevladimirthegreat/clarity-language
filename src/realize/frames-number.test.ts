/** A number on `/th/` (frames-number.ts): its stance word, from the number and ending the view keeps. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { MeaningFrame } from "./meaning.js";
import { numberStanceGloss } from "./frames-number.js";
import { ab } from "../ageben-marks.js";

const frame = (values: Record<string, string>): MeaningFrame => ({ family: "stance", key: "lexReading:number:stance", values, member: "number" });

describe("numberStanceGloss", () => {
  it("writes a digitless number by what it says on its ending's suffix, a marked one with an exponent as the glosser does, a rank as a hand, a count as a likelihood and a negative label by its digits, as the glosser labels them", () => {
    const cases: [Record<string, string>, string][] = [
      [{ ending: "concrete", number: "-e-" }, "th-virtually"],
      [{ ending: "abstract", number: "-e-" }, "th-virtually.about"],
      [{ ending: "concrete", number: "+-0e", marker: "+-" }, "th-+--0e"],
      [{ ending: "concrete", number: "_-0e", marker: "_-" }, "th-_--0e"],
      [{ ending: "concrete", number: "#2" }, "th-2nd-hand"],
      [{ ending: "concrete", number: "+70" }, "th-70-percent-likely"],
      [{ ending: "concrete", number: "+0" }, "th-0-percent-likely"],
      [{ ending: "concrete", number: "_-2", marker: "_-" }, "th-negative-label-2"],
      [{ ending: "resume", number: "#2", marker: "#" }, "th-2nd-hand.again"],
    ];
    assert.deepEqual(cases.map(([values]) => numberStanceGloss(frame(values))), cases.map(([, out]) => out));
  });
  it(ab("writes a digitless number on -r as the blank when asked, else as the unnamed value", "-r"), () => {
    const onR = frame({ ending: "resume", number: "#", marker: "#" });
    assert.deepEqual([numberStanceGloss(onR, true), numberStanceGloss(onR)], ["th-which-place", "th-some-place"]);
  });
  it("is a gap with no number in the view", () => {
    assert.throws(() => numberStanceGloss(frame({ ending: "concrete" })), /no number in the view/);
  });
});
