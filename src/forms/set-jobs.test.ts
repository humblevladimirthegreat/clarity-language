import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, defaultSpelling, movedFormInventory } from "./inventory.js";
import { spellingMoves } from "./spelling.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { HOOK_MEMBER_SETS } from "./hook-members.js";
import {
  firstMemberCode,
  firstMemberText,
  isMemberIn,
  isMemberJob,
  type JobSet,
  memberCode,
  memberCodeAt,
  memberJob,
  memberJobs,
  memberPart,
  memberOfCode,
  memberOfCodeIn,
  memberOfSpelling,
  memberOfText,
  memberOfTextIn,
  memberSpelling,
  membersIn,
  membersOfCode,
  membersOfText,
  memberText,
} from "./set-jobs.js";

describe("the spelling sets by job", () => {
  it("read each member's code back as its job, and its job as its code", () => {
    for (const set of Object.keys(defaultFormInventory().sets) as JobSet[]) {
      const jobs: readonly string[] = memberJobs(set);
      for (const job of jobs) {
        assert.ok(isMemberJob(set, job));
        assert.equal(memberJob(set, job), job);
        const code = memberCode(set, job);
        assert.equal(memberCode(set, memberOfCode(set, code)), code, `${set} ${job}`);
        assert.equal(memberText(set, memberOfText(set, memberText(set, job))), memberText(set, job));
      }
    }
    assert.equal(memberText("closed.turn", "question"), memberSpelling("closed.turn", "question", defaultFormInventory()));
  });

  it("refuse what is no member", () => {
    assert.equal(isMemberJob("closed.turn", "add"), false);
    assert.equal(isMemberJob("form.roleLetter", undefined), false);
    assert.equal(memberOfCodeIn("closed.pronoun", memberCode("closed.turn", "question")), undefined);
    assert.equal(memberOfTextIn("form.roleLetter", "q"), undefined);
    assert.throws(() => memberOfText("closed.discourseHook", "zzz"), /spells no member of closed\.discourseHook/);
    assert.throws(() => memberJob("closed.polar", "question"), /closed\.polar has no member question/);
  });

  it("have a constant for the roles, the endings and the join series, in the table's order", () => {
    assert.deepEqual(Object.values(ROLE), memberJobs("form.roleLetter"));
    assert.deepEqual(Object.values(ENDING), memberJobs("parser.WORD_ENDING_CONSTRUCTIONS"));
    assert.deepEqual(Object.values(SERIES), memberJobs("parser.JOIN_SERIES_CONSTRUCTIONS"));
  });

  it("spell a member as an inventory that moves it spells it, and read that spelling back as the job", () => {
    for (const set of ["closed.discourseHook", "form.roleLetter", "parser.WORD_ENDING_CONSTRUCTIONS", "parser.JOIN_SERIES_CONSTRUCTIONS"] as const satisfies JobSet[]) {
      const [first, second] = memberJobs(set) as readonly [never, never];
      const [one, two] = [memberText(set, first), memberText(set, second)];
      const moved = movedFormInventory(defaultFormInventory(), set, spellingMoves([[one, two], [two, one]]), "swap");
      assert.equal(memberSpelling(set, first, moved), two);
      assert.equal(memberOfSpelling(set, defaultSpelling(memberCode(set, second)), moved), first);
      assert.equal(memberOfCode(set, memberCode(set, second)), second, "a code names its member under any inventory");
    }
  });

  it("say which members of a set another set names", () => {
    assert.deepEqual(membersIn("parser.ENDINGS", "parser.WORD_ENDING_CONSTRUCTIONS"), [ENDING.concrete, ENDING.abstract, ENDING.named]);
    assert.ok(isMemberIn("parser.RANK_SERIES", "parser.JOIN_SERIES_CONSTRUCTIONS", SERIES.rankMore));
    assert.ok(!isMemberIn("parser.RANK_SERIES", "parser.JOIN_SERIES_CONSTRUCTIONS", SERIES.and));
  });

  it("give the member of a set another member is made of, by job", () => {
    const [endings, degrees] = ["parser.WORD_ENDING_CONSTRUCTIONS", "parser.DEGREE_WORDS"] as const;
    assert.deepEqual([memberPart(degrees, "extremely", endings), memberPart(degrees, "extremely", "form.roleLetter")], [ENDING.concrete, ROLE.nextDescriber]);
    assert.equal(memberPart(endings, "standInBack", endings), ENDING.resume);
    assert.equal(memberPart(degrees, "very", "form.vowelSeries"), undefined, "no part of that set");
    assert.equal(memberPart(endings, "concrete", endings), undefined, "a member with a spelling of its own has no parts");
    assert.throws(() => memberPart(endings, "nameInstance", endings), /nameInstance has 2 parts of parser\.WORD_ENDING_CONSTRUCTIONS: concrete, named/);
  });

  it("read a word that is a member of several sets in each, and spell it by the first", () => {
    const members = membersOfText(HOOK_MEMBER_SETS, memberText("parser.HOOK_EXTRA_NOUN", "in"));
    assert.deepEqual(members, { discourseHook: "add", extraNoun: "in" });
    assert.equal(firstMemberCode(HOOK_MEMBER_SETS, members), memberCode("closed.discourseHook", "add"));
    assert.equal(memberCodeAt(HOOK_MEMBER_SETS, members, "extraNoun"), memberCode("parser.HOOK_EXTRA_NOUN", "in"));
    assert.equal(memberCodeAt(HOOK_MEMBER_SETS, members, "range"), undefined);
    assert.deepEqual(membersOfCode(HOOK_MEMBER_SETS, memberCode("parser.HOOK_EXTRA_NOUN", "in")), members);
    assert.throws(() => firstMemberText(HOOK_MEMBER_SETS, {}), /a word in no set of closed\.discourseHook/);
  });
});
