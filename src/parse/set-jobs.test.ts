import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, movedFormInventory, defaultSpelling } from "../forms/inventory.js";
import { CODE_TABLE } from "./code-table.js";
import { isMemberJob, JOB_SETS, memberJob, memberJobs, memberOfCode, memberOfCodeIn, memberOfSpelling, memberSpelling, memberText, memberOfText, memberCode } from "./set-jobs.js";
import { spellingMoves } from "../forms/spelling.js";

describe("the closed sets by job", () => {
  it("serve every code-table set of the word, sense, root-and-ending and hook parts", () => {
    const parts = new Set(["word", "sense", "rootEnding", "hook"]);
    const rows = CODE_TABLE.filter((row) => parts.has(row.part)).map((row) => row.set);
    assert.deepEqual([...JOB_SETS].sort(), [...rows].sort());
  });

  it("read each member's code back as its job, and its job as its code", () => {
    for (const set of JOB_SETS) {
      for (const job of memberJobs(set)) {
        const code = memberCode(set, job);
        assert.equal(memberOfText(set, memberText(set, job)), job);
        assert.equal(memberOfCode(set, code), job, `${set} ${job}`);
        assert.ok(isMemberJob(set, job));
        assert.equal(memberJob(set, job), job);
      }
    }
    assert.equal(memberText("closed.turn", "question"), memberSpelling("closed.turn", "question", defaultFormInventory()));
  });

  it("refuse what is no member", () => {
    assert.equal(isMemberJob("closed.turn", "add"), false);
    assert.equal(memberOfCodeIn("closed.pronoun", memberCode("closed.turn", "question")), undefined);
    assert.throws(() => memberOfText("closed.discourseHook", "zzz"), /spells no member of closed\.discourseHook/);
    assert.throws(() => memberJob("closed.polar", "question"), /closed\.polar has no member question/);
  });

  it("spell a member as an inventory that moves it spells it, and read that spelling back as the job", () => {
    const [first, second] = memberJobs("closed.discourseHook");
    const [one, two] = [memberText("closed.discourseHook", first!), memberText("closed.discourseHook", second!)];
    const moved = movedFormInventory(defaultFormInventory(), "closed.discourseHook", spellingMoves([[one, two], [two, one]]), "swap");
    assert.equal(memberSpelling("closed.discourseHook", first!, moved), memberText("closed.discourseHook", second!));
    assert.equal(memberOfSpelling("closed.discourseHook", defaultSpelling(memberCode("closed.discourseHook", second!)), moved), first);
    assert.equal(memberOfCode("closed.discourseHook", memberCode("closed.discourseHook", second!)), second, "a code stays the default's");
  });
});
