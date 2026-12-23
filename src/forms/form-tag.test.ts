// A page with fragment tags in prose, a table cell, a heading and an agent summary reads, to every tool that reads
// grammar pages as text, as the same page untagged (docs/meta/grammar-docs.md#retie-safe-writing).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { cleanPageMarkdown } from "../../scripts/lib/llms-txt.js";
import { pageTables } from "../find/english.js";
import { normalizeQuote } from "../grammar/check.js";
import { proseHash } from "../grammar/stamp.js";
import { headingSummaries } from "../lint/agent-summaries.js";
import { splitSentences } from "../lint/grammar-absolutes.js";
import { grammarHeadings } from "../lint/grammar-anchors.js";
import { pageSections } from "../lint/learning-order.js";
import { proseStyleIssues } from "../lint/prose-style.js";
import { sectionRules } from "../lint/section-rules.js";
import { changedSections } from "../lint/sections.js";
import { letterNameTable } from "../retie/letter-names.js";
import { stripFormTags, tagParts } from "./form-tag.js";

const TAGGED = [
  "# Endings",
  "",
  "## The `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} ending",
  "<!-- Agent summary: `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} after a root names it; `z`{data-form=none} is a sound. -->",
  "",
  "A word with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names a thing, and `o`{data-form=parser.JOIN_SERIES.ask} asks only after it.",
  "",
  "### Can (`xa`{data-form=parser.X.can}) {#can}",
  "<!-- Agent summary: `xa`{data-form=parser.X.can} = can. -->",
  "",
  "| Letter | Name | Use |",
  "|---|---|---|",
  "| `b`{data-form=form.letter.b} | `bu`{data-form=form.letterName.b} | fronts such as `bl-`{data-form=form.roleLetter.extraNoun+'l'} |",
  "| `d` | `du` | the `-d`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.d} ending |",
  "",
].join("\n");

/** The same page untagged, by a regex of the test's own rather than the helper under test. */
const UNTAGGED = TAGGED.replace(/\{data-form=[^}\s]*\}/g, "");

/** A reader's result with its offsets into the page dropped: a tag lengthens the text before them. */
function withoutOffsets(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutOffsets);
  if (value instanceof Map) return withoutOffsets([...value.entries()]);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !["offset", "start", "end", "index", "at"].includes(key))
        .map(([key, field]) => [key, withoutOffsets(field)]),
    );
  }
  return value;
}

const same = (read: (markdown: string) => unknown) => assert.deepEqual(withoutOffsets(read(TAGGED)), withoutOffsets(read(UNTAGGED)));

describe("a tagged page reads as the page untagged", () => {
  it("drops the tag and keeps the span", () => {
    assert.ok(UNTAGGED.includes("| `b` | `bu` | fronts such as `bl-` |"));
    assert.equal(stripFormTags(TAGGED), UNTAGGED);
  });

  it("in headings: titles, slugs and ids", () => {
    same(grammarHeadings);
    assert.deepEqual(
      grammarHeadings(TAGGED).map((h) => [h.title, h.id]),
      [
        ["Endings", "endings"],
        ["The -r ending", "the-r-ending"],
        ["Can (xa)", "can"],
      ],
    );
    same((md) => pageSections("endings.md", md).sections.map((s) => [s.slug, s.title]));
  });

  it("in prose: sentences, quotes, stamps and style", () => {
    same((md) => splitSentences(md).map((s) => s.text));
    same((md) => normalizeQuote(md));
    same((md) => proseHash(md, "can"));
    same((md) => proseHash(md, "the-r-ending"));
    same((md) => proseStyleIssues("endings.md", md));
    assert.deepEqual(changedSections(UNTAGGED, TAGGED), []);
  });

  it("in table cells", () => {
    same((md) => pageTables(md.split("\n")));
    same(letterNameTable);
    assert.equal(letterNameTable(TAGGED).get("b"), "bu");
  });

  it("in agent summaries", () => {
    same(headingSummaries);
    same(sectionRules);
  });

  it("in the site's llms.txt text", () => {
    same((md) => cleanPageMarkdown(md, "endings", "endings.md"));
    assert.ok(!cleanPageMarkdown(TAGGED, "endings", "endings.md").includes("data-form"));
  });
});

describe("tagParts", () => {
  it("reads a member's tag as one part, a sequence tag's parts in order with its quoted literals, and none as no part", () => {
    assert.deepEqual(tagParts("parser.WORD_ENDING_CONSTRUCTIONS.named"), [{ ref: "parser.WORD_ENDING_CONSTRUCTIONS.named" }]);
    assert.deepEqual(tagParts("form.roleLetter.extraNoun+'l'"), [{ ref: "form.roleLetter.extraNoun" }, { literal: "l" }]);
    assert.deepEqual(tagParts("a.r+form.roleLetter.joiner"), [{ ref: "a.r" }, { ref: "form.roleLetter.joiner" }]);
    assert.deepEqual(tagParts("none"), []);
  });
});
