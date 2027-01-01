/**
 * The realizer on a `/ɡl/` loan word (details-g-span.ts), a degree word on the identity overlay, a named lateral's
 * hosted party, a lateral's kind and resumed anchors,a new member that is names on -n, a rank predicate's party, a `/w/` aside (terms.ts, frames-binder.ts)
 * and a scope island as a list member (terms-clause.ts): each text realizes as itself.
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

describe("realizer: spans among a noun's words, predicates that host a party, lists", () => {
  it("writes each text as itself", () => {
    for (const text of [
      // A loan word before its noun on /ɡl/, and an aside on /w/ before its adjective (spans.md#pos).
      ab("gl<rouge> zodozel vowurol."),
      ab("zodozel w(zazozon vezuyol) gerulol vowurol."),
      // The identity overlay's degree word (longer-chains.md) and its collective -x (collectives.md#adjectives-g), a named
      // lateral's hosted party (viewpoint.md#a-side-of-a-facing-person) and a rank's party (generations.md).
      ab("zagayul welazem gorel blazozon."),
      ab("zagayulx gorelx bluvayal."),
      ab("zanal gewuhothazozon bledalol."),
      ab("zeyel guvugel growamol blazozon."),
      // A lateral's kind anchor on -l and its resumed house name on -r (viewpoint.md#endings-and-resume).
      ab("zalazun hewuhothodozel vehohel."),
      ab("zalazun hewuhothazozor vehohel."),
      // An unspecified member of names, and a scope island as a role list's and a predicate list's member (joins.md, scope-islands.md#scope-islands).
      ab("zazozon zalazun zahelan zarx vowurol."),
      ab("zazozon { zalazun zal } zam vowurol."),
      ab("zodozel gerulol { gamezem gul } gal vowurol."),
    ]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });
  it("writes a scope island with an /h/ binder as an item of a list of nouns, and as the verb of a verb list's item (scope-islands.md#scope-islands)", () => {
    const texts = [
      ab("{ hogugem zazozon } zalazun zal vowurol."),
      ab("zazozon { hogugem zalazun } zahelan zal vowurol."),
      ab("zazozon dalazun { hogugem dahelan } dal vayebel."),
      // The island's noun on the ending its own new-member frame records, and a list as its phrase.
      ab("{ hogugem zodozel } zogozel zal vowurol."),
      ab("{ hogugem zazozon zalazun zal } zahelan zam vowurol."),
      ab("zazozon vowurol dahelan { hogugem vayebel } val."),
      ab("zazozon dahelan { hogugem vayebel } vowurol val."),
      ab("zazozon vowurol dahelan { vayebel vehohel val } vam."),
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
    // An island that is the whole item reads as the item without its braces does, so it is written without them.
    assert.deepEqual(realized(ab("zazozon { hogugem vayebel } vowurol val.")), [ab("zazozon hogugem vayebel vowurol val.")]);
  });
  it("leaves a gap for an island with a tag inside it, never the island without the tag", () => {
    assert.match(realized(ab("{ hogugem zazozon zwal } zalazun zal vowurol.")).join(), /an island with a verb, a \/ɡ\/ stack or a link/);
  });
});
