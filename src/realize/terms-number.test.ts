/**
 * The number term entry (terms-number.ts): it loads on its own, the term table (`termRealizers` in terms.ts) writes
 * its kinds with it, and a sentence with a number term in a role spells as it reads.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

// The entry file loads first, before its consumer, so a load-time read across the cycle fails here.
import { NUMBER_TERMS } from "./terms-number.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { NumberStem } from "../parse/types.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { markerSymbol, numberTermLeaf } from "./numbers.js";
import { realize } from "./realize.js";
import { termRealizers, type TermRealizer } from "./terms.js";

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

describe("realizer: the number term entry", () => {
  it("is the term table's realizer for each of its kinds", () => {
    assert.ok(NUMBER_TERMS.keys.length);
    for (const kind of NUMBER_TERMS.keys) assert.equal(termRealizers()[kind], NUMBER_TERMS.value, kind);
  });

  it("spells a number term in a role as it reads, through this entry", () => {
    for (const text of ["zragel vowurol.","zragel oel zrazal vowurol."]) {
      const { out, kinds } = realized(text);
      assert.equal(out.join(" "), text, text);
      assert.ok(NUMBER_TERMS.keys.some((kind) => kinds.has(kind)), text);
    }
  });

  // measures-and-percent.md#measure-phrases: the amount the reader nests under a `/ɡ/` unit is written right after it.
  it("spells a `/ɡ/` unit's amount after the unit", () => {
    assert.deepEqual(realized("zazozon dodozel gozerom gradol vayebel.").out, ["zazozon dodozel gozerom gradol vayebel."]);
    assert.deepEqual(realized("zazozon dodozel gozerom g+2 vayebel.").out, ["zazozon dodozel gozerom gradol vayebel."]);
  });

  // digit-strings.md, initials.md, measures-and-percent.md#percent-and-percentage-points, special-values.md, generations.md.
  it("spells digit strings, codes, percents, exponents, rays, places and a rank's party as they read", () => {
    const texts = [
      "zazozon d_555,123,4567 vayebel.",
      "zazozon d@_7 vayebel.",
      "z@_nl vezuyol.",
      "zazozon h~_15,30 vowurol.",
      "zogozelx g+25% vowurol.",
      "zuzohel g#2,3 vuzuvem.",
      "zogozelx grawal vuzuvem.",
      "zodozel growul vowurol.",
      "zanal gruodol vuzuvem.",
      "zalelx gramowal vuzuvem.",
      "zohoyol g#2e1 blazozon vowurol.",
      "zalazun growamol bleyel g#1e-1 blazozon vowurol.",
    ];
    for (const text of texts) assert.equal(realized(text).out.join(" "), text, text);
  });

  // special-values.md#hyperbole, #bare-oom: a counted hyperbole, a bare order of magnitude down or up.
  it("spells a counted hyperbole apart from a bare order of magnitude", () => {
    for (const text of ["zazozon dadowemx gragewal vebal.", "zazozon dadowemx grawugel vebal.", "zazozon dadowemx grawagel vebal."]) {
      assert.equal(realized(text).out.join(" "), text, text);
    }
  });

  // digitless-exponents.md#a-number-with-no-digits, #how-many.
  it("spells a digitless number on -r as some amount, and a count blank on a noun as how many", () => {
    assert.equal(realized("zazozon drar vayebel.").out.join(" "), "zazozon drar vayebel.");
    // The realizer writes the object after the verb here; the text reads the same (its round trip is `ok`).
    assert.equal(realized("yel dogozelx grar zazozon vayebel.").out.join(" "), "yel zazozon vayebel dogozelx grar.");
  });

  // code-layout.md#fail-loudly: a marker neither written nor spoken is a bug, not a gloss.
  it("throws on a stem marker missing from SPEECH_MARKER, and maps the spoken and written ones", () => {
    assert.equal(markerSymbol("ru"), "-");
    assert.equal(markerSymbol("#-"), "#-");
    const stem = { marker: "rx", groups: [{ mantissa: "3" }] } as unknown as NumberStem;
    assert.throws(() => numberTermLeaf({ kind: "number", stem, values: { ending: "l" } }, "d"), /number marker rx is neither written nor in SPEECH_MARKER/);
  });
});
