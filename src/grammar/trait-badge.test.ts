import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GRAMMAR_FILES } from "./index.js";
import { BLOCK_END, BLOCK_START } from "./render.js";
import { BADGE_END, BADGE_OMIT, BADGE_SKIP, BADGE_START, badgeHeadings, badgeLine, definitionLink, pageBadges, placeBadges, stripBadges } from "./trait-badge.js";

const GLOSSARY_ROOT = "/clause#which-covers-which";
const GLOSSARY = "clause.md#which-covers-which";
const CARRY_FRAME = "your later statements, until you write out the statement word";
const NEST = "with another of its kind, the earlier covers the later";

describe("trait badges", () => {
  const badges = pageBadges(GRAMMAR_FILES);
  const lineOf = (page: string) => badges.get(page)?.[0]?.lines[1];
  const badgeOf = (anchor: string) => badges.get(anchor.split("#")[0]!)?.find((b) => b.anchor === anchor)?.lines[1];

  it("renders the contrary family under Contrary to a stance", () => {
    assert.equal(
      lineOf("contrary-to.md"),
      `*Reach: [the word it attaches to](${GLOSSARY_ROOT}) · Order: [takes no part](${GLOSSARY_ROOT}) · [Your own comment, outside what a question asks](${GLOSSARY_ROOT})*`,
    );
  });

  it("renders the stance family's channel member under Evidence clause, the carry unlinked where its section comes later", () => {
    const line = (carry: string) =>
      `*Reach: [the whole claim](${GLOSSARY_ROOT}) · Order: [the earlier covers the later](${GLOSSARY_ROOT}) · [Backs or frames the claim](${GLOSSARY_ROOT}) · Carry: ${carry} · Doubling: [${NEST}](${GLOSSARY_ROOT})*`;
    assert.equal(lineOf("evidentiality.md"), line(`[${CARRY_FRAME}](evidentiality.md#carry-forward)`));
    const badge = badges.get("evidentiality.md")![0]!;
    const page = ["## Evidence clause {#evidence-clause}", "", "## Carrying a channel forward {#carry-forward}", ""].join("\n");
    assert.equal(placeBadges(page, [badge]).markdown.split("\n")[2], line(CARRY_FRAME));
    const after = ["## Carrying a channel forward {#carry-forward}", "", "## Evidence clause {#evidence-clause}", ""].join("\n");
    assert.equal(placeBadges(after, [badge]).markdown.split("\n")[4], line(`[${CARRY_FRAME}](evidentiality.md#carry-forward)`));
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
    assert.equal(badgeLine({ carry: "frame" }, "clause.md"), `*Carry: ${CARRY_FRAME}*`);
  });

  it("badges every family, member and form anchor but the skipped ones", () => {
    const anchors = badgeHeadings(GRAMMAR_FILES).map((h) => h.anchor);
    assert.equal(anchors.length, 47);
    assert.equal(new Set(anchors).size, 47);
    assert.deepEqual(BADGE_SKIP.map((s) => s.anchor), ["evidentiality.md#carry-forward", "knowing.md#knowing"]);
    for (const { anchor } of BADGE_SKIP) assert.ok(!anchors.includes(anchor), anchor);
    assert.equal([...badges.values()].flat().length, 47);
  });

  it("badges a heading that only a form anchors, with its family's traits", () => {
    assert.equal(
      badgeOf("knowing.md#may"),
      `*Reach: [the whole claim](${GLOSSARY}) · Order: [the earlier covers the later](${GLOSSARY}) · [Part of the claim](${GLOSSARY}) · Doubling: [${NEST}](${GLOSSARY})*`,
    );
  });

  it("gives a channel form the channel member's traits", () => {
    assert.equal(
      badgeOf("knowing.md#live-vs-memory"),
      `*Reach: [the whole claim](${GLOSSARY}) · Order: [the earlier covers the later](${GLOSSARY}) · [Backs or frames the claim](${GLOSSARY}) · Carry: ${CARRY_FRAME} · Doubling: [${NEST}](${GLOSSARY})*`,
    );
  });

  it("gives a /w/ form reach operand and order none", () => {
    assert.equal(
      badgeOf("restrictors.md#on-the-following-adjective-w"),
      `*Reach: [the word it attaches to](${GLOSSARY}) · Order: [takes no part](${GLOSSARY}) · [Part of the claim](${GLOSSARY})*`,
    );
  });

  it("gives a nested form its member's own reach, and a nested form with none the span reach", () => {
    const bar = badgeHeadings(GRAMMAR_FILES).find((h) => h.anchor === "bars.md#bars")!;
    assert.deepEqual(bar.words.find((w) => w.name === "bar:slot:bar")?.traits, { reach: "operand", order: "none", layer: "claim", owner: "view" });
    assert.equal(bar.traits.reach, "operand");
    const quote = badgeHeadings(GRAMMAR_FILES).flatMap((h) => h.words).find((w) => w.name === "quote:unit:writingSpan");
    assert.equal(quote?.traits.reach, "span");
    assert.equal(quote?.traits.order, "none");
  });

  it("leaves out of a heading's badge the traits BADGE_OMIT names, each one its words share", () => {
    const headings = badgeHeadings(GRAMMAR_FILES);
    for (const { anchor, traits } of BADGE_OMIT) {
      const heading = headings.find((h) => h.anchor === anchor);
      assert.ok(heading, anchor);
      for (const key of traits) {
        assert.equal(heading.traits[key], undefined, `${anchor} ${key}`);
        const values: Set<unknown> = new Set(heading.words.map((w): unknown => w.traits[key]));
        assert.ok(values.size === 1 && !values.has(undefined), `${anchor} ${key}: its words share it, so the entry is live`);
      }
    }
    const call = headings.find((h) => h.anchor === "speech-moves.md#vocative")!;
    assert.equal(call.traits.reach, "sentence");
    assert.doesNotMatch(badgeOf("speech-moves.md#vocative") ?? "", /another act/);
    assert.doesNotMatch(badgeOf("word-endings.md#greeting") ?? "", /Carry|Doubling/);
  });

  it("shows only the traits every word at a heading shares", () => {
    const heading = badgeHeadings(GRAMMAR_FILES).find((h) => h.anchor === "mood-on-one-adjective.md#mood-on-one-adjective")!;
    assert.ok(new Set(heading.words.map((w) => w.traits.layer)).size > 1);
    assert.deepEqual(heading.traits, { reach: "operand", order: "none", owner: "view" });
    assert.equal(badgeOf("mood-on-one-adjective.md#mood-on-one-adjective"), `*Reach: [the word it attaches to](${GLOSSARY_ROOT}) · Order: [takes no part](${GLOSSARY_ROOT})*`);
  });

  it("links the frame carry to its definition on the holder page", () => {
    assert.match(badgeOf("holder.md#naming-a-holder") ?? "", /Carry: \[your later statements, until you write out the statement word\]\(evidentiality\.md#carry-forward\)/);
  });

  it("places a badge after the summary and the row blocks, and replaces a stale one", () => {
    const page = ["## Top {#top}", "<!-- Agent summary: x. -->", BLOCK_START, "rows: 1 (f.ts)", BLOCK_END, "", "Prose."].join("\n");
    const line = badgeLine({ order: "none" }, "p.md");
    assert.match(line, /^\*Order: .*takes no part.*\*$/);
    const badge = { anchor: "p.md#top", lines: [BADGE_START, line, BADGE_END] };
    const placed = placeBadges(page, [badge]);
    assert.deepEqual(placed.unplaced, []);
    const lines = placed.markdown.split("\n");
    assert.deepEqual(lines.slice(4, 8), [BLOCK_END, BADGE_START, line, BADGE_END]);
    assert.equal(stripBadges(placed.markdown), page);
    const stale = placed.markdown.replace(line, line.replace("takes no part", "either order says the same"));
    assert.notEqual(stale, placed.markdown);
    assert.equal(placeBadges(stale, [badge]).markdown, placed.markdown);
    assert.deepEqual(placeBadges(page, [{ ...badge, anchor: "p.md#gone" }]).unplaced, ["p.md#gone"]);
  });
});
