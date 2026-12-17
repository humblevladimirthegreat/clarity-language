import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fragmentIssues, pageFragments, type SectionSets } from "./fragments.js";

// One section whose rows name the force vowels, the standalone join jobs and the word endings: `u` is a member of
// both of the first two, as two forms.
const RULE: SectionSets = () => new Set(["form.forceVowel", "parser.JOIN_JOB_STANDALONE", "parser.WORD_ENDING_CONSTRUCTIONS"]);

const PAGE = [
  "# Page",
  "",
  "<!-- generated: test -->",
  "`-x` in a generated table",
  "<!-- /generated -->",
  "",
  "## Section {#section}",
  "",
  "The ending `-n` names; `u` is two forms; `a` <!-- form: form.forceVowel.and --> is marked; `bl-` is an onset.",
  "`yol` is a word, `ROOT` a slot, `ogoze` a root, `e` <!-- form: parser.ENDINGS.named --> is mismarked.",
  "`zazawan` <!-- form: none --> is no fragment.",
  "",
  "```ageben",
  "u",
  "```",
  "",
].join("\n");

describe("pageFragments", () => {
  it("finds the one-token spans that parse as no word, outside generated blocks, fences, words, slots and roots", () => {
    const found = pageFragments(PAGE, "page.md", RULE).map((f) => [f.span, f.section, f.bucket, f.candidates.join(" "), f.mark ?? ""]);
    assert.deepEqual(found, [
      ["-n", "section", "resolved", "parser.WORD_ENDING_CONSTRUCTIONS.named", ""],
      ["u", "section", "ambiguous", "form.forceVowel.not parser.JOIN_JOB_STANDALONE.no", ""],
      ["a", "section", "ambiguous", "form.forceVowel.and parser.JOIN_JOB_STANDALONE.none", "form.forceVowel.and"],
      ["bl-", "section", "no-set", "", ""],
      ["e", "section", "ambiguous", "form.forceVowel.orExactlyOne parser.JOIN_JOB_STANDALONE.noOptions", "parser.ENDINGS.named"],
    ]);
  });
});

describe("fragmentIssues", () => {
  it("fails an unmarked fragment that does not resolve, a mark spelled otherwise, and a mark on no fragment", () => {
    const issues = fragmentIssues(PAGE, "docs/grammar/page.md", RULE).map((issue) => [issue.line, issue.span, issue.detail]);
    assert.deepEqual(issues, [
      [9, "u", "fragment u does not resolve: fits form.forceVowel.not, parser.JOIN_JOB_STANDALONE.no; mark it <!-- form: <set>.<job> -->"],
      [9, "bl-", "fragment bl- does not resolve: spells no member; mark it <!-- form: <set>.<job> --> or <!-- form: none -->"],
      [10, "e", "form: parser.ENDINGS.named is spelled n, not e"],
      [11, "<!-- form: none -->", "a form mark follows no fragment"],
    ]);
  });
});
