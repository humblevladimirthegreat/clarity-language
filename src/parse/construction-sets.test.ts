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

  for (const name of NAMES)
    it(`${name} lists ids of the row registry, under ${PREFIXES[name]}.`, () => {
      assert.ok(lists[name].length > 0);
      assert.deepEqual((lists[name] as readonly string[]).map((key) => `${PREFIXES[name]}.${key}`).filter((id) => !CONSTRUCTIONS.has(id)), []);
    });

  it("maps each series to a member of its group", () => {
    for (const [series, key] of Object.entries(lists.POLAR_GROUP)) {
      assert.ok((lists.JOIN_SERIES_CONSTRUCTIONS as readonly string[]).includes(series), series);
      assert.ok((lists.POLAR_CONSTRUCTIONS as readonly string[]).includes(key), `${series}: ${key}`);
    }
    for (const [series, key] of Object.entries(lists.RESTRICTOR_GROUP)) {
      assert.ok((lists.JOIN_SERIES_CONSTRUCTIONS as readonly string[]).includes(series), series);
      assert.ok((lists.RESTRICTOR_CONSTRUCTIONS as readonly string[]).includes(key), `${series}: ${key}`);
    }
  });
});
