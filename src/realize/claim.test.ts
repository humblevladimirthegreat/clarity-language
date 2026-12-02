/**
 * The realizer on a verbless clause of one noun and its `/ɡ/` predicate (claim.ts): the noun and the predicate are one
 * package, as the parse gloss brackets them, whenever other words share the sentence or the clause is a dependent one
 * (predication.md#property-is-adj).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/index.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: a lone noun and its /ɡ/ predicate", () => {
  it("spells the bare clause, after act words too, and a noun with its own /ɡ/ words (predication.md#property-is-adj)", () => {
    for (const text of ["zazozon guzemel.", "zodozel gonumul gelazem.", "yel zodozel gelazem."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });

  it("spells the package with words after it (predication.md#property-is-adj)", () => {
    for (const text of ["zazozon guzemel hwuzel.", "zodozel gonumul gelazem hwuzel.", "zazozon guzemel thahum blarl zalazun vowurol."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });

  it("spells the package as a dependent clause (dependents.md#dependent-clauses)", () => {
    for (const text of ["zalazun vowurol thahum blarl zazozon guzemel.", "zual gogozel vezuvel thewom thohem blarl zogozer guzemel."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });

  it("keeps a universal's restriction package closed, the predicate after it (universals-domains.md)", () => {
    for (const text of ["zual gavulul gohamul.", "zuan gedozel gedozem.", "zual geyel gwozeduyol thewum blarl zeyer veduyol."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });
});

describe("realizer: a predicate whose degree word is the blank", () => {
  it("writes it first, as a blank predicate (questions.md#fill-ask, digitless-exponents.md)", () => {
    assert.deepEqual(realized("yel wrar gelazem zodozel."), ["yel wrar gelazem zodozel."]);
  });
});
