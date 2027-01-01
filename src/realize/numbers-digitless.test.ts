/**
 * The realizer on a digitless `rue` (`_-`) (numbers.ts `label`): no page reads it, so it writes back as the parser glosses
 * it, its bare marker.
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

describe("realizer: a digitless rue", () => {
  it("writes a bare rue on a channel back as itself", () => {
    const text = ab("zalazun thebamazozon blruel vudurul.");
    assert.deepEqual(realized(text), [text]);
  });
});
