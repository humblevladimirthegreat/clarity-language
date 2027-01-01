import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";

import { CMU_PATH, parseCmuDict } from "../../../src/cmu-dict.js";
import type { ReservedEntry } from "../../../src/grammar/render-reserved.js";
import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { constructionGaps, countedForm, englishSyllables, evalGaps, gapLines, gapsLines, lastEvalReport, openRowGaps, recipeGaps, roundTripGaps, sortGaps, treeRecipeGaps, type Gap, type Sounds } from "./gaps.js";
import { ab } from "../../../src/ageben-marks.js";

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
      ab('### roles.md:448 (beginner): wrong\n\n- English: "Azozon is a builder."\n- Judge: The draft says a person.\n', "Azozon"),
      ab('### spans.md:12 (advanced): no-parse\n\n- English: "Azozon wrote."\n- Draft: `zazozon.`; the reading refuses it: no verb\n', "Azozon"),
      ab('### joins.md:3 (beginner): partly\n\n- English: "Alazun sits."\n', "Alazun"),
      ab('### joins.md:9 (beginner): exact\n\n- English: "Alazun runs."\n', "Alazun"),
    ].join("\n");
    assert.deepEqual(evalGaps(report(items)), [
      { source: "english-helper", key: "roles.md:448", job: ab("Azozon is a builder.", "Azozon"), detail: "wrong: The draft says a person." },
      { source: "english-helper", key: "spans.md:12", job: ab("Azozon wrote.", "Azozon"), detail: "no-parse: no verb" },
    ]);
  });

  it("throws on a report with no items section or an outcome it does not know", () => {
    assert.throws(() => evalGaps("# English helper model evaluation\n"), /no `## Items`/);
    assert.throws(() => evalGaps(report('### roles.md:1 (beginner): odd\n\n- English: "X."\n')), /another shape/);
  });
});

/** The pinned CMU dictionary's lines for the words these tests read, so they need no download. */
const cmu = parseCmuDict([
  "agrees AH0 G R IY1 Z",
  "child CH AY1 L D",
  "five F AY1 V",
  "hour AW1 ER0",
  "hundred HH AH1 N D R AH0 D",
  "in IH0 N",
  "monthly M AH1 N TH L IY0",
  "nineteen N AY1 N T IY1 N",
  "ninety N AY1 N T IY0",
  "often AO1 F AH0 N",
  "percent P ER0 S EH1 N T",
  "second S EH1 K AH0 N D",
  "sixty S IH1 K S T IY0",
  "sometimes S AH0 M T AY1 M Z",
  "three TH R IY1",
  "twentieth T W EH1 N T IY0 AH0 TH",
  "two T UW1",
].join("\n"));
const sounds: Sounds = { cmu, names: new Set([ab("azozon"), ab("ahelan")]) };

describe("the long recipes", () => {
  it("counts English syllables by the CMU dictionary, and a number as it is said", () => {
    const counts = (texts: string[]) => texts.map((text) => englishSyllables(text, sounds));
    assert.deepEqual(counts(["hour", "sometimes", "in 1962", "95%", "20th", "2nd child", "300"]), [2, 2, 6, 5, 3, 3, 3]);
  });

  it("takes a word CMU lacks from our own list, counts an Ageben name by its spelling, and throws on any other", () => {
    assert.deepEqual(["lioness", ab("Azozon", "Azozon"), ab("Azozon's", "Azozon")].map((text) => englishSyllables(text, sounds)), [3, 3, 3]);
    assert.throws(() => englishSyllables("in zorgle", sounds), /no CMU pronunciation for "zorgle": add its phonemes to CMU_OVERRIDES/);
  });

  it("has a pronunciation for every English word of the recipe tables", { skip: !existsSync(CMU_PATH) && "no cached CMU dictionary" }, () => {
    assert.ok(treeRecipeGaps().length);
  });

  it("counts a form's own words: its numbers as said, without a house cast name the English does not say", () => {
    const cases: [form: string, english: string, counted: string][] = [
      [ab("zawayol growubal blazozon"), "mother", ab("zawayol growubal")],
      [ab("zawayol growubal blazozon"), ab("Azozon's mother", "Azozon"), ab("zawayol growubal blazozon")],
      [ab("zohoyol g#2e1 blazozon"), "2nd child", ab("zohoyol growabayadol")],
      [ab("zazozon varaxal danal"), "afford", ab("varaxal danal")],
      [ab("d[zalazun vezuyol]", "zalazun vezuyol"), "quote", ab("d[vezuyol]", "vezuyol")],
      [ab("yel zazozon vowurol theyomazozon."), "wants", ab("yel vowurol theyomazozon.")],
      [ab("yalazun."), "sir", ab("yalazun.")],
    ];
    for (const [form, english, counted] of cases) assert.equal(countedForm(form, english), counted, form);
  });

  it("gives a section with a recipe of twice the English syllables and 4 more one gap: how many are long, the average of all, and the long ones", () => {
    const page = [
      "## Frequency words {#frequency-words}",
      "",
      "| English | Ageben |",
      "|---|---|",
      ab("| *monthly* | `herom blual gamalom` |"),
      ab("| *often* | `gol` |"),
      ab("| *per* | the count, then `hrubal` |"),
      ab("| *agree with* | `zazozon dalazun vanumol.` |"),
      ab("| *Ahelan agrees.* | `zahelan dalazun vanumol gamalom.` |", "Ahelan"),
      ab("| *monthly* (again) | `herom blual gamalom` |"),
      "",
      "| English unit | Unit root |",
      "|---|---|",
      ab("| *hour* | `zazozon dalazun vanumol gamalom` |"),
    ].join("\n");
    assert.deepEqual(recipeGaps("say-amounts.md", page, sounds), [
      {
        source: "recipe",
        key: "say-amounts.md#frequency-words",
        job: "Frequency words",
        detail: "1 of 3 recipes long; on average 5.7 Ageben syllables for 3.0 English",
        anchor: "say-amounts.md#frequency-words",
        rows: [ab("monthly: 7 for 2, `herom blual gamalom`")],
      },
    ]);
    assert.deepEqual(recipeGaps("say-amounts.md", ab("## Often {#often}\n\n| English | Ageben |\n|---|---|\n| *often* | `gol` |"), sounds), [], "a section with no long recipe");
  });

  it("throws on a table row whose cells do not match its header", () => {
    assert.throws(() => recipeGaps("say-x.md", "| English | Ageben |\n|---|---|\n| *a* |", sounds), /say-x.md:3/);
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

  it("writes a line per gap with its source first and its rows under it, after the counts and notes", () => {
    const gap: Gap = { source: "recipe", key: "k", job: "How often", detail: "1 of 3 recipes long", anchor: "say-amounts.md#frequency-words", rows: [ab("monthly: 7 for 2, `herom blual gamalom`")] };
    assert.deepEqual(gapsLines({ gaps: [gap], notes: ["no key table"] }), [
      "gaps: 1 (realizer: 0, english-helper: 0, recipe: 1, open-row: 0)",
      "note: no key table",
      "",
      "recipe: How often (1 of 3 recipes long) at say-amounts.md#frequency-words",
      ab("  monthly: 7 for 2, `herom blual gamalom`"),
    ]);
    assert.deepEqual(gapLines({ source: "open-row", key: "k", job: "joinPlural", detail: "No job yet." }), ["open-row: joinPlural (No job yet.)"]);
  });
});
