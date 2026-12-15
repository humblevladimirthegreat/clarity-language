/**
 * The realizer on restrictors and their occasions (frames-occasion.ts): a hooked occasion before the restrictor with
 * its landmark as the `bl-` word right after it (more-occasions.md), and a plain occasion as an adverb.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its gloss and spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? `${out.gloss} → ${out.ageben}` : out.gap.detail;
  });
}

describe("realizer: occasions", () => {
  it("spells a hooked occasion before hal with its landmark (more-occasions.md), a plain one as an adverb (restrictors.md#only-when-never-hal)", () => {
    assert.deepEqual(realized("zahelan vozuyel halam blozulul hal."), ["z-Ahelan | v-sing | [h-after | bl-storm] | h-only-when → zahelan vozuyel halam blozulul hal."]);
    assert.deepEqual(realized("zazozon vowurol herulal hal."), ["z-Azozon | v-walk | h-rain | h-only-when → zazozon vowurol herulal hal."]);
  });
});
