import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { placedAfter } from "./drill-sets.js";
import { codeOfJob, defaultFormInventory, type FormInventory } from "./inventory.js";
import { CODE_TABLE, type CodeSetRow } from "./code-table.js";
import { codeMember, codeSets, hostSplits, readCode, spellCode } from "./word-codes.js";
import { memberOfText, membersOfCode, memberSpelling, membersOfSpelling, type MemberJob } from "./set-jobs.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { HOOK_MEMBER_SETS } from "./hook-members.js";
import { asSetForms, asSpelling } from "./spelling.js";
import { inventoryTraded, written, type JobTrade } from "./test-spelling.js";
import { onEnding } from "./word-endings.js";

const ENDINGS = ["parser.WORD_ENDING_CONSTRUCTIONS", "abstract", "named"] as const satisfies JobTrade;

/** The default inventory with `set`'s members moved: each job of `moves` takes its value. */
function moved(set: string, moves: Readonly<Record<string, string>>): FormInventory {
  const base = defaultFormInventory();
  return { name: `moved ${set}`, sets: { ...base.sets, [set]: asSetForms({ ...base.sets[set], ...moves }) } };
}

describe("a holder's host", () => {
  it("is split where the given inventory spells a graded ending", () => {
    const splits = (root: string, inventory: FormInventory) => hostSplits(root, inventory).map(({ host, grade, holder }) => [host, grade, holder]);
    // A bare stem, with no role letter: no rule of `written` spells it, so its host's ending is named by its job.
    const [clues, name] = [ENDING.abstract, ENDING.named].map((ending) => `${onEnding("eyo", ending)}azozo`) as [string, string];
    assert.deepEqual(splits(clues, defaultFormInventory()), [["eyo", ENDING.abstract, "azozo"]]);
    assert.deepEqual(splits(name, defaultFormInventory()), []);
    const traded = inventoryTraded(defaultFormInventory(), ENDINGS);
    assert.deepEqual([splits(name, traded), splits(clues, traded)], [[["eyo", ENDING.abstract, "azozo"]], []]);
  });
});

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
    const [but, however, itFollows] = [written("xugohum"), written("xezem"), written("xahol")];
    const traded = moved("closed.linker", { but: however, however: but });
    assert.equal(readCode("closed.linker", asSpelling(however), traded, { pos: ROLE.joiner }, table), codeOfJob("closed.linker", "but"));
    assert.equal(readCode("closed.linker", asSpelling(however), traded, { pos: ROLE.subject }, table), undefined);
    assert.equal(readCode("closed.linker", asSpelling(itFollows), traded, undefined, table), codeOfJob("closed.linker", "itFollows"));
    assert.equal(spellCode("closed.linker", codeOfJob("closed.linker", "but"), traded, { pos: ROLE.joiner }, table), however);
    assert.equal(spellCode("closed.linker", codeOfJob("closed.linker", "itFollows"), traded, undefined, table), itFollows);
    assert.throws(() => readCode("closed.linker", asSpelling(however), traded), /no set closed\.linker/);
  });

  it("writes a pronoun as the inventory spells it, its ending with it, and reads its plural from its code", () => {
    const endings = inventoryTraded(defaultFormInventory(), ENDINGS);
    assert.equal(codeMember("closed.pronoun", codeOfJob("closed.pronoun", "speaker"), endings)?.member, written("uwem", ENDINGS));
    assert.equal(spellCode("closed.pronoun", codeOfJob("closed.pronoun", "speaker"), endings), written("uwem", ENDINGS));
    const plural = moved("closed.pronoun", { speaker: written("uwenx") });
    assert.equal(readCode("closed.pronoun", asSpelling(written("uwenx")), plural), codeOfJob("closed.pronoun", "speaker"));
  });

  it("spells a code whose set an inventory does not hold as the tree does, its ending as the inventory spells it", () => {
    const ending = (job: MemberJob<"parser.WORD_ENDING_CONSTRUCTIONS">) => memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", job, defaultFormInventory());
    const { "closed.pronoun": _, ...sets } = moved("parser.WORD_ENDING_CONSTRUCTIONS", { abstract: ending("named"), named: ending("abstract") }).sets;
    assert.equal(spellCode("closed.pronoun", codeOfJob("closed.pronoun", "speaker"), { name: "no pronouns", sets }), written("uwem", ENDINGS));
  });

  it("finds a hook in every set that spells it, by its code in any of them", () => {
    const base = defaultFormInventory();
    for (const set of codeSets("hook")) {
      for (const [job, form] of Object.entries(base.sets[set]!)) assert.deepEqual(membersOfCode(HOOK_MEMBER_SETS, codeOfJob(set, job)), membersOfSpelling(HOOK_MEMBER_SETS, form, base), `${set} ${job}`);
    }
  });

  it("reads a role letter back to its code", () => {
    const letter = (job: MemberJob<"form.roleLetter">) => memberSpelling("form.roleLetter", job, defaultFormInventory());
    const roles = moved("form.roleLetter", { subject: letter("object"), object: letter("subject"), stance: letter("adverb"), adverb: letter("stance") });
    assert.equal(readCode("form.roleLetter", letter("object"), roles), codeOfJob("form.roleLetter", "subject"));
  });
});
