/**
 * The realizer on a digitless `rua` (`+-`) and `rue` (`_-`) (numbers.ts `label`): no page reads them, so each writes back
 * as the parser glosses it, its bare marker (`bl-+-`), or the marker and its digitless exponent (`bl-+--e-.about`).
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

describe("realizer: a digitless rua and rue", () => {
  it("writes a bare rua and rue on a channel, and a rua with a digitless exponent, back as themselves", () => {
    for (const text of ["zalazun thebamazozon blrual vudurul.", "zalazun thebamazozon blruel vudurul.", "theguyom thaber blruawum huvum verulal."]) {
      assert.deepEqual(realized(text), [text]);
    }
  });
});
