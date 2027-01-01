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
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: stand-in words with no clause in their sentence", () => {
  it(ab("writes blarl as its stand-in word when its clause is the next sentence (joins.md:284) or it follows a restrictor, and a bare named stand-in in a role right after the verb", "blarl"), () => {
    for (const text of [ab("zual gogozel vezuvel thahum blarl. zogozer guzemel."), ab("zazozon vowurol huxal blarl."), ab("zazozon vayebel dorn."), ab("zazozon vayebel dorl."), ab("zazozon vayebel duern.")]) {
      assert.equal(realized(text).join(" "), text, text);
    }
  });
});
