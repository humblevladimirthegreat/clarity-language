/**
 * The blank term entry (terms-blank.ts): it loads on its own, the term table (`termRealizers` in terms.ts) writes
 * its kinds with it, and a sentence with a fill-ask blank in a role spells as it reads.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

// The entry file loads first, before its consumer, so a load-time read across the cycle fails here.
import { BLANK_TERMS } from "./terms-blank.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { termRealizers, type TermRealizer } from "./terms.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** Each sentence of a text realized (its spelling, or its gap's detail), and the term kinds the table wrote. */
function realized(text: string): { out: string[]; kinds: Set<string> } {
  const table = termRealizers() as Record<string, TermRealizer>;
  const kinds = new Set<string>();
  const saved = { ...table };
  for (const [kind, realizer] of Object.entries(saved)) {
    table[kind] = (...args) => {
      kinds.add(kind);
      return realizer(...args);
    };
  }
  try {
    const out = project(readTurn(text, tables), tables).map((view) => {
      const result = realize(view, tables);
      return "ageben" in result ? result.ageben : result.gap.detail;
    });
    return { out, kinds };
  } finally {
    Object.assign(table, saved);
  }
}

describe("realizer: the fill-ask blank term entry", () => {
  it("is the term table's realizer for each of its kinds", () => {
    assert.deepEqual(BLANK_TERMS.keys, ["blank"]);
    assert.equal(termRealizers()["blank"], BLANK_TERMS.value);
  });

  it("spells a fill-ask blank in a role as it reads, through this entry", () => {
    const { out, kinds } = realized(ab("yel zar vowurol."));
    assert.deepEqual(out, [ab("yel zar vowurol.")]);
    assert.ok(kinds.has("blank"));
  });
});
