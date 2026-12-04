// retie: skip
// The word grammar against the rows of numeric prefixes (src/grammar/numeric-prefixes.ts). The word grammar raises
// no rejection id: a spelling outside `NumericPrefix` (word.peggy) is no word, so a rejecting row is marked `noWord`
// and the grammar is held to it here. A reject with an id (`thousandsGroup`) is the parser's, checked by the row check.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { expandFiles } from "../grammar/expand.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { ConstructionRow, WordRule } from "../grammar/types.js";
import { parseWords, WordParseError } from "./word.js";

const FILE = "src/grammar/numeric-prefixes.ts";
const file = expandFiles(GRAMMAR_FILES).find((f) => f.file === FILE);
const rows: (WordRule | ConstructionRow)[] = file ? [...(file.wordRules ?? []), ...(file.constructions ?? [])] : [];

describe("numeric-prefix rows: the word grammar", () => {
  it("reads the rows from the grammar files", () => {
    assert.ok(file, `${FILE} is not in GRAMMAR_FILES`);
    assert.ok(rows.some((row) => row.noWord), "no row is marked noWord");
  });

  for (const row of rows) {
    if (row.accept.length) {
      it(`${row.id}: each accept parses, with a numeric prefix`, () => {
        for (const text of row.accept) {
          const words = parseWords(text);
          const numeric = words.some((word) => word.family.kind === "x" && word.family.xFamily === "numeric");
          assert.ok(numeric, `\`${text}\` has no numeric-prefix word`);
        }
      });
    }
    // A reject with its own rejection id is the parser's, not the word grammar's.
    const plain = row.reject.filter((reject) => typeof reject === "string");
    if (row.noWord && plain.length) {
      it(`${row.id}: each reject is no word`, () => {
        for (const text of plain) {
          assert.throws(() => parseWords(text), WordParseError, `\`${text}\` should give no word`);
        }
      });
    }
  }
});
