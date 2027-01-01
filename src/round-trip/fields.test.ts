/** Reader fields (docs/meta/round-trip.md#reader-fields) on three hand-picked texts. A report's logic, not a ratchet. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "./corpus.js";
import { readerFields } from "./fields.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const TEXTS = [ab("zazozon thevum blazurom grubal vowurol."), ab("zobewom guwathamam."), ab("zazozon zalazun zal vowurol. zwuzer vehohel.")];
const report = readerFields(
  TEXTS.map((ageben) => ({ ageben, readings: readTurn(ageben, tables) })),
  tables,
);
const row = (key: string, field: string) => report.rows.find((r) => r.key === key && r.field === field);

describe("reader fields", () => {
  it("counts a field the part's view drops, with its values and a sample", () => {
    const sample = ab("zobewom guwathamam.");
    assert.deepEqual(row("term:thing", "horizon"), { key: "term:thing", field: "horizon", count: 1, carried: 0, inKey: 0, elsewhere: 1, values: ["abstract"], sample });
    assert.equal(row("anaphor:pointer", "pointer")?.values[0], "e", "the pointer link drops its word's pointer vowel");
  });

  it("takes an overlay word's values.gloss as carrying its root, and its ending as carried by name", () => {
    assert.equal(row("overlay:evidential:stance", "root"), undefined);
    assert.equal(row("overlay:evidential:stance", "ending"), undefined);
  });

  it("marks a value the part key holds", () => {
    assert.deepEqual(row("lexReading:sake:adjective", "xFamily"), { key: "lexReading:sake:adjective", field: "xFamily", count: 2, carried: 0, inKey: 2, elsewhere: 0, values: ["sake"], sample: ab("zobewom guwathamam.") });
  });
});
