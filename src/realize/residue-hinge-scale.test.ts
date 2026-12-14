/**
 * Residue rules of the realizer, each checked on a sentence that reads back as written: a hinge word cited with no
 * condition (frames-hinge.ts), a join's binder handed on to a later clause-join member (frames-binder.ts
 * `reachesOver`), a scale word with the difference it hosts (terms-list.ts) and a zero likelihood (frames-number.ts).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project, type MeaningFrame } from "./meaning.js";
import { hingeGloss, isHinge } from "./frames-hinge.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized alone: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("residue: hinges, handed-on binders, scale words, stance numbers", () => {
  it("writes a hinge cited with no condition bare", () => {
    const hinge = (gloss: string): MeaningFrame => ({ family: "hinge", key: "overlay:clause_hinge:th", values: { gloss, ending: "m" } });
    assert.equal(isHinge(hinge("if")), true);
    assert.equal(hingeGloss(hinge("if"), tables), "th-if");
  });
  it("writes a universal's binder once, in the clause-join member that holds its list", () => {
    assert.deepEqual(realized("zual gwozeduyol veduyol xam zazozon gwozeduyol."), ["zual gwozeduyol veduyol xam zazozon gwozeduyol."]);
  });
  it("writes the difference a scale word hosts as the bl- word right after it", () => {
    assert.deepEqual(realized("zogozelx zodozelx zol gral blragel vuzuvem."), ["zogozelx zodozelx zol gral blragel vuzuvem."]);
  });
  it("writes a zero likelihood as a count", () => {
    assert.deepEqual(realized("zodozel thramol vowurol."), ["zodozel thramol vowurol."]);
  });
});
