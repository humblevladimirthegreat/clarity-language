/** The range and in-clause hook detail entry (details-range.ts): the hook and its phrase, after its part. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import type { DetailContext, PlacedDetails } from "./details.js";

const HOSTED = { kind: "thing", stem: [], named: false, values: {}, details: [] } as MeaningTerm;
const out = (): PlacedDetails => ({ lead: [], before: [], after: [], attached: new Map(), hinges: [], named: new Set() });
const context = (): DetailContext => ({
  phrase: (_term, part) => frontLeaf(part, "x"),
  degree: () => "w-very",
  endingOf: () => undefined,
  landmark: () => "bl-x",
  adverb: (detail) => `h-${detail.values["gloss"] ?? "?"}`,
  extraNouns: [],
});
const detail = (kind: string, key: string, values: Record<string, string> = {}, hosted?: MeaningTerm): MeaningDetail => ({ kind, key, values, hosted });
import { rangeDetail } from "./details-range.js";
import { ROLE, VOWEL } from "../grammar/jobs.generated.js";
import { hookVowelsText } from "../forms/hook-members.js";
import { frontLeaf } from "../forms/leaf-front.js";
import { ab } from "../ageben-marks.js";

describe("rangeDetail", () => {
  it("attaches a span hook and its phrase after the part", () => {
    const placed = out();
    assert.equal(rangeDetail(detail("range", "hookJob:span", { series: hookVowelsText(VOWEL.backFront), ending: "concrete", part: "subject" }, HOSTED), placed, context()), true);
    assert.deepEqual(placed.attached.get(ROLE.subject), ["through", "z-x"]);
  });
  it("writes a span hook with no second end right before the predicate, with the adverbs before the verb", () => {
    const placed = out();
    assert.equal(rangeDetail(detail("range", "hookJob:span", { series: hookVowelsText(VOWEL.openBack), ending: "concrete" }), placed, context()), true);
    assert.deepEqual([placed.before, [...placed.attached]], [["taking-turns"], []]);
  });
  it(ab("names the whole verbless clause from its titled part for a span hook on -n with no second end", "-n"), () => {
    // `zazozon gadamul aon guzemel` (hooks.md#rather): `NAME[[z-Azozon | g-tired] | taking-turns | g-sleepy]`.
    const placed = out();
    assert.equal(rangeDetail(detail("range", "hookJob:span", { series: hookVowelsText(VOWEL.openBack), ending: "named", titleLeft: "subject" }), placed, context()), true);
    assert.deepEqual([placed.before, placed.clauseName, [...placed.named]], [["taking-turns"], ROLE.subject, []]);
    assert.throws(() => rangeDetail(detail("range", "hookJob:span", { series: hookVowelsText(VOWEL.openBack), ending: "named" }), out(), context()), /no titled part/);
  });
  it(ab("makes the phrase a name for a same-role hook on -n", "-n"), () => {
    const placed = out();
    assert.equal(rangeDetail(detail("hook", "hookJob:clause", { series: hookVowelsText(VOWEL.open), ending: "named", part: "object" }, HOSTED), placed, context()), true);
    assert.deepEqual([[...placed.attached], [...placed.named]], [[[ROLE.object, ["including", "d-x"]]], [ROLE.object]]);
  });
  it(ab("makes the range a name for a range hook on -n", "-n"), () => {
    const placed = out();
    assert.equal(rangeDetail(detail("range", "hookJob:span", { series: hookVowelsText(VOWEL.backFront), ending: "named", part: "subject" }, HOSTED), placed, context()), true);
    assert.deepEqual([[...placed.attached], [...placed.named]], [[[ROLE.subject, ["through", "z-x"]]], [ROLE.subject]]);
  });
  it("names an in-clause hook by its column and ending", () => {
    const placed = out();
    assert.equal(rangeDetail(detail("hook", "hookJob:clause", { series: hookVowelsText(VOWEL.back), ending: "concrete", part: "subject" }, HOSTED), placed, context()), true);
    assert.deepEqual(placed.attached.get(ROLE.subject), ["rather", "z-x"]);
  });
  it("has no rule for another range key", () => {
    assert.equal(rangeDetail(detail("range", "reading:fromTo"), out(), context()), false);
  });
});
