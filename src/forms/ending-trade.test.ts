// test-process: own
/**
 * A trade of two word endings committed to the tree (grammar-tables.md#code-table): `concrete` and `named` of
 * `parser.WORD_ENDING_CONSTRUCTIONS` trade spellings in the form table itself, before anything reads it, so the default
 * inventory is the traded one, as after a committed trade, and the word parser is built from it, as
 * `npm run generate:word` would write it. Every reading, row key and gloss label stays as it was: a word's ending is its
 * job, and only its spelling moved. The file runs in a process of its own, since the trade is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { WORD_ENDING_CONSTRUCTIONS_FORMS } from "../grammar/forms/word-ending-constructions.js";

// The trade, before any module that reads the form tables is loaded: each import below runs after it.
const members: { job: string; form: string }[] = WORD_ENDING_CONSTRUCTIONS_FORMS.members;
const concrete = members.find((member) => member.job === "concrete")!;
const named = members.find((member) => member.job === "named")!;
assert.deepEqual([concrete.form, named.form], ["l", "n"], "the test trades the tree's -l and -n");
[concrete.form, named.form] = [named.form, concrete.form];

const { defaultFormInventory } = await import("./inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("../parse/word-grammar.js");
const { ENDING, endingCode, endingOfCode } = await import("../parse/ending-jobs.js");
const { parseWithTables } = await import("../parse/parse-core.js");
const { morphGlossLine } = await import("../parse/morph-gloss.js");
const { readText } = await import("../interpret/read.js");
const { formatReadings } = await import("../interpret/cli.js");
const { readData } = await import("../repo-paths.js");
const { visitResult } = await import("../parse/ast-walk.js");

const inventory = defaultFormInventory();
const tables = createClassifyTables(readData("lexicon-published.csv"), readData("lexicon-overlays.csv"), readData("lexicon-compounds.csv"), inventory, builtWordParser(inventory));

/** What a text gives: each word's ending, its morph gloss, the word constructions it used, and its readings. */
function valuesOf(text: string) {
  const parsed = parseWithTables(text, tables, { constructions: true });
  const endings: string[] = [];
  visitResult(parsed, { word: (word) => endings.push(word.ending ?? "none") });
  return {
    endings,
    gloss: morphGlossLine(text, tables, { strict: true, parsed }),
    words: parsed.constructions!.filter((id) => id.startsWith("word.")),
    readings: formatReadings(readText(text, tables)).map((line) => line.trim()),
  };
}

// Each traded text, and what its untraded spelling gives on the tree as it stands (`zazozon vowurol.` for the first),
// its readings spelled as the trade spells their words.
const CASES = [
  {
    text: "zazozol vowuron.",
    endings: ["named", "concrete"],
    gloss: "z-Azozon | v-walk",
    words: ["word.ending.concrete", "word.ending.named", "word.family.content", "word.reading.ordinary"],
    readings: ["t:0.0", "claim verb vowuron | z zazozol (named)"],
  },
  {
    text: "zazozon vowuron.",
    endings: ["concrete", "concrete"],
    gloss: "z-swan | v-walk",
    words: ["word.ending.concrete", "word.family.content", "word.reading.ordinary"],
    readings: ["t:0.0", 'frame binder slot:newMember "zazozon" hosted zazozon', "claim verb vowuron | z zazozon"],
  },
  {
    text: "zazozol vowuron hwuvan.",
    endings: ["named", "concrete", "concrete"],
    gloss: "z-Azozon | v-walk | h-episode-event-ALLOW-rule",
    words: ["word.ending.concrete", "word.ending.named", "word.family.content", "word.family.say", "word.reading.ordinary"],
    readings: ["t:0.0", 'frame say wordFamily:say "hwuvan"', "claim verb vowuron | z zazozol (named)"],
  },
];

describe("a trade of -l and -n committed to the tree", () => {
  it("spells concrete as n and named as l, and reads each spelling back as its job", () => {
    assert.deepEqual([endingCode(ENDING.concrete), endingCode(ENDING.named)], ["n", "l"]);
    assert.deepEqual([endingOfCode("n"), endingOfCode("l")], [ENDING.concrete, ENDING.named]);
  });

  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads, each word with its traded spelling's job`, () => {
      assert.deepEqual(valuesOf(text), expected);
    });
  }
});
