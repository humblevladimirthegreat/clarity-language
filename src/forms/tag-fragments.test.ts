import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pageFragments, type Fragment, type SectionSets } from "./fragments.js";
import { chooseTag, pageTags, writeTags } from "./tag-fragments.js";

const fragment = (candidates: string[], anySet: string[]): Fragment => ({
  span: "-r",
  letters: "r",
  index: 0,
  line: 1,
  section: "s",
  summary: false,
  candidates,
  anySet,
  bucket: candidates.length === 1 ? "resolved" : candidates.length ? "ambiguous" : "other-set",
});

const ENDING = "parser.WORD_ENDING_CONSTRUCTIONS.resume";
const LETTER = "form.letter.approximant";
const VOWEL = "form.forceVowel.and";

describe("chooseTag", () => {
  it("takes the section's one member, with no review line", () => {
    assert.deepEqual(chooseTag(fragment([ENDING], [LETTER, ENDING])), { tag: ENDING, rule: "section", review: false });
  });
  it("sets the letter aside in the section's candidates and in any set, with a review line", () => {
    assert.deepEqual(chooseTag(fragment([LETTER, ENDING], [LETTER, ENDING])), { tag: ENDING, rule: "section-letter-aside", review: true });
    assert.deepEqual(chooseTag(fragment([], [LETTER, ENDING])), { tag: ENDING, rule: "any-set-letter-aside", review: true });
  });
  it("takes the one form of any set when the section's sets hold none, with a review line", () => {
    assert.deepEqual(chooseTag(fragment([], [VOWEL])), { tag: VOWEL, rule: "any-set", review: true });
  });
  it("leaves a fragment two members other than the letter spell, or none", () => {
    assert.equal(chooseTag(fragment([ENDING, VOWEL], [ENDING, VOWEL])), undefined);
    assert.equal(chooseTag(fragment([], [LETTER, ENDING, VOWEL])), undefined);
    assert.equal(chooseTag(fragment([], [])), undefined);
  });
});

describe("pageTags and writeTags", () => {
  const ENDINGS: SectionSets = () => new Set(["parser.WORD_ENDING_CONSTRUCTIONS"]);
  const NONE: SectionSets = () => new Set();
  const PAGE = [
    "# Page",
    "",
    "## Endings {#endings}",
    "<!-- Agent summary: `-n` names. -->",
    "",
    "The ending `-r` resumes, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names, and `bl-` is an onset.",
    "",
    "| Ending | Job |",
    "|---|---|",
    "| ``-r`` | resume |",
    "",
  ].join("\n");

  it("tags what the rules decide, skips a tagged fragment, and leaves the rest", () => {
    const { tags, left } = pageTags(PAGE, "page.md", true, ENDINGS);
    assert.deepEqual(
      tags.map((t) => [t.fragment.span, t.fragment.summary, t.tag, t.rule]),
      [
        ["-n", true, "parser.WORD_ENDING_CONSTRUCTIONS.named", "section"],
        ["-r", false, ENDING, "section"],
        ["-r", false, ENDING, "section"],
      ],
    );
    assert.deepEqual(left.map((f) => f.span), ["bl-"]);
    assert.deepEqual(pageTags(PAGE, "page.md", true, NONE).tags.map((t) => t.rule), ["any-set-letter-aside", "any-set-letter-aside", "any-set-letter-aside"]);
  });

  it("tags nothing on a page no family file judges", () => {
    const { tags, left } = pageTags(PAGE, "page.md", false, ENDINGS);
    assert.deepEqual(tags, []);
    assert.deepEqual(left.map((f) => f.span), ["-n", "-r", "bl-", "-r"]);
  });

  it("writes each tag right after its closing backticks, so the page reads back tagged", () => {
    const written = writeTags(PAGE, pageTags(PAGE, "page.md", true, ENDINGS).tags);
    assert.ok(written.includes("<!-- Agent summary: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names. -->"));
    assert.ok(written.includes(`The ending \`-r\`{data-form=${ENDING}} resumes,`));
    assert.ok(written.includes(`| \`\`-r\`\`{data-form=${ENDING}} | resume |`));
    assert.deepEqual(pageTags(written, "page.md", true, ENDINGS).tags, []);
    assert.deepEqual(
      pageFragments(written, "page.md", ENDINGS).map((f) => f.tag ?? ""),
      ["parser.WORD_ENDING_CONSTRUCTIONS.named", ENDING, "parser.WORD_ENDING_CONSTRUCTIONS.named", "", ENDING],
    );
  });
});
