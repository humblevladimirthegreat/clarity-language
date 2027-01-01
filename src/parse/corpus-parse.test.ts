/** The corpus parse's peek (`heldCorpusParse`) and the parses with no options it serves (`plainParse`, `keptPlainParse`). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { corpusParse, heldCorpusParse, keptPlainParse, plainParse } from "./corpus-parse.js";
import { loadDefaultTables } from "./default-tables.js";
import { parseWithTables } from "./parse-core.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const held = ab("zexual blohahal vezuvel.");
const other = ab("zexal blohahal vezuvel.");
const turn = ab("zexel blohahal vezuvel.");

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

  it("keeps the parse a kept plain parse makes, and serves it without its constructions", () => {
    assert.equal(heldCorpusParse(turn, tables), undefined);
    assert.deepEqual(keptPlainParse(turn, tables), parseWithTables(turn, tables));
    const kept = heldCorpusParse(turn, tables);
    assert.ok(kept?.constructions);
    assert.equal(corpusParse(turn, tables), kept);
    assert.equal(keptPlainParse(turn, tables).utterances, kept.utterances);
  });

  it("throws a rejection again as a fresh parse throws it", () => {
    const fresh = thrown(() => parseWithTables("qqq.", tables));
    assert.equal(thrown(() => corpusParse("qqq.", tables)).message, fresh.message);
    assert.equal(heldCorpusParse("qqq.", tables), undefined);
    const again = thrown(() => plainParse("qqq.", tables));
    assert.equal(again.constructor, fresh.constructor);
    assert.equal(again.message, fresh.message);
    assert.equal(thrown(() => keptPlainParse("qqq.", tables)), thrown(() => corpusParse("qqq.", tables)));
  });
});
