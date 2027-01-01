import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { lexiconContentRoots } from "./classify.js";
import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { compareMorphGloss } from "./morph-gloss-blocks.js";
import { unknownWordsWith } from "./unknown-words.js";
import { parseNumberStem } from "../forms/word.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
/** Tables whose sake roots throw a `TypeError`: the parse's word checks read them on a lateral (enforce-word.ts), classify does not. */
const broken = {
  ...tables,
  sakeRoots: new (class extends Set<string> {
    override has(): boolean {
      throw new TypeError("broken sake roots");
    }
  })(),
};
const LATERAL = ab("gewuhothazozon zazozon vowurol.");

describe("the parser's catches rethrow what is not a rejection (code-layout.md#fail-loudly)", () => {
  it("a gloss check rethrows a parse bug instead of reporting a parse error", () => {
    assert.doesNotThrow(() => compareMorphGloss(LATERAL, ab("g-west-th-Azozon | z-Azozon | v-walk", "Azozon"), tables));
    assert.throws(() => compareMorphGloss(LATERAL, ab("g-west-th-Azozon | z-Azozon | v-walk", "Azozon"), broken), TypeError);
  });

  it("the unknown-word check of a cite payload rethrows a parse bug", () => {
    const result = parse(ab(`zazozon vowurol d[${LATERAL}].`), tables);
    assert.deepEqual(unknownWordsWith(result, tables), []);
    assert.throws(() => unknownWordsWith(result, broken), TypeError);
  });

  it("a number-stem probe rethrows what is not a syntax error, and still returns undefined on one", () => {
    assert.equal(parseNumberStem("qqq"), undefined);
    assert.throws(() => parseNumberStem(undefined as never), TypeError);
  });

  it("a word family the switch does not know throws", () => {
    assert.throws(() => lexiconContentRoots({ raw: "x", family: { kind: "bogus" } } as never), /word family/);
  });
});
