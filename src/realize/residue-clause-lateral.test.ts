/**
 * The realizer on a `/ɡl/` loan word (details-g-span.ts), a degree word on the identity overlay, a named lateral's
 * hosted party, a new member that is names on -n, a rank predicate's party, a `/w/` aside (terms.ts, frames-binder.ts)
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

const same = (text: string): void => assert.deepEqual(realized(text), [text], text);

describe("realizer: spans among a noun's words (spans.md#pos)", () => {
  it("writes a loan word before its noun on /ɡl/", () => same("gl<rouge> zodozel vowurol."));
  it("writes an aside on /w/ before its adjective", () => same("zodozel w(zazozon vezuyol) gerulol vowurol."));
});

describe("realizer: predicates that host a party", () => {
  it("writes the identity overlay's degree word (longer-chains.md)", () => same("zagayul welazem gorel blazozon."));
  it("writes a named lateral's hosted party (viewpoint.md#a-side-of-a-facing-person)", () => same("zanal gewuhothazozon bledalol."));
  it("writes a rank's party (generations.md)", () => same("zeyel guvugel growamol blazozon."));
});

describe("realizer: lists (joins.md, scope-islands.md#scope-islands)", () => {
  it("writes an unspecified member of names", () => same("zazozon zalazun zahelan zarx vowurol."));
  it("writes a scope island as a role list's member", () => same("zazozon { zalazun zal } zam vowurol."));
  it("writes a scope island as a predicate list's member", () => same("zodozel gerulol { gamezem gul } gal vowurol."));
});
