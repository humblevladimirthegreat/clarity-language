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
import { ab } from "../ageben-marks.js";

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
  it("writes each text as it reads", () => {
    /** Each text with its realized readings joined, when that is not the text itself. */
    const cases: [string, string?][] = [
      // A call on -r to a house name as the name's resume (glosses.md#house-cast).
      [ab("yazozon. yazozor.")],
      // The act word of a clause join once, before the bracket (clause-sequence.md#clause-sequence).
      [ab("yol vehohel xan vowurol.")],
      [ab("yel zazozon vowurol xam zalazun vehohel.")],
      // A clause in a verb list as one bracket of its claim (dependents.md#dependent-clauses).
      [ab("zazozon vowurol dahelan vayebel val.")],
      // A speech-act verb with its content right after it (stand-in-roles.md#speech-act-verbs).
      [ab("zazozon vaorn zalazun vehohel.")],
      [ab("zazozon varn zalazun vehohel.")],
      // A plain greeting as the name alone (word-endings.md#greeting).
      [ab("azozon.")],
      // A join on -r with no items as its own new-member frame (joins.md#unspecified-member-r-phrase).
      [ab("zalazun vowurol el blar.")],
      // A range on a noun's count after the noun's phrase (ranges.md#ranges).
      [ab("zodozel gragel oel grazal vowurol.")],
      [ab("zazozon al blurahal g_3 oel g_5 vowurol."), ab("zazozon vowurol al blurahal g_3 oel g_5.")],
      // A list landmark's members on bl- and its join on b- (locative-relations.md).
      [ab("zalazun vehohel hedam bledavol blezahol bal."), ab("zalazun hedam bledavol blezahol bal vehohel.")],
      // An extra-noun hook on -n as one name with the verb (proper-names.md#titled-phrases).
      [ab("zazozon vozuyel aon bledudal.")],
      // A /gl/ word as the /ɡ/ word after its noun, which reads alike, and joined adjectives as one list.
      [ab("glonumul zodozel vowurol."), ab("zodozel gonumul vowurol.")],
      [ab("zodozel gonumul gelazem gal vowurol.")],
      // A join on -r in a fill-ask question as the member asked for
      // (fill-ask-roles.md#fill-ask-arity), first in the body with the nouns it is joined to (questions.md#fill-ask), and
      // outside a question as the unspecified member.
      [ab("yel dodozel dar zazozon vayebel.")],
      [ab("yel dodozel dogozel dor zazozon vayebel.")],
      [ab("yel zodozel zogozel zexar blohahal vuzuvem.")],
      [ab("zodozel zogozel zexar blohahal vuzuvem.")],
      // An and-list with no items as a hook's landmark, its new member with it (joins.md#everything-ua).
      [ab("zodozel vezuvel el blal.")],
      // The speaker word's bare citation as a greeting (word-endings.md#greeting).
      [ab("uwen.")],
      // A call's talk length on its name (conversation-length.md#conversation-length).
      [ab("yalazuxon.")],
    ];
    for (const [text, want = text] of cases) assert.equal(realized(text).join(" "), want, text);
  });

  it(ab("writes a role pointer on -m as the pointer's share (pronouns.md#role-pointers)", "-m"), () => {
    assert.deepEqual(inTurn(ab("zalazun vowurol. zazozon vehohel. dwuzem vayebel zalazun.")), [ab("zalazun vowurol."), ab("zazozon vehohel."), ab("zalazun dwuzem vayebel.")]);
  });
});
