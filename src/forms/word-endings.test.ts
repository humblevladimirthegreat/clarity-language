/** Endings read off a text by job (word-endings.ts), as the tree spells them. A committed trade of two is in ending-trade.test.ts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ENDING } from "../grammar/jobs.generated.js";
import { memberJobs } from "./set-jobs.js";
import { endingPattern, endsOn, isPlainEnding, PLAIN_ENDINGS, SENSE_FORM_ENDINGS } from "./word-endings.js";

describe("word endings read by job", () => {
  it("finds the endings asked for and no other", () => {
    assert.deepEqual(["evol", "evom", "evon", "evor", "evo"].map((form) => endsOn(form, SENSE_FORM_ENDINGS)), [true, true, false, true, false]);
    assert.equal(endsOn("dazozoln", [ENDING.nameInstance]), true);
  });

  it("takes a join letter alone as a plain ending", () => {
    assert.deepEqual(["l", "m", "n", "r", "", "ln", "x"].map(isPlainEnding), [true, true, true, true, false, false, false]);
  });

  it("matches the longest ending first", () => {
    assert.deepEqual(PLAIN_ENDINGS.map((ending) => endingPattern([ending])), ["(?:l)", "(?:m)", "(?:n)", "(?:r)"]);
    assert.equal(new RegExp(endingPattern(memberJobs("parser.WORD_ENDING_CONSTRUCTIONS"))).exec("ln")?.[0], "ln");
  });
});
