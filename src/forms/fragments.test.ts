import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { fragmentIssues, pageFragments, TAGGER_HINT, type SectionSets } from "./fragments.js";
import { memberOfText, memberText } from "./set-jobs.js";
import { onEnding } from "./word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";

// Each fragment that is a member, as the tree spells it. The rest is no member's spelling: a wrong one on purpose
// (`-rx`, `-vz`, `-rd`), or a written glyph (`-e-`).
const NAMED = onEnding("", ENDING.named);
const [NOT, EVERYTHING_BUT, AND, OR, RANK_MORE] = (["not", "everythingBut", "and", "orExactlyOne", "rankMore"] as const).map((job) => memberText("parser.JOIN_SERIES", job));
/** An extra noun's onset before the literal `l` its tag adds, and the same with an adjective's letter, which the tag does not spell. */
const [ONSET, WRONG_ONSET] = [`${memberText("form.roleLetter", "extraNoun")}l-`, `${memberText("form.roleLetter", "adjective")}l-`];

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
  `The ending \`-${NAMED}\` names; \`${NOT}\` is one form, \`${EVERYTHING_BUT}\` two; \`${AND}\`{data-form=parser.JOIN_SERIES.and} is tagged; \`${ONSET}\`{data-form=none} is an onset.`,
  `\`${memberText("closed.turn", "command")}\` is a word, \`ROOT\` a slot, \`ogoze\` a root, \`${OR}\`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is mistagged, \`${RANK_MORE}\`{data-form=no.such} names nothing.`,
  `Sequences: \`${ONSET}\`{data-form=form.roleLetter.extraNoun+'l'}, \`${WRONG_ONSET}\`{data-form=form.roleLetter.extraNoun+'l'}, ` +
    "`-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+no.such}, `-vz`{data-form='v'+'z'}, `-rd`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+'D'}.",
  "Written parts: `-e-`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown}, `-e`{data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown}.",
  "",
  "```ageben",
  "u",
  "```",
  "",
].join("\n");

describe("pageFragments", () => {
  // The exponent's glyph is always `e`, a join series' letter too, whichever job has it.
  const GLYPH_SERIES = `parser.JOIN_SERIES.${memberOfText("parser.JOIN_SERIES", "e")}`;

  it("finds the one-token spans that parse as no word, outside generated blocks, fences, words, slots and roots", () => {
    const found = pageFragments(PAGE, "page.md", RULE).map((f) => [f.span, f.section, f.bucket, f.candidates.join(" "), f.tag ?? ""]);
    assert.deepEqual(found, [
      [`-${NAMED}`, "section", "resolved", "parser.WORD_ENDING_CONSTRUCTIONS.named", ""],
      [NOT, "section", "resolved", "parser.JOIN_SERIES.not", ""],
      [EVERYTHING_BUT, "section", "ambiguous", "parser.JOIN_SERIES.everythingBut parser.SPAN_VOWELS.outsideOnly", ""],
      [AND, "section", "resolved", "parser.JOIN_SERIES.and", "parser.JOIN_SERIES.and"],
      [ONSET, "section", "no-set", "", "none"],
      [OR, "section", "resolved", "parser.JOIN_SERIES.orExactlyOne", "parser.WORD_ENDING_CONSTRUCTIONS.named"],
      [RANK_MORE, "section", "resolved", "parser.JOIN_SERIES.rankMore", "no.such"],
      [ONSET, "section", "no-set", "", "form.roleLetter.extraNoun+'l'"],
      [WRONG_ONSET, "section", "no-set", "", "form.roleLetter.extraNoun+'l'"],
      ["-rx", "section", "no-set", "", "parser.WORD_ENDING_CONSTRUCTIONS.resume+no.such"],
      ["-vz", "section", "no-set", "", "'v'+'z'"],
      ["-rd", "section", "no-set", "", "parser.WORD_ENDING_CONSTRUCTIONS.resume+'D'"],
      ["-e-", "section", "resolved", GLYPH_SERIES, "form.writtenMarker.minus+form.writtenExponent.exponentDown"],
      ["-e", "section", "resolved", GLYPH_SERIES, "form.writtenMarker.minus+form.writtenExponent.exponentDown"],
    ]);
  });
});

describe("fragmentIssues", () => {
  it("fails a fragment with no tag, a tag spelled otherwise, a tag that names no member, and a sequence tag's bad part or join", () => {
    const issues = fragmentIssues(PAGE, "docs/grammar/page.md", RULE).map((issue) => [issue.line, issue.span, issue.detail]);
    assert.deepEqual(issues, [
      [9, `-${NAMED}`, `fragment -${NAMED} has no tag: ${TAGGER_HINT}; candidates {data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}`],
      [9, NOT, `fragment ${NOT} has no tag: ${TAGGER_HINT}; candidates {data-form=parser.JOIN_SERIES.not}`],
      [9, EVERYTHING_BUT, `fragment ${EVERYTHING_BUT} has no tag: ${TAGGER_HINT}; candidates {data-form=parser.JOIN_SERIES.everythingBut}, {data-form=parser.SPAN_VOWELS.outsideOnly}`],
      [10, OR, `data-form=parser.WORD_ENDING_CONSTRUCTIONS.named is spelled ${NAMED}, not ${OR}`],
      [10, RANK_MORE, "data-form=no.such names no member of a spelling set"],
      [11, WRONG_ONSET, `data-form=form.roleLetter.extraNoun+'l' is spelled ${ONSET.slice(0, -1)}, not ${WRONG_ONSET.slice(0, -1)}`],
      [11, "-rx", "data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+no.such: no.such names no member of a spelling set"],
      [11, "-vz", "data-form='v'+'z' names no member; a fragment that names no form is tagged none"],
      [11, "-rd", "data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+'D': the literal part 'D' is no native letters"],
      [12, "-e", "data-form=form.writtenMarker.minus+form.writtenExponent.exponentDown is spelled -e-, not -e"],
    ]);
  });

  it("judges a page by its path: a page that only shares a stage page's name takes none of its sets", () => {
    const issue = fragmentIssues(PAGE, "docs/grammar/claritish/page.md", RULE).find((i) => i.span === `-${NAMED}`);
    assert.equal(issue?.detail, `fragment -${NAMED} has no tag: ${TAGGER_HINT}; candidates {data-form=form.letter.${memberOfText("form.letter", NAMED)}}, {data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}`);
  });
});
