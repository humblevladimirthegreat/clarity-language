/** The plain-adverb detail entry (details-adverb.ts): an `/h/` word or an adverb number, before the verb. */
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
import { adverbDetail, loneDegree } from "./details-adverb.js";

describe("adverbDetail", () => {
  it("writes an /h/ word before the verb", () => {
    const placed = out();
    assert.equal(adverbDetail(detail("adverb", "unit:adverb", { gloss: "fast" }), placed, context()), true);
    assert.deepEqual(placed.before, ["h-fast"]);
  });
  it("has no rule for another degree key", () => {
    assert.equal(adverbDetail(detail("degree", "slot:nextDescriber"), out(), context()), false);
  });
});

describe("adverbDetail: a number with a hosted unit", () => {
  it("writes the number's /h/ leaf with the unit as its bl- word (say-amounts.md#per-unit)", () => {
    const placed = out();
    assert.equal(adverbDetail(detail("adverb", "lexReading:number", { ending: "concrete", number: "-1" }, HOSTED), placed, context()), true);
    assert.deepEqual(placed.before, ["[h-divided-by-one | bl-x]"]);
  });
});

describe("loneDegree", () => {
  it("writes a /w/ word a reply says alone, before the verb's place", () => {
    const placed = out();
    assert.equal(loneDegree(detail("degree", "slot:nextDescriber"), placed, { ...context(), degree: () => "w-very" }), true);
    assert.deepEqual(placed.before, ["w-very"]);
  });
});
