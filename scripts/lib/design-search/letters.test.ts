import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { listDirRequired } from "../../../src/fs-required.js";
import { REPO_ROOT } from "../../../src/repo-paths.js";
import { alphabetOf, bareWord, treeAlphabet } from "./letters.js";
import { asSetForms } from "../../../src/forms/spelling.js";

describe("the alphabet", () => {
  it("splits a spelling into letters, `th` one, and keeps a character of no letter as itself", () => {
    const { lettersOf } = treeAlphabet();
    assert.deepEqual(lettersOf("thola"), ["th", "o", "l", "a"]);
    assert.deepEqual(lettersOf("tih"), ["t", "i", "h"]);
  });

  it("says what is a vowel and what is written in the alphabet: no `i`, no lone `t`, no mark", () => {
    const { isVowel, spells, vowels } = treeAlphabet();
    assert.deepEqual(vowels, ["a", "e", "o", "u"]);
    assert.deepEqual(["a", "i", "l", undefined].map(isVowel), [true, false, false, false]);
    assert.deepEqual(["thola", "zib", "ta", "#-", ""].map(spells), [true, false, false, false, false]);
  });

  it("reads the inventory it is given", () => {
    const of = alphabetOf({ name: "toy", sets: { "form.letter": asSetForms({ closeVowel: "i", lateral: "ch", velarStop: "c" }) } });
    assert.deepEqual([of.lettersOf("chic"), of.syllabic, of.isVowel("i"), of.spells("chic")], [["ch", "i", "c"], "ch", true, true]);
  });

  it("takes the marks off a witness word's edges, not a foreign letter", () => {
    assert.deepEqual(["~zab.", "#4", "pika,"].map(bareWord), ["zab", "", "pika"]);
  });

  it("is the only place of the design search that writes letters out, the English counts of gaps.ts aside", () => {
    const dir = join(REPO_ROOT, "scripts/lib/design-search");
    const letter = [...treeAlphabet().letters, "i", "aeiou", "aeou"].join("|");
    const written = new RegExp(`\\[[^\\]]*(?:a-z|A-Z)|/\\(?th\\||(["'\`])(?:${letter})\\1`);
    const found = listDirRequired(dir)
      .filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts") && f !== "gaps.ts")
      .flatMap((f) => readFileSync(join(dir, f), "utf8").split("\n").map((line, i) => ({ at: `${f}:${i + 1}`, line })))
      .filter(({ line }) => !/^\s*(\/\/|\/?\*)/.test(line) && written.test(line));
    assert.deepEqual(found.map(({ at, line }) => `${at} ${line.trim().slice(0, 120)}`), []);
  });
});
