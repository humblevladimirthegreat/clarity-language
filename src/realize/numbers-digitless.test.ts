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
  it("writes a bare rua on a channel back as itself", () => {
    const text = "zalazun thebamazozon blrual vudurul.";
    assert.deepEqual(realized(text), [text]);
  });

  it("writes a bare rue on a channel back as itself", () => {
    const text = "zalazun thebamazozon blruel vudurul.";
    assert.deepEqual(realized(text), [text]);
  });

  it("writes a rua with a digitless exponent back as itself", () => {
    const text = "theguyom thaber blruawum huvum verulal.";
    assert.deepEqual(realized(text), [text]);
  });
});
