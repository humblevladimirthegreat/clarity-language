// test-process: own
/**
 * A trade of an overlay-sense set and of the pronouns committed to the tree (grammar-tables.md#code-table): two members
 * of each trade spellings, in the data sets themselves and in the overlay rows of lexicon-overlays.csv, before anything
 * reads them, so the default inventory is the traded one, as after a committed trade: `clues` and `deduced` of
 * `overlay.evidential` (`eyom`, `anam`), and `speaker` and `listener` of `closed.pronoun` (`uwen`, `awan`). Every reading,
 * row key, classification key and gloss stays as it was: each word holds its member's job, and only its spelling moved.
 * No word made of a series and an ending trades here (an act, stance or polar word, a list verb, a join relation;
 * series-parts.ts), nor a hook: given another's spelling it has that word's parts, so it moves by a trade of its parts
 * (series-trade.test.ts, vowel-trade.test.ts, ending-trade.test.ts). The file runs in a process of its own, since the
 * trade is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import { overlaysAsCommitted } from "./test-trades.js";

/** The traded pairs of jobs, by set, with the spellings the tree gives them. */
const TRADES: readonly { set: keyof typeof DATA_FORMS; pair: readonly [string, string]; before: readonly [string, string] }[] = [
  { set: "overlay.evidential", pair: ["clues", "deduced"], before: ["eyom", "anam"] },
  { set: "closed.pronoun", pair: ["speaker", "listener"], before: ["uwen", "awan"] },
];

// The trade, before any module that reads the form tables is loaded: each import below runs after it.
for (const { set, pair: [a, b], before } of TRADES) {
  const forms = DATA_FORMS[set] as unknown as Record<string, string>;
  assert.deepEqual([forms[a], forms[b]], before, "the test trades the tree's spellings");
  [forms[a], forms[b]] = [forms[b]!, forms[a]!];
}

const { defaultFormInventory } = await import("./inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("./word-grammar.js");
const { parseWithTables } = await import("../parse/parse-core.js");
const { morphGlossLine } = await import("../parse/morph-gloss.js");
const { readText } = await import("../interpret/read.js");
const { formatReadings } = await import("../interpret/cli.js");
const { constructionKey } = await import("../interpret/classes.js");
const { readData } = await import("../repo-paths.js");
const { formOfJob } = await import("./inventory.js");

const inventory = defaultFormInventory();
const tables = createClassifyTables(readData("lexicon-published.csv"), overlaysAsCommitted(readData("lexicon-overlays.csv")), readData("lexicon-compounds.csv"), inventory, builtWordParser(inventory));

/** The construction ids that name an overlay word by its job. */
const MEMBER_IDS = /^overlay\./;

/** What a text gives: its morph gloss, its members' construction ids and their classification keys, and its readings. */
function valuesOf(text: string) {
  const parsed = parseWithTables(text, tables, { constructions: true });
  const ids = parsed.constructions!.filter((id) => MEMBER_IDS.test(id));
  return {
    gloss: morphGlossLine(text, tables, { strict: true, parsed }),
    ids,
    keys: [...new Set(ids.flatMap((id) => constructionKey(id, []) ?? []))].sort(),
    readings: formatReadings(readText(text, tables)).map((line) => line.trim()),
  };
}

// Each traded text, and what its untraded spelling gives on the tree as it stands (`theyom zalazun vowurol.` for
// the first), its readings spelled as the trade spells their words.
const CASES = [
  { text: "thanam zalazun vowurol.", gloss: "th-CLUES | z-Alazun | v-walk", ids: ["overlay.clues.stance"], keys: [], readings: ["t:0.0", "frame stance overlay:evidential:stance \"thanam\" member channel", "claim verb vowurol | z zalazun (named)"] },
  { text: "theyom zalazun vowurol.", gloss: "th-DEDUCED | z-Alazun | v-walk", ids: ["overlay.deduced.stance"], keys: [], readings: ["t:0.0", "frame stance overlay:evidential:stance \"theyom\" member channel", "claim verb vowurol | z zalazun (named)"] },
  { text: "zawan vayebel duwen.", gloss: "z-speaker | v-see | d-listener", ids: [], keys: [], readings: ["t:0.0", "claim verb vayebel | z speaker zawan | d listener duwen", "link speaker slot:speaker \"zawan\"", "link listener slot:listener \"duwen\""] },
  { text: "zuwen vowurol.", gloss: "z-listener | v-walk", ids: [], keys: [], readings: ["t:0.0", "claim verb vowurol | z listener zuwen", "link listener slot:listener \"zuwen\""] },
];

describe("a trade of two evidential senses and of two pronouns committed to the tree", () => {
  it("spells each traded member with the other's spelling", () => {
    assert.deepEqual(TRADES.map(({ set, pair }) => pair.map((job) => formOfJob(inventory, set, job))), TRADES.map(({ before }) => [before[1], before[0]]));
  });

  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads, each member with its traded spelling's job`, () => {
      assert.deepEqual(valuesOf(text), expected);
    });
  }
});
