/** The stand-in link entries (link-stand-in.ts): written by the words that stand for the clause, so they add none. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ClassifyTables } from "../parse/classify.js";
import { STAND_IN_BACK_LINKS } from "./link-stand-in.js";
import type { MeaningLink } from "./meaning.js";

const words = () => ({ front: [] as string[], resumes: [] as string[], polar: [] as string[], linkers: [] as string[], topics: [] as string[] });
const run = (link: Partial<MeaningLink>): boolean => STAND_IN_BACK_LINKS.value(link as MeaningLink, words(), {} as ClassifyTables);

describe("STAND_IN_BACK_LINKS", () => {
  it("claims the standInBack kind", () => {
    assert.deepEqual(STAND_IN_BACK_LINKS.keys, ["standInBack"]);
  });

  it("is written by a point-back on -rth to an earlier clause", () => {
    assert.equal(run({ kind: "standInBack", to: "r1", values: { series: "a", ending: "rth", gloss: "that-same-claim" } }), true);
    assert.equal(run({ kind: "standInBack", values: { series: "a", ending: "rth" } }), false);
    assert.equal(run({ kind: "standInBack", to: "r1", values: { series: "a", ending: "rl" } }), false);
  });
});
