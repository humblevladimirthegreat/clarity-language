import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { inventoryMovedBy } from "../../../src/forms/moved-inventory.js";
import { defaultFormInventory, type FormInventory } from "../../../src/forms/inventory.js";
import { asSetForms } from "../../../src/forms/spelling.js";
import { FORM_TABLES, formsByJob } from "../../../src/forms/tables.js";
import type { FormTable } from "../../../src/grammar/claim-types.js";
import { firstSwap, rowDrivenSets } from "./fixture-design.js";
import { landingEdits, type LandingEdit } from "./landing.js";

const BASE = defaultFormInventory();
const TABLE_NAMES = new Set<string>(FORM_TABLES.map((table) => table.name));

/** The sets as the tree spells them once each edit is written in its file: the member's own form, every reference kept. */
function edited(edits: readonly LandingEdit[]): FormInventory["sets"] {
  const to = new Map(edits.map((e) => [`${e.set}.${e.job}`, e.to]));
  const data = Object.fromEntries(
    Object.entries(BASE.sets).filter(([set]) => !TABLE_NAMES.has(set)).map(([set, forms]) => [set, asSetForms(Object.fromEntries(Object.entries(forms).map(([job, form]) => [job, to.get(`${set}.${job}`) ?? form])))]),
  );
  const tables = new Map<string, FormTable>(FORM_TABLES.map((t) => [t.name, { ...t, members: t.members.map((m) => (to.has(`${t.name}.${m.job}`) ? { job: m.job, form: to.get(`${t.name}.${m.job}`)! } : m)) }]));
  return { ...data, ...Object.fromEntries([...tables.values()].map((t) => [t.name, asSetForms(formsByJob(t, data, tables))])) };
}

describe("landingEdits", () => {
  it("names a traded member's spelling root once, with the members of every set that move with it", () => {
    const edits = landingEdits({ name: "swap", trade: { "parser.JOIN_SERIES": firstSwap(BASE, "parser.JOIN_SERIES").trade["parser.JOIN_SERIES"]! } }, BASE);
    assert.deepEqual([...new Set(edits.map((e) => `${e.file} ${e.set}`))].sort(), ["data/closed-words.csv closed.stance", "data/closed-words.csv closed.turn", "data/lexicon-overlays.csv overlay.joinRelation", "data/lexicon-overlays.csv overlay.listVerb", "src/grammar/forms/join-series.ts parser.JOIN_SERIES"]);
    assert.equal(edits.filter((e) => e.set === "parser.JOIN_SERIES").length, 2);
    // An act word on a traded series is spelled whole in its data file, so it has an edit of its own.
    assert.ok(edits.some((e) => e.set === "closed.turn" && e.job === "statement"));
    assert.ok(edits.some((e) => e.moves.some((ref) => ref.startsWith("parser.STAND_IN_CONSTRUCTIONS."))));
  });

  it("gives, for each set the search can build on, edits that alone spell the tree as the candidate does", () => {
    for (const set of rowDrivenSets()) {
      const { trade, moves } = firstSwap(BASE, set);
      const after = inventoryMovedBy(BASE, new Map([[set, moves]]), "swap");
      assert.deepEqual(edited(landingEdits({ name: "swap", trade }, BASE)), after.sets, set);
    }
  });
});
