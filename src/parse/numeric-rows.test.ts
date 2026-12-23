// retie: skip
// The word grammar against the rows of numeric prefixes (src/grammar/numeric-prefixes.ts). The word grammar raises
// no rejection id: a spelling outside `NumericPrefix` (word.peggy) is no word, so a rejecting row is marked `noWord`
// and the grammar is held to it here. A reject with an id (`thousandsGroup`) is the parser's, checked by the row check.

import assert from "node:assert/strict";
import { it } from "node:test";

import { expandFiles, witnessText } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import { defaultFormInventory } from "../forms/inventory.js";
import { DEFAULT_WORD_PARSER, parseWords, WordParseError } from "../forms/word.js";

const FILE = "src/grammar/numeric-prefixes.ts";

it("numeric-prefix rows: each accept parses with a numeric prefix, and each plain reject of a noWord row is no word", () => {
  const file = expandFiles(GRAMMAR_FILES).find((f) => f.file === FILE);
  assert.ok(file, `${FILE} is not in GRAMMAR_FILES`);
  const wrong: string[] = [];
  let rejects = 0;
  for (const row of [...(file.wordRules ?? []), ...(file.constructions ?? [])]) {
    for (const text of row.accept.map(witnessText)) {
      if (!parseWords(text, DEFAULT_WORD_PARSER, defaultFormInventory()).some((word) => word.family.kind === "x" && word.family.xFamily === "numeric")) wrong.push(`${row.id}: \`${text}\` has no numeric-prefix word`);
    }
    // A reject with its own rejection id is the parser's, not the word grammar's.
    if (!row.noWord) continue;
    for (const text of row.reject.filter((reject) => typeof reject === "string")) {
      rejects++;
      try {
        parseWords(text, DEFAULT_WORD_PARSER, defaultFormInventory());
        wrong.push(`${row.id}: \`${text}\` should give no word`);
      } catch (error) {
        if (!(error instanceof WordParseError)) throw error;
      }
    }
  }
  assert.ok(rejects > 0, "no row is marked noWord");
  assert.deepEqual(wrong, []);
});
