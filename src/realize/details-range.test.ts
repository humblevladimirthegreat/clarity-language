/** The range and in-clause hook detail entry (details-range.ts): the hook and its phrase, after its part. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import type { DetailContext, PlacedDetails } from "./details.js";

const HOSTED = { kind: "thing", stem: [], named: false, values: {}, details: [] } as MeaningTerm;
const out = (): PlacedDetails => ({ lead: [], before: [], after: [], attached: new Map(), hinges: [], named: new Set() });
const context = (): DetailContext => ({
  phrase: (_term, part) => `${part}-x`,
  degree: () => "w-very",
  endingOf: () => undefined,
  landmark: () => "bl-x",
  adverb: (detail) => `h-${detail.values["gloss"] ?? "?"}`,
  extraNouns: [],
});
const detail = (kind: string, key: string, values: Record<string, string> = {}, hosted?: MeaningTerm): MeaningDetail => ({ kind, key, values, hosted });
import { rangeDetail } from "./details-range.js";

describe("rangeDetail", () => {
  it("attaches a span hook and its phrase after the part", () => {
    const placed = out();
    assert.equal(rangeDetail(detail("range", "hookJob:span", { series: "oe", ending: "l", part: "z" }, HOSTED), placed, context()), true);
    assert.deepEqual(placed.attached.get("z"), ["through", "z-x"]);
  });
  it("makes the phrase a name for a same-role hook on -n", () => {
    const placed = out();
    assert.equal(rangeDetail(detail("hook", "hookJob:clause", { series: "a", ending: "n", part: "d" }, HOSTED), placed, context()), true);
    assert.deepEqual([[...placed.attached], [...placed.named]], [[["d", ["including", "d-x"]]], ["d"]]);
  });
  it("makes the range a name for a range hook on -n", () => {
    const placed = out();
    assert.equal(rangeDetail(detail("range", "hookJob:span", { series: "oe", ending: "n", part: "z" }, HOSTED), placed, context()), true);
    assert.deepEqual([[...placed.attached], [...placed.named]], [[["z", ["through", "z-x"]]], ["z"]]);
  });
  it("has no rule for another range key", () => {
    assert.equal(rangeDetail(detail("range", "reading:fromTo"), out(), context()), false);
  });
});
