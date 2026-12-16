// retie: skip
// The matcher reads no lexicon: these spellings test word shapes, not roots.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { SlotTemplate } from "../grammar/types.js";
import { matchWordTemplate, wordShapeMatches } from "./word-shape.js";

/** A hook prefix with two hook vowels: `g-` + `e` `a` + `x` + root + ending (`geaxavuvul`). */
const TWO_HOOK_VOWELS: SlotTemplate = {
  scope: "word",
  positions: [
    { name: "PoS", slot: { letters: ["g", "z", "d", "b", "h"] }, min: 1, max: 1 },
    { name: "HOOK", spell: ["a", "e", "o", "u"], min: 2, max: 2 },
    { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
    { name: "ROOT", root: true, min: 1, max: 1 },
    { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
    { name: "ending", spell: ["l", "m", "n", "r"], min: 1, max: 1 },
    { name: "plural", spell: ["x"], min: 0, max: 1 },
  ],
};

/** A numeric prefix whose body is a ones band (`numeric.reserved.onesBand`), in today's NumberBody fields. */
const ONES_BAND: SlotTemplate = {
  scope: "word",
  positions: [
    { name: "PoS", slot: { letters: ["z", "d", "b", "v", "g", "w", "h", "th", "y", "x"] }, min: 1, max: 1 },
    { name: "NUM", body: { markers: ["ra"], tails: ["wamo", "wuba"] }, min: 1, max: 1 },
    { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
    { name: "ROOT", root: true, min: 1, max: 1 },
    { name: "ending", spell: ["l", "m", "n", "r"], min: 1, max: 1 },
  ],
};

/** A choice, an optional part and a rest. */
const CHOICE: SlotTemplate = {
  scope: "word",
  positions: [
    { choice: [{ name: "w", spell: ["w"], min: 1, max: 1 }, { name: "h", slot: { letters: ["h"] }, min: 1, max: 1 }] },
    { optional: { name: "a", spell: ["a"], min: 1, max: 1 } },
    { name: "tail", rest: true, min: 1, max: 1 },
  ],
};

/** An `h` between two rests: `th` is one letter, so no part ends inside it. */
const LONE_H: SlotTemplate = {
  scope: "word",
  positions: [
    { name: "head", rest: true, min: 1, max: 1 },
    { name: "h", slot: { letters: ["h"] }, min: 1, max: 1 },
    { name: "tail", rest: true, min: 1, max: 1 },
  ],
};

describe("matchWordTemplate", () => {
  it("lays each template over the words of its shape, and misses the others", () => {
    const cases: [SlotTemplate, string, boolean][] = [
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
    ];
    assert.deepEqual(
      cases.map(([template, word]) => [word, matchWordTemplate(template, word)]),
      cases.map(([, word, matches]) => [word, matches]),
    );
  });
  it("throws on a slot field other than letters, an except, or another scope", () => {
    const set: SlotTemplate = { scope: "word", positions: [{ name: "HOOK", slot: { set: "parser.HOOK_EXTRA_NOUN" }, min: 1, max: 1 }] };
    assert.throws(() => matchWordTemplate(set, "al"), /letters/);
    const except: SlotTemplate = { scope: "word", positions: [{ item: { name: "a", spell: ["a"], min: 1, max: 1 }, except: [{ letters: ["z"] }] }] };
    assert.throws(() => matchWordTemplate(except, "a"), /except/);
    assert.throws(() => matchWordTemplate({ scope: "clause", positions: [] }, ""), /word/);
  });
});

describe("wordShapeMatches", () => {
  const rows = [
    { id: "test.twoHookVowels", wordShape: TWO_HOOK_VOWELS },
    { id: "test.onesBand", wordShape: ONES_BAND },
    { id: "test.noShape" },
  ];
  it("returns the ids of the rows whose shape matches", () => {
    assert.deepEqual(wordShapeMatches("geaxavuvul", rows), ["test.twoHookVowels"]);
    assert.deepEqual(wordShapeMatches("zrawamoxolamal", rows), ["test.onesBand"]);
    assert.deepEqual(wordShapeMatches("zradoxolamal", rows), []);
  });
});
