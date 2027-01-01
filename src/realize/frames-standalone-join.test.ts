/**
 * The realizer on standalone stance joins (frames-stance.ts, verb-and-stance-joins.md#standalone-stance-joins): a join
 * alone on `/th/`, of any series, written last in the body as a standalone `thul` is.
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

describe("realizer: standalone stance joins", () => {
  it(ab("writes a join of any series alone on /th/ last in the body, as thul is", "thul"), () => {
    for (const join of [ab("thul"), ab("thal"), ab("thol"), ab("thaol"), ab("thual"), ab("thuol"), ab("ther"), ab("thael"), ab("thoel"), ab("thuel")]) {
      const text = ab(`zazozon vowurol ${join}.`);
      assert.deepEqual(realized(text), [text], text);
    }
  });
});
