import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fragmentIssues, pageFragments, TAGGER_HINT, type SectionSets } from "./fragments.js";

// One section whose rows name the join series, the standalone join jobs, the span vowels and the word endings: `u`
// is a member of the first two as one form (the second names the join series' `u`), `ua` of the last two as two forms.
const RULE: SectionSets = () => new Set(["parser.JOIN_SERIES", "parser.JOIN_JOB_STANDALONE", "parser.SPAN_VOWELS", "parser.WORD_ENDING_CONSTRUCTIONS"]);

const PAGE = [
  "# Page",
  "",
  "<!-- generated: test -->",
  "`-x` in a generated table",
  "<!-- /generated -->",
  "",
  "## Section {#section}",
  "",
  "The ending `-n` names; `u` is one form, `ua` two; `a`{data-form=parser.JOIN_SERIES.and} is tagged; `bl-`{data-form=none} is an onset.",
  "`yol` is a word, `ROOT` a slot, `ogoze` a root, `e`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is mistagged, `o`{data-form=no.such} names nothing.",
  "Sequences: `bl-`{data-form=form.roleLetter.extraNoun+'l'}, `gl-`{data-form=form.roleLetter.extraNoun+'l'}, `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+no.such}, `-vz`{data-form='v'+'z'}, `-rd`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+'D'}.",
  "Written parts: `-e-`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown}, `-e`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown}.",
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
      ["u", "section", "resolved", "parser.JOIN_SERIES.not", ""],
      ["ua", "section", "ambiguous", "parser.JOIN_SERIES.everythingBut parser.SPAN_VOWELS.outsideOnly", ""],
      ["a", "section", "resolved", "parser.JOIN_SERIES.and", "parser.JOIN_SERIES.and"],
      ["bl-", "section", "no-set", "", "none"],
      ["e", "section", "resolved", "parser.JOIN_SERIES.orExactlyOne", "parser.WORD_ENDING_CONSTRUCTIONS.named"],
      ["o", "section", "resolved", "parser.JOIN_SERIES.rankMore", "no.such"],
      ["bl-", "section", "no-set", "", "form.roleLetter.extraNoun+'l'"],
      ["gl-", "section", "no-set", "", "form.roleLetter.extraNoun+'l'"],
      ["-rx", "section", "no-set", "", "parser.WORD_ENDING_CONSTRUCTIONS.resume+no.such"],
      ["-vz", "section", "no-set", "", "'v'+'z'"],
      ["-rd", "section", "no-set", "", "parser.WORD_ENDING_CONSTRUCTIONS.resume+'D'"],
      ["-e-", "section", "resolved", "parser.JOIN_SERIES.orExactlyOne", "form.writtenMarker.minus+form.writtenExponent.exponentDown"],
      ["-e", "section", "resolved", "parser.JOIN_SERIES.orExactlyOne", "form.writtenMarker.minus+form.writtenExponent.exponentDown"],
    ]);
  });
});

describe("fragmentIssues", () => {
  it("fails a fragment with no tag, a tag spelled otherwise, a tag that names no member, and a sequence tag's bad part or join", () => {
    const issues = fragmentIssues(PAGE, "docs/grammar/page.md", RULE).map((issue) => [issue.line, issue.span, issue.detail]);
    assert.deepEqual(issues, [
      [9, "-n", `fragment -n has no tag: ${TAGGER_HINT}; candidates {data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}`],
      [9, "u", `fragment u has no tag: ${TAGGER_HINT}; candidates {data-form=parser.JOIN_SERIES.not}`],
      [9, "ua", `fragment ua has no tag: ${TAGGER_HINT}; candidates {data-form=parser.JOIN_SERIES.everythingBut}, {data-form=parser.SPAN_VOWELS.outsideOnly}`],
      [10, "e", "data-form=parser.WORD_ENDING_CONSTRUCTIONS.named is spelled n, not e"],
      [10, "o", "data-form=no.such names no member of a spelling set"],
      [11, "gl-", "data-form=form.roleLetter.extraNoun+'l' is spelled bl, not gl"],
      [11, "-rx", "data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+no.such: no.such names no member of a spelling set"],
      [11, "-vz", "data-form='v'+'z' names no member; a fragment that names no form is tagged none"],
      [11, "-rd", "data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+'D': the literal part 'D' is no native letters"],
      [12, "-e", "data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown is spelled -e-, not -e"],
    ]);
  });

  it("judges a page by its path: a page that only shares a stage page's name takes none of its sets", () => {
    const issue = fragmentIssues(PAGE, "docs/grammar/claritish/page.md", RULE).find((i) => i.span === "-n");
    assert.equal(issue?.detail, `fragment -n has no tag: ${TAGGER_HINT}; candidates {data-form=form.letter.alveolarNasal}, {data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}`);
  });
});
