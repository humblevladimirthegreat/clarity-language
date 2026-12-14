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

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("realizer: a forecast channel with grounds", () => {
  it("keeps the offset and puts the grounds after it (evidentiality.md#evidence-clause)", () => {
    for (const text of ["verulal thubol blral blarl zugalal gagulel.", "verulal theyol blarl zugalal gagulel."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });
});

describe("realizer: a date on a channel", () => {
  it("writes the claim's date as the channel's label (dated-channel.md#counting-from-now)", () => {
    for (const text of ["zazozon thebam bl_#22,7 vowurol.", "zazozon thebam bl_ vowurol.", "zazozon thebam h_#22,7 vowurol."]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });

  it("writes a forecast channel's date and its grounds both (dated-channel.md#counting-from-now)", () => {
    const text = "verulal thubol bl_ blarl zugalal gagulel.";
    assert.deepEqual(realized(text), [text]);
  });
});
