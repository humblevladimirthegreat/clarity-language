/** Endings read off a text by job (word-endings.ts), as the tree spells them. A committed trade of two is in ending-trade.test.ts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ENDING } from "../grammar/jobs.generated.js";
import type { Ending } from "../parse/types.js";
import { memberJobs, memberText } from "./set-jobs.js";
import { written } from "./test-spelling.js";
import { endingPattern, endsOn, isPlainEnding, PLAIN_ENDINGS, SENSE_FORM_ENDINGS } from "./word-endings.js";

const letters = (ending: Ending) => memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending);

describe("word endings read by job", () => {
  it("finds the endings asked for and no other", () => {
    assert.deepEqual(["evol", "evom", "evon", "evor", "evo"].map((form) => endsOn(written(form), SENSE_FORM_ENDINGS)), [true, true, false, true, false]);
    assert.equal(endsOn(written("dazozoln"), [ENDING.nameInstance]), true);
  });

  it("takes a join letter alone as a plain ending", () => {
    assert.deepEqual([ENDING.concrete, ENDING.abstract, ENDING.named, ENDING.resume, ENDING.nameInstance].map((ending) => isPlainEnding(letters(ending))), [true, true, true, true, false]);
    assert.deepEqual(["", memberText("form.roleLetter", "joiner")].map(isPlainEnding), [false, false]);
  });

  it("matches the longest ending first", () => {
    assert.deepEqual(PLAIN_ENDINGS.map((ending) => endingPattern([ending])), [ENDING.concrete, ENDING.abstract, ENDING.named, ENDING.resume].map((ending) => `(?:${letters(ending)})`));
    assert.equal(new RegExp(endingPattern(memberJobs("parser.WORD_ENDING_CONSTRUCTIONS"))).exec(letters(ENDING.nameInstance))?.[0], letters(ENDING.nameInstance));
  });
});
