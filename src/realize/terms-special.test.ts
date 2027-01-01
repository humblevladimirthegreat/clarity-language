/**
 * The special term entry (terms-special.ts): it loads on its own, the term table (`termRealizers` in terms.ts) writes
 * its kinds with it, and a sentence with a `speaker`, `listener` or `we` term in a role spells as it reads.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

// The entry file loads first, before its consumer, so a load-time read across the cycle fails here.
import { pronounWordLeaf, SPECIAL_TERMS } from "./terms-special.js";
import { built, frontParts, textParts } from "../forms/built.js";
import { formOfJob, movedFormInventory } from "../forms/inventory.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { termRealizers, type TermRealizer } from "./terms.js";
import { wordLeaf } from "./words.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { spellingMoves } from "../forms/spelling.js";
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

describe("realizer: the discourse special term entry", () => {
  it("is the term table's realizer for each of its kinds", () => {
    assert.deepEqual(SPECIAL_TERMS.keys, ["speaker", "listener", "we"]);
    for (const kind of SPECIAL_TERMS.keys) assert.equal(termRealizers()[kind], SPECIAL_TERMS.value, kind);
  });

  it("spells a `speaker`, `listener` or `we` term in a role as it reads, through this entry", () => {
    for (const text of [ab("zuwen vowurol."),ab("zawan vowurol."),ab("zayan vowurol.")]) {
      const { out, kinds } = realized(text);
      assert.equal(out.join(" "), text, text);
      assert.ok(SPECIAL_TERMS.keys.some((kind) => kinds.has(kind)), text);
    }
  });

  it("glosses a pronoun as its job's word, built in codes, whatever the tables' inventory spells it as", () => {
    assert.equal(pronounWordLeaf(ROLE.subject, "speaker", tables), "z-speaker");
    assert.equal(pronounWordLeaf(ROLE.act, "listener", tables), "y-listener");
    const [speaker, listener] = [formOfJob(tables.inventory, "closed.pronoun", "speaker"), formOfJob(tables.inventory, "closed.pronoun", "listener")];
    const traded: ClassifyTables = { ...tables, inventory: movedFormInventory(tables.inventory, "closed.pronoun", spellingMoves([[speaker, listener], [listener, speaker]]), "speaker and listener traded") };
    assert.equal(pronounWordLeaf(ROLE.subject, "speaker", traded), "z-speaker");
    assert.equal(wordLeaf(built(frontParts(ROLE.subject), textParts(speaker)), traded), "z-speaker");
  });
});
