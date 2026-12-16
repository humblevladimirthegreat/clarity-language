import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  letterDistribution,
  mappedSourceLetters,
  shortRootCandidates,
} from "./word-converter.js";

describe("spelling map", () => {
  it("maps coffee letters in order", () => {
    assert.deepEqual(mappedSourceLetters("coffee"), ["g", "o", "v", "e"]);
  });
});

describe("pronunciation conversion", () => {
  // toAgebenWord("coffee") is this on the CMU entry; the phones are inline so the test needs no download.
  it("returns a three-letter root that echoes the word", () => {
    assert.equal(shortRootCandidates("K AA1 F IY0")[0], "aga");
  });
});

describe("letterDistribution", () => {
  it("counts every vowel and consonant token in V(CV)+ roots", () => {
    assert.deepEqual(letterDistribution(["ogove", "ededa"]), {
      vowels: { a: 1, e: 3, o: 2, u: 0 },
      consonants: { b: 0, d: 2, g: 1, v: 1, z: 0, m: 0, n: 0, h: 0, w: 0, y: 0, l: 0, r: 0 },
      vowelTokens: 6,
      consonantTokens: 4,
      letters: 10,
      skipped: 0,
    });
  });

  it("skips malformed strings", () => {
    assert.deepEqual(letterDistribution(["ogove", "xyz", ""]), {
      vowels: { a: 0, e: 1, o: 2, u: 0 },
      consonants: { b: 0, d: 0, g: 1, v: 1, z: 0, m: 0, n: 0, h: 0, w: 0, y: 0, l: 0, r: 0 },
      vowelTokens: 3,
      consonantTokens: 2,
      letters: 5,
      skipped: 2,
    });
  });
});
