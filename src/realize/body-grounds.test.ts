/**
 * The realizer on a channel's grounds (body-grounds.ts, evidentiality.md#evidence-clause): a reasoned channel with
 * `blarl` ends the body, and the next sentence is the grounds.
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

describe("realizer: a channel's grounds", () => {
  it(ab("ends the body with the channel and its blarl, the grounds after it, a CLUES bar's as its blarl", "blarl"), () => {
    const texts = [
      ab("zalazun vabuvul theyom blarl zazozon vozumul."),
      ab("verulal theyol blarl zugalal gagulel."),
      ab("zalazun vabuvul theyom blarl zazozon thugem vozumul."),
      ab("zanal theyom blarl zol garolem zanal gamezem."),
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
});
