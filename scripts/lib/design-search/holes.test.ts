import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { fixtureDesign } from "./fixture-design.js";
import { familyDimensions, inferFromJobs } from "./dimensions.js";
import { familySpace } from "./form-space.js";
import { treeRates } from "./frequency.js";
import { findHoles, paradigmHoles } from "./holes.js";

const cite = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
const row = (fields: Partial<ConstructionRow>): ConstructionRow => ({ id: "fixture.row", shape: "word", status: "allowed", cite, accept: [], reject: [], ...fields });
const file = {
  file: "src/grammar/fixture/hooks.ts",
  constructions: [
    row({ id: "fixture.hook", slots: [{ set: "closed.fixture" as "closed.turn" }], accept: ["al zalazun."] }),
    row({ id: "fixture.on", status: "open", reject: ["on zalazun."] }),
  ],
} as GrammarFile;
const byJob = new Map([["in", "al"], ["inNamed", "an"], ["at", "el"], ["atNamed", "en"], ["from", "ul"], ["on", "ol"]]);
const design = fixtureDesign([file], { "closed.fixture": Object.fromEntries(byJob) });
const table = treeRates();
const options = { parses: (t: string) => new RegExp(`^(${["al", "an", "el", "en", "ul", "ol", "in"].join("|")}) `).test(t), table, stems: new Map<string, string>(), keys: { keys: new Map(), bands: new Map() } };

describe("the hole finder", () => {
  it("lists each open or free cell its paradigm predicts, with its reading, job and cost terms", () => {
    const [byEnding] = inferFromJobs("fixture", "closed.fixture", byJob);
    const spaces = familySpace(design, "fixture", options);
    const holes = paradigmHoles(byEnding!, spaces, table);
    const un = holes.find((h) => h.spelling === "un");
    assert.deepEqual(un && { state: un.state, reading: un.reading, job: un.job, terms: un.terms, rate: un.rate }, {
      state: "free",
      reading: "from, named",
      job: "fromNamed",
      terms: { exceptions: 0, rules: 0, inventory: 0, speaker: table.fallback },
      rate: table.fallback,
    });
    assert.equal(holes.find((h) => h.spelling === "on")?.state, "open", "an open cell is a hole too");
    assert.ok(!holes.some((h) => ["in", "am", "ub"].includes(h.spelling)), "a taken cell, an unvalued exponent or no live neighbour is no hole");
  });

  it("finds the tree's holes, each with a reading and its speaker cost", () => {
    const families = familyDimensions({ ...design, files: design.files }).filter((f) => f.family === "fixture");
    const holes = findHoles(families, new Map([["fixture", familySpace(design, "fixture", options)]]), table);
    assert.ok(holes.length > 0 && holes.every((h) => h.reading && h.terms.speaker > 0 && h.terms.exceptions === 0));
  });
});
