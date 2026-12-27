// retie: skip
// The word grammar reads no lexicon: these spellings test word shapes, not roots.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseNumberStem, parseWord, WordParseError } from "./word.js";
import { memberText } from "./set-jobs.js";
import { written } from "./test-spelling.js";
import { onEnding } from "./word-endings.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";

// Each row: a spelling and the word it parses to, less its `raw`, as the parser builds it (a stand-in's `plural` is
// present and undefined). One row a shape the grammar tells apart.
const WORDS = ([
  ["dazawaln", { pos: ROLE.object, ending: "nameInstance", family: { kind: "content", roots: ["azawa"] } }],
  ["d^@<iPhone>", { pos: ROLE.object, ending: "nameInstance", family: { kind: "writingSpan", bracket: "<", payload: "iPhone", marks: ["^@"] } }],
  ["glelulul", { pos: ROLE.adjective, gl: true, ending: "concrete", family: { kind: "content", roots: ["elulu"] } }],
  ["+3", { ending: "concrete", family: { kind: "number", stem: { marker: "+", groups: [{ mantissa: "3" }] } } }],
  ["~+3", { ending: "abstract", family: { kind: "number", stem: { marker: "+", groups: [{ mantissa: "3" }] }, writingEndingMark: "~" } }],
  ["rar", { ending: "resume", family: { kind: "number", stem: { marker: "+", groups: [] } } }],
  ["=+", { ending: "resume", family: { kind: "number", stem: { marker: "+", groups: [] }, writingEndingMark: "=" } }],
  ["d_555,123,4567", { pos: ROLE.object, ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ mantissa: "555" }, { mantissa: "123" }, { mantissa: "4567" }] } } }],
  ["g+e0", { pos: ROLE.adjective, ending: "concrete", family: { kind: "number", stem: { marker: "+", groups: [], digitlessExp: "e0" } } }],
  ["v+0el", { pos: ROLE.verb, ending: "concrete", family: { kind: "number", stem: { marker: "+", groups: [], digitlessExp: "0e" } } }],
  ["g+3e", { pos: ROLE.adjective, ending: "concrete", family: { kind: "number", stem: { marker: "+", groups: [], digitlessExp: "3e" } } }],
  ["g#12e-", { pos: ROLE.adjective, ending: "concrete", family: { kind: "number", stem: { marker: "#", groups: [], digitlessExp: "12e-" } } }],
  ["grubayebawal", { pos: ROLE.adjective, ending: "concrete", family: { kind: "number", stem: { marker: "-", groups: [], digitlessExp: "1.1e" } } }],
  ["g#-3e", { pos: ROLE.adjective, ending: "concrete", family: { kind: "number", stem: { marker: "#-", groups: [{ mantissa: "3" }], digitlessExp: "e" } } }],
  ["g+1e9", { pos: ROLE.adjective, ending: "concrete", family: { kind: "number", stem: { marker: "+", groups: [{ mantissa: "1", exponentSign: "wa", exponentDigits: "9" }] } } }],
  ["d[ vuwurul d<]> ]", { pos: ROLE.object, ending: "concrete", family: { kind: "writingSpan", bracket: "[", payload: written(" vuwurul d<]> "), marks: [] } }],
  ["D@<NaCl>", { pos: ROLE.object, ending: "named", family: { kind: "writingSpan", bracket: "<", payload: "NaCl", marks: ["@"] } }],
  ["tholozothom", { pos: ROLE.stance, ending: "abstract", family: { kind: "x", xFamily: "sake", leftRoots: ["olozo"], stanceVowel: "back" } }],
  ["hewezathuzozer", { pos: ROLE.adverb, ending: "resume", family: { kind: "x", xFamily: "lateral", leftRoots: ["eweza"], rightRoots: ["uzoze"] } }],
  ["zrehubul", { pos: ROLE.subject, ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "4b" }] } } }],
  ["z_thw", { pos: ROLE.subject, ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "thw" }] } } }],
  ["zrethowal", { pos: ROLE.subject, ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "thw" }] } } }],
  ["zre'ebal", { pos: ROLE.subject, ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "e1" }] } } }],
  ["z@_nl", { pos: ROLE.subject, ending: "named", family: { kind: "number", stem: { marker: "_", groups: [{ code: "nl" }] }, writingEndingMark: "@" } }],
  ["zrenulan", { pos: ROLE.subject, ending: "named", family: { kind: "number", stem: { marker: "_", groups: [{ code: "nl" }] } } }],
  // The date stack `roe` is no code that starts with a vowel (`zre'ebal` above).
  ["zroebal", { pos: ROLE.subject, ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ mantissa: "1" }], calendarOrdinal: true } } }],
  ["g_101.9vm", { pos: ROLE.adjective, ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "101.9vm" }] } } }],
  ["grebamobayenavemel", { pos: ROLE.adjective, ending: "concrete", family: { kind: "number", stem: { marker: "_", groups: [{ code: "101.9vm" }] } } }],
  ["zrebayebabuxurahal", { pos: ROLE.subject, ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["uraha"], numberStem: { marker: "_", groups: [{ code: "1.1b" }] } } }],
  ["vuzunexol", { pos: ROLE.verb, ending: "concrete", family: { kind: "x", xFamily: "ability", leftRoots: ["uzune"], stanceVowel: "back" } }],
  ["gonumuthael", { pos: ROLE.adjective, ending: "concrete", family: { kind: "x", xFamily: "sake", leftRoots: ["onumu"], stanceVowel: "openFront" } }],
  // `ae` is one stack in a feeling word (phonotactics.md#phonotactics).
  ["wuwathuraer", { pos: ROLE.nextDescriber, ending: "resume", family: { kind: "x", xFamily: "sake", leftRoots: ["uwa"], stanceVowel: "close", horizon: "resume", locus: "openFront" } }],
  ["gwuozuduyel", { pos: ROLE.adjective, ending: "concrete", family: { kind: "x", xFamily: "role", leftRoots: [], reachVowel: "closeBack", part: ROLE.subject, rightRoots: ["uduye"] } }],
  ["zexual", { pos: ROLE.subject, ending: "concrete", family: { kind: "joinMarker", series: "everythingBut", hook: { discourseHook: "replace", extraNoun: "at" } } }],
  ["daoxarayel", { pos: ROLE.object, ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "using", rightRoots: ["araye"] } }],
  ["gaemxohalal", { pos: ROLE.adjective, ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "over", rightRoots: ["ohala"] } }],
  ["guoxahehaxowurel", { pos: ROLE.adjective, ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "against", rightRoots: ["aheha", "owure"] } }],
  ["uoxavuvul", { ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "against", rightRoots: ["avuvu"] } }],
  ["zuoxavuvuthol", { pos: ROLE.subject, ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "against", rightRoots: ["avuvu"], reachVowel: "back" } }],
  ["bluoxavuvul", { pos: ROLE.extraNoun, bl: true, ending: "concrete", family: { kind: "x", xFamily: "hookPrefix", leftRoots: [], hook: "against", rightRoots: ["avuvu"] } }],
  ["awalalual", { ending: "concrete", family: { kind: "hookCompound", leftRoot: "awala", leftEnding: "concrete", hook: "outOf" } }],
  ["vowuroluel", { pos: ROLE.verb, ending: "concrete", family: { kind: "hookCompound", leftRoot: "owuro", leftEnding: "concrete", hook: "through" } }],
  ["ululon", { ending: "named", family: { kind: "content", roots: ["ululo"] } }],
  ["dragemxezuyol", { pos: ROLE.object, ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["ezuyo"], numberStem: { marker: "+", groups: [{ mantissa: "3" }] }, approx: true } }],
  ["zragexahehaxowurel", { pos: ROLE.subject, ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["aheha", "owure"], numberStem: { marker: "+", groups: [{ mantissa: "3" }] } } }],
  ["zruobaxezuyol", { pos: ROLE.subject, ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["ezuyo"], numberStem: { marker: "#-", groups: [{ mantissa: "1" }] } } }],
  ["zruebaxezuyol", { pos: ROLE.subject, ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["ezuyo"], numberStem: { marker: "_-", groups: [{ mantissa: "1" }] } } }],
  ["zruwubayamoxaram", { pos: ROLE.subject, ending: "abstract", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["ara"], numberStem: { marker: "-", groups: [{ exponentSign: "wu", exponentDigits: "1", mantissa: "0", hasJa: true }] } } }],
  ["zrebadothegexohahal", { pos: ROLE.subject, ending: "concrete", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["ohaha"], numberStem: { marker: "_", groups: [{ mantissa: "12" }, { mantissa: "3" }] } } }],
  ["zrobathemomomoxobewom", { pos: ROLE.subject, ending: "abstract", family: { kind: "x", xFamily: "numeric", leftRoots: [], rightRoots: ["obewo"], numberStem: { marker: "#", groups: [{ mantissa: "1" }, { mantissa: "000" }] } } }],
  ["zal", { pos: ROLE.subject, ending: "concrete", family: { kind: "joinMarker", series: "and" } }],
  ["zarx", { pos: ROLE.subject, ending: "resume", plural: true, family: { kind: "joinMarker", series: "and" } }],
  ["zwuar", { pos: ROLE.subject, ending: "resume", family: { kind: "tag", vowels: ["close", "open"] } }],
  ["darl", { pos: ROLE.object, ending: "standInLocked", plural: undefined, family: { kind: "joinMarker", series: "and" } }],
  ["darm", { pos: ROLE.object, ending: "standInOpen", plural: undefined, family: { kind: "joinMarker", series: "and" } }],
  ["zuzuzuxogovexadedan", { pos: ROLE.subject, ending: "named", family: { kind: "x", xFamily: "compound", leftRoots: ["uzuzu"], rightRoots: ["ogove", "adeda"] } }],
  ["zwuzarayel", { pos: ROLE.subject, ending: "concrete", family: { kind: "x", xFamily: "role", leftRoots: [], reachVowel: "close", part: ROLE.subject, rightRoots: ["araye"] } }],
  ["hwuzam", { pos: ROLE.adverb, ending: "abstract", family: { kind: "say", reach: "close", part: ROLE.subject, answer: "open" } }],
  ["hwozuduyel", { pos: ROLE.adverb, ending: "concrete", family: { kind: "x", xFamily: "role", leftRoots: [], reachVowel: "back", part: ROLE.subject, rightRoots: ["uduye"] } }],
  ["dwuther", { pos: ROLE.object, ending: "resume", family: { kind: "x", xFamily: "pointer", leftRoots: [], reachVowel: "close", part: ROLE.stance, pointerVowel: "front" } }],
] satisfies [string, object][]).map(([text, word]): [string, object] => [written(text), word]);

