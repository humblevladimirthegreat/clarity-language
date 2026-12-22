/** The likeness detail entry and relation words (details-likeness.ts): `h-like` and its landmark, before the verb. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultFormInventory } from "../forms/inventory.js";
import type { MeaningDetail, MeaningTerm } from "./meaning.js";
import type { DetailContext, PlacedDetails } from "./details.js";
import { likenessDetail, relationWord } from "./details-likeness.js";
import { ROLE } from "../parse/role-jobs.js";
import { frontLeaf } from "../parse/leaf-front.js";

const HOSTED = { kind: "thing", stem: [], named: false, values: {}, details: [] } as MeaningTerm;
const out = (): PlacedDetails => ({ lead: [], before: [], after: [], attached: new Map(), hinges: [], named: new Set() });
const context = (): DetailContext => ({
  phrase: (_term, part) => frontLeaf(part, "x"),
  degree: () => "w-very",
  endingOf: () => undefined,
  landmark: () => "bl-x",
  adverb: () => "h-x",
  extraNouns: [],
  inventory: defaultFormInventory(),
});
const detail = (key: string, values: Record<string, string>, hosted?: MeaningTerm, details?: MeaningDetail[]): MeaningDetail => ({ kind: "likeness", key, values, hosted, details });

describe("likenessDetail", () => {
  it("writes the likeness word and its landmark before the verb", () => {
    const placed = out();
    assert.equal(likenessDetail(detail("overlay:likeness:adverb", { gloss: "like" }, HOSTED), placed, context()), true);
    assert.deepEqual(placed.before, ["[h-like | bl-x]"]);
  });
  it("writes a likeness with no landmark alone, its degree words before it", () => {
    const placed = out();
    likenessDetail(detail("overlay:likeness:adverb", { gloss: "like" }, undefined, [{ kind: "degree", key: "slot:nextDescriber", values: {} }]), placed, context());
    assert.deepEqual(placed.before, ["[w-very | h-like]"]);
  });
  it("writes a likeness whose model is an event last, with the hinges", () => {
    const placed = out();
    likenessDetail(detail("overlay:likeness:adverb", { gloss: "like" }, { kind: "clause" } as MeaningTerm), placed, context());
    assert.deepEqual([placed.before, placed.hinges], [[], ["[h-like | bl-x]"]]);
  });
  it("has no rule for another key", () => {
    assert.equal(likenessDetail(detail("overlay:likeness:adjective", { gloss: "like" }, HOSTED), out(), context()), false);
  });
});

describe("relationWord", () => {
  it("writes a /ɡ/ relation and its landmark", () => {
    assert.equal(relationWord(detail("overlay:of_relation:adjective", { gloss: "part-of" }, HOSTED), ROLE.adjective, context()), "[g-part-of | bl-x]");
  });
  it("throws on a word with a root of its own", () => {
    assert.throws(() => relationWord(detail("overlay:of_relation:adjective", { gloss: "part-of", root: "obo" }), ROLE.adjective, context()));
  });
});
