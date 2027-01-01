/** The sake question (docs/meta/argument-map.md#sake-question): who is asked what an act is for, and what answers it. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readExchange } from "./exchange.js";
import { listsOf } from "./lists.js";
import { sakeQuestions } from "./sakes.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const asked = (...turns: string[]): string[] => {
  const lists = listsOf(readExchange(["A:", "B:", ...turns].join("\n")), tables);
  assert.deepEqual(lists.notRead, []);
  return sakeQuestions(lists).map(({ call }) => `${"AB"[call.by]}: ${call.text}`);
};
const SHUT = ab("A: yol zayan valewul dohol.");
const NOT = ab("B: yul zayan valewul dohor.");
const [ASKS_A, ASKS_B] = [ab("A: zayan valewul dohol"), ab("B: zayan valewul dohor")];

describe("the sake question", () => {
  it("asks each of two people who want opposite things and have named no sake", () => {
    assert.deepEqual(asked(SHUT, NOT), [ASKS_A, ASKS_B]);
    assert.deepEqual(asked(SHUT, ab("B: zayan valewul vul dohor thawethem.")), [ASKS_A]);
    assert.deepEqual(asked(ab("A: zohol gugobum. zayan valewul dohor thobathem."), ab("B: zohor gugobum. zayan valewul vul dohor thawethem.")), []);
  });

  it("asks nobody while they want the same, or one has said nothing of the act", () => {
    assert.deepEqual(asked(SHUT, ab("B: yaol.")), []);
    assert.deepEqual(asked(SHUT, ab("B: zohor gugobum.")), []);
  });

  it("asks nobody while one denies what the other said: a claim, one passed on, a link, a whole sentence", () => {
    assert.deepEqual(asked(ab(`${SHUT} zohor vagowum.`), ab(`${NOT} zohor vagowum vul.`)), []);
    assert.deepEqual(asked(ab(`${SHUT} zohor thebam blalazun vagowum.`), ab(`${NOT} zohor vagowum vul.`)), []);
    assert.deepEqual(asked(ab(`${SHUT} zohor gugobum thahum blarl zodozel vodozel.`), ab(`${NOT} zohor gugobum. zodozer vodozel. zohor gugobum thahum thul blarl zodozer vodozel.`)), []);
    assert.deepEqual(asked(SHUT, NOT, ab("A: zohol galayom."), ab("B: yuol.")), []);
  });

  it("asks again once a no to a whole sentence says which part is meant or has nothing left to deny, and a denial is taken back", () => {
    assert.deepEqual(asked(SHUT, NOT, ab("A: zohol galayom."), ab("B: yuol."), ab("A: zohor galayom gul.")), [ASKS_A, ASKS_B]);
    assert.deepEqual(asked(SHUT, NOT, ab("A: zohol galayom."), ab("B: yuol."), ab("A: zohor galayom.")), []);
    assert.deepEqual(asked(SHUT, NOT, ab("A: zohol galayom."), ab("B: yuol. zohor galayom.")), [ASKS_A, ASKS_B]);
    assert.deepEqual(asked(ab(`${SHUT} zohor vagowum.`), ab(`${NOT} zohor vagowum vul.`), ab("B: zohor vagowum.")), [ASKS_A, ASKS_B]);
  });

  it("goes away once they answer: on the act said again, or with the sake word alone", () => {
    for (const said of [ab("zayan valewul dohor thobathem."), ab("yol zayan valewul dohor thobathem."), ab("zayan valewul dohor thobathom."), ab("thobathem."), ab("thobathom.")]) assert.deepEqual(asked(SHUT, NOT, `A: ${said}`), [ASKS_B], said);
    assert.deepEqual(asked(SHUT, NOT, ab("A: thobathem."), ab("B: thawethem.")), []);
    // A sake once named stays named when the act is said again without it.
    assert.deepEqual(asked(SHUT, NOT, ab("A: zayan valewul dohor thobathem. yol zayan valewul dohor.")), [ASKS_B]);
  });

  it("an effect on a sake answers for the side it speaks for", () => {
    assert.deepEqual(asked(SHUT, NOT, ab("A: zayan valewul dohor thobatham.")), [ASKS_B]);
    assert.deepEqual(asked(SHUT, NOT, ab("B: zayan valewul dohor thawethum.")), [ASKS_A]);
    assert.deepEqual(asked(SHUT, NOT, ab("A: zayan valewul dohor thobathum.")), [ASKS_A, ASKS_B]);
  });

  it("does not take a question, another act's sake, or the sake of a side since left for an answer", () => {
    assert.deepEqual(asked(SHUT, NOT, ab("A: yel thobathem.")), [ASKS_A, ASKS_B]);
    assert.deepEqual(asked(SHUT, NOT, ab("A: zayan vowurol thobathem.")), [ASKS_A, ASKS_B]);
    assert.deepEqual(asked(ab("A: zayan valewul dohol thobathem."), ab("B: zayan valewul dohor thawethem."), NOT), [ASKS_B]);
  });
});
