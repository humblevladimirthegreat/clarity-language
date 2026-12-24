import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { groupsOf, isJobList, JOB_LISTS, listedSet, listGroups, listHolds, setsBehind } from "./job-lists.js";
import { holdsCodes } from "./inventory.js";
import { memberJobs } from "./set-jobs.js";

describe("job lists", () => {
  it("names jobs of the set a list is of, and holds no codes", () => {
    assert.deepEqual(listGroups("parser.RANK_SERIES"), [{ set: "parser.JOIN_SERIES", jobs: ["rankMore", "inOrder", "rankLess", "equalRank"] }]);
    for (const { name } of JOB_LISTS) assert.ok(isJobList(name) && !holdsCodes(name), name);
  });

  it("filters a set by the ending its members state", () => {
    const pointBack = listGroups("parser.POINT_BACK_HOOKS")[0]!.jobs;
    assert.deepEqual([...pointBack].sort(), ["againstThere", "forThat", "fromThere", "inThere", "onIt", "outOfThere", "there", "throughThere", "towardThere", "withIt"]);
    const hooks = memberJobs("parser.HOOK_EXTRA_NOUN");
    const [extraNoun, all] = [listGroups("parser.EXTRA_NOUN_HOOKS")[0]!.jobs, listGroups("parser.HOOK_FORM_CONSTRUCTIONS")[0]!.jobs];
    assert.deepEqual([...all].sort(), [...pointBack, ...extraNoun].sort());
    assert.ok(hooks.includes("inNamed") && !all.includes("inNamed"));
  });

  it("tests a word's member in each set a list of several is of", () => {
    assert.deepEqual(setsBehind("parser.DIRECTIVE_ACTS"), ["closed.turn", "closed.stance"]);
    assert.deepEqual(setsBehind("closed.turn"), ["closed.turn"]);
    assert.ok(listHolds("parser.DIRECTIVE_ACTS", "closed.turn", "command"));
    assert.ok(!listHolds("parser.DIRECTIVE_ACTS", "closed.stance", "command"));
    assert.equal(listedSet("parser.DIRECTIVE_ACTS", "holdOff"), "closed.stance");
    assert.equal(listedSet("parser.DIRECTIVE_ACTS", "question"), undefined);
  });

  it("throws on a job its set has none of, a set that is none, and a filter that keeps nothing", () => {
    assert.throws(() => groupsOf({ name: "parser.L", of: "closed.turn", jobs: ["ask"] }), /parser.L names ask, no member of closed.turn/);
    assert.throws(() => groupsOf({ name: "parser.L", of: "nowhere", jobs: [] }), /parser.L is of nowhere, which is neither/);
    assert.throws(() => groupsOf({ name: "parser.L", of: "closed.turn", where: { ending: "resume" } }), /no member of closed.turn has the part parser.L asks for/);
  });
});
