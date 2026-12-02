/**
 * Number words and literal spans in the realizer, each checked on a sentence that reads back as written: a stance
 * number (frames-stance.ts, frames-number.ts), number blanks and an unnamed amount on **-r** (terms-blank.ts,
 * numbers.ts), a number word as a linker (link-linker.ts) or as the action (terms.ts `verbWord`), a cite in the verb
 * slot (terms-quote.ts) and a literal term in a role (terms-literal.ts).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/index.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized alone: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

const SAME: readonly string[] = [
  "zazozon thruwul vehohel.",
  "zalazun th+70 vowurol.",
  "yel drar zazozon vayebel.",
  "yel el bror zalazun vehohel.",
  "xrowal zazozon vowurol.",
  "xrowul zazozon vowurol.",
  "zazozon vrawal.",
  "zazozon v[vezohul].",
  "zahelan d@[onuren alazun] vozuyel.",
  "zazozon d<kimchi> vayebel.",
  "zalazun d^@<iPhone> vayebel.",
];

describe("numbers and literal spans", () => {
  for (const text of SAME) {
    it(`writes ${text} as written`, () => {
      assert.deepEqual(realized(text), [text]);
    });
  }

  it("writes an unnamed amount on -r in a statement", () => {
    assert.deepEqual(realized("yal dogozelx grar zazozon vayebel."), ["zazozon dogozelx grar vayebel."]);
  });
});
