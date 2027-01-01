/**
 * The realizer on a role word on -r as the predicate (terms.ts), a hosting relation word before its noun on `/ɡl/`
 * (terms-thing.ts), a feeling's stimulus predicate packaged with its subject and an object every joined verb shares
 * before the subject, and a verb list's item that ends at its verb (claim.ts): each text realizes as itself.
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

describe("realizer: role words, relation words, a feeling's stimulus, a shared object, a verb list's items", () => {
  it("writes each text as itself", () => {
    for (const text of [
      // A role word on -r as the predicate: the one doing the event (roles.md#this-instance-r).
      ab("zahelan duvuvul vayebel. zazozon gwuzuvuvur."),
      // Relation words before a noun (longer-chains.md#complex-chaining): the subject's identity overlay before it when
      // a /ɡ/ predicate follows, and the first of two relation words on one noun.
      ab("glorel blazozon zagayul gorel blebayol."),
      ab("zazozon glehugom blezahem dugewel guvam blodozel vayebel."),
      // A feeling's stimulus as the predicate, packaged with its subject before a hinge and with its bl- word (how-you-feel.md#feeling-word).
      ab("zezuyol wawethumel goyom thenam blezuyol."),
      ab("zezuyol wawethumem goyom blazozon thahum blerulal."),
      // An object every joined verb shares, kept before the subject and after the join (verb-and-stance-joins.md#vp-clause-forms).
      ab("dabedal zazozon vugudol vozedal val."),
      ab("zazozon vugudol vozedal val dabedal."),
      // A verb list's item ends at its verb: an item's recipient, each item's recipient, an item's hook and its /b/.
      ab("zazozon vowurol bahelan vezuyol val."),
      ab("zalazun bahelan vezuyol bazozon varal val."),
      ab("zazozon vowurol al blahaham vezuvel val."),
    ]) {
      assert.deepEqual(realized(text).join(" "), text, text);
    }
  });
});
