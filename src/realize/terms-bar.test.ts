/**
 * The realizer on stance bars (terms.ts `barLeaf`): a WANT or PLAN bar under a holder is the holder's stance word with the
 * holder on its seam, then the bar's own word (stance-bars.md).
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

describe("realizer: stance bars", () => {
  it("spells a holder's stance word before a WANT bar in a ranked list (stance-bars.md)", () => {
    for (const text of ["zanal theyomalazun thalom zuol garolem.", "zanal theyomalazun zuol garolem."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });
});
