/** The exchange's text (docs/meta/argument-map.md#text). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseConversation } from "../interpret/conversation.js";
import { ENDINGS, nameProblem, readExchange, writeExchange, type Exchange } from "./exchange.js";
import { ab } from "../ageben-marks.js";

const TEXT = ab(`Bea:
Cal:
Bea: zohol gugobum thahum blarl zohor vagowum.
> 1 5-6 1
Cal: zohor vagowum vul.
Cal: yuol.
`, "zohol gugobum thahum blarl zohor vagowum", "zohor vagowum vul", "yuol");

describe("an exchange's text", () => {
  it("reads two names, the turns, and a target as a turn and words in it", () => {
    assert.deepEqual(readExchange(TEXT), {
      names: ["Bea", "Cal"],
      turns: [
        { by: 0, text: ab("zohol gugobum thahum blarl zohor vagowum.") },
        { by: 1, text: ab("zohor vagowum vul."), target: { turn: 0, words: [0, 4, 5] } },
        { by: 1, text: ab("yuol.") },
      ],
    } satisfies Exchange);
  });

  it("reads back what it wrote as the same exchange", () => {
    const exchange = readExchange(TEXT);
    assert.deepEqual(readExchange(writeExchange(exchange)), exchange);
    const none: Exchange = { names: ["A", "B"], turns: [] };
    assert.deepEqual(readExchange(writeExchange(none)), none);
  });

  it("writes a turn of several lines on one", () => {
    const text = writeExchange({ names: ["A", "B"], turns: [{ by: 1, text: ab(" zohol vagowum.\n\n zohor gugobum. ") }] });
    assert.equal(text, ab("A:\nB:\nB: zohol vagowum. zohor gugobum.\n"));
  });

  it("is a conversation file: a target line is no turn", () => {
    const { names, turns } = parseConversation(TEXT);
    assert.deepEqual(names, ["Bea", "Cal"]);
    assert.deepEqual(turns.map((t) => [t.speaker, t.at, t.line]), [["Bea", 0, 3], ["Cal", 1, 5], ["Cal", 2, 6]]);
  });

  it("holds who confirmed which ending after the last turn, and a turn after them drops them", () => {
    const text = `${TEXT}! Cal: open > 1 5-6\n! Bea: crux agreed\n`;
    const exchange = readExchange(text);
    assert.deepEqual(exchange.confirmed, [
      { by: 1, ending: { name: "open", waitsOn: { turn: 0, words: [4, 5] } } },
      { by: 0, ending: { name: "crux agreed" } },
    ]);
    assert.deepEqual(readExchange(writeExchange(exchange)), exchange);
    assert.deepEqual(readExchange(ab(`${text}Bea: yaol.\n`, "yaol")), { ...readExchange(ab(`${TEXT}Bea: yaol.\n`, "yaol")) });
    for (const name of ENDINGS.filter((e) => e !== "open")) assert.deepEqual(readExchange(`${TEXT}! Bea: ${name}\n`).confirmed, [{ by: 0, ending: { name } }]);
  });

  it("refuses what is no exchange", () => {
    const refused = (text: string, why: RegExp) => assert.throws(() => readExchange(text), why);
    refused(ab("A: zohol vagowum.\n"), /starts with its two people/);
    refused("A:\nB:\nC:\n", /starts with its two people/);
    refused(ab("A:\nB:\nC: zohol vagowum.\n"), /line 3: C is not one of the two people/);
    refused(ab("A:\nB:\nA: zohol vagowum.\n+ C heard\n", "zohol vagowum"), /no witnesses/);
    refused(ab("A:\nB:\n> 1 1\nA: zohol vagowum.\n"), /the turn one before it/);
    refused(ab("A:\nB:\nA: zohol vagowum.\n> 1\nB: yaol.\n"), /a turn and its words/);
    refused(ab("A:\nB:\nA: zohol vagowum.\n> 1 2-1\nB: yaol.\n"), /first word to its last/);
    refused(ab("A:\nB:\nA: zohol vagowum.\n> 1 x\nB: yaol.\n"), /a word's number or a range/);
    refused(ab("A:\nB:\nA: zohol vagowum.\n> 1 1\n> 1 2\nB: yaol.\n"), /one target line/);
    const ends = (line: string, why: RegExp) => refused(ab(`A:\nB:\nA: zohol vagowum.\n${line}\n`), why);
    ends("! C: converged", /line 4: C is not one of the two people/);
    ends(ab("! A: won"), /line 4: an ending is one of converged, crux agreed/);
    ends("! A: open", /the claim it waits on evidence for/);
    ends("! A: converged > 1 1", /line 4: an ending is one of/);
    ends("! A: open > 2 1", /the turn one before it/);
    ends("! A", /line 4: a line that confirms/);
    ends("! A: converged\n! A: converged", /line 5: A confirms one ending/);
    refused("A:\nB:\n! A: converged\n", /line 3: a line that confirms/);
    refused(ab("A:\nB:\nA: zohol vagowum.\n> 1 1\n"), /line 4: a target line needs a turn after it/);
  });

  it("refuses to write what it could not read back", () => {
    assert.match(nameProblem("Mary Ann") ?? "", /starts with a letter/);
    assert.match(nameProblem("A", "A") ?? "", /different names/);
    const refused = (exchange: Exchange, why: RegExp) => assert.throws(() => writeExchange(exchange), why);
    refused({ names: ["A", "A"], turns: [] }, /different names/);
    refused({ names: ["A", "B"], turns: [{ by: 0, text: " " }] }, /turn 1 is empty/);
    refused({ names: ["A", "B"], turns: [{ by: 0, text: ab("yaol."), target: { turn: 0, words: [0] } }] }, /no part of an earlier turn/);
    refused({ names: ["A", "B"], turns: [], confirmed: [{ by: 0, ending: { name: "converged" } }] }, /after a turn/);
    refused({ names: ["A", "B"], turns: [{ by: 0, text: ab("zohol vagowum.") }], confirmed: [{ by: 0, ending: { name: "open", waitsOn: { turn: 1, words: [0] } } }] }, /a claim of the exchange/);
  });
});
