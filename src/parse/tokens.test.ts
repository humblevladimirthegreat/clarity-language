import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { scanChunks } from "../forms/span-scan.js";
import { segmentUtterance, tokenizeUtterance } from "../forms/tokenize.js";
import { classifyToTokenType, Force, HPlain, JoinV, OdoD, Polar, VPlain } from "./tokens.js";
import { classify } from "./classify.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { parseWord } from "../forms/word.js";
import { loadDefaultTables } from "./default-tables.js";

const tables = loadDefaultTables();

function lex(text: string) {
  return classify(parseWord(text), tables);
}

describe("segmentUtterance", () => {
  it("peels trailing period from a word", () => {
    assert.deepEqual(segmentUtterance("gululul.", defaultFormInventory()), [
      { kind: "word", text: "gululul", start: 0 },
      { kind: "punct", punct: "period" },
    ]);
  });

  it("gives each word its start in the text as given, past the leading whitespace", () => {
    assert.deepEqual(
      segmentUtterance("  zazozon  veyol.", defaultFormInventory()).flatMap((segment) => (segment.kind === "word" ? [[segment.text, segment.start]] : [])),
      [
        ["zazozon", 2],
        ["veyol", 11],
      ],
    );
  });
});

describe("classifyToTokenType", () => {
  it("maps each word to the token type of its reading", () => {
    const cases: [string, string][] = [
      // A list verb is a plain verb; a fence join is JoinV; a restrictor is a plain /h/ token.
      ["van", VPlain.name],
      ["val", JoinV.name],
      ["hal", HPlain.name],
      ["yal", Force.name],
      ["yaol", Polar.name],
      // A stand-in takes the token of its slot.
      ["darl", OdoD.name],
    ];
    assert.deepEqual(
      cases.map(([word]) => [word, classifyToTokenType(lex(word)).name]),
      cases,
    );
  });
});

describe("tokenizeUtterance", () => {
  it("tokenizes gululul. with period", () => {
    assert.deepEqual(
      tokenizeUtterance("gululul.", tables).map((token) => token.image),
      ["gululul", "."],
    );
  });
});

describe("tone marks", () => {
  it("emits attached and free-standing marks as tone segments", () => {
    assert.deepEqual(segmentUtterance("?! zazozon !!veyol ?{ hal }.", defaultFormInventory()), [
      { kind: "tone", mark: "?!", attached: false },
      { kind: "word", text: "zazozon", start: 3 },
      { kind: "tone", mark: "!!", attached: true },
      { kind: "word", text: "veyol", start: 13 },
      { kind: "tone", mark: "?", attached: true },
      { kind: "islandEdge", open: true },
      { kind: "word", text: "hal", start: 22 },
      { kind: "islandEdge", open: false },
      { kind: "punct", punct: "period" },
    ]);
  });
});

describe("scanChunks", () => {
  it("keeps a written span whole, with its tone mark and sentence mark, and splits island braces as their own chunks", () => {
    const cases: [string, string[]][] = [
      ["zazozon !d[zazozor vowurol]. dedudal", ["zazozon", "!d[zazozor vowurol].", "dedudal"]],
      ["zazozon { hogugem zodozel } vayebel", ["zazozon", "{", "hogugem", "zodozel", "}", "vayebel"]],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, scanChunks(text, defaultFormInventory()).map((chunk) => chunk.text)]),
      cases,
    );
  });
});
