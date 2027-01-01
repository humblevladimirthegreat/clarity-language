/**
 * The realizer on verbless bodies: existence is spelled with `vuzuvem`
 * (predication.md#existence), a verbless claim keeps its subject and predicate, and a phrase (a source with no end
 * mark) is spelled with none, since with a period a verbless phrase is a short reply (fill-ask-jobs.md#short-replies).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sameReadings } from "../interpret/equal.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { tripEntry } from "../round-trip/round-trip.js";
import { project } from "./meaning.js";
import { realize, type RealizeOptions } from "./realize.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string, options: RealizeOptions = {}): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables, options);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: existence and phrases", () => {
  it(ab("spells existence and a count of what exists with vuzuvem, never as a verbless sentence", "vuzuvem"), () => {
    for (const text of [ab("zodozel vuzuvem."), ab("yel zodozel vuzuvem."), ab("zul godozel vuzuvem."), ab("zogozelx gragel vuzuvem.")]) {
      assert.deepEqual(realized(text), [text], text);
      assert.equal(sameReadings(text, text, tables).verdict, "same", text);
    }
  });

  it("spells a verbless claim as its subject and predicate", () => {
    for (const text of [ab("zodozel gelazem."), ab("zogozerx gragel.")]) assert.deepEqual(realized(text), [text], text);
  });

  it("spells a phrase with no end mark only when asked, so other callers keep the period", () => {
    for (const text of [ab("zragel oel zrazal"), ab("zuwedaxubudal"), ab("ael blonam"), ab("zazozon vowurol")])
      assert.deepEqual(realized(text, { phrase: true }), [text], text);
    assert.deepEqual(realized(ab("zazozon vowurol")), [ab("zazozon vowurol.")]);
    // Spelled with a period, a verbless phrase is a short reply with nothing before it, which does not parse.
    assert.match(realized(ab("zragel oel zrazal"))[0]!, /does not parse .*short reply/);
  });

  it("round-trips a phrase as a phrase, a text of one sentence with no end mark", () => {
    for (const text of [ab("zragel oel zrazal"), ab("zuwedaxubudal")]) {
      const readings = readTurn(text, tables);
      const trip = tripEntry({ ageben: text, source: "test", readings, meanings: project(readings, tables) }, tables);
      assert.equal(trip.verdict, "ok", `${text}: ${trip.detail ?? trip.path ?? ""}`);
      assert.equal(trip.realized, text, text);
    }
  });
});
