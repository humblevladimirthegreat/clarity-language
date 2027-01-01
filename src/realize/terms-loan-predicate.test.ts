/**
 * The realizer on a loan verb (`spanVerb` in terms-literal.ts), a predicate with its `bl-` word in a noun's package
 * (`lonePackage` in claim.ts), and join relations and a name's later part on `/ɡ/` (`predicateWord` in terms.ts):
 * each text realizes as itself.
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

describe("realizer: a loan verb, a hosting predicate in a noun's package, thing predicates", () => {
  it("writes each text as itself", () => {
    for (const text of [
      // A loan verb as its span on /v/ (spans.md#pos).
      ab("zalazun dazozon v<google>."),
      // A hosting predicate in a noun's package (longer-chains.md#complex-chaining): the identity overlay among the
      // noun's adjectives, and a bare noun's relation predicate before another word.
      ab("zagayul guzemel gorel blazozon."),
      ab("zalazun gewem bladozal hwuzel."),
      // A join relation as the predicate (join-relations.md#join-relations), after its noun, with no /b/ word, and as an adverb.
      ab("zugedal gan bluwedal."),
      ab("zugedal gan bluwedal vowurol."),
      ab("zugedal gan."),
      ab("zazozon han vowurol."),
      // A name's later part on /g/ (proper-names.md#multipart-names).
      ab("zaloln golowon."),
    ]) {
      assert.deepEqual(realized(text), [text], text);
    }
  });

  it("leaves a gap for a payload as the predicate, which is not one plain adjective", () => {
    assert.deepEqual(realized(ab("zazozon g<loans>.")), ["claim: a predicate that is not one plain adjective"]);
  });
});
