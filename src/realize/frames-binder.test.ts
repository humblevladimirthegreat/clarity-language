/**
 * The realizer on binder frames (frames-binder.ts): a new member a hook's landmark brings in is written by the word
 * that writes the landmark, here a channel's `bl-` word (evidentiality.md#source, joins.md#new-member-in-a-statement).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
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

describe("realizer: binder frames", () => {
  it("spells a new member in an el phrase under a channel's bl- word (evidentiality.md#source)", () => {
    for (const text of ["zanal thebam blazozon el blubogal.", "zanal thebam blazozon el blubogam."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });

  it("spells an everything join's shared hook after the join, its landmark on its new member's ending (of-relations.md)", () => {
    for (const text of ["zual ul blanaham vowurol.", "zual ul blazozon vowurol."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });
});
