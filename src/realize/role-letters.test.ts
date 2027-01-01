/**
 * The role letters written through the code table (`roleLetter`, src/forms/code-table.ts): under an inventory that
 * trades two role letters, the realizer and the glosser write each word with the letter the inventory gives its job
 * (each built in codes and spelled once, `spellBuilt`, src/forms/code-respell.ts), and the gloss, which names the role
 * by its code, is the default's.
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { defaultFormInventory, movedFormInventory } from "../forms/inventory.js";
import { type ClassifyTables, createClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { wordParserFor } from "../forms/word-grammar.js";
import { readData } from "../repo-paths.js";
import { readTurn } from "../round-trip/corpus.js";
import { realizeViews } from "../round-trip/round-trip.js";
import { project } from "./meaning.js";
import { warmRealizer } from "../forms/lean-test-tables.js";
import { spellingMoves } from "../forms/spelling.js";
import { ab } from "../ageben-marks.js";

// The sentence parser and the default gloss index, once per shard: setup, not the first test's time.
before(warmRealizer);

/** The default tables with the role letters `a` and `b` traded, and the word parser that reads them so. */
function tradedTables(a: string, b: string): ClassifyTables {
  const inventory = movedFormInventory(defaultFormInventory(), "form.roleLetter", spellingMoves([[a, b], [b, a]]), `role letters ${a} and ${b} traded`);
  return createClassifyTables(readData("lexicon-published.csv"), readData("lexicon-overlays.csv"), readData("lexicon-compounds.csv"), inventory, wordParserFor(inventory));
}

/** `text` with each word that starts with role letter `a` or `b` written with the other. */
function tradeLetters(text: string, a: string, b: string): string {
  return text.replace(/[a-z_#,0-9]+/g, (word) => {
    const letter = word.startsWith("th") ? "th" : word[0]!;
    return letter === a ? b + word.slice(a.length) : letter === b ? a + word.slice(b.length) : word;
  });
}

const realized = (text: string, read: ClassifyTables, write: ClassifyTables) => realizeViews(project(readTurn(text, read), read), write, false);

describe("role letters written by the code table", () => {
  const tables = loadDefaultTables();
  const cases: [string, string, string[]][] = [
    // Content words, a pronoun, a hosted landmark, and a number on `bl-`.
    ["z", "d", [ab("zazozon dohahal vayebel."), ab("zuwen dohahal vayebel."), ab("zazozon dohahal genam bl_#22,7 vayebel.", "zazozon dohahal genam", "vayebel")]],
    // Overlays on `/h/` and `/θ/` (residue, evidential).
    ["h", "th", [ab("zalazun haram vudurul."), ab("zalazun thubom blral vowurol.")]],
    // A hosted `bl-` landmark and number word, and a digitless offset.
    ["b", "d", [ab("zazozon henam bl_#22,7 vehohel al blohahal.", "zazozon henam", "vehohel al blohahal"), ab("zalazun thubom blral vowurol.")]],
  ];
  for (const [a, b, texts] of cases) {
    it(`writes each word with its traded letter when /${a}/ and /${b}/ trade`, () => {
      const traded = tradedTables(a, b);
      for (const text of texts) {
        const before = realized(text, tables, tables);
        const after = realized(text, tables, traded);
        assert.ok("ageben" in before && "ageben" in after, `${text}: ${JSON.stringify(after)}`);
        assert.equal(after.gloss, before.gloss, text);
        assert.equal(after.ageben, tradeLetters(before.ageben, a, b), text);
        // The traded text reads back, under the traded tables, as the default text reads.
        assert.deepEqual(realized(after.ageben, traded, traded), after, after.ageben);
      }
    });
  }
});
