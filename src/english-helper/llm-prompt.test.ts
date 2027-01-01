import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex } from "../parse/gloss-inverse.js";
import { loadPromptContext } from "../parse/llm-examples.js";
import type { ExamplePair } from "../parse/llm-prompt.js";
import { analyzeEnglish } from "./analyze.js";
import { buildHelperPrompt, promptForEnglish, recipeRows, referenceText, replyGlosses, selectHelperExamples, taskText, WRITING_RULES } from "./llm-prompt.js";
import { loadHelperData, loadReference } from "./load.js";
import { spellGloss } from "./spell.js";
import { ab } from "../ageben-marks.js";

// test-shard-group: english-helper-data

const tables = loadDefaultTables();
const context = loadPromptContext(tables);
const sources = { data: loadHelperData(), context, reference: loadReference(tables, context.index), tables };
const task = (english: string) => taskText([{ english, analysis: analyzeEnglish(sources.data, english) }], sources);

describe("the writing rules", () => {
  it("shows only glosses that spell as written", () => {
    const index = bareGlossIndex(tables);
    const glosses = WRITING_RULES.flatMap((rule) => [...rule.matchAll(/`([^`]+)`/g)].map((m) => m[1]!)).filter((g) => / \| |^(?:[zdvghwyb]|th|bl)-\w/.test(g) && !g.includes("…"));
    assert.ok(glosses.length > 20);
    for (const gloss of glosses) {
      const spelled = spellGloss(gloss, tables, index, sources.data);
      assert.ok("ageben" in spelled && !spelled.relabeled.length && !spelled.warning && spelled.differs !== "words", `${gloss}: ${JSON.stringify(spelled)}`);
    }
  });
});

describe("the task text", () => {
  it("lists each word's labels, a name as the name it is, and a word with none", () => {
    const text = task(ab("Ahelan sees the dog.", "Ahelan"));
    assert.match(text, ab(/- \*Ahelan\*: `z-Ahelan`/, "Ahelan"));
    assert.match(text, /- \*dog\*: `z-dog`/);
    assert.match(task(ab("Alazun walks to a xylophone.", "Alazun")), /- \*xylophone\*: no word of its own/);
  });

  it("shows the recipe row for an English phrase first", () => {
    assert.match(recipeRows("I saw them last night.", sources.reference.recipes)[0]!.text, /\*last night\*/);
    assert.deepEqual(recipeRows("Zzz.", sources.reference.recipes), []);
  });

  it("never shows the doc example of the English it asks for", () => {
    const pair = context.index.find((p) => p.sentence === "We walk.")!;
    assert.ok(!task(pair.sentence).includes(`"${pair.sentence}" = `));
  });

  it("numbers several inputs, and asks for a numbered line each", () => {
    const text = promptForEnglish([ab("Azozon walks.", "Azozon"), ab("Alazun sleeps.", "Alazun")], sources);
    assert.match(text, ab(/## 1\. Azozon walks\.[^]*## 2\. Alazun sleeps\.[^]*`1 GLOSS: …`/, "Azozon", "Alazun"));
  });

  it("lists only the words found, on request", () => {
    const inputs = [{ english: "The dog walks.", analysis: analyzeEnglish(sources.data, "The dog walks.") }];
    const all = buildHelperPrompt(inputs, sources);
    const found = buildHelperPrompt(inputs, sources, { vocabulary: "found" });
    const vocabulary = (text: string) => text.slice(text.indexOf("# Vocabulary"), text.indexOf("# Task")).split("\n").length;
    assert.ok(vocabulary(all) > 2000 && vocabulary(found) < 40, `${vocabulary(all)} and ${vocabulary(found)} lines`);
  });
});

describe("a stage", () => {
  it("leaves out the rows past its band", () => {
    const rows = (stage?: "beginner") => referenceText(sources.reference, { stage }).split("\n").length;
    assert.ok(rows("beginner") < rows() - 100);
  });
});

describe("selectHelperExamples", () => {
  const pair = (sentence: string, gloss: string): ExamplePair => ({ sentence, gloss, ageben: gloss, source: "test.md:1", constructions: [], labels: [], note: null });
  const pool = [pair("One walks.", "z-person | v-walk"), pair("Two walk.", "z-person | v-walk"), pair("A person rests.", "z-person | v-rest"), pair("It rains.", "v-rain")];

  it("takes what shares the most first, then what shows something new, and nothing that shares nothing", () => {
    assert.deepEqual(
      selectHelperExamples("Three walked.", new Set(["v-rest"]), pool, 3).map((p) => p.sentence),
      ["A person rests.", "One walks.", "Two walk."],
    );
  });
});

describe("replyGlosses", () => {
  it("takes the last gloss line, without code marks", () => {
    assert.deepEqual(replyGlosses("GLOSS: z-cat\nBetter:\n**GLOSS:** `z-dog | v-walk`", 1), ["z-dog | v-walk"]);
  });

  it("takes each numbered line for several inputs, and nothing for one that is missing", () => {
    assert.deepEqual(replyGlosses("1 GLOSS: z-dog\n3 GLOSS: z-cat", 3), ["z-dog", undefined, "z-cat"]);
  });
});
