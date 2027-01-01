/**
 * The realizer on a forecast channel with grounds (grounds-offset.ts, evidentiality.md#evidence-clause): the channel
 * writes its offset, then the grounds clause's stand-in word, and the clause follows the body.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: a forecast channel with grounds, and a date on a channel", () => {
  it("keeps the offset with the grounds after it, and writes the claim's date as the channel's label", () => {
    const texts = [
      // The offset, then the grounds (evidentiality.md#evidence-clause).
      ab("verulal thubol blral blarl zugalal gagulel."),
      // The claim's date as the channel's label (dated-channel.md#counting-from-now).
      ab("zazozon thebam bl_#22,7 vowurol.", "zazozon thebam", "vowurol"),
      ab("zazozon thebam bl_ vowurol.", "zazozon thebam", "vowurol"),
      ab("zazozon thebam h_#22,7 vowurol."),
      // On PLAN and on a holder's seam word the same, and two dated words each write their own date.
      ab("zuwen thagom bl_#22,7 vudurul.", "zuwen thagom", "vudurul"),
      ab("zuwen thagom h_#22,7 vudurul."),
      ab("zazozon thebamalazun bl_#22,7 vowurol.", "zazozon thebamalazun", "vowurol"),
      // On MAY and NOTIONAL the same.
      ab("zazozon thomam bl_#22,7 vowurol.", "zazozon thomam", "vowurol"),
      ab("zazozon theyum bl_#22,7 vowurol.", "zazozon theyum", "vowurol"),
      ab("zazozon thomam h_#22,7 vowurol."),
      ab("zazozon thebam bl_#22,7 thagom bl_#23,7 vowurol.", "zazozon thebam", "thagom", "vowurol"),
      ab("zazozon thebam bl_#22,7 thagom bl_#22,7 vowurol.", "zazozon thebam", "thagom", "vowurol"),
      // A forecast channel's date and its grounds both (dated-channel.md#counting-from-now).
      ab("verulal thubol bl_ blarl zugalal gagulel.", "verulal thubol", "blarl zugalal gagulel"),
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
});
