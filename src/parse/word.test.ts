// retie: skip
// The word grammar reads no lexicon: these spellings test word shapes, not roots.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseNumberStem, parseWord, WordParseError } from "./word.js";

// Each row: a spelling and the word it parses to, less its `raw`, as the parser builds it (a stand-in's `plural` is
// present and undefined). One row a shape the grammar tells apart.
const WORDS: [string, object][] = [
  ["dazawaln", { pos: "d", ending: "nameInstance", family: { kind: "content", roots: ["azawa"] } }],
  ["d^@<iPhone>", { pos: "d", ending: "nameInstance", family: { kind: "writingSpan", bracket: "<", payload: "iPhone", marks: ["^@"] } }],
  ["glelulul", { pos: "g", gl: true, ending: "concrete", family: { kind: "content", roots: ["elulu"] } }],
  ["+3", { ending: "concrete", family: { kind: "number", stem: { marker: "+", groups: [{ mantissa: "3" }] } } }],
  ["~+3", { ending: "abstract", family: { kind: "number", stem: { marker: "+", groups: [{ mantissa: "3" }] }, writingEndingMark: "~" } }],
  ["rar", { ending: "resume", family: { kind: "number", stem: { marker: "+", groups: [] } } }],
  ["=+", { ending: "resume", family: { kind: "number", stem: { marker: "+", groups: [] }, writingEndingMark: "=" } }],
  ["d_555,123,4567", { pos: "d", ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ mantissa: "555" }, { mantissa: "123" }, { mantissa: "4567" }] } } }],
  ["g+e0", { pos: "g", ending: "concrete", family: { kind: "number", stem: { marker: "+", groups: [], digitlessExp: "e0" } } }],
  ["v+0el", { pos: "v", ending: "concrete", family: { kind: "number", stem: { marker: "+", groups: [], digitlessExp: "0e" } } }],
  ["g+3e", { pos: "g", ending: "concrete", family: { kind: "number", stem: { marker: "+", groups: [], digitlessExp: "3e" } } }],
  ["g#12e-", { pos: "g", ending: "concrete", family: { kind: "number", stem: { marker: "#", groups: [], digitlessExp: "12e-" } } }],
  ["grubayebawal", { pos: "g", ending: "concrete", family: { kind: "number", stem: { marker: "-", groups: [], digitlessExp: "1.1e" } } }],
  ["g#-3e", { pos: "g", ending: "concrete", family: { kind: "number", stem: { marker: "#-", groups: [{ mantissa: "3" }], digitlessExp: "e" } } }],
  ["g+1e9", { pos: "g", ending: "concrete", family: { kind: "number", stem: { marker: "+", groups: [{ mantissa: "1", exponentSign: "wa", exponentDigits: "9" }] } } }],
  ["d[ vuwurul d<]> ]", { pos: "d", ending: "concrete", family: { kind: "writingSpan", bracket: "[", payload: " vuwurul d<]> ", marks: [] } }],
  ["D@<NaCl>", { pos: "d", ending: "named", family: { kind: "writingSpan", bracket: "<", payload: "NaCl", marks: ["@"] } }],
  ["tholozothom", { pos: "th", ending: "abstract", family: { kind: "x", xFamily: "sake", leftRoots: ["olozo"], stanceVowel: "o" } }],
  ["hewezathuzozer", { pos: "h", ending: "resume", family: { kind: "x", xFamily: "lateral", leftRoots: ["eweza"], rightRoots: ["uzoze"] } }],
  ["zrehubul", { pos: "z", ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "4b" }] } } }],
  ["z_thw", { pos: "z", ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "thw" }] } } }],
  ["zrethowal", { pos: "z", ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "thw" }] } } }],
  ["zre'ebal", { pos: "z", ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "e1" }] } } }],
  ["z@_nl", { pos: "z", ending: "named", family: { kind: "number", stem: { marker: "_", groups: [{ code: "nl" }] }, writingEndingMark: "@" } }],
  ["zrenulan", { pos: "z", ending: "named", family: { kind: "number", stem: { marker: "_", groups: [{ code: "nl" }] } } }],
  // The date stack `roe` is no code that starts with a vowel (`zre'ebal` above).
  ["zroebal", { pos: "z", ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ mantissa: "1" }], calendarOrdinal: true } } }],
  ["g_101.9vm", { pos: "g", ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "101.9vm" }] } } }],
  ["grebamobayenavemel", { pos: "g", ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "101.9vm" }] } } }],
  ["zrebayebabuxurahal", { pos: "z", ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["uraha"], numberStem: { marker: "_", groups: [{ code: "1.1b" }] } } }],
  ["vuzunexol", { pos: "v", ending: "concrete", family: { kind: "x", xFamily: "ability", leftRoots: ["uzune"], stanceVowel: "o" } }],
  ["gonumuthael", { pos: "g", ending: "concrete", family: { kind: "x", xFamily: "sake", leftRoots: ["onumu"], stanceVowel: "ae" } }],
  // `ae` is one stack in a feeling word (phonotactics.md#phonotactics).
  ["wuwathuraer", { pos: "w", ending: "resume", family: { kind: "x", xFamily: "sake", leftRoots: ["uwa"], stanceVowel: "u", horizon: "resume", locus: "ae" } }],
  ["gwuozuduyel", { pos: "g", ending: "concrete", family: { kind: "x", xFamily: "role", leftRoots: [], reachVowel: "uo", part: "z", rightRoots: ["uduye"] } }],
  ["zexual", { pos: "z", ending: "concrete", family: { kind: "joinMarker", series: "everythingBut", hook: { discourseHook: "replace", extraNoun: "at" } } }],
  ["daoxarayel", { pos: "d", ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "using", rightRoots: ["araye"] } }],
  ["gaemxohalal", { pos: "g", ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "over", rightRoots: ["ohala"] } }],
  ["guoxahehaxowurel", { pos: "g", ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "against", rightRoots: ["aheha", "owure"] } }],
  ["uoxavuvul", { ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "against", rightRoots: ["avuvu"] } }],
  ["zuoxavuvuthol", { pos: "z", ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "against", rightRoots: ["avuvu"], reachVowel: "o" } }],
  ["bluoxavuvul", { pos: "b", bl: true, ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "against", rightRoots: ["avuvu"] } }],
  ["awalalual", { ending: "concrete", family: { kind: "hookCompound", leftRoot: "awala", leftEnding: "concrete", hook: "outOf" } }],
  ["ululon", { ending: "named", family: { kind: "content", roots: ["ululo"] } }],
  ["dragemxezuyol", { pos: "d", ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["ezuyo"], numberStem: { marker: "+", groups: [{ mantissa: "3" }] }, approx: true } }],
  ["zragexahehaxowurel", { pos: "z", ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["aheha", "owure"], numberStem: { marker: "+", groups: [{ mantissa: "3" }] } } }],
  ["zruobaxezuyol", { pos: "z", ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["ezuyo"], numberStem: { marker: "#-", groups: [{ mantissa: "1" }] } } }],
  ["zruebaxezuyol", { pos: "z", ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["ezuyo"], numberStem: { marker: "_-", groups: [{ mantissa: "1" }] } } }],
  ["zruwubayamoxaram", { pos: "z", ending: "abstract", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["ara"], numberStem: { marker: "-", groups: [{ exponentSign: "wu", exponentDigits: "1", mantissa: "0", hasJa: true }] } } }],
  ["zrebadothegexohahal", { pos: "z", ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["ohaha"], numberStem: { marker: "_", groups: [{ mantissa: "12" }, { mantissa: "3" }] } } }],
  ["zrobathemomomoxobewom", { pos: "z", ending: "abstract", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["obewo"], numberStem: { marker: "#", groups: [{ mantissa: "1" }, { mantissa: "000" }] } } }],
  ["zal", { pos: "z", ending: "concrete", family: { kind: "joinMarker", series: "and" } }],
  ["zarx", { pos: "z", ending: "resume", plural: true, family: { kind: "joinMarker", series: "and" } }],
  ["zwuar", { pos: "z", ending: "resume", family: { kind: "tag", vowels: ["u", "a"] } }],
  ["darl", { pos: "d", ending: "standInLocked", plural: undefined, family: { kind: "joinMarker", series: "and" } }],
  ["darm", { pos: "d", ending: "standInOpen", plural: undefined, family: { kind: "joinMarker", series: "and" } }],
  ["zuzuzuxogovexadedan", { pos: "z", ending: "named", family: { kind: "x", xFamily: "compound", leftRoots: ["uzuzu"], rightRoots: ["ogove", "adeda"] } }],
  ["zwuzarayel", { pos: "z", ending: "concrete", family: { kind: "x", xFamily: "role", leftRoots: [], reachVowel: "u", part: "z", rightRoots: ["araye"] } }],
  ["hwuzam", { pos: "h", ending: "abstract", family: { kind: "say", reach: "u", part: "z", answer: "a" } }],
  ["hwozuduyel", { pos: "h", ending: "concrete", family: { kind: "x", xFamily: "role", leftRoots: [], reachVowel: "o", part: "z", rightRoots: ["uduye"] } }],
  ["dwuther", { pos: "d", ending: "resume", family: { kind: "x", xFamily: "pointer", leftRoots: [], reachVowel: "u", part: "th", pointerVowel: "e" } }],
];

