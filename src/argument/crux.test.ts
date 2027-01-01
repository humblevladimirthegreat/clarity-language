/** The crux (docs/meta/argument-map.md#crux): the sets the solver finds, those the lists find, and what is never shown. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { cruxOf, type CruxResult, type Sentence } from "./crux.js";
import { readExchange } from "./exchange.js";
import { listsOf } from "./lists.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

// test-shard-group: clingo

const tables = loadDefaultTables();
const crux = (...turns: string[]): Promise<CruxResult> => {
  const exchange = readExchange(["A:", "B:", ...turns].join("\n"));
  return cruxOf(exchange, listsOf(exchange, tables), tables);
};
const shown = ({ by, text, side, yesTo }: Sentence): string => `${"AB"[by]}${side ? ` ${side}` : ""}: ${text}${yesTo ? ` (to ${yesTo.text})` : ""}`;
const sets = async (...turns: string[]) => (await crux(...turns)).cruxes.map((c) => c.claims.map(shown));

describe("the crux", () => {
  it("whole-kind, condition and link: the solver gives each smallest set, taken from both people", async () => {
    assert.deepEqual(await sets(ab("A: zual godozel vodozel."), ab("B: zazozon godozel. zazozor vodozel vul.")), [
      [ab("A: zual godozel vodozel"), ab("B: zazozon godozel"), ab("B: zazozor vodozel vul")],
    ]);
    assert.deepEqual(await sets(ab("A: zohol gugobum thohem blarl verulal."), ab("B: verulal. zohor gugobum gul.")), [
      [ab("A: zohol gugobum thohem blarl verulal"), ab("B: verulal"), ab("B: zohor gugobum gul")],
    ]);
    assert.deepEqual(await sets(ab("A: zazozon guzemel thahum blarl zodozel vodozel."), ab("B: zazozor guzemel. zodozer vodozel. zazozor guzemel thahum thul blarl zodozer vodozel.")), [
      [ab("A: zazozon guzemel thahum blarl zodozel vodozel"), ab("B: zazozor guzemel thahum thul blarl zodozer vodozel")],
    ]);
  });

  it("premise: a claim one of them denies is a crux when the solver leaves its sentence out, which is not checked", async () => {
    const { cruxes, left } = await crux(ab("A: zohol gugobum thahum blarl zohor thebam vagowum."), ab("B: zohor thugem vagowum vul."));
    assert.deepEqual(cruxes.map((c) => c.claims.map(shown)), [[ab("A holds: zohor thebam vagowum", "zohor thebam vagowum"), ab("B denies: zohor thugem vagowum vul", "zohor thugem vagowum vul")]]);
    assert.deepEqual(left.map(shown), [ab("A: zohol gugobum thahum blarl zohor thebam vagowum")]);
  });

  it("a pair the lists give is not given again as the two whole sentences", async () => {
    assert.deepEqual(await sets(ab("A: zohol gugobum thahum blarl zohor vagowum."), ab("B: zuwen vuorn zohor vagowum.")), [[ab("A holds: zohor vagowum", "zohor vagowum"), ab("B denies: zohor vagowum", "zohor vagowum")]]);
  });

  it("never a set of one person's claims, and a set of both that it would hide is still found", async () => {
    const own = [ab("A: zual godozel vodozel."), ab("A: zazozon godozel."), ab("A: zazozor vodozel vul.")];
    assert.deepEqual(await sets(...own), []);
    assert.deepEqual(await sets(...own, ab("B: zohol galayom.")), []);
    assert.deepEqual(await sets(...own, ab("B: zazozor godozel.")), [[ab("A: zual godozel vodozel"), ab("A: zazozor vodozel vul"), ab("B: zazozor godozel")]]);
  });

  it("only what each person stands by: nothing passed on, and nothing since taken back", async () => {
    assert.deepEqual(await sets(ab("A: zohol thebam blalazun vagowum."), ab("B: zohor vagowum vul.")), []);
    assert.deepEqual(await sets(ab("A: zohol galayom."), ab("A: zohor galayom gul."), ab("B: zohor galayom gul.")), []);
    assert.deepEqual(await sets(ab("A: zohol galayom."), ab("A: zohor galayom huvum."), ab("B: zohor galayom gul.")), []);
  });

  it("not checked: a call for an act and a no to a sentence, but not a question", async () => {
    const left = async (...turns: string[]) => (await crux(...turns)).left.map(shown);
    assert.deepEqual(await left(ab("A: zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum."), ab("B: yuol.")), [
      ab("A: zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum"),
      ab("B: yuol"),
    ]);
    assert.deepEqual(await left(ab("A: zohol galayom."), ab("B: yel zohor galayom.")), []);
  });
});
