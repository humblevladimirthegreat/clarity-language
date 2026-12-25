// test-process: own
/**
 * A trade of an overlay-sense set and of the pronouns committed to the tree (form-tables.md#code-table): two members
 * of each trade spellings, in the data sets themselves and in the overlay rows of lexicon-overlays.csv, before anything
 * reads them, so the default inventory is the traded one, as after a committed trade: `clues` and `deduced` of
 * `overlay.evidential` (`eyom`, `anam`), and `speaker` and `listener` (`uwen`, `awan`), and `topic` and `generic` (`alen`,
 * `eyen`), of `closed.pronoun`. Every reading, row key, classification key and gloss stays as it was: each word holds its
 * member's job, and only its spelling moved. A pronoun's root moves with it (pronoun-parts.ts), so the readers that know
 * a pronoun by its root, a holder's and a topic word's among them, follow the data file.
 * No word made of a series and an ending trades here (an act, stance or polar word, a list verb, a join relation;
 * series-parts.ts), nor a hook: given another's spelling it has that word's parts, so it moves by a trade of its parts
 * (series-trade.test.ts, vowel-trade.test.ts, ending-trade.test.ts). The file runs in a process of its own, since the
 * trade is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DATA_FORMS } from "../grammar/data-forms.generated.js";
import type { JobTrade } from "./test-spelling.js";
import { overlaysAsCommitted } from "./test-trades.js";

/** The trades, each a set and the jobs of its two members. */
const TRADES = [
  ["overlay.evidential", "clues", "deduced"],
  ["closed.pronoun", "speaker", "listener"],
  ["closed.pronoun", "topic", "generic"],
] as const satisfies readonly JobTrade[];

// The trade, before any module that reads the form tables is loaded: each import below runs after it.
const swapped = TRADES.map(([set, a, b]) => {
  const forms = DATA_FORMS[set] as unknown as Record<string, string>;
  [forms[a], forms[b]] = [forms[b]!, forms[a]!];
  return [forms[a], forms[b]];
});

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
const { ConstructionError } = await import("../parse/enforce.js");
const { written } = await import("./test-spelling.js");

const inventory = defaultFormInventory();
const tables = createClassifyTables(readData("lexicon-published.csv"), overlaysAsCommitted(readData("lexicon-overlays.csv")), readData("lexicon-compounds.csv"), inventory, builtWordParser(inventory));

/** The construction ids that name an overlay word by its job. */
const MEMBER_IDS = /^overlay\./;

/** A text written as it reads after the trades, as the tree spells it. */
const traded = (text: string): string => written(text, ...TRADES);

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
  { text: "zalen vowurol.", gloss: "z-ONE | v-walk", ids: [], keys: [], readings: ["t:0.0", "claim verb vowurol | z pronoun zalen"] },
  { text: "xuwen. zeyen vowurol.", gloss: "x-listener . z-TOPIC | v-walk", ids: [], keys: [], readings: ["t:0.0", "claim verb -", "link linker unit:linker \"xuwen\"", "t:0.1", "claim verb vowurol | z pronoun zeyen -> listener xuwen", "link anaphor anaphor:topic \"zeyen\""] },
  { text: "thanamuwen zalazun vowurol.", gloss: "th-CLUES-listener | z-Alazun | v-walk", ids: [], keys: [], readings: ["t:0.0", "frame holder xFamily:holder \"thanamuwen\" party listener thanamuwen", "frame stance overlay:evidential:stance \"thanamuwen\" member channel holderHost", "order xFamily:holder > overlay:evidential:stance:channel (wordShape)", "claim verb vowurol | z zalazun (named)"] },
  // The thing a root names is the lexicon's, whatever pronoun is built on the root.
  { text: "zuwel vowurol.", gloss: "z-microphone | v-walk", ids: [], keys: [], readings: ["t:0.0", "frame binder slot:newMember \"zuwel\" hosted zuwel", "claim verb vowurol | z zuwel"] },
].map((one) => ({
  ...one,
  text: traded(one.text),
  gloss: one.gloss.replace(/[A-Z][a-z]+/g, (name) => traded(name)), // its other words are English
  readings: one.readings.map((line) => line.replace(/[a-z]+/g, (word) => traded(word))),
}));

describe("a trade of two evidential senses and of the pronouns committed to the tree", () => {
  it("spells each traded member with the other's spelling", () => {
    assert.deepEqual(TRADES.map(([set, ...pair]) => pair.map((job) => formOfJob(inventory, set, job))), swapped);
  });

  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads, each member with its traded spelling's job`, () => {
      assert.deepEqual(valuesOf(text), expected);
    });
  }

  it("refuses the plural on the generic pronoun's new spelling, and reads the topic pronoun's as a topic (a row's slot names each by its job)", () => {
    const refusal = (text: string) => {
      try {
        parseWithTables(text, tables);
        return undefined;
      } catch (error) {
        return error instanceof ConstructionError ? error.rejection : String(error);
      }
    };
    assert.deepEqual(["zalenx vowurol.", "zeyenx vowurol."].map((text) => refusal(traded(text))), ["genericPlural", "topicUnbound"]);
  });
});
