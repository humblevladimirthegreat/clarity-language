/**
 * Residue rules of the realizer, each checked on a sentence that reads back as written: a call that resumes a house
 * name (terms.ts `thingLeaf`), a clause join under one act word (clause-join.ts `joinedBody`), a clause as a verb
 * (terms-clause-verb.ts), a speech-act verb and its content (body-stand-in.ts), a plain greeting (acts.ts)
 * a join on **-r** as its own new-member frame (frames-binder.ts) or a fill-ask question's asked member (lists.ts), the
 * speaker word's greeting (terms-special.ts), a call's talk length (acts.ts) and a role pointer on **-m** (terms-pronoun.ts).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { realizeTurn } from "./realize-turn.js";

const tables = loadDefaultTables();

/** Each reading of a text realized alone: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

/** Each reading of a text realized after the turn's earlier lines (a pointer back needs them to parse). */
function inTurn(text: string): string[] {
  return realizeTurn(project(readTurn(text, tables), tables), tables).map((out) => ("ageben" in out ? out.ageben : out.gap.detail));
}

describe("realizer residue", () => {
  it("writes a call on -r to a house name as the name's resume (glosses.md#house-cast)", () => {
    assert.deepEqual(realized("yazozon. yazozor."), ["yazozon.", "yazozor."]);
  });
  it("writes the act word of a clause join once, before the bracket (clause-sequence.md#clause-sequence)", () => {
    assert.deepEqual(realized("yol vehohel xan vowurol."), ["yol vehohel xan vowurol."]);
    assert.deepEqual(realized("yel zazozon vowurol xam zalazun vehohel."), ["yel zazozon vowurol xam zalazun vehohel."]);
  });
  it("writes a clause in a verb list as one bracket of its claim (dependents.md#dependent-clauses)", () => {
    assert.deepEqual(realized("zazozon vowurol dahelan vayebel val."), ["zazozon vowurol dahelan vayebel val."]);
  });
  it("writes a speech-act verb with its content right after it (stand-in-roles.md#speech-act-verbs)", () => {
    assert.deepEqual(realized("zazozon vaorn zalazun vehohel."), ["zazozon vaorn zalazun vehohel."]);
    assert.deepEqual(realized("zazozon varn zalazun vehohel."), ["zazozon varn zalazun vehohel."]);
  });
  it("writes a plain greeting as the name alone (word-endings.md#greeting)", () => {
    assert.deepEqual(realized("azozon."), ["azozon."]);
  });
  it("writes a join on -r with no items as its own new-member frame (joins.md#unspecified-member-r-phrase)", () => {
    assert.deepEqual(realized("zalazun vowurol el blar."), ["zalazun vowurol el blar."]);
  });
  it("writes a range on a noun's count after the noun's phrase (ranges.md#ranges)", () => {
    assert.deepEqual(realized("zodozel gragel oel grazal vowurol."), ["zodozel gragel oel grazal vowurol."]);
    assert.deepEqual(realized("zazozon al blurahal g_3 oel g_5 vowurol."), ["zazozon vowurol al blurahal g_3 oel g_5."]);
  });
  it("writes a list landmark's members on bl- and its join on b- (locative-relations.md)", () => {
    assert.deepEqual(realized("zalazun vehohel hedam bledavol blezahol bal."), ["zalazun hedam bledavol blezahol bal vehohel."]);
  });
  it("writes an extra-noun hook on -n as one name with the verb (proper-names.md#titled-phrases)", () => {
    assert.deepEqual(realized("zazozon vozuyel aon bledudal."), ["zazozon vozuyel aon bledudal."]);
  });
  it("writes a /gl/ word as the /ɡ/ word after its noun, which reads alike, and joined adjectives as one list", () => {
    assert.deepEqual(realized("glonumul zodozel vowurol."), ["zodozel gonumul vowurol."]);
    assert.deepEqual(realized("zodozel gonumul gelazem gal vowurol."), ["zodozel gonumul gelazem gal vowurol."]);
  });
  it("writes a join on -r in a fill-ask question as the member asked for (fill-ask-roles.md#fill-ask-vowels-and-how-many-items-you-list)", () => {
    assert.deepEqual(realized("yel dodozel dar zazozon vayebel."), ["yel zazozon vayebel dodozel dar."]);
    assert.deepEqual(realized("yel dodozel dogozel dor zazozon vayebel."), ["yel zazozon vayebel dodozel dogozel dor."]);
    assert.deepEqual(realized("yel zodozel zogozel zexar blohahal vuzuvem."), ["yel zodozel zogozel zexar blohahal vuzuvem."]);
  });
  it("writes a join on -r and a hooked one on -r outside a question as the unspecified member (joins.md#unspecified-member-r-phrase)", () => {
    assert.deepEqual(realized("zodozel zogozel zexar blohahal vuzuvem."), ["zodozel zogozel zexar blohahal vuzuvem."]);
  });
  it("writes an and-list with no items as a hook's landmark, its new member with it (joins.md#everything-ua)", () => {
    assert.deepEqual(realized("zodozel vezuvel el blal."), ["zodozel vezuvel el blal."]);
  });
  it("writes the speaker word's bare citation as a greeting (word-endings.md#greeting)", () => {
    assert.deepEqual(realized("uwen."), ["uwen."]);
  });
  it("writes a call's talk length on its name (conversation-length.md#conversation-length)", () => {
    assert.deepEqual(realized("yalazuxon."), ["yalazuxon."]);
  });
  it("writes a role pointer on -m as the pointer's share (pronouns.md#role-pointers)", () => {
    assert.deepEqual(inTurn("zalazun vowurol. zazozon vehohel. dwuzem vayebel zalazun."), ["zalazun vowurol.", "zazozon vehohel.", "zalazun dwuzem vayebel."]);
  });
});
