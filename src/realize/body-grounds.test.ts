/**
 * The realizer on a channel's grounds (body-grounds.ts, evidentiality.md#evidence-clause): a reasoned channel with
 * `blarl` ends the body, and the next sentence is the grounds.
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

describe("realizer: a channel's grounds", () => {
  it("ends the body with the channel and its blarl, the grounds after it", () => {
    for (const text of ["zalazun vabuvul theyom blarl zazozon vozumul.", "verulal theyol blarl zugalal gagulel.", "zalazun vabuvul theyom blarl zazozon thugem vozumul."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });

  it("writes a CLUES bar's grounds as its blarl, the clause after the body", () => {
    const text = "zanal theyom blarl zol garolem zanal gamezem.";
    assert.deepEqual(realized(text), [text], text);
  });
});
