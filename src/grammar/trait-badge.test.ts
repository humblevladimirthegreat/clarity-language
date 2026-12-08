import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "./index.js";
import { BLOCK_END, BLOCK_START } from "./render.js";
import { BADGE_END, BADGE_START, badgeLine, definitionLink, pageBadges, placeBadges, stripBadges } from "./trait-badge.js";

const GLOSSARY_ROOT = "/clause#which-covers-which";

describe("trait badges", () => {
  const badges = pageBadges(GRAMMAR_FILES);
  const lineOf = (page: string) => badges.get(page)?.[0]?.lines[1];

  it("renders the contrary family under Contrary to a stance", () => {
    assert.equal(
      lineOf("contrary-to.md"),
      `*Reach: [the word after it](${GLOSSARY_ROOT}) · Order: [takes no part](${GLOSSARY_ROOT}) · [Yours, outside what a question asks](${GLOSSARY_ROOT})*`,
    );
  });

  it("renders the stance family's channel member under Evidence clause, the later carry value unlinked", () => {
    assert.equal(
      lineOf("evidentiality.md"),
      `*Reach: [the whole claim](${GLOSSARY_ROOT}) · Order: [the earlier covers the later](${GLOSSARY_ROOT}) · [Backs the claim](${GLOSSARY_ROOT}) · Carry: your later statements, until a written statement word · Doubling: [with another of its kind, the earlier covers the later](${GLOSSARY_ROOT})*`,
    );
  });

  it("renders the binder family under Everything, a same-band link by bare page name", () => {
    const g = "clause.md#which-covers-which";
    assert.equal(
      lineOf("joins.md"),
      `*Reach: [from its place to the period](${g}) · Order: [the earlier covers the later](${g}) · [Part of the claim](${g}) · Doubling: [with another of its kind, the earlier covers the later](${g})*`,
    );
  });

  it("links a value only when its definition is not later than the badge's page", () => {
    assert.equal(definitionLink("word-reach.md#doubling", "evidentiality.md"), undefined);
    assert.equal(definitionLink("word-reach.md#doubling", "word-reach.md"), "word-reach.md#doubling");
    assert.equal(definitionLink("clause.md#which-covers-which", "clause.md"), "clause.md#which-covers-which");
    assert.equal(badgeLine({ doubling: "intensify" }, "clause.md"), "*Doubling: stronger*");
    assert.equal(badgeLine({ carry: "frame" }, "evidentiality.md"), "*Carry: your later statements, until a written statement word*");
  });

  it("places a badge after the summary and the row blocks, and replaces a stale one", () => {
    const page = ["## Top {#top}", "<!-- Agent summary: x. -->", BLOCK_START, "rows: 1 (f.ts)", BLOCK_END, "", "Prose."].join("\n");
    const badge = { anchor: "p.md#top", lines: [BADGE_START, "*Order: none*", BADGE_END] };
    const placed = placeBadges(page, [badge]);
    assert.deepEqual(placed.unplaced, []);
    const lines = placed.markdown.split("\n");
    assert.deepEqual(lines.slice(4, 8), [BLOCK_END, BADGE_START, "*Order: none*", BADGE_END]);
    assert.equal(stripBadges(placed.markdown), page);
    const stale = placed.markdown.replace("*Order: none*", "*Order: free*");
    assert.equal(placeBadges(stale, [badge]).markdown, placed.markdown);
    assert.deepEqual(placeBadges(page, [{ ...badge, anchor: "p.md#gone" }]).unplaced, ["p.md#gone"]);
  });
});
