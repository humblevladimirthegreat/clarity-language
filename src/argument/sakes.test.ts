/** The sake question (docs/meta/argument-map.md#sake-question): who is asked what an act is for, and what answers it. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readExchange } from "./exchange.js";
import { listsOf } from "./lists.js";
import { sakeQuestions } from "./sakes.js";

const tables = loadDefaultTables();
const asked = (...turns: string[]): string[] => {
  const lists = listsOf(readExchange(["A:", "B:", ...turns].join("\n")), tables);
  assert.deepEqual(lists.notRead, []);
  return sakeQuestions(lists).map(({ call }) => `${"AB"[call.by]}: ${call.text}`);
};
const SHUT = "A: yol zayan valewul dohol.";
const NOT = "B: yul zayan valewul dohor.";
const [ASKS_A, ASKS_B] = ["A: zayan valewul dohol", "B: zayan valewul dohor"];

describe("the sake question", () => {
  it("asks each of two people who want opposite things and have named no sake", () => {
    assert.deepEqual(asked(SHUT, NOT), [ASKS_A, ASKS_B]);
    assert.deepEqual(asked(SHUT, "B: zayan valewul vul dohor thawethem."), [ASKS_A]);
    assert.deepEqual(asked("A: zohol gugobum. zayan valewul dohor thobathem.", "B: zohor gugobum. zayan valewul vul dohor thawethem."), []);
  });

  it("asks nobody while they want the same, or one has said nothing of the act", () => {
    assert.deepEqual(asked(SHUT, "B: yaol."), []);
    assert.deepEqual(asked(SHUT, "B: zohor gugobum."), []);
  });

  it("asks nobody while one denies what the other said: a claim, one passed on, a link, a whole sentence", () => {
    assert.deepEqual(asked(`${SHUT} zohor vagowum.`, `${NOT} zohor vagowum vul.`), []);
    assert.deepEqual(asked(`${SHUT} zohor thebam blalazun vagowum.`, `${NOT} zohor vagowum vul.`), []);
    assert.deepEqual(asked(`${SHUT} zohor gugobum thahum blarl zodozel vodozel.`, `${NOT} zohor gugobum. zodozer vodozel. zohor gugobum thahum thul blarl zodozer vodozel.`), []);
    assert.deepEqual(asked(SHUT, NOT, "A: zohol galayom.", "B: yuol."), []);
  });

  it("asks again once a no to a whole sentence says which part is meant or has nothing left to deny, and a denial is taken back", () => {
    assert.deepEqual(asked(SHUT, NOT, "A: zohol galayom.", "B: yuol.", "A: zohor galayom gul."), [ASKS_A, ASKS_B]);
    assert.deepEqual(asked(SHUT, NOT, "A: zohol galayom.", "B: yuol.", "A: zohor galayom."), []);
    assert.deepEqual(asked(SHUT, NOT, "A: zohol galayom.", "B: yuol. zohor galayom."), [ASKS_A, ASKS_B]);
    assert.deepEqual(asked(`${SHUT} zohor vagowum.`, `${NOT} zohor vagowum vul.`, "B: zohor vagowum."), [ASKS_A, ASKS_B]);
  });

  it("goes away once they answer: on the act said again, or with the sake word alone", () => {
    for (const said of ["zayan valewul dohor thobathem.", "yol zayan valewul dohor thobathem.", "zayan valewul dohor thobathom.", "thobathem.", "thobathom."]) assert.deepEqual(asked(SHUT, NOT, `A: ${said}`), [ASKS_B], said);
    assert.deepEqual(asked(SHUT, NOT, "A: thobathem.", "B: thawethem."), []);
    // A sake once named stays named when the act is said again without it.
    assert.deepEqual(asked(SHUT, NOT, "A: zayan valewul dohor thobathem. yol zayan valewul dohor."), [ASKS_B]);
  });

  it("an effect on a sake answers for the side it speaks for", () => {
    assert.deepEqual(asked(SHUT, NOT, "A: zayan valewul dohor thobatham."), [ASKS_B]);
    assert.deepEqual(asked(SHUT, NOT, "B: zayan valewul dohor thawethum."), [ASKS_A]);
    assert.deepEqual(asked(SHUT, NOT, "A: zayan valewul dohor thobathum."), [ASKS_A, ASKS_B]);
  });

  it("does not take a question, another act's sake, or the sake of a side since left for an answer", () => {
    assert.deepEqual(asked(SHUT, NOT, "A: yel thobathem."), [ASKS_A, ASKS_B]);
    assert.deepEqual(asked(SHUT, NOT, "A: zayan vowurol thobathem."), [ASKS_A, ASKS_B]);
    assert.deepEqual(asked("A: zayan valewul dohol thobathem.", "B: zayan valewul dohor thawethem.", NOT), [ASKS_B]);
  });
});
