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
      "gl<rouge> zodozel vowurol.",
      "zodozel w(zazozon vezuyol) gerulol vowurol.",
      // The identity overlay's degree word (longer-chains.md) and its collective -x (collectives.md#adjectives-g), a named
      // lateral's hosted party (viewpoint.md#a-side-of-a-facing-person) and a rank's party (generations.md).
      "zagayul welazem gorel blazozon.",
      "zagayulx gorelx bluvayal.",
      "zanal gewuhothazozon bledalol.",
      "zeyel guvugel growamol blazozon.",
      // A lateral's kind anchor on -l and its resumed house name on -r (viewpoint.md#endings-and-resume).
      "zalazun hewuhothodozel vehohel.",
      "zalazun hewuhothazozor vehohel.",
      // An unspecified member of names, and a scope island as a role list's and a predicate list's member (joins.md, scope-islands.md#scope-islands).
      "zazozon zalazun zahelan zarx vowurol.",
      "zazozon { zalazun zal } zam vowurol.",
      "zodozel gerulol { gamezem gul } gal vowurol.",
    ]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });
});
