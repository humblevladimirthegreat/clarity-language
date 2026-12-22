// test-process: own
/**
 * Hook compounds under a trade of `concrete` and `named` committed to the tree (hook-compounds.md#hook-compounds), as
 * in ending-trade.test.ts: the form table traded before anything reads it, the word parser built from it. A trade of
 * the endings respells a hook compound's cited ending and leaves its hook as written (`owurolul` → `owuronul`), so the
 * hook's last letter can spell another ending than the hook's own (`l` is the named ending here). The word takes its
 * hook's own ending and splits by its parts, and each traded word reads as its untraded spelling does on the tree as it
 * stands. The dictionary compounds are respelled as the retie respells them (`respellCompoundsCsv`, which parses under
 * the tree's grammar and so cannot run in this process): a hook row's `join` by the trade, its stem from its parts.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { WORD_ENDING_CONSTRUCTIONS_FORMS } from "../grammar/forms/word-ending-constructions.js";

const members: { job: string; form: string }[] = WORD_ENDING_CONSTRUCTIONS_FORMS.members;
const concrete = members.find((member) => member.job === "concrete")!;
const named = members.find((member) => member.job === "named")!;
assert.deepEqual([concrete.form, named.form], ["l", "n"], "the test trades the tree's -l and -n");
[concrete.form, named.form] = [named.form, concrete.form];

const { defaultFormInventory } = await import("./inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("../parse/word-grammar.js");
const { parseWithTables } = await import("../parse/parse-core.js");
const { morphGlossLine } = await import("../parse/morph-gloss.js");
const { readText } = await import("../interpret/read.js");
const { formatReadings } = await import("../interpret/cli.js");
const { readData } = await import("../repo-paths.js");
const { visitResult } = await import("../parse/ast-walk.js");
const { parseCsv, serializeCsv } = await import("../csv.js");

/** The trade's map of a hook row's cited ending (`join`): **-l** is written **-n**; **-m** stays. */
const JOIN_TRADE: Readonly<Record<string, string>> = { l: "n", m: "m" };

function tradedCompounds(text: string): string {
  const { headers, rows } = parseCsv(text, "lexicon-compounds.csv", { requireCols: ["stem"] });
  const traded = rows.map((row) => {
    const join = JOIN_TRADE[row["join"]!];
    if (!row["right"] || join === undefined) return row;
    return { ...row, join, stem: `${row["left"]}${join}${row["right"]}` };
  });
  return serializeCsv(headers, traded);
}

const inventory = defaultFormInventory();
const tables = createClassifyTables(
  readData("lexicon-published.csv"),
  readData("lexicon-overlays.csv"),
  tradedCompounds(readData("lexicon-compounds.csv")),
  inventory,
  builtWordParser(inventory),
);

function valuesOf(text: string) {
  const parsed = parseWithTables(text, tables, { constructions: true });
  const endings: string[] = [];
  visitResult(parsed, { word: (word) => endings.push(`${word.ending ?? "none"}${word.hookCompound ? " (hook compound)" : ""}`) });
  return {
    endings,
    gloss: morphGlossLine(text, tables, { strict: true, parsed }),
    readings: formatReadings(readText(text, tables)).map((line) => line.trim()),
  };
}

// Each traded text and what its untraded spelling gives on the tree (`zazozon dezahol vowurolul.` for the first),
// its readings spelled as the trade spells their words.
const CASES = [
  {
    text: "zazozol dezahon vowuronul.",
    endings: ["named", "concrete", "concrete (hook compound)"],
    gloss: "z-Azozol | d-station | v-leave",
    readings: ["t:0.0", 'frame binder slot:newMember "dezahon" hosted dezahon', "claim verb vowuronul | z zazozol (named) | d dezahon"],
  },
  {
    text: "zazozol dabowum vowuronuel.",
    endings: ["named", "abstract", "concrete (hook compound)"],
    gloss: "z-Azozol | d-catastrophe | v-traverse",
    readings: ["t:0.0", 'frame binder slot:newMember "dabowum" hosted dabowum', "claim verb vowuronuel | z zazozol (named) | d dabowum"],
  },
  {
    text: "zazozol dezahon vowuronum.",
    endings: ["named", "concrete", "abstract (hook compound)"],
    gloss: "z-Azozol | d-station | v-recede",
    readings: ["t:0.0", 'frame binder slot:newMember "dezahon" hosted dezahon', "claim verb vowuronum | z zazozol (named) | d dezahon"],
  },
  {
    text: "zalazul guoxowuronul.",
    endings: ["named", "concrete"],
    gloss: "z-Alazul | g-against-x-leave",
    readings: ["t:0.0", "claim verb - | z zalazul (named) | pred guoxowuronul {adjective slot:adj guoxowuronul}"],
  },
];

describe("hook compounds under a trade of -l and -n committed to the tree", () => {
  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads`, () => {
      assert.deepEqual(valuesOf(text), expected);
    });
  }
});
