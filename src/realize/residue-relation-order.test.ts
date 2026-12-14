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

const tables = loadDefaultTables();

/** Each reading of a text realized: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

const same = (text: string): void => assert.deepEqual(realized(text), [text], text);

describe("realizer: a role word on -r as the predicate (roles.md#this-instance-r)", () => {
  it("writes the one doing the event", () =>
    assert.deepEqual(realized("zahelan duvuvul vayebel. zazozon gwuzuvuvur."), ["zahelan duvuvul vayebel.", "zazozon gwuzuvuvur."]));
});

describe("realizer: relation words before a noun (longer-chains.md#complex-chaining)", () => {
  it("writes the subject's identity overlay before it when a /ɡ/ predicate follows", () => same("glorel blazozon zagayul gorel blebayol."));
  it("writes the first of two relation words on one noun before it", () => same("zazozon glehugom blezahem dugewel guvam blodozel vayebel."));
});

describe("realizer: a feeling's stimulus as the predicate (how-you-feel.md#feeling-word)", () => {
  it("packages it with its subject before a hinge", () => same("zezuyol wawethumel goyom thenam blezuyol."));
  it("packages it with its bl- word too", () => same("zezuyol wawethumem goyom blazozon thahum blerulal."));
});

describe("realizer: an object every joined verb shares, before the subject (verb-and-stance-joins.md#vp-clause-forms)", () => {
  it("keeps it before the subject", () => same("dabedal zazozon vugudol vozedal val."));
  it("keeps one after the join there", () => same("zazozon vugudol vozedal val dabedal."));
});

describe("realizer: a verb list's item ends at its verb (verb-and-stance-joins.md#vp-clause-forms)", () => {
  it("writes an item's recipient before its verb", () => same("zazozon vowurol bahelan vezuyol val."));
  it("writes each item's recipient before its verb", () => same("zalazun bahelan vezuyol bazozon varal val."));
  it("writes an item's hook and its /b/ before its verb", () => same("zazozon vowurol al blahaham vezuvel val."));
});
