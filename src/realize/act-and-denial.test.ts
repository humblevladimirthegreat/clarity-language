/**
 * Two realizer rules that land with the reader value they read: the written `yal` that ends a carried frame (acts.ts,
 * `values.endsCarry`) and the denial a sentence-initial `xun` says (lists.ts, `values.from` = `linker`).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formOfJob, movedFormInventory } from "../forms/inventory.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { actOrder, isStatementAct } from "./acts.js";
import { project, type MeaningFrame } from "./meaning.js";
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

describe("acts.ts: an act word's body order and the statement act, by the act word's job", () => {
  /** The default tables with two of `closed.turn`'s jobs trading spellings. */
  const traded = (a: string, b: string): ClassifyTables => {
    const [x, y] = [formOfJob(tables.inventory, "closed.turn", a), formOfJob(tables.inventory, "closed.turn", b)];
    return { ...tables, inventory: movedFormInventory(tables.inventory, "closed.turn", new Map([[x, y], [y, x]]), `${a} and ${b} traded`) };
  };
  /** The act frame the reader records for a written `/y/` word: its series and ending. */
  const act = (series: string, ending: string): MeaningFrame => ({ family: "force", key: "edge:force", values: { series, ending } });

  it("reads the order off the job the tables' inventory gives the written word", () => {
    assert.equal(actOrder([act("o", "l")], tables), "command");
    assert.equal(actOrder([act("e", "l")], tables), "question");
    const swapped = traded("question", "command");
    assert.equal(actOrder([act("o", "l")], swapped), "question");
    assert.equal(actOrder([act("e", "l")], swapped), "command");
  });

  it("tells the statement act by its job, under a traded inventory too", () => {
    assert.ok(isStatementAct(act("a", "l"), tables));
    const swapped = traded("statement", "prohibition");
    assert.ok(!isStatementAct(act("a", "l"), swapped));
    assert.ok(isStatementAct(act("u", "l"), swapped));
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
