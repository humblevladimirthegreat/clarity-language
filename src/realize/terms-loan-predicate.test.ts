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

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

const same = (text: string): void => assert.deepEqual(realized(text), [text], text);

describe("realizer: a loan verb (spans.md#pos)", () => {
  it("writes the verb as its span on /v/", () => same("zalazun dazozon v<google>."));
});

describe("realizer: a hosting predicate in a noun's package (longer-chains.md#complex-chaining)", () => {
  it("writes the identity overlay among the noun's adjectives", () => same("zagayul guzemel gorel blazozon."));
  it("packages a bare noun's relation predicate before another word", () => same("zalazun gewem bladozal hwuzel."));
});

describe("realizer: thing predicates", () => {
  it("writes a join relation as the predicate (join-relations.md#join-relations)", () => same("zugedal gan bluwedal."));
  it("writes a join relation after its noun", () => same("zugedal gan bluwedal vowurol."));
  it("writes a join relation with no /b/ word, its extra thing unstated", () => same("zugedal gan."));
  it("writes an adverb join relation with no /b/ word", () => same("zazozon han vowurol."));
  it("writes a name's later part on /g/ (proper-names.md#multipart-names)", () => same("zaloln golowon."));
});
