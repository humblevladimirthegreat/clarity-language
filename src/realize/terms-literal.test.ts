/**
 * The realizer on a literal term (terms-literal.ts, spans-as-words.md#mention): a mention's cite whose words the view
 * reads as their own text is written from those readings; one with no such readings keeps its payload.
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

describe("realizer: a literal term", () => {
  it("writes a mention's cite from its words' readings, or from its payload when it has none", () => {
    for (const text of [ab("glegol z[zazozon vozuyel] gamezem."), ab("glegol z[odoze] gamezem."), ab("zalazun glegon d[onuren] varuyol."), ab("zazozon glegon d[onuren alazun] vegugum."), ab("glegol z<kimchi> gamezem.")]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });
});
