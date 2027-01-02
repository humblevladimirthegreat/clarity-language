/** The endings (docs/meta/argument-map.md#endings): when each is suggested, and what ends an exchange. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { cruxOf } from "./crux.js";
import { claimsToSettle, endingsFor } from "./ending.js";
import { endingOf, readExchange, withConfirmed, withTurn, type Ending } from "./exchange.js";
import { listsOf } from "./lists.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const exchangeOf = (...turns: string[]) => readExchange(["A:", "B:", ...turns].join("\n"));

/** The endings suggested, an open one with the words of each claim that waits on evidence. */
async function suggested(...turns: string[]): Promise<string[]> {
  const exchange = exchangeOf(...turns);
  const lists = listsOf(exchange, tables);
  const found = endingsFor(exchange, lists, await cruxOf(exchange, lists, tables));
  return found.map((s) => (s.name === "open" ? `open: ${s.waitsOn.map((c) => c.text).join(" / ")}` : s.name));
}

const SHUT = ab("A: zayan valewul dohol thobathem.");
const NOT = ab("B: zayan valewul vul dohor thawethem.");
const BROKE = ab("A: zohol gugobum thahum blarl zohor vagowum.");

describe("the ending suggested", () => {
  it("converged: they agree, and nothing is left that they differ on or that is open", async () => {
    assert.deepEqual(await suggested(ab("A: zohol galayom."), ab("B: yaol.")), ["converged"]);
    assert.deepEqual(await suggested(SHUT, ab("B: zayan valewul dohor thawethem.")), ["converged"]);
    assert.deepEqual(await suggested(BROKE, ab("B: yaol.")), ["converged"]);
    assert.deepEqual(await suggested(ab("A: zohol galayom."), ab("B: zohor galayom gul."), ab("B: zohor galayom.")), ["converged"]);
  });

  it("not converged: one person only, no match, a claim that may be another, an act said no to", async () => {
    assert.deepEqual(await suggested(ab("A: zohol galayom.")), []);
    assert.deepEqual(await suggested(ab("A: zohol galayom."), ab("B: zodozel vodozel.")), []);
    assert.deepEqual(await suggested(ab("A: zohol galayom. zodozel vodozel."), ab("B: zohor galayom. zodozel vodozel.")), []);
    assert.deepEqual(await suggested(ab("A: zohol galayom."), ab("B: zohor galayom."), SHUT, ab("B: yuol.")), []);
  });

  it("crux agreed: a claim one denies, a set that takes more than one step, a sentence said no to, a denied link", async () => {
    assert.deepEqual(await suggested(ab("A: zohol galayom."), ab("B: yuol.")), ["crux agreed"]);
    assert.deepEqual(await suggested(ab("A: zohol galayom."), ab("B: zohor galayom gul.")), ["crux agreed"]);
    assert.deepEqual(await suggested(ab("A: zual godozel vodozel."), ab("B: zazozon godozel. zazozor vodozel vul.")), ["crux agreed"]);
    assert.deepEqual(await suggested(ab("A: zazozon guzemel thahum blarl zodozel vodozel."), ab("B: zazozor guzemel. zodozer vodozel. zazozor guzemel thahum thul blarl zodozer vodozel.")), ["crux agreed"]);
  });

  it("no crux agreed: a *no* to an act, soft or before a body, one to a question about it, and a *yes* said again after it", async () => {
    for (const no of [ab("B: yuol."), ab("B: yuom."), ab("B: yuol zohol galayom.")]) assert.deepEqual(await suggested(SHUT, no), [], no);
    assert.deepEqual(await suggested(ab("A: yel zayan valewul dohol thobathem."), ab("B: yuol."), ab("A: zayan valewul dohor thobathem.")), []);
    assert.deepEqual(await suggested(SHUT, ab("B: yuol."), ab("A: yaol.")), []);
    assert.deepEqual(await suggested(SHUT, ab("B: yaol."), ab("A: yuol.")), []);
    // The opposite act for another sake, and a claim denied beside the *no*.
    assert.deepEqual(await suggested(SHUT, ab("B: yuol. zayan valewul vul dohor thawethem.")), ["different sakes"]);
    assert.deepEqual(await suggested(ab("A: zohol galayom."), SHUT, ab("B: yuol zohol galayom gul.")), ["crux agreed"]);
  });

  it("different sakes: they want opposite things for other sakes, and deny nothing", async () => {
    assert.deepEqual(await suggested(ab("A: zohol gugobum. zayan valewul dohor thobathem."), ab("B: zohor gugobum. zayan valewul vul dohor thawethem.")), ["different sakes"]);
    // One sake not named, the same sake, and a claim denied.
    assert.deepEqual(await suggested(SHUT, ab("B: yul zayan valewul dohor.")), []);
    assert.deepEqual(await suggested(SHUT, ab("B: zayan valewul vul dohor thobathem.")), []);
    assert.deepEqual(await suggested(ab(`${SHUT} zohor galayom.`), ab(`${NOT} zohor galayom gul.`)), ["crux agreed"]);
  });

  it("open: a claim passed on and denied, or a reason nobody has supported, is what it waits on", async () => {
    assert.deepEqual(await suggested(ab("A: zohol thebam blalazun vagowum."), ab("B: zohor thevum vagowum vul.")), [ab("open: zohol thebam blalazun vagowum", "zohol thebam blalazun vagowum")]);
    assert.deepEqual(await suggested(BROKE, ab("B: zohor gugobum.")), [ab("open: zohor vagowum", "zohor vagowum")]);
  });

  it("an open ending can wait on any claim, those suggested first", () => {
    const exchange = exchangeOf(ab("A: zohol galayom. zohor thebam blalazun vagowum."), ab("B: zohor vagowum vul."));
    const lists = listsOf(exchange, tables);
    const found = endingsFor(exchange, lists, { cruxes: [], left: [] });
    assert.deepEqual(claimsToSettle(lists, found).map((s) => s.text), [ab("zohor thebam blalazun vagowum"), ab("zohol galayom"), ab("zohor vagowum vul")]);
  });

  it("a solver that could not answer leaves *converged* out, and what the lists give stays", () => {
    const exchange = exchangeOf(ab("A: zohol galayom."), ab("B: yaol."));
    assert.deepEqual(endingsFor(exchange, listsOf(exchange, tables), { cruxes: [], left: [], refused: "too long" }), []);
    const denied = exchangeOf(ab("A: zohol galayom."), ab("B: zohor galayom gul."));
    assert.deepEqual(endingsFor(denied, listsOf(denied, tables), { cruxes: [], left: [], refused: "too long" }), [{ name: "crux agreed" }]);
  });
});

