import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CONSTRUCTIONS } from "../grammar/registry.js";
import * as lists from "./construction-sets.js";
import { endingOfCode } from "./ending-jobs.js";
import { jobsBySeries, seriesOfCode } from "./series-jobs.js";
import { STAND_IN_CONSTRUCTIONS_FORMS } from "../grammar/forms/stand-in-constructions.js";
import { hookMemberName, hookMembersOfCode } from "./hook-members.js";
import { memberOfCode } from "./set-jobs.js";
import { roleOfCode } from "./role-jobs.js";
import { asCode } from "../forms/spelling.js";

/** The 15 groups `scripts/grammar-sets.ts` reads as parser sets, each with the prefix its members' ids take in the row registry. */
const PREFIXES = lists.CONSTRUCTION_ID_PREFIXES;
const NAMES = Object.keys(PREFIXES) as (keyof typeof PREFIXES)[];

describe("construction sets", () => {
  it("holds a list for each of the 15 groups, and no other", () => {
    const listed = Object.entries(lists).filter(([, value]) => Array.isArray(value)).map(([name]) => name);
    assert.deepEqual(listed.sort(), [...NAMES].sort());
  });

  it("lists in each group ids of the row registry, under the group's prefix", () => {
    // The ending, plural, series, stand-in, hook and range groups keep the form table's spellings; their row ids take the job
    // (a hook's, the job in the first hook set holding it: `hook.add` for `al`).
    const standIn = jobsBySeries(STAND_IN_CONSTRUCTIONS_FORMS);
    const member = (name: keyof typeof PREFIXES, key: string) =>
      name === "WORD_ENDING_CONSTRUCTIONS" ? endingOfCode(asCode(key)) : name === "WORD_PLURAL_CONSTRUCTIONS" ? roleOfCode(asCode(key)) : name === "JOIN_SERIES_CONSTRUCTIONS" ? seriesOfCode(asCode(key)) : name === "STAND_IN_CONSTRUCTIONS" ? standIn.get(seriesOfCode(asCode(key)))
        : name === "HOOK_FORM_CONSTRUCTIONS" ? hookMemberName(hookMembersOfCode(asCode(key)))
        : name === "RANGE_MEMBER_CONSTRUCTIONS" ? memberOfCode("parser.RANGE_MEMBER_CONSTRUCTIONS", asCode(key))
        : key;
    const missing = NAMES.flatMap((name) => (lists[name] as readonly string[]).map((key) => `${PREFIXES[name]}.${member(name, key)}`).filter((id) => !CONSTRUCTIONS.has(id)));
    assert.deepEqual(missing, []);
  });

  it("maps each series to a member of its group", () => {
    const series = lists.JOIN_SERIES_CONSTRUCTIONS.map((code) => seriesOfCode(asCode(code))) as readonly string[];
    const strays = (group: Record<string, string>, members: readonly string[]) =>
      Object.entries(group).filter(([from, key]) => !series.includes(from) || !members.includes(key));
    assert.deepEqual(strays(lists.POLAR_GROUP, lists.POLAR_CONSTRUCTIONS), []);
    assert.deepEqual(strays(lists.RESTRICTOR_GROUP, lists.RESTRICTOR_CONSTRUCTIONS), []);
    assert.deepEqual(strays(lists.RESTRICTOR_BLANK_GROUP, lists.RESTRICTOR_CONSTRUCTIONS), []);
  });
});
