import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pageWorklist, tagsAdded, worklistLines } from "./tag-worklist.js";

const JOINER = "{data-form=form.roleLetter.joiner}";
const NAMED = "{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}";
const PAGE = ["# Page", "", "## Joints {#joints}", "", `The joiner \`x\`${JOINER} joins; the seam \`x\`${JOINER} and ending \`-n\`${NAMED}.`, ""].join("\n");
const UNTAGGED = PAGE.replaceAll(JOINER, "").replaceAll(NAMED, "");

describe("the tag worklist", () => {
  it("lists the added tags whose fragment has a second reading, numbered on their line", () => {
    const list = pageWorklist(PAGE, "page.md", tagsAdded(UNTAGGED, PAGE, "page.md"));
    assert.deepEqual(
      list.map((t) => [t.fragment.span, t.nth, t.fragment.line, t.readings]),
      [1, 2].map((nth) => ["x", nth, 5, ["form.wordMark.compoundSeam", "form.pluralMark.plural"]]),
    );
    assert.deepEqual(worklistLines("docs/page.md", PAGE, list), [
      "== docs/page.md: 2 tags",
      "   x: or form.wordMark.compoundSeam, form.pluralMark.plural",
      "5: The joiner ‹x#1 roleLetter.joiner› joins; the seam ‹x#2 roleLetter.joiner› and ending `-n`.",
    ]);
  });
  it("leaves out a tag the commit did not add, and one that names a second reading since", () => {
    assert.deepEqual(pageWorklist(PAGE, "page.md", tagsAdded(PAGE, PAGE, "page.md")), []);
    const fixed = PAGE.replaceAll(JOINER, "{data-form=form.wordMark.compoundSeam}");
    assert.deepEqual(pageWorklist(fixed, "page.md", tagsAdded(UNTAGGED, PAGE, "page.md")), []);
  });
});
