import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ReservedEntry } from "../../../src/grammar/render-reserved.js";
import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { constructionGaps, englishSyllables, evalGaps, gapLine, gapsLines, lastEvalReport, openRowGaps, recipeGaps, roundTripGaps, sortGaps, type Gap } from "./gaps.js";

const cite = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
const row = (fields: Partial<ConstructionRow>): ConstructionRow => ({ id: "fixture.row", shape: "word", status: "allowed", cite, accept: [], reject: [], ...fields });

describe("the realizer's gaps", () => {
  it("lists a row with prefer.gap, with its kind and why, family and cite", () => {
    const file = {
      file: "src/grammar/fixture/hooks.ts",
      constructions: [row({ id: "fixture.gapped", prefer: { gap: { kind: "noRule", why: "No rule writes it." } } }), row({ id: "fixture.written" })],
    } as GrammarFile;
    assert.deepEqual(constructionGaps([file]), [
      { source: "realizer", key: "fixture.gapped", job: "fixture.gapped", detail: "noRule: No rule writes it.", family: "fixture", anchor: "fixture.md#ends" },
    ]);
  });

  it("reads the round trip's key table, and throws on a row of another shape", () => {
    assert.deepEqual(roundTripGaps([{ key: "slot:newMember", gaps: 44, nested: 1, trips: 40, details: 43 }]), [
      { source: "realizer", key: "round-trip:slot:newMember", job: "slot:newMember", detail: "round trip: 44 gaps and 1 nested, in 40 trips" },
    ]);
    assert.throws(() => roundTripGaps([{ key: "claim", gaps: "48" }]), /row 0 is not/);
  });
});

const report = (items: string) => `# English helper model evaluation\n\nOutcomes: wrong 1.\n\n## Items\n\n${items}`;

describe("the English helper's failures", () => {
  it("picks report.md, else the latest dated report, never a variant's", () => {
    assert.deepEqual(
      [["report-summaries.md", "report.md", "report-2026-11-04.md"], ["report-2026-11-04.md", "report-2026-12-01.md", "report-oracle-gloss.md"], ["report-summaries.md"]].map(lastEvalReport),
      ["report.md", "report-2026-12-01.md", undefined],
    );
  });

  it("lists the wrong, no-parse and unreadable items, not partly or exact", () => {
    const items = [
      '### roles.md:448 (beginner): wrong\n\n- English: "Azozon is a builder."\n- Judge: The draft says a person.\n',
      '### spans.md:12 (advanced): no-parse\n\n- English: "Azozon wrote."\n- Draft: `zazozon.`; the reading refuses it: no verb\n',
      '### joins.md:3 (beginner): partly\n\n- English: "Alazun sits."\n',
      '### joins.md:9 (beginner): exact\n\n- English: "Alazun runs."\n',
    ].join("\n");
    assert.deepEqual(evalGaps(report(items)), [
      { source: "english-helper", key: "roles.md:448", job: "Azozon is a builder.", detail: "wrong: The draft says a person." },
      { source: "english-helper", key: "spans.md:12", job: "Azozon wrote.", detail: "no-parse: no verb" },
    ]);
  });

  it("throws on a report with no items section or an outcome it does not know", () => {
    assert.throws(() => evalGaps("# English helper model evaluation\n"), /no `## Items`/);
    assert.throws(() => evalGaps(report('### roles.md:1 (beginner): odd\n\n- English: "X."\n')), /another shape/);
  });
});

describe("the long recipes", () => {
  it("counts English syllables by vowel groups, less a silent final e", () => {
    assert.deepEqual(["monthly", "table", "make", "per hour", "25%"].map(englishSyllables), [2, 2, 1, 2, 0]);
  });

  it("lists a recipe with twice the English syllables and 4 more, under its section, once", () => {
    const page = [
      "## Frequency words {#frequency-words}",
      "",
      "| English | Ageben |",
      "|---|---|",
      "| *monthly* | `herom blual gamalom` |",
      "| *often* | `gol` |",
      "| *per* | the count, then `hrubal` |",
      "| *agree with* | `zazozon dalazun vanumol.` |",
      "| *Ahelan agrees.* | `zahelan dalazun vanumol gamalom.` |",
      "| *monthly* (again) | `herom blual gamalom` |",
      "",
      "| English unit | Unit root |",
      "|---|---|",
      "| *hour* | `zazozon dalazun vanumol gamalom` |",
    ].join("\n");
    assert.deepEqual(recipeGaps("say-amounts.md", page), [
      { source: "recipe", key: "say-amounts.md#herom blual gamalom", job: "monthly", detail: "7 Ageben syllables for 2 English: `herom blual gamalom`", anchor: "say-amounts.md#frequency-words" },
      { source: "recipe", key: "say-amounts.md#zahelan dalazun vanumol gamalom.", job: "Ahelan agrees.", detail: "12 Ageben syllables for 5 English: `zahelan dalazun vanumol gamalom.`", anchor: "say-amounts.md#frequency-words" },
    ]);
  });

  it("throws on a table row whose cells do not match its header", () => {
    assert.throws(() => recipeGaps("say-x.md", "| English | Ageben |\n|---|---|\n| *a* |"), /say-x.md:3/);
  });
});

describe("the open rows and the report", () => {
  const entry = (fields: Partial<ReservedEntry>): ReservedEntry => ({ family: "joins", id: "joinPlural", kind: "construction", status: "open", site: "joins.md#r", spellings: [], parser: [], ...fields });

  it("lists each open row with its note, its site as anchor when it has one", () => {
    assert.deepEqual(openRowGaps([entry({ note: "No job yet." }), entry({ id: "x", status: "closed" }), entry({ id: "y", note: "None.", site: "(no cite)" })]), [
      { source: "open-row", key: "joinPlural", job: "joinPlural", detail: "No job yet.", family: "joins", anchor: "joins.md#r" },
      { source: "open-row", key: "y", job: "y", detail: "None.", family: "joins" },
    ]);
  });

  it("sorts by source order then key, and throws on a key twice", () => {
    const g = (source: Gap["source"], key: string): Gap => ({ source, key, job: key, detail: "d" });
    assert.deepEqual(sortGaps([g("open-row", "a"), g("recipe", "b"), g("realizer", "z"), g("realizer", "c")]).map((x) => `${x.source}:${x.key}`), ["realizer:c", "realizer:z", "recipe:b", "open-row:a"]);
    assert.throws(() => sortGaps([g("recipe", "b"), g("recipe", "b")]), /recipe:b/);
  });

  it("writes a line per gap with its source first, after the counts and notes", () => {
    const gap: Gap = { source: "recipe", key: "k", job: "monthly", detail: "7 Ageben syllables for 2 English", anchor: "say-amounts.md#frequency-words" };
    assert.deepEqual(gapsLines({ gaps: [gap], notes: ["no key table"] }), [
      "gaps: 1 (realizer: 0, english-helper: 0, recipe: 1, open-row: 0)",
      "note: no key table",
      "",
      "recipe: monthly (7 Ageben syllables for 2 English) at say-amounts.md#frequency-words",
    ]);
    assert.equal(gapLine({ source: "open-row", key: "k", job: "joinPlural", detail: "No job yet." }), "open-row: joinPlural (No job yet.)");
  });
});
