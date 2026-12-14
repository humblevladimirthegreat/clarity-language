/** Reader fields (docs/meta/realizer.md#reader-fields) on three hand-picked texts. A report's logic, not a ratchet. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "./corpus.js";
import { readerFields } from "./fields.js";

const tables = loadDefaultTables();
const TEXTS = ["zazozon thevum blazurom grubal vowurol.", "zobewom guwathamam.", "zazozon zalazun zal vowurol. zwuzer vehohel."];
const report = readerFields(
  TEXTS.map((ageben) => ({ ageben, readings: readTurn(ageben, tables) })),
  tables,
);
const row = (key: string, field: string) => report.rows.find((r) => r.key === key && r.field === field);

describe("reader fields", () => {
  it("counts a field the part's view drops, with its values and a sample", () => {
    const horizon = row("term:thing", "horizon");
    assert.ok(horizon, "a sake word used as a predicate keeps its horizon out of its term's values");
    assert.equal(horizon.sample, "zobewom guwathamam.");
    assert.ok(horizon.values.length > 0);
    assert.ok(row("anaphor:pointer", "pointer"), "the pointer link drops its word's pointer vowel");
  });

  it("takes an overlay word's values.gloss as carrying its root, and its ending as carried by name", () => {
    assert.equal(row("overlay:evidential:th", "root"), undefined);
    assert.equal(row("overlay:evidential:th", "ending"), undefined);
  });

  it("marks a value the part key holds", () => {
    const xFamily = row("lexReading:sake:g", "xFamily");
    assert.ok(xFamily && xFamily.count > 0);
    assert.equal(xFamily.inKey, xFamily.count);
  });
});
