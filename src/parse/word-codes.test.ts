import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { placedAfter } from "../forms/drill-sets.js";
import { defaultFormInventory, type FormInventory } from "../forms/inventory.js";
import { CODE_TABLE, type CodeSetRow } from "./code-table.js";
import { codeMember, readCode, spellCode, spellRole } from "./word-codes.js";
import { ROLE, roleOfCode } from "./role-jobs.js";

/** The default inventory with `set`'s members moved: each job of `moves` takes its value. */
function moved(set: string, moves: Readonly<Record<string, string>>): FormInventory {
  const base = defaultFormInventory();
  return { name: `moved ${set}`, sets: { ...base.sets, [set]: { ...base.sets[set], ...moves } } };
}

describe("the code table", () => {
  it("holds each set once", () => {
    const sets = CODE_TABLE.map((row) => row.set);
    assert.deepEqual(sets.length, new Set(sets).size);
  });

  it("places a set after the role letters its grammar rows place it after", () => {
    for (const row of CODE_TABLE) {
      if (!row.set.startsWith("parser.") || row.same !== undefined) continue;
      assert.deepEqual(placedAfter(row.set)?.map(roleOfCode), row.after, row.set);
    }
  });

  it("reads and spells a fixture set's words from its row alone", () => {
    // A fixture row: the linkers as whole words after `x`, which no engine reads by code.
    const table: readonly CodeSetRow[] = [...CODE_TABLE, { set: "closed.linker", part: "word", after: [ROLE.joiner] }];
    const traded = moved("closed.linker", { but: "xezem", however: "xugohum" });
    assert.equal(readCode("closed.linker", "xezem", traded, { pos: ROLE.joiner }, table), "xugohum");
    assert.equal(readCode("closed.linker", "xezem", traded, { pos: ROLE.subject }, table), undefined);
    assert.equal(readCode("closed.linker", "xahol", traded, undefined, table), "xahol");
    assert.equal(spellCode("closed.linker", "xugohum", traded, { pos: ROLE.joiner }, table), "xezem");
    assert.equal(spellCode("closed.linker", "xahol", traded, undefined, table), "xahol");
    assert.throws(() => readCode("closed.linker", "xezem", traded), /no set closed\.linker/);
  });

  it("writes a pronoun's ending as the inventory spells it, and reads its plural from its code", () => {
    const endings = moved("parser.WORD_ENDING_CONSTRUCTIONS", { abstract: "n", named: "m" });
    assert.equal(codeMember("closed.pronoun", "uwen", endings)?.member, "uwen");
    assert.equal(spellCode("closed.pronoun", "uwen", endings), "uwem");
    const plural = moved("closed.pronoun", { speaker: "uwenx" });
    assert.equal(readCode("closed.pronoun", "uwenx", plural), "uwen");
  });

  it("spells a join that no series-and-ending set holds on its letter by its series and ending", () => {
    const endings = moved("parser.WORD_ENDING_CONSTRUCTIONS", { concrete: "m", abstract: "l" });
    assert.equal(spellCode("parser.TIME_JOINS", "al", endings, { pos: ROLE.adverb }), "al");
    assert.equal(spellCode("parser.TIME_JOINS", "al", endings, { pos: ROLE.subject }), "am");
  });

  it("writes a role letter from its code as the inventory spells its job, and reads it back", () => {
    const roles = moved("form.roleLetter", { subject: "d", object: "z", stance: "h", adverb: "th" });
    assert.equal(spellRole("z", roles), "d");
    assert.equal(spellRole("th", roles), "h");
    assert.equal(spellRole("v", roles), "v");
    assert.equal(readCode("form.roleLetter", "d", roles), "z");
    assert.throws(() => spellRole("gl", roles), /no role letter has the code gl/);
  });
});
