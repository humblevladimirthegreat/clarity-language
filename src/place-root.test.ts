import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseWord } from "./forms/word.ts";
import { finishPlaceLetters, isPlaceRootShape, placeRoot } from "./place-root.ts";
import { ROLE } from "./grammar/jobs.generated.js";
import { ab } from "./ageben-marks.js";

describe("placeRoot", () => {
  it("keeps a cluster, gives a name with none the place tail, glides between vowels, splits l / m + r, and runs words together", () => {
    const cases: [phones: string, root: string][] = [
      ["B R AH0 Z IH1 L", "abrazele"],
      ["F R AE1 N S", "avranza"],
      ["JH AH0 P AE1 N", "azabana"],
      ["K AE1 N AH0 D AH0", "aganadana"],
      ["P ER0 UW1", "oborunu"],
      ["T OW1 K IY0 OW2", "odogewono"],
      ["EH0 L M AY1 R AH0", "elmayra"],
      ["N UW1 | Z IY1 L AH0 N D", "unuzelanda"],
    ];
    assert.deepEqual(
      cases.map(([phones]) => [phones, placeRoot(phones)]),
      cases,
    );
  });

  it("shapes letter fallback the same way as a matching pronunciation", () => {
    assert.equal(finishPlaceLetters(ab("zam")), "azamana");
  });
});

describe("isPlaceRootShape", () => {
  it("takes a clustered root or a long one ending in n + a vowel; refuses a native-looking root, a seam letter, a vowel run and l / m + r", () => {
    const cases: [root: string, place: boolean][] = [
      ["abrazele", true],
      ["azabana", true],
      ["agane", false],
      ["abazela", false],
      ["axbana", false],
      ["abraela", false],
      ["abelra", false],
      // Ordinary three- and five-letter roots.
      ["aba", false],
      ["ubezo", false],
      ["ezana", false],
    ];
    assert.deepEqual(
      cases.map(([root]) => [root, isPlaceRootShape(root)]),
      cases,
    );
  });
});

describe("place-name words", () => {
  it("parse as one content root before the ending", () => {
    const word = parseWord(ab("dabrazelen"));
    assert.equal(word.pos, ROLE.object);
    assert.equal(word.ending, "named");
    assert.deepEqual(word.family, { kind: "content", roots: ["abrazele"] });
    assert.deepEqual(parseWord(ab("abrazelen")).family, { kind: "content", roots: ["abrazele"] });
  });
});
