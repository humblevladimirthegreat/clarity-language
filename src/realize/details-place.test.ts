/** The place detail entry (details-place.ts): a locative relation before the verb, or an extra-noun hook, buffered. */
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
import { placeDetail } from "./details-place.js";
import { ROLE, VOWEL } from "../grammar/jobs.generated.js";
import { hookVowelsText } from "../forms/hook-members.js";
import { frontLeaf } from "../forms/leaf-front.js";
import { ab } from "../ageben-marks.js";

describe("placeDetail", () => {
  it("writes a locative relation before the verb", () => {
    const placed = out();
    assert.equal(placeDetail(detail("place", "overlay:locative:adverb", { gloss: "in" }, HOSTED), placed, context()), true);
    assert.deepEqual(placed.before, ["[h-in | bl-x]"]);
  });
  it("buffers an extra-noun hook, keeping a from-to pair in one bracket", () => {
    const placed = out();
    const ctx = context();
    assert.equal(placeDetail(detail("place", "hookJob:extraNoun", { series: hookVowelsText(VOWEL.close), ending: "concrete" }, HOSTED), placed, ctx), true);
    assert.equal(placeDetail(detail("place", "hookJob:extraNoun", { series: hookVowelsText(VOWEL.backFront), ending: "concrete", fromTo: "1" }, HOSTED), placed, ctx), true);
    assert.deepEqual(ctx.extraNouns, [["[from | bl-x | toward | bl-x]"]]);
    assert.deepEqual(placed.before, []);
  });
  it(ab("attaches a titled hook on -n to the unit its titleLeft names (proper-names.md#titled-phrases)", "-n"), () => {
    const placed = out();
    assert.equal(placeDetail(detail("place", "hookJob:extraNoun", { series: hookVowelsText(VOWEL.openBack), ending: "named", titleLeft: "object" }, HOSTED), placed, context()), true);
    assert.deepEqual([[...placed.attached], [...placed.named]], [[[ROLE.object, ["using", "bl-x"]]], [ROLE.object]]);
  });
  it(ab("writes a titled hook on -n with nothing before it as its own label, buffered as any extra noun", "-n"), () => {
    const placed = out();
    const ctx = context();
    assert.equal(placeDetail(detail("place", "hookJob:extraNoun", { series: hookVowelsText(VOWEL.openBack), ending: "named" }, HOSTED), placed, ctx), true);
    assert.deepEqual([ctx.extraNouns, placed.attached.size], [[["[using.named | bl-x]"]], 0]);
  });
  it("puts a hook on the left on the last extra noun's landmark, and throws with no extra noun before it", () => {
    const ctx = context();
    assert.equal(placeDetail(detail("place", "hookJob:extraNoun", { series: hookVowelsText(VOWEL.openFront), ending: "concrete" }, HOSTED), out(), ctx), true);
    assert.equal(placeDetail(detail("place", "hookJob:extraNoun", { series: hookVowelsText(VOWEL.backFront), ending: "concrete", onLeft: "true" }, HOSTED), out(), ctx), true);
    assert.deepEqual(ctx.extraNouns, [["[on | [bl-x | [toward | bl-x]]]"]]);
    assert.throws(() => placeDetail(detail("place", "hookJob:extraNoun", { series: hookVowelsText(VOWEL.backFront), ending: "concrete", onLeft: "true" }, HOSTED), out(), context()), /no extra noun before it/);
  });
  // code-layout.md#fail-loudly: a same-role word keeps its ending's suffix, and one on an ending with none is a gap.
  it("suffixes a same-role hook by its ending, and throws on an unexpected ending", () => {
    const ctx = context();
    assert.equal(placeDetail(detail("place", "hookJob:extraNoun", { gloss: "near", ending: "abstract" }, HOSTED), out(), ctx), true);
    assert.deepEqual(ctx.extraNouns, [["[near.open | bl-x]"]]);
    assert.throws(() => placeDetail(detail("place", "hookJob:extraNoun", { gloss: "near", ending: "resume" }, HOSTED), out(), context()), ab(/a same-role word near on -r/, "-r"));
  });
});
