import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CLOSED } from "../closed-roots.js";

import { createClassifyTablesFromRows, type ClassifyTables } from "../parse/classify.js";
import { emptyPosEnglish, parseEnglishByPos } from "../lexicon-search.js";

import {
  extractTranslationExercises,
  formatMorphGlossFinding,
  lintMorphGlossMarkdown,
} from "./morph-gloss-docs.js";
import { ab } from "../ageben-marks.js";

function tablesOf(): ClassifyTables {
  return createClassifyTablesFromRows(
    [
      { emoji: "", concrete: "swan", abstract: "grace", root: CLOSED.swan, mnemonic: "", englishByPos: "", posEnglish: emptyPosEnglish() },
      { emoji: "", concrete: "chair", abstract: "", root: "ayu", mnemonic: "", englishByPos: "v:sit", posEnglish: parseEnglishByPos("v:sit", { concrete: "chair" }) },
    ],
    [], [],
  );
}

const PRACTICE = ab(`### Translation practice

#### English → Ageben

**1.** *Azozon sits.*

::: details Show answer
\`zazozon vayul.\`

z-Azozon | v-sit

:::

#### Ageben → English

**1.** \`zazozon vayul.\`

::: details Show answer
z-Azozon | v-sit

*Azozon sits.*
:::
`, "Azozon");

describe("extractTranslationExercises", () => {
  it("pairs spoiler and prompt Ageben with visible morph glosses", () => {
    const items = extractTranslationExercises(PRACTICE);
    const item = { ageben: ab("zazozon vayul."), morph: ab("z-Azozon | v-sit", "Azozon"), loose: ab("Azozon sits.", "Azozon") };
    assert.deepEqual(items.map(({ ageben, morph, loose }) => ({ ageben, morph, loose })), [item, item]);
  });

  it("reads items under a converted Practice heading", () => {
    const items = extractTranslationExercises(PRACTICE.replace("### Translation practice", "### Practice"));
    assert.deepEqual(items.map((i) => i.morph), [ab("z-Azozon | v-sit", "Azozon"), ab("z-Azozon | v-sit", "Azozon")]);
  });

  it("pairs decision items by type in a converted checkpoint", async () => {
    const { PRACTICE: CONVERTED } = await import("./practice-fixtures.js");
    const items = extractTranslationExercises(CONVERTED);
    const pairs = items.map((item) => [item.ageben, item.morph]);
    // Pick one and Fix it: the answer form and its morph, never the prompt forms.
    assert.deepEqual(pairs[6], [ab("zazozon dalazun vayebel."), ab("z-Azozon | d-Alazun | v-see", "Azozon", "Alazun")]);
    assert.deepEqual(pairs[7], [ab("zalazun dazozon vayebel."), ab("z-Alazun | d-Azozon | v-see", "Alazun", "Azozon")]);
    // What changes: each sentence with its own morph line.
    assert.deepEqual(pairs.slice(8), [
      [ab("zazozon vehohel."), ab("z-Azozon | v-sit", "Azozon")],
      [ab("zalazun vehohel."), ab("z-Alazun | v-sit", "Alazun")],
    ]);
  });

  it("compares converted decision items to the parser", async () => {
    const { houseTables, PRACTICE: CONVERTED } = await import("./practice-fixtures.js");
    assert.deepEqual(lintMorphGlossMarkdown(CONVERTED, houseTables()).findings, []);
    const wrong = CONVERTED.replace(ab("z-Azozon | v-sit\n\nz-Alazun | v-sit", "Azozon", "Alazun"), ab("z-Azozon | v-sit\n\nz-Alazun | v-walk", "Azozon", "Alazun"));
    assert.equal(lintMorphGlossMarkdown(wrong, houseTables()).findings[0]?.kind, "mismatch");
  });

  it("records missing morph when a numbered item has no morph gloss", () => {
    const md = ab(`### Translation practice

**1.** *Azozon sits.*

::: details Show answer
\`zazozon vayul.\`
:::
`, "Azozon");
    const items = extractTranslationExercises(md);
    assert.deepEqual(items.map((i) => i.morph), [null]);
  });

  it("pairs a spoken → written prompt's answer, not the spoken row", () => {
    const md = ab(`### Translation practice

**1.** 🔊 \`gradomol\`

::: details Show answer
\`g+20\`

g-20
:::
`);
    const items = extractTranslationExercises(md);
    assert.deepEqual(items.map((i) => [i.ageben, i.morph]), [["g+20", "g-20"]]);
  });

  it("skips a decision answer's spoken row when it pairs the morph line", () => {
    const md = ab(`### Practice {#beginner-practice}

#### Pick one {#beginner-pick-one}

**1.** *Twenty.* \`g+20\` or \`g+30\`

::: details Show answer
\`g+20\`

🔊 \`gradomol\`

g-20

Twenty is two tens.
:::
`);
    const items = extractTranslationExercises(md);
    assert.deepEqual(items.map((i) => [i.ageben, i.morph]), [["g+20", "g-20"]]);
  });
});

