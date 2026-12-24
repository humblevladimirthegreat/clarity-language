import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { placedAfter } from "./drill-sets.js";
import { codeOfJob, defaultFormInventory, type FormInventory } from "./inventory.js";
import { CODE_TABLE, type CodeSetRow } from "./code-table.js";
import { inventoryMovedBy } from "./moved-inventory.js";
import { codeMember, codeSets, readCode, spellCode } from "./word-codes.js";
import { memberOfText, membersOfCode, membersOfSpelling } from "./set-jobs.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { HOOK_MEMBER_SETS } from "./hook-members.js";
import { asSetForms, asSpelling } from "./spelling.js";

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
      assert.deepEqual(placedAfter(row.set)?.map((code) => memberOfText("form.roleLetter", code)), row.after, row.set);
    }
  });

  it("reads and spells a fixture set's words from its row alone", () => {
    // A fixture row: the linkers as whole words after `x`, which no engine reads by code.
    const table: readonly CodeSetRow[] = [...CODE_TABLE, { set: "closed.linker", part: "word", after: [ROLE.joiner] }];
    const traded = moved("closed.linker", { but: "xezem", however: "xugohum" });
    assert.equal(readCode("closed.linker", asSpelling("xezem"), traded, { pos: ROLE.joiner }, table), codeOfJob("closed.linker", "but"));
    assert.equal(readCode("closed.linker", asSpelling("xezem"), traded, { pos: ROLE.subject }, table), undefined);
    assert.equal(readCode("closed.linker", asSpelling("xahol"), traded, undefined, table), codeOfJob("closed.linker", "itFollows"));
    assert.equal(spellCode("closed.linker", codeOfJob("closed.linker", "but"), traded, { pos: ROLE.joiner }, table), "xezem");
    assert.equal(spellCode("closed.linker", codeOfJob("closed.linker", "itFollows"), traded, undefined, table), "xahol");
    assert.throws(() => readCode("closed.linker", asSpelling("xezem"), traded), /no set closed\.linker/);
  });

  it("writes a pronoun as the inventory spells it, its ending with it, and reads its plural from its code", () => {
    const endings = inventoryMovedBy(defaultFormInventory(), new Map([["parser.WORD_ENDING_CONSTRUCTIONS", new Map([["m", "n"], ["n", "m"]])]]), "endings");
    assert.equal(codeMember("closed.pronoun", codeOfJob("closed.pronoun", "speaker"), endings)?.member, "uwem");
    assert.equal(spellCode("closed.pronoun", codeOfJob("closed.pronoun", "speaker"), endings), "uwem");
    const plural = moved("closed.pronoun", { speaker: "uwenx" });
    assert.equal(readCode("closed.pronoun", asSpelling("uwenx"), plural), codeOfJob("closed.pronoun", "speaker"));
  });

  it("spells a code whose set an inventory does not hold as the tree does, its ending as the inventory spells it", () => {
    const { "closed.pronoun": _, ...sets } = moved("parser.WORD_ENDING_CONSTRUCTIONS", { abstract: "n", named: "m" }).sets;
    assert.equal(spellCode("closed.pronoun", codeOfJob("closed.pronoun", "speaker"), { name: "no pronouns", sets }), "uwem");
  });

  it("finds a hook in every set that spells it, by its code in any of them", () => {
    const base = defaultFormInventory();
    for (const set of codeSets("hook")) {
      for (const [job, form] of Object.entries(base.sets[set]!)) assert.deepEqual(membersOfCode(HOOK_MEMBER_SETS, codeOfJob(set, job)), membersOfSpelling(HOOK_MEMBER_SETS, form, base), `${set} ${job}`);
    }
  });

  it("reads a role letter back to its code", () => {
    const roles = moved("form.roleLetter", { subject: "d", object: "z", stance: "h", adverb: "th" });
    assert.equal(readCode("form.roleLetter", asSpelling("d"), roles), codeOfJob("form.roleLetter", "subject"));
  });
});
