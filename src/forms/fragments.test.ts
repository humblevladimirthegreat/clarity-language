import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fragmentIssues, pageFragments, type SectionSets } from "./fragments.js";

// One section whose rows name the force vowels, the standalone join jobs, the span vowels and the word endings: `u`
// is a member of the first two as one form (both name the join series' `u`), `ua` of the last two as two forms.
const RULE: SectionSets = () => new Set(["form.forceVowel", "parser.JOIN_JOB_STANDALONE", "parser.SPAN_VOWELS", "parser.WORD_ENDING_CONSTRUCTIONS"]);

const PAGE = [
  "# Page",
  "",
  "<!-- generated: test -->",
  "`-x` in a generated table",
  "<!-- /generated -->",
  "",
  "## Section {#section}",
  "",
  "The ending `-n` names; `u` is one form, `ua` two; `a`{data-form=form.forceVowel.and} is tagged; `bl-`{data-form=none} is an onset.",
  "`yol` is a word, `ROOT` a slot, `ogoze` a root, `e`{data-form=parser.ENDINGS.named} is mistagged, `o`{data-form=no.such} names nothing.",
  "",
  "```ageben",
  "u",
  "```",
  "",
].join("\n");

describe("pageFragments", () => {
  it("finds the one-token spans that parse as no word, outside generated blocks, fences, words, slots and roots", () => {
    const found = pageFragments(PAGE, "page.md", RULE).map((f) => [f.span, f.section, f.bucket, f.candidates.join(" "), f.tag ?? ""]);
    assert.deepEqual(found, [
      ["-n", "section", "resolved", "parser.WORD_ENDING_CONSTRUCTIONS.named", ""],
      ["u", "section", "resolved", "form.forceVowel.not", ""],
      ["ua", "section", "ambiguous", "parser.JOIN_JOB_STANDALONE.everything parser.SPAN_VOWELS.outsideOnly", ""],
      ["a", "section", "resolved", "form.forceVowel.and", "form.forceVowel.and"],
      ["bl-", "section", "no-set", "", "none"],
      ["e", "section", "resolved", "form.forceVowel.orExactlyOne", "parser.ENDINGS.named"],
      ["o", "section", "resolved", "form.forceVowel.rankMore", "no.such"],
    ]);
  });
});

describe("fragmentIssues", () => {
  it("fails a fragment with no tag, a tag spelled otherwise, and a tag that names no member", () => {
    const issues = fragmentIssues(PAGE, "docs/grammar/page.md", RULE).map((issue) => [issue.line, issue.span, issue.detail]);
    assert.deepEqual(issues, [
      [9, "-n", "fragment -n has no tag; candidates {data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}"],
      [9, "u", "fragment u has no tag; candidates {data-form=form.forceVowel.not}"],
      [9, "ua", "fragment ua has no tag; candidates {data-form=parser.JOIN_JOB_STANDALONE.everything}, {data-form=parser.SPAN_VOWELS.outsideOnly}"],
      [10, "e", "data-form=parser.ENDINGS.named is spelled n, not e"],
      [10, "o", "data-form=no.such names no member of a spelling set"],
    ]);
  });
});