describe("how an exchange ends", () => {
  const exchange = exchangeOf(ab("A: zohol galayom."), ab("B: yaol."));
  const open = (word: number): Ending => ({ name: "open", waitsOn: { turn: 0, words: [word] } });

  it("only when both people confirm the same ending, an open one for the same claim", () => {
    const one = withConfirmed(exchange, 0, { name: "converged" });
    assert.equal(endingOf(one), undefined);
    assert.equal(endingOf(withConfirmed(one, 0, { name: "converged" })), undefined);
    assert.equal(endingOf(withConfirmed(one, 1, { name: "crux agreed" })), undefined);
    assert.deepEqual(endingOf(withConfirmed(one, 1, { name: "converged" })), { name: "converged" });
    assert.equal(endingOf(withConfirmed(withConfirmed(exchange, 0, open(0)), 1, open(1))), undefined);
    assert.deepEqual(endingOf(withConfirmed(withConfirmed(exchange, 0, open(1)), 1, open(1))), open(1));
  });

  it("a person can change or take back what they confirmed, and a later turn opens the exchange again", () => {
    const ended = withConfirmed(withConfirmed(exchange, 0, { name: "converged" }), 1, { name: "converged" });
    assert.equal(endingOf(withConfirmed(ended, 1, { name: "different sakes" })), undefined);
    assert.deepEqual(withConfirmed(withConfirmed(ended, 1), 0), exchange);
    const later = withTurn(ended, { by: 0, text: ab("zohor vagowum.") });
    assert.equal(endingOf(later), undefined);
    assert.equal(later.confirmed, undefined);
  });
});
