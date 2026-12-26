/** The crux (docs/meta/argument-map.md#crux): the sets the solver finds, those the lists find, and what is never shown. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { cruxOf, type CruxResult, type Sentence } from "./crux.js";
import { readExchange } from "./exchange.js";
import { listsOf } from "./lists.js";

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
    assert.deepEqual(await sets("A: zual godozel vodozel.", "B: zazozon godozel. zazozor vodozel vul."), [
      ["A: zual godozel vodozel", "B: zazozon godozel", "B: zazozor vodozel vul"],
    ]);
    assert.deepEqual(await sets("A: zohol gugobum thohem blarl verulal.", "B: verulal. zohor gugobum gul."), [
      ["A: zohol gugobum thohem blarl verulal", "B: verulal", "B: zohor gugobum gul"],
    ]);
    assert.deepEqual(await sets("A: zazozon guzemel thahum blarl zodozel vodozel.", "B: zazozor guzemel. zodozer vodozel. zazozor guzemel thahum thul blarl zodozer vodozel."), [
      ["A: zazozon guzemel thahum blarl zodozel vodozel", "B: zazozor guzemel thahum thul blarl zodozer vodozel"],
    ]);
  });

  it("premise: a claim one of them denies is a crux when the solver leaves its sentence out, which is not checked", async () => {
    const { cruxes, left } = await crux("A: zohol gugobum thahum blarl zohor thebam vagowum.", "B: zohor thugem vagowum vul.");
    assert.deepEqual(cruxes.map((c) => c.claims.map(shown)), [["A holds: zohor thebam vagowum", "B denies: zohor thugem vagowum vul"]]);
    assert.deepEqual(left.map(shown), ["A: zohol gugobum thahum blarl zohor thebam vagowum"]);
  });

  it("a pair the lists give is not given again as the two whole sentences", async () => {
    assert.deepEqual(await sets("A: zohol gugobum thahum blarl zohor vagowum.", "B: zuwen vuorn zohor vagowum."), [["A holds: zohor vagowum", "B denies: zohor vagowum"]]);
  });

  it("never a set of one person's claims, and a set of both that it would hide is still found", async () => {
    const own = ["A: zual godozel vodozel.", "A: zazozon godozel.", "A: zazozor vodozel vul."];
    assert.deepEqual(await sets(...own), []);
    assert.deepEqual(await sets(...own, "B: zohol galayom."), []);
    assert.deepEqual(await sets(...own, "B: zazozor godozel."), [["A: zual godozel vodozel", "A: zazozor vodozel vul", "B: zazozor godozel"]]);
  });

  it("only what each person stands by: nothing passed on, and nothing since taken back", async () => {
    assert.deepEqual(await sets("A: zohol thebam blalazun vagowum.", "B: zohor vagowum vul."), []);
    assert.deepEqual(await sets("A: zohol galayom.", "A: zohor galayom gul.", "B: zohor galayom gul."), []);
    assert.deepEqual(await sets("A: zohol galayom.", "A: zohor galayom huvum.", "B: zohor galayom gul."), []);
  });

  it("not checked: a call for an act and a no to a sentence, but not a question", async () => {
    const left = async (...turns: string[]) => (await crux(...turns)).left.map(shown);
    assert.deepEqual(await left("A: zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum.", "B: yuol."), [
      "A: zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum",
      "B: yuol",
    ]);
    assert.deepEqual(await left("A: zohol galayom.", "B: yel zohor galayom."), []);
  });
});
