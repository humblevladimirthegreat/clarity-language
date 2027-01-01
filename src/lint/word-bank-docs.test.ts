import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CLOSED } from "../closed-roots.js";

import { createClassifyTablesFromRows, type ClassifyTables } from "../parse/classify.js";
import { emptyPosEnglish, parseEnglishByPos } from "../lexicon-search.js";

import { lintPracticeBank, lintWordBankMarkdown, lintWordBankUsage } from "./word-bank-docs.js";
import { houseTables, PRACTICE } from "./practice-fixtures.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ab } from "../ageben-marks.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";

function tablesOf(): ClassifyTables {
  return createClassifyTablesFromRows(
    [
      {
        emoji: "",
        concrete: "swan",
        abstract: "grace",
        root: CLOSED.swan,
        mnemonic: "",
        englishByPos: "",
        posEnglish: emptyPosEnglish(),
      },
      {
        emoji: "",
        concrete: "eye",
        abstract: "",
        root: "eye",
        mnemonic: "",
        englishByPos: "v:see",
        posEnglish: parseEnglishByPos("v:see", { concrete: "eye" }),
      },
      {
        emoji: "",
        concrete: "chair",
        abstract: "",
        root: "ayu",
        mnemonic: "",
        englishByPos: "v:sit",
        posEnglish: parseEnglishByPos("v:sit", { concrete: "chair" }),
      },
    ],
    [], [],
  );
}

const BANK = ab(`### Translation practice

**Roots used here:**

| English | Ageben | Same root as |
|---------|--------|--------------|
| *Azozon* | \`azozon\` | |
| *see* | \`veyel\` | \`eyel\` *eye* |
`, "Azozon");

describe("lintWordBankMarkdown", () => {
  const tables = tablesOf();

  it("accepts house names, packed role English, and same-root citations", () => {
    assert.deepEqual(lintWordBankMarkdown(BANK, tables), []);
  });

  it("flags English that is not a sense of that spelling", () => {
    const md = ab(`### Translation practice

**Roots used here:**

| English | Ageben |
|---------|--------|
| *see* | \`vayul\` |
`);
    assert.deepEqual(lintWordBankMarkdown(md, tables).map((f) => [f.ageben, f.english]), [[ab("vayul"), "see"]]);
  });

  it("accepts the learner name slot only as *your name*", () => {
    const md = (english: string) => ab(`### Translation practice

**Roots used here:**

| English | Ageben |
|---------|--------|
| *${english}* | \`${onEnding("SELF", ENDING.named)}\` |
`);
    assert.deepEqual(lintWordBankMarkdown(md("your name"), tables), []);
    assert.equal(lintWordBankMarkdown(md("speaker"), tables).length, 1);
  });

  it("accepts *I* / *you* for the speaker and listener specials", () => {
    const md = (english: string, ageben: string) => `### Translation practice

**Roots used here:**

| English | Ageben |
|---------|--------|
| *${english}* | \`${ageben}\` |
`;
    for (const [english, ageben] of [["I", ab("uwen")], ["speaker", ab("uwen")], ["you", ab("awan")], ["listener", ab("awan")]]) {
      assert.deepEqual(lintWordBankMarkdown(md(english!, ageben!), tables), [], `${english} ${ageben}`);
    }
    assert.equal(lintWordBankMarkdown(md("I", ab("uwel")), tables).length, 1);
    assert.equal(lintWordBankMarkdown(md("you", ab("uwen")), tables).length, 1);
  });
});

