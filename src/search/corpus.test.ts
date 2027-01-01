/**
 * The grammar's examples as a corpus (docs/meta/structural-search.md#corpus): a page's sentence spans, each under its
 * section, struck-out spans and phrases left out; each distinct text one passage, a match citing its page and section,
 * and a span that does not parse listed under *Not read* with its page.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { pageExampleSpans, sitePage } from "./corpus.js";
import { exampleLink, examplePassages } from "./passage.js";
import { search } from "./search.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** The page's one sentence that does not parse. */
const NOT_READ = ab("zalazun qqq varal.", "zalazun", "varal");

const page = [
  "# Paying",
  "",
  ab("Alazun paid Azozon: `zalazun thevum blazurom grubal bazozon varal.`", "Alazun", "Azozon"),
  "",
  "## Who paid {#who-paid}",
  "",
  ab("Azozon paid Alazun: `zazozon balazun varal.` A phrase is no sentence: `zalazun`.", "Azozon", "Alazun"),
  "",
  ab("~~`zazozon balazun varal.`~~"),
  "",
  "### Not a word",
  "",
  `\`${NOT_READ}\``,
].join("\n");

describe("structural search: the grammar's examples", () => {
  const spans = pageExampleSpans("clause.md", page, tables);

  it("collects each sentence span under its section, leaving out phrases and struck-out spans", () => {
    assert.deepEqual(
      spans.map((s) => [s.anchor, s.section, s.text]),
      [
        ["paying", "Paying", ab("zalazun thevum blazurom grubal bazozon varal.")],
        ["who-paid", "Who paid", ab("zazozon balazun varal.")],
        ["not-a-word", "Not a word", NOT_READ],
      ],
    );
  });

  it("serves a band page at the site's root and links to the section", () => {
    assert.equal(sitePage("beginner/clause.md"), "clause.md");
    assert.equal(sitePage("cheat-sheets/numbers.md"), "cheat-sheets/numbers.md");
    assert.equal(exampleLink(spans[1]!), "/clause.html#who-paid");
  });

  it("asks each text as its own passage, and lists one that does not parse under Not read with its page", () => {
    const r = search(ab("yel zar bazozon varal."), examplePassages(spans, tables), { tables });
    const rows = r.headings.flatMap((g) => g.matches.map((m) => [g.heading.title, m.answer.map((a) => a.text).join(", "), spans[Number(m.passage)]!.anchor]));
    assert.deepEqual(rows, [["Asserted", ab("alazun"), "paying"]]);
    assert.deepEqual(r.notRead.map((n) => [spans[Number(n.passage)]!.page, n.text]), [["clause.md", NOT_READ]]);
  });
});
