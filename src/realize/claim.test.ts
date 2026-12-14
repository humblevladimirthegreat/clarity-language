/**
 * The realizer on a verbless clause of one noun and its `/ɡ/` predicate (claim.ts): the noun and the predicate are one
 * package, as the parse gloss brackets them, whenever other words share the sentence or the clause is a dependent one
 * (predication.md#property-is-adj).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Preference } from "../grammar/types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { preferRows, withPreferRows } from "./rows.js";

type PreferSlot = NonNullable<Preference["preferSlot"]>;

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

/** The grammar's prefer rows with the `preferSlot` of each row in `slots` changed. */
function withSlots<T>(slots: Readonly<Record<string, PreferSlot>>, run: () => T): T {
  const rows = preferRows().map((row) => {
    const preferSlot = slots[row.id];
    return preferSlot !== undefined ? { ...row, prefer: { ...row.prefer, preferSlot } } : row;
  });
  return withPreferRows(rows, run);
}

describe("realizer: the body and opening positions its rows name (realizer.md#code)", () => {
  it("places the roles, the verb and the opening words where their rows put them", () => {
    assert.deepEqual(realized("zazozon vezuyol balazun."), ["zazozon vezuyol balazun."]);
    assert.deepEqual(withSlots({ "sentence.unit.vpCoord": "after", "sentence.unit.bCoord": "verb" }, () => realized("zazozon vezuyol balazun.")), ["zazozon balazun vezuyol."]);
    // `forceFrame` (acts.ts) files the act word under the position `sentence.leftEdge.Force` names, and `toneMarked` places
    // each position's words where its row says, so swapping the two rows writes each word where it stood before.
    assert.deepEqual(withSlots({ "sentence.leftEdge.turnWord": "actWords", "sentence.leftEdge.Force": "opening" }, () => realized("yalazun yol vowurol.")), ["yalazun yol vowurol."]);
  });

  it("throws when the rows of one piece name two positions, or two pieces one position", () => {
    assert.throws(() => withSlots({ "sentence.unit.zCoord": "after" }, () => realized("zazozon vezuyol balazun.")), /sentence\.unit\.zCoord, sentence\.unit\.dCoord/);
    assert.throws(() => withSlots({ "sentence.unit.bCoord": "verb" }, () => realized("zazozon vezuyol balazun.")), /sentence\.unit\.bCoord place a piece in verb/);
  });
});
