/**
 * Two realizer rules that land with the reader value they read: the written `yal` that ends a carried frame (acts.ts,
 * `values.endsCarry`) and the denial a sentence-initial `xun` says (lists.ts, `values.from` = `linker`).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realizeTurn } from "./realize-turn.js";

const tables = loadDefaultTables();

/** Each reading of a text realized in turn: its spelling, or its gap's kind. */
function realized(text: string): string[] {
  return realizeTurn(project(readTurn(text, tables), tables), tables).map((out) => ("ageben" in out ? out.ageben : `gap:${out.gap.kind}`));
}

describe("acts.ts: a written yal that ends a carried frame", () => {
  it("keeps yal that ends the channel, before a stacked act word too, and leaves out a lone yal that ends nothing", () => {
    const cases: [string, string[]][] = [
      // evidentiality.md#carry-forward
      ["zalazun thebam vudurul. yal zalazun vezuvel.", ["zalazun thebam vudurul.", "yal zalazun vezuvel."]],
      ["zalazun thebam vudurul. yal yel zar vegemal.", ["zalazun thebam vudurul.", "yal yel zar vegemal."]],
      // speech-moves.md#speech-act-beginner
      ["yal zalazun vezuvel.", ["zalazun vezuvel."]],
    ];
    for (const [text, out] of cases) assert.deepEqual(realized(text), out, text);
  });
});

describe("lists.ts: the denial xun says", () => {
  it("writes no vul after a sentence-initial xun, and vul after an in-sentence xun, read as xan", () => {
    const cases: [string, string[]][] = [
      // sentence-linkers.md#continue-x
      ["zazozon vehohel. xun zazozor vowurol.", ["zazozon vehohel.", "xun zazozor vowurol."]],
      // clause-sequence.md#clause-sequence
      ["zazozon vehohel xun zazozor vowurol.", ["zazozon vehohel xan zazozor vowurol vul."]],
    ];
    for (const [text, out] of cases) assert.deepEqual(realized(text), out, text);
  });
});

describe("body-stand-in.ts: the open stand-in's /ɡ/ word", () => {
  it("writes the unpicked marker right after the stand-in word (stand-in-vowels.md#stand-in)", () => {
    assert.deepEqual(realized("zazozon vezuyol darm gohevem zalazun vehohel."), ["zazozon vezuyol darm gohevem zalazun vehohel."]);
    assert.deepEqual(realized("zazozon vezuyol glohevem darm zalazun vehohel."), ["zazozon vezuyol darm gohevem zalazun vehohel."]);
    assert.deepEqual(realized("zazozon vezuyol darm zalazun vehohel."), ["zazozon vezuyol darm zalazun vehohel."]);
  });
});