// Spellings no word has: a bad mark or span, a missing group separator, a code with an exponent, percent or x,
// a hooked join or hook prefix the shape refuses, a numeric prefix on a body it refuses, a reversed stack, an ending
// letter after a bare marker symbol, a comma (spoken `the`) between a letter and a digit of a code.
const REJECTED = [
  "d^<iPhone>", "~+", "d[=]", "d[hi", "hewezathwazar", "hrovothamol", "g#1.9vm", "grobayenavemel", "zrezayol", "z_1xb",
  "vwazuwuruxam", "zoxarl", "guelxavuvul", "gorxahehal", "zolovelrawal", "zragexal", "zrageyuxezuyol", "zruabaxezuyol",
  "zroebaxezuyol", "zragexezuyerl", "zrawamoxolamal", "zrawamoyagexolamal", "zrowamoyamoxolamal", "zruwugexezuyol",
  "zruwagexolamal", "zrubayoxezuyol", "hweral", "zwazuduyethel", "yoal", "wuwathuroar", "g+l", "g+m", "g#r", "g_#l",
  "=+l", "g_b,12", "g_1,b", "g_a1,b2", "grebuthebadol", "grebathebul",
];

describe("parseWord", () => {
  it("parses each spelling to its word", () => {
    assert.deepEqual(
      WORDS.map(([input]) => {
        const { raw: _raw, ...word } = parseWord(input);
        return [input, word];
      }),
      WORDS,
    );
  });

  it("rejects each spelling no word has", () => {
    for (const input of REJECTED) assert.throws(() => parseWord(input), WordParseError, input);
  });

  it("names the reservation row a rejected word's shape matches, parsed alone (after-the-tables.md#words)", () => {
    // Twice: the second call reads the memoized Peggy error and still sets the shape.
    for (let pass = 0; pass < 2; pass++) {
      assert.throws(
        () => parseWord("zweyual"),
        (error: unknown) => error instanceof WordParseError && error.shape?.id === "reserved.roleNonPart",
      );
    }
  });
});

describe("parseNumberStem — a number stem read alone", () => {
  it("reads a body the numeric prefix refuses, and the whole string or nothing", () => {
    assert.deepEqual(
      ["rawamo", "rado", "radobe", "olama"].map((text) => parseNumberStem(text)),
      [{ marker: "+", groups: [], digitlessExp: "e0" }, { marker: "+", groups: [{ mantissa: "2" }] }, undefined, undefined],
    );
  });
});
