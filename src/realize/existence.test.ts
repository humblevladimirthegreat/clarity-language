/**
 * The realizer on verbless bodies (docs/meta/realizer.md#canonical-choices): existence is spelled with `vuzuvem`
 * (predication.md#existence), a verbless claim keeps its subject and predicate, and a phrase (a source with no end
 * mark) is spelled with none, since with a period a verbless phrase is a short reply (fill-ask-jobs.md#short-replies).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sameReadings } from "../interpret/equal.js";
import { loadDefaultTables } from "../parse/index.js";
import { readTurn } from "../round-trip/corpus.js";
import { tripEntry } from "../round-trip/round-trip.js";
import { project } from "./meaning.js";
import { realize, type RealizeOptions } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string, options: RealizeOptions = {}): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables, options);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: existence and phrases", () => {
  it("spells existence and a count of what exists with vuzuvem, never as a verbless sentence", () => {
    for (const text of ["zodozel vuzuvem.", "yel zodozel vuzuvem.", "zul godozel vuzuvem.", "zogozelx gragel vuzuvem."]) {
      assert.deepEqual(realized(text), [text], text);
      assert.equal(sameReadings(text, text, tables).verdict, "same", text);
    }
  });

  it("spells a verbless claim as its subject and predicate", () => {
    for (const text of ["zodozel gelazem.", "zogozerx gragel."]) assert.deepEqual(realized(text), [text], text);
  });

  it("spells a phrase with no end mark only when asked, so other callers keep the period", () => {
    for (const text of ["zragel oel zrazal", "zuwedaxubudal", "ael bonam", "zazozon vowurol"])
      assert.deepEqual(realized(text, { phrase: true }), [text], text);
    assert.deepEqual(realized("zazozon vowurol"), ["zazozon vowurol."]);
    // Spelled with a period, a verbless phrase is a short reply with nothing before it, which does not parse.
    for (const text of ["zragel oel zrazal", "zuwedaxubudal", "ael bonam"])
      assert.match(realized(text)[0]!, /does not parse .*short reply/, text);
  });

  it("round-trips a phrase as a phrase, and a text's last sentence alone when only it has no end mark", () => {
    for (const text of ["zragel oel zrazal", "zuwedaxubudal", "zazozon vowurol. har"]) {
      const readings = readTurn(text, tables);
      const trip = tripEntry({ ageben: text, source: "test", readings, meanings: project(readings, tables) }, tables);
      assert.equal(trip.verdict, "ok", `${text}: ${trip.detail ?? trip.path ?? ""}`);
      assert.equal(trip.realized, text, text);
    }
  });
});