describe("lintMorphGlossMarkdown", () => {
  const tables = tablesOf();

  it("requires a morph gloss on every exercise in translation practice", () => {
    const md = ab(`### Translation practice

**1.** *Azozon sits.*

::: details Show answer
\`zazozon vayul.\`

z-Azozon | v-sit

:::

**2.** *Azozon sits.*

::: details Show answer
\`zazozon vayul.\`
:::
`, "Azozon");
    const { findings } = lintMorphGlossMarkdown(md, tables);
    assert.equal(findings.some((f) => f.kind === "missing-gloss"), true);
  });

  it("does not require exercise glosses outside translation practice", () => {
    const md = ab(`> \`zazozon vayul.\`
>
> z-Azozon | v-sit
`, "Azozon");
    const { findings } = lintMorphGlossMarkdown(md, tables);
    assert.equal(findings.some((f) => f.kind === "missing-gloss"), false);
  });

  it("allows omitted teach morph when parser output matches loose English", () => {
    const md = ab(`> \`azozol\`
>
> "swan"
`);
    const result = lintMorphGlossMarkdown(md, tables);
    assert.equal(result.withLooseEnglish, 1);
    assert.equal(result.redundantOmitted, 1);
    assert.equal(result.comparedWithLoose, 0);
    assert.equal(result.findings.some((f) => f.kind === "missing-gloss"), false);
  });

  it("requires teach morph when loose English is a full sentence", () => {
    const md = ab(`> \`zazozon vayul.\`
>
> "Azozon sits."
`, "Azozon");
    const { findings } = lintMorphGlossMarkdown(md, tables);
    assert.equal(
      findings.some((f) => f.kind === "missing-gloss" && f.scope === "teach"),
      true,
    );
  });

  it("fails teach-block mismatches", () => {
    const md = ab(`> \`zazozon vayul.\`
>
> z-Azozon | v-walk
`, "Azozon");
    const { findings } = lintMorphGlossMarkdown(md, tables);
    const mismatch = findings.find((f) => f.kind === "mismatch");
    assert.ok(mismatch && mismatch.kind === "mismatch");
    assert.match(mismatch.parser, /v-sit|v-chair/);
  });

  it("reports a sentence that does not parse instead of comparing word by word", () => {
    const text = ab("> `zazozon vul vayul.`\n>\n> z-Azozon | v-not | v-sit\n", "Azozon");
    const { findings } = lintMorphGlossMarkdown(text, tables);
    assert.equal(findings[0]?.kind, "parse-error");
    assert.match(formatMorphGlossFinding("x.md", findings[0]!), /sentence does not parse/);
  });

  it("reports checked pair count", () => {
    const md = ab(`> \`zazozon vayul.\`
>
> z-Azozon | v-sit
`, "Azozon");
    const { checked } = lintMorphGlossMarkdown(md, tables);
    assert.equal(checked, 1);
  });

  it("formats findings as a stdout block", () => {
    const text = formatMorphGlossFinding("docs/grammar/clause.md", {
      kind: "mismatch",
      line: 10,
      ageben: ab("zazozon vayul."),
      documented: ab("z-Azozon | v-walk", "Azozon"),
      parser: ab("z-Azozon | v-sit", "Azozon"),
    });
    assert.equal(
      text,
      ab("docs/grammar/clause.md:10  morph gloss mismatch\n  ageben: `zazozon vayul.`\n  documented: z-Azozon | v-walk\n  parser:     z-Azozon | v-sit", "Azozon"),
    );
  });
});
