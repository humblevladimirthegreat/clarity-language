import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { PRACTICE } from "../lint/practice-fixtures.js";
import { glossLabels as printableLabels } from "../lint/terminology-docs.js";
import { loadDefaultTables } from "./default-tables.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { frontText, frontOfText, LEAF_FRONTS } from "../forms/leaf-front.js";
import {
  buildExampleIndex,
  buildTestSet,
  checkpointAnswers,
  constructionReaders,
  docExamples,
  examplePair,
  tableExamples,
  terminologyLabelGlosses,
} from "./llm-examples.js";
import { passageGlosses, promptForPassage } from "./llm-passage.js";
import {
  buildPrompt,
  EMITTED_ROLES,
  EMITTED_SUFFIXES,
  GLOSS_READER,
  glossLabels,
  selectExamples,
  type ExamplePair,
  type PromptContext,
} from "./llm-prompt.js";
import { ab } from "../ageben-marks.js";

// test-shard-group: doc-example-index

const tables = loadDefaultTables();
const grammarDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "docs", "grammar");
const terminology = terminologyLabelGlosses(readFileSync(join(grammarDir, "terminology.md"), "utf8"));
const index = buildExampleIndex(grammarDir, tables);

describe("translation prompt core", () => {
  it("explains every prefix the morph line prints", () => {
    const seen = new Set<string>(LEAF_FRONTS.map(frontText));
    for (const pair of index) {
      const flat = pair.gloss.replace(/"(?:[^"]|"")*"/g, '""');
      for (const m of flat.matchAll(/(?:^|[\s[|!?%&;])([a-z]{1,2})-(?=[A-Za-z←_0-9"[])/g)) seen.add(m[1]!);
    }
    assert.deepEqual([...seen].filter((prefix) => !GLOSS_READER.prefixes[frontOfText(prefix)!]).sort(), []);
    assert.ok(GLOSS_READER.prefixes.hook);
  });

  it("explains every role and form suffix the emitter appends", () => {
    assert.deepEqual(EMITTED_ROLES.filter((role) => !GLOSS_READER.roles[role]), []);
    assert.deepEqual(EMITTED_SUFFIXES.filter((suffix) => !GLOSS_READER.suffixes[suffix]), []);
  });

  it("explains every variant tail on a closed overlay label", () => {
    const missing = new Set<string>();
    for (const row of tables.overlays.values()) {
      for (const tail of row.gloss.match(/\.[a-z][a-z-]*/g) ?? []) {
        if (!GLOSS_READER.suffixes[tail] && !GLOSS_READER.tails[tail]) missing.add(`${tail} (${row.gloss})`);
      }
    }
    assert.deepEqual([...missing].sort(), []);
  });

  it("has a legend line for every capital label a doc gloss uses", () => {
    // Whole runs as printed (glossLabels also lists their sub-runs).
    const runs = index.flatMap((pair) =>
      [...pair.gloss.replace(/"(?:[^"]|"")*"/g, '""').matchAll(/(?<![A-Za-z])([A-Z]{2,}(?:-[A-Z]+)*)(?![a-z])/g)].map((m) => m[1]!),
    );
    const labels = new Set([...printableLabels(tables.overlays.values()), ...runs]);
    const known = (label: string) => terminology.has(label) || !!GLOSS_READER.labels[label];
    // A joined run (`CLUES-TOPIC`, `GIVING-LINGERING`) is covered when it splits into known labels.
    const covered = (pieces: string[]): boolean =>
      pieces.length === 0 || pieces.some((_, k) => known(pieces.slice(0, k + 1).join("-")) && covered(pieces.slice(k + 1)));
    const missing = [...labels].filter((label) => !covered(label.split("-")));
    assert.deepEqual(missing.filter((label) => !["CITE", "ASIDE", "SCOPE", "NAME", "OPAQUE"].includes(label)).sort(), []);
  });

  it("writes reader notes in gloss notation, not maintainer slash notation", () => {
    const readers = constructionReaders(tables);
    assert.deepEqual(
      ["word.xFamily.holder", "number.calendar", "join.rankMore", "sentence.subjectCoordPart.bar"].filter((id) => !readers.has(id)),
      [],
    );
    assert.deepEqual(
      [...readers].filter(([, text]) => /\/[a-zɡ]{1,2}\//.test(text)).map(([id]) => id),
      [],
    );
  });
});

describe("doc examples", () => {
  it("joins a dialogue block's Ageben lines and skips spoken lines", () => {
    const md = [
      ab("> `zazozon veduyol.`"),
      ab("> `zwuzeduyor vezuvel.`"),
      ">",
      ab("> 🔊 `zazozon veduyol.`"),
      ">",
      ab('> "Azozon teaches. The one teaching sleeps."', "Azozon"),
      "",
      ab("> `zodozel vowurol.`"),
      ">",
      '> "A dog walks."',
      '> "Dogs walk."',
    ].join("\n");
    assert.deepEqual(docExamples(md), [
      { ageben: ab("zazozon veduyol. zwuzeduyor vezuvel."), free: ab('"Azozon teaches. The one teaching sleeps."', "Azozon"), line: 1 },
    ]);
  });

  it("keeps parentheses inside the quotes only for an aside span", () => {
    const plain = examplePair({ ageben: ab("zazozon vowurol."), free: ab('"Azozon walks (quietly)."', "Azozon"), line: 1 }, "x.md:1", tables);
    const aside = examplePair({ ageben: ab("zazozon vowurol th(hugowul)."), free: ab('"Azozon walks (quietly)."', "Azozon"), line: 1 }, "x.md:1", tables);
    assert.deepEqual([plain, aside?.gloss, aside?.sentence], [null, ab("z-Azozon | v-walk | th-ASIDE[h-quiet]", "Azozon"), ab("Azozon walks (quietly).", "Azozon")]);
  });

  it("reads table rows with italic English", () => {
    const md = ["| Job | Example | English |", "|------|---------|---------|", ab("| x | `zazozon vowurol.` | *Azozon walks.* (alone) |", "Azozon")].join("\n");
    assert.deepEqual(tableExamples(md), [{ ageben: ab("zazozon vowurol."), free: ab("*Azozon walks.* (alone)", "Azozon"), line: 3, delimiter: "*" }]);
    const row = examplePair(tableExamples(md)[0]!, "x.md:3", tables);
    assert.deepEqual([row?.sentence, row?.note], [ab("Azozon walks.", "Azozon"), "alone"]);
  });

  it("reads Ageben → English checkpoint answers as the test set", () => {
    assert.deepEqual(checkpointAnswers(PRACTICE), [
      { ageben: ab("zalazun dahelan vayebel."), free: ab("*Alazun sees Ahelan.*", "Alazun", "Ahelan"), line: 51, delimiter: "*" },
      { ageben: ab("zahelan vehohel."), free: ab("*Ahelan sits.*", "Ahelan"), line: 59, delimiter: "*" },
      { ageben: ab("zahelan vowurol."), free: ab("*Ahelan walks.*", "Ahelan"), line: 67, delimiter: "*" },
    ]);
    const testSet = buildTestSet(grammarDir, tables);
    assert.ok(testSet.length > 250, `test set has ${testSet.length} answers`);
  });

  it("fills a SELF slot with the speaker", () => {
    const self = examplePair({ ageben: `${onEnding("SELFxa", ENDING.named)}.`, free: '"I have time; we can stay."', line: 1 }, "x.md:1", tables);
    assert.equal(self?.gloss, "speaker-presence");
  });

  it("indexes doc examples with their constructions and labels", () => {
    assert.ok(index.length > 500, `index has ${index.length} examples`);
    const pattern = index.find((pair) => pair.labels.includes("PATTERN"));
    assert.ok(pattern?.constructions.some((id) => id.startsWith("overlay.")));
    assert.ok(index.some((pair) => pair.note != null));
  });
});

function pair(gloss: string, constructions: string[], note: string | null = null): ExamplePair {
  return { ageben: "", gloss, sentence: gloss, note, constructions, labels: glossLabels(gloss), source: "x.md:1" };
}

describe("selectExamples", () => {
  const common = ["sentence.unit.subjectCoord", "sentence.unit.vpCoord"];
  const pool = [
    pair("z-dog | v-walk", common),
    pair("z-cat | v-walk", common),
    pair(ab("z-Azozon | th-CLUES-Alazun | v-walk", "Azozon", "Alazun"), [...common, "word.xFamily.holder"], ab("the clue is Alazun's", "Alazun")),
    pair("[z-A | z-B | z-rank/more | g-big]", ["join.rankMore", "sentence.unit.subjectCoord"]),
    pair("z-A | th-PATTERN | v-walk", [...common, "overlay.pattern.stance"]),
  ];

  it("prefers rare shared features and covers new ones first", () => {
    const picked = selectExamples({ constructions: [...common, "word.xFamily.holder", "join.rankMore"], labels: ["CLUES"] }, pool, { count: 2 });
    assert.deepEqual(picked.map((p) => p.gloss).sort(), ["[z-A | z-B | z-rank/more | g-big]", ab("z-Azozon | th-CLUES-Alazun | v-walk", "Azozon", "Alazun")]);
  });

  it("never picks the input's own gloss", () => {
    const picked = selectExamples({ constructions: common, labels: [] }, pool, { count: 5, exclude: ["z-dog  |  v-walk"] });
    assert.deepEqual(picked.map((p) => p.gloss), ["z-cat | v-walk", "[z-A | z-B | z-rank/more | g-big]"]);
  });

  it("shows an example with a note when one shares something rare, and one without", () => {
    const picked = selectExamples({ constructions: [...common, "word.xFamily.holder"], labels: [] }, pool, { count: 2 });
    assert.deepEqual(picked.map((p) => p.gloss), [ab("z-Azozon | th-CLUES-Alazun | v-walk", "Azozon", "Alazun"), "z-dog | v-walk"]);
  });

  it("does not force in a note example that shares nothing rare", () => {
    const picked = selectExamples({ constructions: common, labels: [] }, pool, { count: 4 });
    assert.deepEqual(picked.map((p) => p.gloss), ["z-dog | v-walk", "z-cat | v-walk"]);
  });

  it("stops at the minimum when nothing else shares a rare feature", () => {
    const picked = selectExamples({ constructions: [...common, "join.rankMore"], labels: [] }, pool, { count: 4 });
    assert.deepEqual(picked.map((p) => p.gloss), ["[z-A | z-B | z-rank/more | g-big]", "z-dog | v-walk"]);
  });

  it("picks none for count 0", () => {
    assert.deepEqual(selectExamples({ constructions: common, labels: [] }, pool, { count: 0 }), []);
  });
});

describe("buildPrompt", () => {
  const context: PromptContext = {
    index: [pair("z-dog | v-walk", ["sentence.unit.subjectCoord"]), pair("z-A | th-CLUES-B | v-walk", ["word.xFamily.holder"], "the clue is B's")],
    labelGlosses: new Map([["CLUES", "Evidential: reasoned from clues about this case"]]),
    readers: new Map([["word.xFamily.holder", "HOLDER NOTE"]]),
  };

  it("has the core, the legend for this input, examples, task, and the gloss last", () => {
    const prompt = buildPrompt([ab("z-Azozon | th-CLUES-Alazun | v-walk", "Azozon", "Alazun")], ["word.xFamily.holder"], context);
    assert.match(prompt, /## How to read the gloss/);
    assert.match(prompt, /- `CLUES`: Evidential/);
    assert.match(prompt, /- HOLDER NOTE/);
    assert.match(prompt, /ENGLISH: "z-A \| th-CLUES-B \| v-walk" \(the clue is B's\)/);
    assert.match(prompt, /add one short plain-English note/);
    assert.ok(prompt.trimEnd().endsWith(ab("## Gloss\n\nz-Azozon | th-CLUES-Alazun | v-walk", "Azozon", "Alazun")));
  });

  it("numbers several inputs as one passage", () => {
    const prompt = buildPrompt([ab("z-Azozon | v-walk", "Azozon"), ab("z-←Azozon | v-sleep", "Azozon")], [], context);
    assert.match(prompt, ab(/## Gloss lines\n\n1 z-Azozon \| v-walk\n2 z-←Azozon \| v-sleep\n$/, "Azozon"));
    assert.match(prompt, /`1 ENGLISH:/);
  });

  it("asks for no note and shows none with loose", () => {
    const prompt = buildPrompt([ab("z-Azozon | th-CLUES-Alazun | v-walk", "Azozon", "Alazun")], ["word.xFamily.holder"], context, { loose: true });
    assert.doesNotMatch(prompt, /the clue is B's/);
    assert.match(prompt, /Give the sentence only, with no note/);
  });

  it("explains a variant tail only when a gloss uses it", () => {
    assert.doesNotMatch(buildPrompt([ab("z-Azozon | v-walk", "Azozon")], [], context, { examples: 0 }), /`\.strong`/);
    assert.match(buildPrompt([ab("z-Azozon | th-CLUES.strong | v-walk", "Azozon")], [], context, { examples: 0 }), /`\.strong` after a word: strong evidence/);
  });
});

describe("promptForPassage", () => {
  const context: PromptContext = { index: [], labelGlosses: new Map(), readers: new Map() };

  it("numbers one gloss line per input and adds the final stop", () => {
    const glosses = passageGlosses([ab("zazozon vowurol."), ab("zazozon vowurol")], tables);
    const prompt = promptForPassage([ab("zazozon vowurol."), ab("zazozon vowurol")], tables, context);
    assert.ok(prompt.trimEnd().endsWith(`## Gloss lines\n\n1 ${glosses[0]}\n2 ${glosses[1]}`));
  });
});

describe("terminologyLabelGlosses — tags", () => {
  it("reads a tagged span in the Gloss cell as the untagged one", () => {
    const row = "| **DOER** | a `z`{data-form=none} *word* | x | y |";
    assert.equal(terminologyLabelGlosses(row).get("DOER"), "a `z` word");
  });
});
