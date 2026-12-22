/** The hosted-relation detail entry (details-relation.ts): `h-GLOSS` and its landmark, before the verb. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultFormInventory } from "../forms/inventory.js";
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
  inventory: defaultFormInventory(),
});
const detail = (kind: string, key: string, values: Record<string, string> = {}, hosted?: MeaningTerm): MeaningDetail => ({ kind, key, values, hosted });
import { relationDetail } from "./details-relation.js";

describe("relationDetail", () => {
  it("writes the relation word and its landmark before the verb", () => {
    const placed = out();
    assert.equal(relationDetail(detail("relation", "overlay:of_relation:adverb", { gloss: "of" }, HOSTED), placed, context()), true);
    assert.deepEqual(placed.before, ["[h-of | bl-x]"]);
  });
  it("writes a join-relation with no partner as its /h/ word alone (join-relations.md)", () => {
    const placed = out();
    assert.equal(relationDetail(detail("relation", "lexReading:joinRelation", { job: "include" }), placed, context()), true);
    assert.deepEqual(placed.before, ["h-including"]);
  });
  it("writes the genitive of a lone om + bl- reply as its hook and landmark, where an extra noun goes", () => {
    const placed = out();
    assert.equal(relationDetail(detail("relation", "hookJob:genitive", { series: "o", ending: "abstract" }, HOSTED), placed, context()), true);
    assert.deepEqual(placed.after, ["[used-by | bl-x]"]);
  });
  it("has no rule for a /g/ relation", () => {
    assert.equal(relationDetail(detail("relation", "overlay:of_relation:adjective", { gloss: "of" }, HOSTED), out(), context()), false);
  });
});