describe("lintWordBankUsage", () => {
  const tables = loadDefaultTables();
  const bank = (rows: string[]) =>
    ["| English | Ageben |", "|---------|--------|", ...rows.map((row) => `| ${row} |`)].join("\n");
  const page = (rows: string[], drills: string[], lead = "") => `### Translation practice

Short drills. ${lead}

**Roots used here:**

${bank(rows)}

#### English → Ageben

${drills.map((d, i) => `**${i + 1}.** *…*\n\n::: details Show answer\n\`${d}\`\n:::\n`).join("\n")}
`;
  const kinds = (md: string) => lintWordBankUsage(md, tables).map((f) => `${f.kind} ${f.roots.join(",")}`);

  it("accepts a bank that lists exactly the drill roots", () => {
    const md = page([ab("*Azozon* | `azozon`", "Azozon"), ab("*run* | `eruvol`")], [ab("zazozon veruvol.")]);
    assert.deepEqual(kinds(md), []);
  });

  it("flags a drill root with no row, at its use line", () => {
    const md = page([ab("*Azozon* | `azozon`", "Azozon")], [ab("zazozon veruvol.")]);
    const findings = lintWordBankUsage(md, tables);
    assert.deepEqual(kinds(md), ["missing eruvo"]);
    assert.equal(md.split("\n")[findings[0]!.line - 1], ab("`zazozon veruvol.`"));
  });

  it("flags unused rows, house names included", () => {
    const md = page([ab("*Azozon* | `azozon`", "Azozon"), ab("*Alazun* | `alazun`", "Alazun"), ab("*run* | `eruvol`"), ab("*dog* | `odozel`")], [ab("zazozon veruvol.")]);
    assert.deepEqual(kinds(md), ["unused alazu", "unused odoze"]);
  });

  it("matches roots, not spellings: other roles, full-root resumes, role compounds", () => {
    const rows = [ab("*Azozon* | `azozon`", "Azozon"), ab("*tell* | `vezuyol`"), ab("*run* | `eruvol`"), ab("*dog* | `odozel`"), ab("*scream* | `vozumul`")];
    const md = page(rows, [ab("zazozon vezuyol. zwubezuyor veruvol."), ab("zodozel veruvol. zodozer vozumul.")]);
    assert.deepEqual(kinds(md), []);
  });

  it("needs no row for an overlay, but a row for one must be used", () => {
    const rows = [ab("*Azozon* | `azozon`", "Azozon"), ab("*run* | `eruvol`")];
    assert.deepEqual(kinds(page(rows, [ab("zazozon thomam veruvol.")])), []);
    assert.deepEqual(kinds(page([...rows, ab("*MAY* | `thomam`")], [ab("zazozon veruvol.")])), ["unused oma"]);
  });

  it("covers the SELF slot only with the *your name* row", () => {
    assert.deepEqual(kinds(page([ab("*run* | `eruvol`")], [ab("zSELFn veruvol.")])).map((k) => k.split(" ")[0]), ["missing"]);
    assert.deepEqual(kinds(page([ab("*your name* | `SELFn`"), ab("*run* | `eruvol`")], [ab("zSELFn veruvol.")])), []);
  });

  it("does not count spans in the lead or the bank as drill uses", () => {
    const md = page([ab("*Azozon* | `azozon`", "Azozon"), ab("*run* | `eruvol`"), ab("*dog* | `odozel`")], [ab("zazozon veruvol.")], ab("Compare `zodozel veruvol.`"));
    assert.deepEqual(kinds(md), ["unused odoze"]);
  });
});

describe("converted checkpoint bank", () => {
  const tables = houseTables();
  const kinds = (md: string) => lintWordBankUsage(md, tables).map((f) => `${f.kind} ${f.roots.join(",")}`);
  const shape = (md: string) => lintPracticeBank(md, tables).map((f) => f.detail);
  const NEW_SEE = ab("| *see* | `vayebel` | 👁️ from *eye* |\n");
  const REVIEW = (rows: string) =>
    `**Review:**\n\n| English | Ageben |\n|---------|--------|\n${rows}\n\n#### English → Ageben {#beginner-english-to-ageben}`;
  const withReview = (rows: string) => PRACTICE.replace(NEW_SEE, "").replace("#### English → Ageben {#beginner-english-to-ageben}", REVIEW(rows));

  it("passes an exact New words bank", () => {
    assert.deepEqual(lintWordBankMarkdown(PRACTICE, tables), []);
    assert.deepEqual(kinds(PRACTICE), []);
    assert.deepEqual(shape(PRACTICE), []);
  });

  it("does not count the Fix it wrong form as a use, and flags the unused row", () => {
    const md = PRACTICE.replace(ab("<!-- lint: error -->`zazozon dalazun vayebel.`"), ab("<!-- lint: error -->`zazozon dalazun vowurol.`"));
    // Swap out the translation items' *walk*, so only the wrong form spells it.
    const onlyFix = md.replace(ab("`zalazun vowurol.`"), ab("`zalazun vehohel.`")).replace(ab("`zahelan vowurol.`"), ab("`zahelan vehohel.`"));
    assert.deepEqual(kinds(onlyFix), ["unused owuro"]);
  });

  it("reads New words and Review together", () => {
    const md = withReview(ab("| *see* | `vayebel` |"));
    assert.deepEqual(kinds(md), []);
    assert.deepEqual(shape(md), []);
  });

  it("flags a drill root in neither group", () => {
    assert.deepEqual(kinds(PRACTICE.replace(NEW_SEE, "")), ["missing ayebe"]);
  });

  it("flags a converted checkpoint with no bank", () => {
    const md = PRACTICE.replace(/\*\*New words:\*\*[\s\S]*?\n\n(?=####)/, "");
    const findings = lintWordBankUsage(md, tables);
    assert.deepEqual(findings.map((f) => [f.kind, f.converted]), [["no-bank", true]]);
  });

  it("checks Review English against the lexicon", () => {
    const findings = lintWordBankMarkdown(withReview(ab("| *chair* | `vayebel` |")), tables);
    assert.deepEqual(findings.map((f) => [f.ageben, f.english]), [[ab("vayebel"), "chair"]]);
  });

  it("needs a cue on every New words row", () => {
    assert.deepEqual(shape(PRACTICE.replace("| 👁️ from *eye* |", "| |")), [ab("**New words** row `vayebel` has no Cue")]);
  });

  it("checks the columns of each group", () => {
    assert.match(shape(PRACTICE.replace("| English | Ageben | Cue |\n|---------|--------|-----|", "| English | Ageben |\n|---------|--------|")).join("\n"), /\*\*New words\*\* columns are English · Ageben; use English · Ageben · Cue/);
    const md = withReview(ab("| *see* | `vayebel` |")).replace("| English | Ageben |\n|---------|--------|\n| *see*", "| English | Ageben | Cue |\n|---------|--------|-----|\n| *see*");
    assert.match(shape(md).join("\n"), /\*\*Review\*\* columns are English · Ageben · Cue; use English · Ageben/);
  });

  it("flags a root listed twice", () => {
    assert.match(shape(withReview(ab("| *see* | `vayebel` |")).replace(ab("| *sit* | `vehohel`"), ab("| *see* | `vayebel` | 👁️ |\n| *sit* | `vehohel`"))).join("\n"), /root ayebe .* is already listed/);
  });

  it("flags a legacy Roots used here table", () => {
    const md = PRACTICE.replace("**New words:**", ab("**Roots used here:**\n\n| English | Ageben |\n|---|---|\n| *see* | `vayebel` |\n\n**New words:**"));
    assert.match(shape(md).join("\n"), /not \*\*Roots used here\*\*/);
  });
});
