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
  it("keeps yal, which ends the channel (evidentiality.md#carry-forward)", () => {
    assert.deepEqual(realized("zalazun thebam vudurul. yal zalazun vezuvel."), ["zalazun thebam vudurul.", "yal zalazun vezuvel."]);
  });
  it("keeps yal before a stacked act word, as before", () => {
    assert.deepEqual(realized("zalazun thebam vudurul. yal yel zar vegemal."), ["zalazun thebam vudurul.", "yal yel zar vegemal."]);
  });
  it("leaves out a lone yal that ends nothing (speech-moves.md#speech-act-beginner)", () => {
    assert.deepEqual(realized("yal zalazun vezuvel."), ["zalazun vezuvel."]);
  });
});

describe("lists.ts: the denial xun says", () => {
  it("writes no vul after a sentence-initial xun (sentence-linkers.md#continue-x)", () => {
    assert.deepEqual(realized("zazozon vehohel. xun zazozor vowurol."), ["zazozon vehohel.", "xun zazozor vowurol."]);
  });
  it("writes vul after an in-sentence xun, read as xan (clause-sequence.md#clause-sequence)", () => {
    assert.deepEqual(realized("zazozon vehohel xun zazozor vowurol."), ["zazozon vehohel xan zazozor vowurol vul."]);
  });
});

describe("body-stand-in.ts: the open stand-in's /ɡ/ word", () => {
  it("writes the unpicked marker right after the stand-in word (stand-in-vowels.md#stand-in)", () => {
    assert.deepEqual(realized("zazozon vezuyol darm gohevem zalazun vehohel."), ["zazozon vezuyol darm gohevem zalazun vehohel."]);
    assert.deepEqual(realized("zazozon vezuyol glohevem darm zalazun vehohel."), ["zazozon vezuyol darm gohevem zalazun vehohel."]);
    assert.deepEqual(realized("zazozon vezuyol darm zalazun vehohel."), ["zazozon vezuyol darm zalazun vehohel."]);
  });
});
