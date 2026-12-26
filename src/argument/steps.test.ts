/** Open steps (docs/meta/argument-map.md#open-steps): what leaves a reason open, and what settles it. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readExchange } from "./exchange.js";
import { listsOf } from "./lists.js";
import { openSteps } from "./steps.js";

const tables = loadDefaultTables();
const open = (...turns: string[]): string[] => {
  const exchange = readExchange(["A:", "B:", ...turns].join("\n"));
  const lists = listsOf(exchange, tables);
  assert.deepEqual(lists.notRead, []);
  return openSteps(exchange, lists).map((s) => `${"AB"[s.by]}: ${s.text}`);
};
const BECAUSE = "A: zohol gugobum thahum blarl zohor vagowum.";

describe("open steps", () => {
  it("a reason nobody has supported or challenged, whoever it comes from and whatever it is given for", () => {
    assert.deepEqual(open(BECAUSE), ["A: zohor vagowum"]);
    assert.deepEqual(open("A: zohol gugobum thahum blarl zohor thugem vagowum."), ["A: zohor thugem vagowum"]);
    assert.deepEqual(open("A: zayan valewul dohol thobathem thahum blarl zohor thebam blalazun vagowum."), ["A: zohor thebam blalazun vagowum"]);
  });

  it("stays open after an answer to something else, a no to the whole sentence and a question", () => {
    for (const reply of ["zohor gugobum.", "yuol.", "yel zohor vagowum."]) assert.deepEqual(open(BECAUSE, `B: ${reply}`), ["A: zohor vagowum"], reply);
  });

  it("supported: the other person claims it too, or someone gives a reason for it", () => {
    assert.deepEqual(open(BECAUSE, "B: zohor vagowum."), []);
    assert.deepEqual(open(BECAUSE, "B: yaol."), []);
    assert.deepEqual(open("A: zohol gugobum thahum blarl zohor vagowum thahum blarl verulal."), ["A: verulal"]);
  });

  it("challenged: the other person denies it, denies that it is why, or questions how its giver knows it", () => {
    assert.deepEqual(open(BECAUSE, "B: zohor vagowum vul."), []);
    assert.deepEqual(open(BECAUSE, "B: zohor gugobum thahum thul blarl zohor vagowum."), []);
    const heard = "A: zohol gugobum thahum blarl zohor thebam vagowum.";
    assert.deepEqual(open(heard, "> 1 6", "B: yel zar varn darth."), []);
    // The same question to the claim itself asks about the claim.
    assert.deepEqual(open(heard, "> 1 5-7", "B: yel zar varn darth."), ["A: zohor thebam vagowum"]);
  });

  it("goes with what it stands on: a reason, or the claim it was given for, since taken back", () => {
    assert.deepEqual(open(BECAUSE, "A: zohor vagowum vul."), []);
    assert.deepEqual(open(BECAUSE, "A: zohor gugobum gul."), []);
  });
});
