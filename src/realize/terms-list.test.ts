/**
 * The list term entry (terms-list.ts): it loads on its own, the term table (`termRealizers` in terms.ts) writes
 * its kinds with it, and a sentence with a list term in a role spells as it reads.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

// The entry file loads first, before its consumer, so a load-time read across the cycle fails here.
import { LIST_TERMS } from "./terms-list.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { termRealizers, type TermRealizer } from "./terms.js";
import { preferRows, withPreferRows } from "./rows.js";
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

describe("realizer: the list term entry", () => {
  it("is the term table's realizer for each of its kinds", () => {
    assert.deepEqual(LIST_TERMS.keys, ["list"]);
    assert.equal(termRealizers()["list"], LIST_TERMS.value);
  });

  it("spells a list term in a role as it reads, through this entry", () => {
    const { out, kinds } = realized(ab("zazozon zalazun zal vowurol."));
    assert.deepEqual(out, [ab("zazozon zalazun zal vowurol.")]);
    assert.ok(kinds.has("list"));
  });

  it("writes a scale word's `bl-` word on the side `reading.amountScale` names (rows.ts)", () => {
    const text = ab("zogozelx zodozelx zol gral blragel vuzuvem.");
    assert.equal(realized(text).out.join(" "), text);
    const before = preferRows().map((row) => (row.id === "reading.amountScale" ? { ...row, prefer: { ...row.prefer, preferSlot: "beforeHost" as const } } : row));
    assert.deepEqual(withPreferRows(before, () => realized(text).out), [
      "[z-cat-x | z-dog-x | z-rank/more | [bl-three | g-amount]] | v-exist: gloss does not round-trip: [z-cat-x | z-dog-x | z-rank/more | [bl-three | g-amount]] | v-exist",
    ]);
  });

  it("writes a likeness word after a rank join as the shared word, with its `bl-` model when it hosts one", () => {
    for (const text of [ab("zazozon zalazun zol hewem vowurol."), ab("zazozon zalazun zoel hewem bladozal vowurol.")]) {
      assert.deepEqual(realized(text).out, [text]);
    }
  });

  it("writes a say word after a rank join as the shared word, from its say frame", () => {
    const text = ab("zazozon vezuyol bahelan balazun baol hwubar.");
    assert.deepEqual(realized(text).out, [text]);
  });

  it("writes a hinge after a verb join as the shared word, its clause as the turn's stand-in word", () => {
    assert.deepEqual(realized(ab("zazozon vowurol vul halam blarl zalazun vehohel.")).out, [ab("zazozon vowurol vul halam blarl zalazun vehohel.")]);
    // A list of one verb has no other verb for an adverb before the subject to cover, so the adverb stays after it (body-front.test.ts).
    const text = ab("zazozon welazem hadurom vowurol vul hahom blarl zalazun veruvol.");
    assert.deepEqual(realized(text).out, [text]);
  });

  it("keeps `bl-` on a landmark's `u` join, the other joins after `bl-` items plain (hooks.md#extra-noun)", () => {
    for (const text of [ab("zazozon el blohahal blezahol blul."), ab("zazozon el blohahal blul."), ab("zazozon el blohahal blur."), ab("zazozon el blohahal blezahol bal."), ab("zazozon vowurol el blodozel blogozel bal el blohahal.")]) {
      assert.deepEqual(realized(text).out, [text], text);
    }
  });

  it("writes a hook on the `/b/` list to its left inside the list's unit, with or without a tag (extra-noun-hooks.md)", () => {
    for (const text of [
      ab("zazozon vezuyol bodozel bogozel bal el blohahal."),
      ab("zazozon vezuyol bodozel bogozel bohahal bal el blohahal."),
      ab("zazozon vezuyol bahelan balazun bal el blohahal."),
      ab("zazozon vezuyol bodozel bogozel bar el blohahal."),
      ab("zazozon vezuyol bodozel bogozel bol el blohahal."),
      ab("zazozon vezuyol bodozel bogozel bul el blohahal."),
      ab("zazozon vezuyol bodozel bogozel bal bohahal bul el blohahal."),
      ab("zazozon vezuyol bodozel bogozel bal el blohahal el blezahol."),
      ab("zazozon vezuyol bodozel bogozel bal bwol el blohahal."),
      ab("zodozel gedam blodozel blogozel bal el blohahal vowurol."),
    ]) {
      assert.deepEqual(realized(text).out, [text], text);
    }
  });

  it("writes any other shared hook after the list's unit: on another role's list, or after a shared word", () => {
    for (const text of [
      ab("zodozel zogozel zal el blohahal vowurol."),
      ab("zazozon dodozel dogozel dal el blohahal vabuvul."),
      ab("zazozon vezuyol bodozel bogozel bal garolem el blohahal."),
    ]) {
      assert.deepEqual(realized(text).out, [text], text);
    }
  });

  it(ab("has no rule for a shared hook on -n", "-n"), () => {
    assert.deepEqual(realized(ab("zazozon vezuyol bodozel bogozel bal aon blohahal.")).out, [ab("claim: a shared extra-noun hook on -n, or in a from-to pair", "-n")]);
  });

  it("writes a predicate list with no items as its join alone on `/ɡ/`, not as a verb", () => {
    for (const text of [ab("zodozel gar."), ab("zodozel gul.")]) assert.deepEqual(realized(text).out, [text]);
    assert.deepEqual(realized(ab("yol gar zodozel. gelazem.")).out, [ab("yol zodozel gar."), ab("gelazem.")]);
  });
});
