/**
 * Variant triage of the shared scale word (numbers.ts `sharedNumberLeaf`): the scale label stands for the count marker
 * only (comparative-arity.md#amount-scale), so a scale word with another marker is a gap, not a `gral` that drops it.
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

describe("variant scale words", () => {
  it("writes the count-marker scale word by its scale (comparative-arity.md#amount-scale)", () => {
    assert.deepEqual(realized("zogozelx zodozelx zol gral vuzuvem."), ["zogozelx zodozelx zol gral vuzuvem."]);
  });
  it("leaves a scale word with another marker as a gap, never as gral", () => {
    for (const text of ["zedudal hwuval zol grol.", "zedudal thudatham zoel grel vuzuvem.", "zedudal thudatham zuol gruol vuzuvem."]) {
      assert.deepEqual(
        realized(text).map((out) => out.includes("a scale word with marker")),
        [true],
        text,
      );
    }
  });
});
