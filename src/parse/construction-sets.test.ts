import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CONSTRUCTIONS } from "../grammar/registry.js";
import * as lists from "./construction-sets.js";

/** The 15 groups `scripts/grammar-sets.ts` reads as parser sets, each with the prefix its members' ids take in the row registry. */
const PREFIXES = {
  WORD_FAMILY_CONSTRUCTIONS: "word.family",
  WORD_XFAMILY_CONSTRUCTIONS: "word.xFamily",
  WORD_READING_CONSTRUCTIONS: "word.reading",
  WORD_ENDING_CONSTRUCTIONS: "word.ending",
  WORD_PLURAL_CONSTRUCTIONS: "word.plural",
  NUMBER_FEATURE_CONSTRUCTIONS: "number",
  SAKE_FEATURE_CONSTRUCTIONS: "sake",
  JOIN_SERIES_CONSTRUCTIONS: "join",
  JOIN_PLURAL_CONSTRUCTIONS: "join",
  FORCE_CONSTRUCTIONS: "force",
  POLAR_CONSTRUCTIONS: "polar",
  RESTRICTOR_CONSTRUCTIONS: "restrictor",
  STAND_IN_CONSTRUCTIONS: "standIn",
  HOOK_FORM_CONSTRUCTIONS: "hook",
  RANGE_MEMBER_CONSTRUCTIONS: "rangeMember",
} as const;
const NAMES = Object.keys(PREFIXES) as (keyof typeof PREFIXES)[];

describe("construction sets", () => {
  it("holds a list for each of the 15 groups, and no other", () => {
    const listed = Object.entries(lists).filter(([, value]) => Array.isArray(value)).map(([name]) => name);
    assert.deepEqual(listed.sort(), [...NAMES].sort());
  });

  it("lists in each group ids of the row registry, under the group's prefix", () => {
    const missing = NAMES.flatMap((name) => (lists[name] as readonly string[]).map((key) => `${PREFIXES[name]}.${key}`).filter((id) => !CONSTRUCTIONS.has(id)));
    assert.deepEqual(missing, []);
  });

  it("maps each series to a member of its group", () => {
    const series = lists.JOIN_SERIES_CONSTRUCTIONS as readonly string[];
    const strays = (group: Record<string, string>, members: readonly string[]) =>
      Object.entries(group).filter(([from, key]) => !series.includes(from) || !members.includes(key));
    assert.deepEqual(strays(lists.POLAR_GROUP, lists.POLAR_CONSTRUCTIONS), []);
    assert.deepEqual(strays(lists.RESTRICTOR_GROUP, lists.RESTRICTOR_CONSTRUCTIONS), []);
    assert.deepEqual(strays(lists.RESTRICTOR_BLANK_GROUP, lists.RESTRICTOR_CONSTRUCTIONS), []);
  });
});
