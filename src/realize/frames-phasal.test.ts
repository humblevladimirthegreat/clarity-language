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
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: a phase word over a restrictor", () => {
  it("keeps a command's phase word before the verb when a restrictor follows it, late with none, and a statement's before the verb", () => {
    const cases: [string, string][] = [
      // speech-moves.md#act-word-order
      [ab("yol huvum vowurol hual."), ab("yol huvum vowurol hual.")],
      [ab("yol huvum vowurol herulal hal."), ab("yol huvum vowurol herulal hal.")],
      // Nothing follows the verb for the phase word to cover, so it keeps its `late` place, after the verb.
      [ab("yol huvum vowurol."), ab("yol vowurol huvum.")],
      [ab("zahelan huvum vowurol hual."), ab("zahelan huvum vowurol hual.")],
    ];
    for (const [text, out] of cases) assert.deepEqual(realized(text), [out], text);
  });
});
