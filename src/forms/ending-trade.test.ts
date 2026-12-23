// test-process: own
/**
 * A trade of two word endings committed to the tree (grammar-tables.md#code-table): `concrete` and `named` of
 * `parser.WORD_ENDING_CONSTRUCTIONS` trade spellings in the form table itself, before anything reads it, so the default
 * inventory is the traded one, as after a committed trade, and the word parser is built from it, as
 * `npm run generate:word` would write it. Every reading and row key stays as it was: a word's ending is its job, and
 * only its spelling moved. A name's gloss label is the name as written, so it takes the traded ending (`zazozol` is
 * `z-Azozol`), and the glosser reads it back to the traded word. The file runs in a process of its own, since the trade
 * is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { WORD_ENDING_CONSTRUCTIONS_FORMS } from "../grammar/forms/word-ending-constructions.js";


// The trade, before any module that reads the form tables is loaded: each import below runs after it.
const members: { job: string; form?: string }[] = WORD_ENDING_CONSTRUCTIONS_FORMS.members;
const concrete = members.find((member) => member.job === "concrete")!;
const named = members.find((member) => member.job === "named")!;
assert.deepEqual([concrete.form, named.form], ["l", "n"], "the test trades the tree's -l and -n");
[concrete.form, named.form] = [named.form!, concrete.form!];

const { defaultFormInventory } = await import("./inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("./word-grammar.js");
const { ENDING } = await import("../grammar/jobs.generated.js");
const { memberOfText, memberText } = await import("./set-jobs.js");
const { parseWithTables } = await import("../parse/parse-core.js");
const { morphGlossLine } = await import("../parse/morph-gloss.js");
const { readText } = await import("../interpret/read.js");
const { formatReadings } = await import("../interpret/cli.js");
const { readData } = await import("../repo-paths.js");
const { visitResult } = await import("../parse/ast-walk.js");
const { buildGlossIndex, glossToAgeben } = await import("../parse/gloss-inverse.js");
const { nameLabel } = await import("./name-labels.js");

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
    gloss: "z-Azozol | v-walk",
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
    gloss: "z-Azozol | v-walk | h-episode-event-ALLOW-rule",
    words: ["word.ending.concrete", "word.ending.named", "word.family.content", "word.family.say", "word.reading.ordinary"],
    readings: ["t:0.0", 'frame say wordFamily:say "hwuvan"', "claim verb vowuron | z zazozol (named)"],
  },
];

describe("a trade of -l and -n committed to the tree", () => {
  it("spells concrete as n and named as l, and reads each spelling back as its job", () => {
    assert.deepEqual([memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.concrete), memberText("parser.WORD_ENDING_CONSTRUCTIONS", ENDING.named)], ["n", "l"]);
    assert.deepEqual([memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", "n"), memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", "l")], [ENDING.concrete, ENDING.named]);
  });

  it("spells each composed ending and degree word from its parts, so none keeps the old letter", () => {
    const endings = ["nameInstance", "standInLocked", "standInOpen", "standInNamed", "standInBack"] as const;
    assert.deepEqual(endings.map((job) => memberText("parser.WORD_ENDING_CONSTRUCTIONS", job)), ["nl", "rn", "rm", "rl", "rth"]);
    assert.deepEqual([memberText("parser.DEGREE_WORDS", "extremely"), memberText("parser.DEGREE_WORDS", "very")], ["wohalan", "welazem"]);
  });

  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads, each word with its traded spelling's job`, () => {
      assert.deepEqual(valuesOf(text), expected);
    });
  }

  it("labels a name with the traded ending, a house-cast name too", () => {
    assert.equal(nameLabel("onure", inventory), "Onurel");
    assert.equal(nameLabel("azozo", inventory), "Azozol");
  });

  // Each name label the glosser writes, read back to its words: a house-cast name, a name instance (**-ln**, spelled `nl` as its parts trade),
  // a resumed name, a greeting, a name compound, and a name that is not house cast.
  const ROUND_TRIPS = [
    ["zazozol vowuron.", "z-Azozol | v-walk"],
    ["zalazul dazozonl vayeben.", "z-Alazul | d-Azozol.instance | v-see"],
    ["zalazul vowuron. zalazur vayeben.", "z-Alazul | v-walk . z-←Alazul | v-see"],
    ["yazozoxol.", "y-Azozol-minutes"],
    ["zazozoxalazul vowuron.", "z-Azozol-x-Alazul | v-walk"],
    ["zonurel vowuron.", "z-Onurel | v-walk"],
  ] as const;
  const index = buildGlossIndex(tables);
  for (const [text, gloss] of ROUND_TRIPS) {
    it(`glosses ${text} as ${gloss} and reads the gloss back to it`, () => {
      assert.equal(morphGlossLine(text, tables, { strict: true }), gloss);
      // A one-sentence gloss reads back with no closing period.
      assert.equal(glossToAgeben(gloss, tables, index).replace(/\.$/, ""), text.replace(/\.$/, ""));
    });
  }
});
