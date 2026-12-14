/**
 * The realizer on a stand-in word whose clause the turn writes elsewhere (terms-stand-in.ts, joins.md): `blarl` across a
 * period, or after a restrictor, written as its stand-in word.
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

describe("realizer: stand-in words with no clause in their sentence", () => {
  it("writes blarl as its stand-in word when its clause is the next sentence (joins.md:284) or it follows a restrictor", () => {
    for (const text of ["zual gogozel vezuvel thahum blarl. zogozer guzemel.", "zazozon vowurol huxal blarl."]) {
      assert.deepEqual(realized(text).join(" "), text, text);
    }
  });

  it("writes a bare named stand-in in a role right after the verb", () => {
    for (const text of ["zazozon vayebel dorn.", "zazozon vayebel dorl.", "zazozon vayebel duern."]) {
      assert.deepEqual(realized(text).join(" "), text, text);
    }
  });
});
