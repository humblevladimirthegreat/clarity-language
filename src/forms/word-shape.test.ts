// retie: skip
// The matcher reads no lexicon: these spellings test word shapes, not roots.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkWordShape } from "../grammar/check-word-shape.js";
import { grammar as shapeRowsGrammar } from "../grammar/shape-rows.js";
import type { WordShape } from "../grammar/types.js";
import { matchWordShape, shapeRowMatches, shapeRules, wordShapeEnds, wordShapeMatches } from "./word-shape.js";

/** A hook prefix with two hook vowels: `g-` + `e` `a` + `x` + root + ending (`geaxavuvul`). */
const TWO_HOOK_VOWELS: WordShape = {
  parts: [
    { name: "PoS", set: "form.roleLetter", jobs: ["adjective", "subject", "object", "extraNoun", "adverb"] },
    { repeat: { name: "HOOK", set: "form.vowelSeries", jobs: ["open", "front", "back", "close"] }, min: 2, max: 2 },
    { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] },
    { name: "ROOT", root: true },
    { repeat: { seq: [{ name: "x", set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "ROOT", root: true }] }, min: 0 },
    { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] },
    { optional: { name: "plural", set: "form.pluralMark" } },
  ],
};

/** A numeric prefix whose body is a ones band (`numeric.reserved.onesBand`), in today's NumberBody fields. */
const ONES_BAND: WordShape = {
  parts: [
    { name: "PoS", set: "form.roleLetter" },
    { name: "NUM", body: { markers: ["ra"], tails: ["wamo", "wuba"] } },
    { name: "seam", set: "form.wordMark", jobs: ["compoundSeam", "approximateSeam"] },
    { name: "ROOT", root: true },
    { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInLocked", "standInOpen", "standInNamed", "standInBack"] },
  ],
};

/** A choice, an optional part and a rest. */
const CHOICE: WordShape = {
  parts: [
    { choice: [{ name: "w", glyph: ["w"] }, { name: "h", letters: "form.letter", jobs: ["glottalFricative"] }] },
    { optional: { name: "a", glyph: ["a"] } },
    { name: "tail", rest: true },
  ],
};

/** An `h` between two rests: `th` is one letter, so no part ends inside it. */
const LONE_H: WordShape = { parts: [{ name: "head", rest: true }, { name: "h", glyph: ["h"] }, { name: "tail", rest: true }] };

/** Digits with a comma between each two, then the named shape `test.ending`, not followed by an `x`. */
const DIGIT_LIST: WordShape = {
  parts: [
    { name: "PoS", set: "form.roleLetter", jobs: ["subject"] },
    { repeat: { name: "digit", letters: "digit" }, min: 2, max: 3, separator: { glyph: [","] } },
    { followedBy: { glyph: ["l", "m"] } },
    { capture: { shape: "test.ending" }, name: "end" },
    { notFollowedBy: { glyph: ["x"] } },
  ],
};
const ENDING: WordShape = { parts: [{ name: "ending", set: "parser.ENDINGS" }] };

describe("matchWordShape", () => {
  const shapes = new Map([["test.ending", ENDING]]);
  it("lays each shape over the words of its shape, and misses the others", () => {
    const cases: [WordShape, string, boolean][] = [
      [TWO_HOOK_VOWELS, "zeamxavuvuxolamal", true],
      [TWO_HOOK_VOWELS, "gaxavuvul", false],
      [ONES_BAND, "zrawamoxolamal", true],
      [ONES_BAND, "zrawubaxolamal", true],
      [ONES_BAND, "zruwamoxolamal", false],
      [ONES_BAND, "zradoxolamal", false],
      [CHOICE, "hon", true],
      [CHOICE, "zan", false],
      [LONE_H, "ahan", true],
      [LONE_H, "athan", false],
      [DIGIT_LIST, "z1,2l", true],
      [DIGIT_LIST, "z1,2,3m", true],
      [DIGIT_LIST, "z12l", false],
      [DIGIT_LIST, "z1,2,3,4l", false],
      [DIGIT_LIST, "z1,2n", false],
      [DIGIT_LIST, "z1,2lx", false],
    ];
    assert.deepEqual(
      cases.map(([shape, word]) => [word, matchWordShape(shape, word, { shapes })]),
      cases.map(([, word, matches]) => [word, matches]),
    );
  });
  it("reads `th` as one letter in a letter class", () => {
    const shape: WordShape = { parts: [{ repeat: { letters: "form.roleLetter" } }] };
    assert.deepEqual(["thz", "zth", "tz"].map((word) => matchWordShape(shape, word)), [true, true, false]);
  });
  it("runs a check part's named function at the place the shape has reached", () => {
    const fns = { atThree: { why: "a test", test: (_text: string, at: number) => at === 3 } };
    const shape: WordShape = { parts: [{ name: "head", rest: true }, { check: "atThree" }, { name: "tail", rest: true }] };
    assert.equal(matchWordShape(shape, "abcd", { fns }), true);
    assert.equal(matchWordShape(shape, "abc", { fns }), false);
    assert.throws(() => matchWordShape(shape, "abcd"), /atThree/);
  });
  it("reads a joined atom's combinations, and a job test of the set part read before it, in a lookahead too", () => {
    const shape: WordShape = {
      parts: [
        { notFollowedBy: { seq: [{ name: "m", set: "form.numberMarker" }, { jobOf: "m", jobs: ["label"] }] } },
        { name: "marker", set: "form.numberMarker" },
        { jobOf: "marker", notJobs: ["errorBound"] },
        { joined: [{ glyph: ["0", "1"] }, { set: "form.writtenExponent" }] },
      ],
    };
    const words = ["ra0e", "rue1e-", "roe0e", "rua0e", "re0e", "ra2e", "ra0"];
    assert.deepEqual(words.map((word) => matchWordShape(shape, word)), [true, true, true, false, false, false, false]);
    assert.throws(() => matchWordShape({ parts: [{ name: "x", glyph: ["a"] }, { jobOf: "x", jobs: ["a"] }] }, "a"), /job test of x names no set part/);
  });
  it("throws on a set or job no table holds, a shape not given, or an atom of no kind", () => {
    assert.throws(() => matchWordShape({ parts: [{ set: "form.none" }] }, "a"), /form\.none/);
    assert.throws(() => matchWordShape({ parts: [{ set: "form.letter", jobs: ["none"] }] }, "a"), /job none/);
    assert.throws(() => matchWordShape({ parts: [{ shape: "test.none" }] }, "a"), /test\.none/);
    assert.throws(() => matchWordShape({ parts: [{ name: "PoS" } as never] }, "a"), /PoS: one of/);
  });
});

describe("wordShapeMatches", () => {
  const rows = [
    { id: "test.twoHookVowels", wordShape: TWO_HOOK_VOWELS },
    { id: "test.onesBand", wordShape: ONES_BAND },
    { id: "test.digitList", wordShape: DIGIT_LIST },
    { id: "test.ending", wordShape: ENDING },
    { id: "test.noShape" },
  ];
  it("returns the ids of the rows whose shape matches, a shape part naming a row by its id", () => {
    assert.deepEqual(wordShapeMatches("geaxavuvul", rows), ["test.twoHookVowels"]);
    assert.deepEqual(wordShapeMatches("zrawamoxolamal", rows), ["test.onesBand"]);
    assert.deepEqual(wordShapeMatches("z1,2m", rows), ["test.digitList"]);
    assert.deepEqual(wordShapeMatches("n", rows), ["test.ending"]);
    assert.deepEqual(wordShapeMatches("zradoxolamal", rows), []);
  });
});

describe("the shape rows of the word grammar (grammar-tables.md#shape-rows)", () => {
  const rows = shapeRowsGrammar.wordShapes;
  const names = new Set([...shapeRules(rows).keys()]);

  it("each row passes the shape check, naming rules of the rows and hand-written rules", () => {
    const problems: string[] = [];
    for (const row of rows) checkWordShape(row.shape, (message) => problems.push(`${row.id}: ${message}`), names);
    assert.deepEqual(problems, []);
  });

  it("lays a rule's rows over a word by its rows, the checks and the hand-written rules included", () => {
    const cases: [string, string, string[]][] = [
      ["gl[azozon]", "writingSpan", ["writingSpan.1"]],
      ["gl[=]", "writingSpan", []],
      ["z+3", "freeNumber", ["freeNumber.1"]],
      ["z+l", "freeNumber", []],
      ["zragel", "freeNumber", ["freeNumber.2"]],
      ["ar", "hook", ["hook.1"]],
      ["zwazuduyel", "prefixedWord", ["prefixedWord.4"]],
      ["hwazam", "prefixedWord", ["prefixedWord.3"]],
      ["blabal", "prefixedWord", ["prefixedWord.2"]],
      ["blerulal", "prefixedWord", ["prefixedWord.2"]],
      ["ragel", "citation", ["citation.2"]],
      ["=+", "citation", ["citation.2"]],
      ["abalbbal", "citation", ["citation.4"]], ["zabalbbal", "prefixedWord", ["prefixedWord.4"]],
      ["erulal", "citation", ["citation.4"]], ["erulalal", "citation", ["citation.4", "citation.5"]],
      ["guwathamam", "prefixedWord", ["prefixedWord.4"]],
      ["ragexabal", "citation", ["citation.1"]],
    ];
    for (const [text, rule, ids] of cases) assert.deepEqual(shapeRowMatches(text, rows, rule), ids, `${text} as ${rule}`);
    assert.deepEqual(shapeRowMatches("guwathamam", rows, "xWord", { shapes: shapeRules(rows) }), [], "the PoS is no part of an x-word");
    assert.deepEqual(shapeRowMatches("uwathamam", rows, "xWord"), ["xWord.4", "xWord.5"]);
  });

  it("gives every end of a shape laid from the start", () => {
    const shapes = shapeRules(rows);
    assert.deepEqual(wordShapeEnds(shapes.get("NounEnding")!, "ln", { shapes }), [1, 2]);
  });
});

describe("checkWordShape on the number body's terms", () => {
  it("fails a job test of no set part or of a job its set lacks, a twin its set lacks, a rewrite no function holds, a joined shape", () => {
    const fails = (shape: WordShape): string[] => {
      const out: string[] = [];
      checkWordShape(shape, (message) => out.push(message));
      return out;
    };
    const marker = { name: "marker", set: "form.numberMarker" } as const;
    assert.deepEqual(fails({ parts: [marker, { jobOf: "marker", notJobs: ["label"] }], fields: { marker: { carried: "marker", from: "form.writtenMarker", twin: { labelRank: "label" } } } }), []);
    assert.deepEqual(fails({ parts: [{ jobOf: "marker", jobs: ["label"] }, marker, { jobOf: "marker", jobs: ["none"] }] }), [
      "wordShape job test of marker names no set part read before it",
      "wordShape job test of marker names the job none, which form.numberMarker has no member with",
    ]);
    assert.deepEqual(fails({ parts: [marker], fields: { marker: { carried: "marker", from: "form.writtenMarker", twin: { labelRank: "labelRank" } } }, rewrite: ["none"] }), [
      "wordShape field marker names the job labelRank, which form.writtenMarker has no member with",
      "wordShape rewrite names the function none, which is no key of WORD_SHAPE_FNS",
    ]);
    assert.deepEqual(fails({ parts: [{ joined: [{ glyph: ["0"] }, { shape: "Ending" }] }] }), ["wordShape joined joins shape, which is no set, letter class or glyph"]);
  });
});
