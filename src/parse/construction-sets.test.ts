import assert from "node:assert/strict";
import { describe, it } from "node:test";

import * as lists from "./construction-sets.js";
import * as groups from "./constructions.js";

/** The 15 groups `scripts/grammar-sets.ts` reads as parser sets. */
const NAMES = [
  "WORD_FAMILY_CONSTRUCTIONS",
  "WORD_XFAMILY_CONSTRUCTIONS",
  "WORD_READING_CONSTRUCTIONS",
  "WORD_ENDING_CONSTRUCTIONS",
  "WORD_PLURAL_CONSTRUCTIONS",
  "NUMBER_FEATURE_CONSTRUCTIONS",
  "SAKE_FEATURE_CONSTRUCTIONS",
  "JOIN_SERIES_CONSTRUCTIONS",
  "JOIN_PLURAL_CONSTRUCTIONS",
  "FORCE_CONSTRUCTIONS",
  "POLAR_CONSTRUCTIONS",
  "RESTRICTOR_CONSTRUCTIONS",
  "STAND_IN_CONSTRUCTIONS",
  "HOOK_FORM_CONSTRUCTIONS",
  "RANGE_MEMBER_CONSTRUCTIONS",
] as const;

describe("construction sets", () => {
  it("holds a list for each of the 15 groups, and no other", () => {
    const listed = Object.entries(lists).filter(([, value]) => Array.isArray(value)).map(([name]) => name);
    assert.deepEqual(listed.sort(), [...NAMES].sort());
  });

  for (const name of NAMES)
    it(`${name} equals the keys of its group, in order`, () => {
      assert.deepEqual([...lists[name]], Object.keys(groups[name]));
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
