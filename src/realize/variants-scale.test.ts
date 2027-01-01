/**
 * Variant triage of the shared scale word (numbers.ts `sharedNumberLeaf`): `gral` is the amount scale, and another
 * digitless `/ɡ/` number names the scale of its own kind (comparative-arity.md#amount-scale), written back as that number.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized alone: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("variant scale words", () => {
  it(ab("writes the count-marker scale word by its scale (comparative-arity.md#amount-scale), and one with another marker as the number of its own kind, never as gral", "gral"), () => {
    const cases: [string, string?][] = [
      [ab("zogozelx zodozelx zol gral vuzuvem.")],
      [ab("zedudal hwuval zol grol.")],
      [ab("zedudal hwuval zol grul.")],
      [ab("zedudal hwuval zol grel."), ab("zedudal hwuval zol g_.")],
      [ab("zedudal thudatham zuol gruol vuzuvem.")],
      [ab("zazozon zalazun zoel grol vavurol.")],
    ];
    for (const [text, out = text] of cases) assert.deepEqual(realized(text), [out], text);
  });
});
