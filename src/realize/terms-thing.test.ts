/**
 * The thing term entry (terms-thing.ts): it loads on its own, the term table (`termRealizers` in terms.ts) writes
 * its kinds with it, and a sentence with a thing term in a role spells as it reads.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

// The entry file loads first, before its consumer, so a load-time read across the cycle fails here.
import { THING_TERMS } from "./terms-thing.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { termRealizers, type TermRealizer } from "./terms.js";
import { preferRows, withPreferRows } from "./rows.js";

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

describe("realizer: a thing term entry", () => {
  it("is the term table's realizer for each of its kinds", () => {
    assert.deepEqual(THING_TERMS.keys, ["thing"]);
    assert.equal(termRealizers()["thing"], THING_TERMS.value);
  });

  it("spells a thing term in a role as it reads, through this entry, and the kind itself as `zuan` and its kind word under the role's letter", () => {
    for (const text of ["zodozel vuzuvem.", "zazozon vowurol.", "zazozon dragel vozedal.", "zanaxalazun vezuyol.", "zuan gedozel gedozem.", "zuan guwozul guyazum.", "zar duan gamowol vebuyom."]) {
      const { out, kinds } = realized(text);
      assert.equal(out.join(" "), text, text);
      assert.ok(kinds.has("thing"), text);
    }
  });

  it("spells a relation or hinge word as the predicate, its `bl-` word after it", () => {
    for (const text of ["zazozon gewem bladozal.", "zerulal gohem blugalal.", "zalazun goval blugalal.", "zazozon gewem blalazun gul."]) {
      assert.equal(realized(text).out.join(" "), text, text);
    }
  });

  it("puts a plain adjective on the side `sentence.npPackage.adjectivePackage` names, before the noun as `gl-` (rows.ts)", () => {
    assert.equal(realized("zodozel glonumul dogozel vowurol.").out.join(" "), "zodozel dogozel gonumul vowurol.");
    const before = preferRows().map((row) => (row.id === "sentence.npPackage.adjectivePackage" ? { ...row, prefer: { ...row.prefer, preferSlot: "beforeHost" as const } } : row));
    assert.equal(withPreferRows(before, () => realized("zodozel dogozel gonumul vowurol.").out.join(" ")), "zodozel glonumul dogozel vowurol.");
  });

  it("spells a minus number as a fraction after each word the glosser takes before one (measures-and-percent.md#fractions)", () => {
    const texts = [
      // A name's instance on -ln (proper-names.md#name-instance--ln), as the predicate and as an adjective.
      "zazozoln grudol.",
      "zazozoln grudol vowurol.",
      // A spoken count, on the marker ra.
      "zogozelx gradol grugel vehohel.",
      // A /b/ noun, plain and as a hook's landmark.
      "zazozon vowurol bodozel grudol.",
      "zazozon vowurol el blodozel grudol.",
      // A range's far-end count.
      "zodozelx gragel oel grazal grugel.",
    ];
    for (const text of texts) assert.equal(realized(text).out.join(" "), text, text);
  });
});
