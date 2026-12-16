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
    assert.equal(badgeLine({ doubling: "intensify" }, "clause.md"), "*Doubling: stronger*");
    assert.equal(badgeLine({ carry: "frame" }, "clause.md"), `*Carry: ${CARRY_FRAME}*`);
  });

  it("badges every family, member and form anchor but the skipped ones", () => {
    const anchors = badgeHeadings(GRAMMAR_FILES).map((h) => h.anchor);
    assert.deepEqual(
      { headings: anchors.length, distinct: new Set(anchors).size, badges: [...badges.values()].flat().length, skipped: BADGE_SKIP.filter((s) => anchors.includes(s.anchor)) },
      { headings: 47, distinct: 47, badges: 47, skipped: [] },
    );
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
    const own = { reach: "operand", order: "none", layer: "claim", owner: "view" };
    assert.deepEqual({ word: bar.words.find((w) => w.name === "bar:slot:bar")?.traits, heading: bar.traits }, { word: own, heading: own });
    const quote = badgeHeadings(GRAMMAR_FILES).flatMap((h) => h.words).find((w) => w.name === "quote:unit:writingSpan");
    assert.deepEqual(quote?.traits, { reach: "span", order: "none", layer: "claim", owner: "view" });
  });

  it("leaves out of a heading's badge the traits BADGE_OMIT names, each one its words share", () => {
    const headings = badgeHeadings(GRAMMAR_FILES);
    for (const { anchor, traits } of BADGE_OMIT) {
      const heading = headings.find((h) => h.anchor === anchor)!;
      for (const key of traits) {
        assert.equal(heading.traits[key], undefined, `${anchor} ${key}`);
        const values: Set<unknown> = new Set(heading.words.map((w): unknown => w.traits[key]));
        assert.ok(values.size === 1 && !values.has(undefined), `${anchor} ${key}: its words share it, so the entry is live`);
      }
    }
    assert.deepEqual(
      [badgeOf("speech-moves.md#vocative"), badgeOf("word-endings.md#greeting")],
      [
        `*Reach: [the whole sentence](${GLOSSARY}) · Order: [either order says the same](${GLOSSARY}) · [Yours in any view](${GLOSSARY}) · Carry: [each speaker's own](${GLOSSARY}) · Doubling: [with another of its kind, either order says the same](${GLOSSARY})*`,
        "*Reach: the whole sentence · Order: the earlier covers the later · Makes the sentence a statement, a question or another act · Yours in any view*",
      ],
    );
  });

  it("shows only the traits every word at a heading shares", () => {
    const heading = badgeHeadings(GRAMMAR_FILES).find((h) => h.anchor === "mood-on-one-adjective.md#mood-on-one-adjective")!;
    assert.deepEqual(heading.traits, { reach: "operand", order: "none", owner: "view" });
    assert.equal(badgeOf("mood-on-one-adjective.md#mood-on-one-adjective"), `*Reach: [the word it attaches to](${GLOSSARY_ROOT}) · Order: [takes no part](${GLOSSARY_ROOT})*`);
  });

  it("links the frame carry to its definition on the holder page", () => {
    assert.equal(
      badgeOf("holder.md#naming-a-holder"),
      `*Reach: [the whole claim](${GLOSSARY_ROOT}) · Order: [covers its whole clause, wherever it sits](${GLOSSARY_ROOT}) · [Backs or frames the claim](${GLOSSARY_ROOT}) · Carry: [${CARRY_FRAME}](evidentiality.md#carry-forward)*`,
    );
  });

  it("places a badge after the summary and the row blocks, and replaces a stale one", () => {
    const page = ["## Top {#top}", "<!-- Agent summary: x. -->", BLOCK_START, "rows: 1 (f.ts)", BLOCK_END, "", "Prose."].join("\n");
    const line = badgeLine({ order: "none" }, "p.md");
    assert.equal(line, "*Order: takes no part*");
    const badge = { anchor: "p.md#top", lines: [BADGE_START, line, BADGE_END] };
    const placed = placeBadges(page, [badge]);
    assert.deepEqual(placed, {
      markdown: ["## Top {#top}", "<!-- Agent summary: x. -->", BLOCK_START, "rows: 1 (f.ts)", BLOCK_END, BADGE_START, line, BADGE_END, "", "Prose."].join("\n"),
      unplaced: [],
    });
    assert.equal(stripBadges(placed.markdown), page);
    const stale = placed.markdown.replace(line, line.replace("takes no part", "either order says the same"));
    assert.notEqual(stale, placed.markdown);
    assert.equal(placeBadges(stale, [badge]).markdown, placed.markdown);
    assert.deepEqual(placeBadges(page, [{ ...badge, anchor: "p.md#gone" }]).unplaced, ["p.md#gone"]);
  });
});
