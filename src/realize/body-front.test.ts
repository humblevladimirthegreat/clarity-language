/**
 * The realizer on a verb list's adverbs (body-front.ts, verb-and-stance-joins.md#vp-clause-forms): a claim's adverb
 * goes before the subject, where it covers every joined verb; one after the join stays shared there.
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

describe("realizer: adverbs on a verb list", () => {
  it("writes a claim's adverb before the subject, and a shared one after the join", () => {
    for (const text of [ab("h_15,30 zazozon vowurol veruvol val."), ab("hadurom zazozon vowurol veruvol val."), ab("zazozon vowurol veruvol val hadurom."), ab("zazozon vowurol hadurom veruvol val.")]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });
  it("keeps a one-verb list's adverbs after the subject, with no other verb for the front to cover", () => {
    const text = ab("zazozon welazem hadurom vowurol vul hahom blarl zalazun veruvol.");
    assert.deepEqual(realized(text), [text]);
  });
});