// The letters of the spellings below, by job: `written` respells only a word that parses.
const [z, d, g, h, v, w, y] = ([ROLE.subject, ROLE.object, ROLE.adjective, ROLE.adverb, ROLE.verb, ROLE.nextDescriber, ROLE.act] as const).map((role) => memberText("form.roleLetter", role));
const [l, m, r, rl] = ([ENDING.concrete, ENDING.abstract, ENDING.resume, ENDING.standInLocked] as const).map((ending) => onEnding("", ending));

// Spellings no word has: a bad mark or span, a missing group separator, a code with an exponent, percent or x,
// a hooked join or hook prefix the shape refuses, a numeric prefix on a body it refuses, a reversed stack, an ending
// letter after a bare marker symbol, a root's cluster `lr` (its letters, no ending's), a comma (spoken `the`) between a letter and a digit of a code, a three-letter root + a stacked hook.
const REJECTED = [
  `${d}^<iPhone>`, "~+", `${d}[=]`, `${d}[hi`, `${h}ewezathwa${z}a${r}`, `${h}rovothamo${l}`, `${g}#1.9vm`,
  `${g}robayenaveme${l}`, `${z}rezayo${l}`, `${z}_1xb`, `${v}wa${z}uwuruxa${m}`, `${z}oxa${rl}`,
  `${g}ue${l}xavuvu${l}`, `${g}o${r}xaheha${l}`, `${z}olovelrawa${l}`, `${z}ragexa${l}`, `${z}rageyuxezuyo${l}`,
  `${z}ruabaxezuyo${l}`, `${z}roebaxezuyo${l}`, `${z}ragexezuye${rl}`, `${z}rawamoxolama${l}`,
  `${z}rawamoyagexolama${l}`, `${z}rowamoyamoxolama${l}`, `${z}ruwugexezuyo${l}`, `${z}ruwagexolama${l}`,
  `${z}rubayoxezuyo${l}`, `${h}wera${l}`, `${z}wa${z}uduyethe${l}`, `${y}oa${l}`, `${w}uwathu${r}oa${r}`, `${g}+${l}`,
  `${g}+${m}`, `${g}#${r}`, `${g}_#${l}`, `=+${l}`, `${g}_b,12`, `${g}_1,b`, `${g}_a1,b2`, `${g}rebuthebado${l}`,
  `${g}rebathebu${l}`, `${v}aba${m}ue${l}`, `${v}aba${l}ue${l}`,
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
        () => parseWord(`${z}we${y}ua${l}`),
        (error: unknown) => error instanceof WordParseError && error.shape?.id === "reserved.roleNonPart",
      );
    }
  });

  it("keeps a rejected word's error without the trace that holds its whole parse, and throws one with a trace of its own", () => {
    assert.throws(() => parseWord(REJECTED[0]!), (error: unknown) => {
      assert.ok(error instanceof WordParseError);
      assert.equal(error.peggyError.stack, `SyntaxError: ${error.message}`);
      assert.match(error.stack ?? "", /\n\s+at /);
      return true;
    });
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
