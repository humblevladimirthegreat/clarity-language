/**
 * The number term entry (terms-number.ts): it loads on its own, the term table (`termRealizers` in terms.ts) writes
 * its kinds with it, and a sentence with a number term in a role spells as it reads.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

// The entry file loads first, before its consumer, so a load-time read across the cycle fails here.
import { NUMBER_TERMS } from "./terms-number.js";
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

describe("realizer: the number term entry", () => {
  it("is the term table's realizer for each of its kinds", () => {
    assert.deepEqual(NUMBER_TERMS.keys, ["number"]);
    assert.equal(termRealizers()["number"], NUMBER_TERMS.value);
  });

  it("spells a number term in a role as it reads, through this entry", () => {
    for (const text of [ab("zragel vowurol."),ab("zragel oel zrazal vowurol.")]) {
      const { out, kinds } = realized(text);
      assert.equal(out.join(" "), text, text);
      assert.ok(kinds.has("number"), text);
    }
  });

  it("spells each number form as it reads", () => {
    /** Each text with what it realizes as, when that is not the text itself. */
    const cases: [string, string?][] = [
      // measures-and-percent.md#measure-phrases: the amount the reader nests under a `/ɡ/` unit is written right after it.
      [ab("zazozon dodozel gozerom gradol vayebel.")],
      [ab("zazozon dodozel gozerom g+2 vayebel."), ab("zazozon dodozel gozerom gradol vayebel.")],
      // Digit strings, codes, percents, exponents, rays, places and a rank's party (digit-strings.md, initials.md,
      // measures-and-percent.md#percent-and-percentage-points, special-values.md, generations.md).
      [ab("zazozon d_555,123,4567 vayebel.")],
      [ab("zazozon d@_7 vayebel.")],
      [ab("z@_nl vezuyol.", "vezuyol")],
      [ab("zazozon h~_15,30 vowurol.")],
      [ab("zogozelx g+25% vowurol.")],
      [ab("zuzohel g#2,3 vuzuvem.")],
      // A digitless exponent on a rank's body, apart from a negative exponent on a rank from the end.
      [ab("zuzohel g#2,3e vuzuvem.")],
      [ab("zuzohel g#-e-2,3 vuzuvem.")],
      [ab("zogozelx grawal vuzuvem.")],
      [ab("zodozel growul vowurol.")],
      [ab("zanal gruodol vuzuvem.")],
      [ab("zalelx gramowal vuzuvem.")],
      [ab("zohoyol g#2e1 blazozon vowurol.")],
      [ab("zalazun growamol bleyel growubal blazozon vowurol.")],
      // A kin number as the noun, a name, a title and a call; the closest relative is written with no digit.
      [ab("zrowubal vowurol.")],
      [ab("zalazun d#2e-1 vayebel.")],
      [ab("zrowubayabal vowurol."), ab("zrowubal vowurol.")],
      [ab("zrowubam vowurol.")],
      [ab("zrowuban vowurol.")],
      [ab("zalazun g@#2e-1 vowurol.")],
      [ab("yrowuban zazozon vowurol.")],
      // A counted hyperbole apart from a bare order of magnitude down or up (special-values.md#hyperbole, #bare-oom).
      [ab("zazozon dadowemx gragewal vebal.")],
      [ab("zazozon dadowemx grawugel vebal.")],
      [ab("zazozon dadowemx grawagel vebal.")],
      // A digitless number on -r as some amount, and a count blank on a noun as how many
      // (digitless-exponents.md#a-number-with-no-digits, #how-many); the realizer writes the object after the verb there,
      // and the text reads the same (its round trip is `ok`).
      [ab("zazozon drar vayebel.")],
      [ab("yel dogozelx grar zazozon vayebel."), ab("yel zazozon vayebel dogozelx grar.")],
    ];
    for (const [text, want = text] of cases) assert.deepEqual(realized(text).out, [want], text);
  });
});
