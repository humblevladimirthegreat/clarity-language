import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CONSTRUCTIONS } from "../grammar/registry.js";
import * as lists from "./construction-sets.js";
import { holdsCodes } from "../forms/inventory.js";
import { HOOK_MEMBER_SETS, hookMemberName } from "../forms/hook-members.js";
import { isJobList, listGroups, type ListName } from "../forms/job-lists.js";
import { type JobSet, memberJob, memberJobs, membersOfText, memberText } from "../forms/set-jobs.js";


/** The 15 groups whose members are construction ids, each with the prefix its members' ids take in the row registry. */
const PREFIXES = lists.CONSTRUCTION_ID_PREFIXES;
const NAMES = Object.keys(PREFIXES) as (keyof typeof PREFIXES)[];

describe("construction sets", () => {
  it("holds a list for each group whose members are no form table's, and no other", () => {
    const listed = Object.entries(lists).filter(([, value]) => Array.isArray(value)).map(([name]) => name);
    assert.deepEqual(listed.sort(), NAMES.filter((name) => !holdsCodes(`parser.${name}`) && !isJobList(`parser.${name}`)).sort());
  });

  it("lists in each group ids of the row registry, under the group's prefix", () => {
    // A form table's group is its members' jobs, and a job list's the jobs it names; a hook's id takes the job in the first hook set holding it (`hook.add` for `al`).
    const jobs = (set: JobSet) => memberJobs(set).map((job) => job as string);
    const listed = (name: ListName) => listGroups(name).flatMap(({ set, jobs: its }) => its.map((job) => (set === "parser.HOOK_EXTRA_NOUN" ? hookMemberName(membersOfText(HOOK_MEMBER_SETS, memberText("parser.HOOK_EXTRA_NOUN", memberJob("parser.HOOK_EXTRA_NOUN", job)))) : job)));
    const members = (name: keyof typeof PREFIXES): readonly string[] => (isJobList(`parser.${name}`) ? listed(`parser.${name}` as ListName) : holdsCodes(`parser.${name}`) ? jobs(`parser.${name}` as JobSet) : (lists as unknown as Record<string, readonly string[]>)[name]!);
    const missing = NAMES.flatMap((name) => members(name).map((key) => `${PREFIXES[name]}.${key}`).filter((id) => !CONSTRUCTIONS.has(id)));
    assert.deepEqual(missing, []);
  });

  it("maps each series to a member of its group", () => {
    const series = memberJobs("parser.JOIN_SERIES") as readonly string[];
    const strays = (group: Record<string, string>, members: readonly string[]) =>
      Object.entries(group).filter(([from, key]) => !series.includes(from) || !members.includes(key));
    assert.deepEqual(strays(lists.POLAR_GROUP, lists.POLAR_CONSTRUCTIONS), []);
    assert.deepEqual(strays(lists.RESTRICTOR_GROUP, lists.RESTRICTOR_CONSTRUCTIONS), []);
    assert.deepEqual(strays(lists.RESTRICTOR_BLANK_GROUP, lists.RESTRICTOR_CONSTRUCTIONS), []);
  });
});
