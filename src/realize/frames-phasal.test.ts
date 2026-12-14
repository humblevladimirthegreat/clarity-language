/**
 * The realizer on a phase word (already-still-yet.md#already-still-yet) before a restrictor it covers: in verb-first
 * order the restrictor comes right after the verb, so the phase word stays before the verb (frames-stance.ts
 * `stancePlace`).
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

describe("realizer: a phase word over a restrictor", () => {
  it("keeps a command's phase word before the verb when a restrictor follows it (speech-moves.md#act-word-order)", () => {
    assert.deepEqual(realized("yol huvum vowurol hual."), ["yol huvum vowurol hual."]);
    assert.deepEqual(realized("yol huvum vowurol herulal hal."), ["yol huvum vowurol herulal hal."]);
  });

  it("still writes a command's phase word with no restrictor late, and a statement's before the verb", () => {
    // Nothing follows the verb for the phase word to cover, so it keeps its `late` place, after the verb.
    assert.deepEqual(realized("yol huvum vowurol."), ["yol vowurol huvum."]);
    assert.deepEqual(realized("zahelan huvum vowurol hual."), ["zahelan huvum vowurol hual."]);
  });
});
