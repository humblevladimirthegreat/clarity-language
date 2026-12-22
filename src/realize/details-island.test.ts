/** Scope islands (details-island.ts): `SCOPE[…]`, its `/h/` binders first, then its one phrase, before the verb. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultFormInventory } from "../forms/inventory.js";

import type { MeaningDetail, MeaningReading, MeaningTerm } from "./meaning.js";
import type { DetailContext, PlacedDetails } from "./details.js";
import { islandDetail } from "./details-island.js";
import { Unrealized } from "./gaps.js";
import { frontLeaf } from "../parse/leaf-front.js";

const DOG = { kind: "thing", stem: [], named: false, values: { ending: "l" }, details: [] } as MeaningTerm;
const out = (): PlacedDetails => ({ lead: [], before: [], after: [], attached: new Map(), hinges: [], named: new Set() });
const context = (): DetailContext => ({
  phrase: (_term, part, ending) => frontLeaf(part, `dog.${ending ?? "?"}`),
  degree: () => "w-very",
  endingOf: () => undefined,
  landmark: () => "bl-x",
  adverb: (detail) => `h-${detail.values["root"]}`,
  extraNouns: [],
  inventory: defaultFormInventory(),
});
const ADVERB: MeaningDetail = { kind: "adverb", key: "unit:adverb", values: { ending: "m", root: "possibility" } };
const island = (claim: Partial<MeaningReading["claim"]>, frames: MeaningReading["frames"] = []): MeaningDetail => ({
  kind: "island",
  key: "unit:island",
  values: {},
  content: [{ id: "t/i1", frames, order: [], unordered: [], claim: { roles: {}, predicate: [], details: [], ...claim }, links: [] }],
});
const NEW_DOG = { family: "binder", key: "slot:newMember", values: { ending: "l" }, hosted: DOG } as MeaningReading["frames"][number];

describe("islandDetail", () => {
  it("writes the binder first, then the phrase on its new-member ending, before the verb (scope-islands.md#scope-islands)", () => {
    const placed = out();
    assert.equal(islandDetail(island({ roles: { subject: DOG }, details: [ADVERB] }, [NEW_DOG]), placed, context()), true);
    assert.deepEqual(placed.before, ["SCOPE[h-possibility | z-dog.l]"]);
  });
  it("has no rule for an island with no /h/ binder or two phrases", () => {
    assert.throws(() => islandDetail(island({ roles: { subject: DOG } }), out(), context()), Unrealized);
    assert.throws(() => islandDetail(island({ roles: { subject: DOG, extraNoun: DOG }, details: [ADVERB] }), out(), context()), Unrealized);
  });
  it("leaves any other detail to its own entry", () => {
    assert.equal(islandDetail({ kind: "island", key: "unit:adverb", values: {} }, out(), context()), false);
  });
});
