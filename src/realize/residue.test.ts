/**
 * Residue rules of the realizer, each checked on a sentence that reads back as written: a call that resumes a house
 * name (terms.ts `thingLeaf`), a clause join under one act word (clause-join.ts `joinedBody`), a clause as a verb
 * (terms-clause-verb.ts), a speech-act verb and its content (body-stand-in.ts), a plain greeting (acts.ts)
 * and a join on **-r** as its own new-member frame (frames-binder.ts).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/index.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized alone: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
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
    assert.deepEqual(realized("zazozon vaon zalazun vehohel."), ["zazozon vaon zalazun vehohel."]);
    assert.deepEqual(realized("zazozon varn zalazun vehohel."), ["zazozon varn zalazun vehohel."]);
  });
  it("writes a plain greeting as the name alone (word-endings.md#greeting)", () => {
    assert.deepEqual(realized("azozon."), ["azozon."]);
  });
  it("writes a join on -r with no items as its own new-member frame (joins.md#unspecified-member-r-phrase)", () => {
    assert.deepEqual(realized("zalazun vowurol el bar."), ["zalazun vowurol el bar."]);
  });
});
