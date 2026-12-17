/** The corpus parse's peek (`heldCorpusParse`) and the parse with no options it serves (`plainParse`). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { corpusParse, heldCorpusParse, plainParse } from "./corpus-parse.js";
import { loadDefaultTables } from "./default-tables.js";
import { parseWithTables } from "./parse-core.js";

const tables = loadDefaultTables();
const held = "zexual blohahal vezuvel.";
const other = "zexal blohahal vezuvel.";

/** The error a call throws. */
const thrown = (call: () => unknown): Error => {
  try {
    call();
  } catch (error) {
    return error as Error;
  }
  throw new Error("no throw");
};

describe("corpus parse peek", () => {
  it("serves a held parse without its constructions, as a fresh parse with no options", () => {
    corpusParse(held, tables);
    assert.equal(heldCorpusParse(held, tables), corpusParse(held, tables));
    assert.deepEqual(plainParse(held, tables), parseWithTables(held, tables));
  });

  it("holds no text it was not given, and a peek or a plain parse adds none", () => {
    assert.equal(heldCorpusParse(other, tables), undefined);
    assert.deepEqual(plainParse(other, tables), parseWithTables(other, tables));
    assert.equal(heldCorpusParse(other, tables), undefined);
  });

  it("throws a rejection again as a fresh parse throws it", () => {
    const fresh = thrown(() => parseWithTables("qqq.", tables));
    assert.equal(thrown(() => corpusParse("qqq.", tables)).message, fresh.message);
    assert.equal(heldCorpusParse("qqq.", tables), undefined);
    const again = thrown(() => plainParse("qqq.", tables));
    assert.equal(again.constructor, fresh.constructor);
    assert.equal(again.message, fresh.message);
  });
});
