import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { placedAfter } from "../forms/drill-sets.js";
import { defaultFormInventory, type FormInventory } from "../forms/inventory.js";
import { CODE_TABLE, type CodeSetRow } from "./code-table.js";
import { codeMember, readCode, spellCode } from "./word-codes.js";
import { ROLE, roleOfCode } from "./role-jobs.js";
import { asCode, asSetForms, asSpelling } from "../forms/spelling.js";

/** The default inventory with `set`'s members moved: each job of `moves` takes its value. */
function moved(set: string, moves: Readonly<Record<string, string>>): FormInventory {
  const base = defaultFormInventory();
  return { name: `moved ${set}`, sets: { ...base.sets, [set]: asSetForms({ ...base.sets[set], ...moves }) } };
}

describe("the code table", () => {
  it("holds each set once", () => {
    const sets = CODE_TABLE.map((row) => row.set);
    assert.deepEqual(sets.length, new Set(sets).size);
  });

  it("places a set after the role letters its grammar rows place it after", () => {
    for (const row of CODE_TABLE) {
      if (!row.set.startsWith("parser.") || row.same !== undefined) continue;
      assert.deepEqual(placedAfter(row.set)?.map((code) => roleOfCode(asCode(code))), row.after, row.set);
    }
  });

  it("reads and spells a fixture set's words from its row alone", () => {
    // A fixture row: the linkers as whole words after `x`, which no engine reads by code.
    const table: readonly CodeSetRow[] = [...CODE_TABLE, { set: "closed.linker", part: "word", after: [ROLE.joiner] }];
    const traded = moved("closed.linker", { but: "xezem", however: "xugohum" });
    assert.equal(readCode("closed.linker", asSpelling("xezem"), traded, { pos: ROLE.joiner }, table), "xugohum");
    assert.equal(readCode("closed.linker", asSpelling("xezem"), traded, { pos: ROLE.subject }, table), undefined);
    assert.equal(readCode("closed.linker", asSpelling("xahol"), traded, undefined, table), "xahol");
    assert.equal(spellCode("closed.linker", asCode("xugohum"), traded, { pos: ROLE.joiner }, table), "xezem");
    assert.equal(spellCode("closed.linker", asCode("xahol"), traded, undefined, table), "xahol");
    assert.throws(() => readCode("closed.linker", asSpelling("xezem"), traded), /no set closed\.linker/);
  });

  it("writes a pronoun's ending as the inventory spells it, and reads its plural from its code", () => {
    const endings = moved("parser.WORD_ENDING_CONSTRUCTIONS", { abstract: "n", named: "m" });
    assert.equal(codeMember("closed.pronoun", asCode("uwen"), endings)?.member, "uwen");
    assert.equal(spellCode("closed.pronoun", asCode("uwen"), endings), "uwem");
    const plural = moved("closed.pronoun", { speaker: "uwenx" });
    assert.equal(readCode("closed.pronoun", asSpelling("uwenx"), plural), "uwen");
  });

  it("spells a join that no series-and-ending set holds on its letter by its series and ending", () => {
    const endings = moved("parser.WORD_ENDING_CONSTRUCTIONS", { concrete: "m", abstract: "l" });
    assert.equal(spellCode("parser.TIME_JOINS", asCode("al"), endings, { pos: ROLE.adverb }), "al");
    assert.equal(spellCode("parser.TIME_JOINS", asCode("al"), endings, { pos: ROLE.subject }), "am");
  });

  it("reads a role letter back to its code", () => {
    const roles = moved("form.roleLetter", { subject: "d", object: "z", stance: "h", adverb: "th" });
    assert.equal(readCode("form.roleLetter", asSpelling("d"), roles), "z");
  });
});
