import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, membersByJob, movedFormInventory } from "../forms/inventory.js";
import { ENDING, ENDING_SET, endingCode, endingJob, endingOfCode, endingSpelling, isEnding } from "./ending-jobs.js";
import { spellingMoves, asCode } from "../forms/spelling.js";

describe("ending jobs", () => {
  it("names every job of the ending set, and each ending's job back", () => {
    assert.deepEqual(Object.keys(ENDING).sort(), Object.keys(membersByJob(defaultFormInventory(), ENDING_SET)).sort());
    for (const [job, ending] of Object.entries(ENDING)) assert.equal(endingJob(ending), job);
  });

  it("reads a code's letters as an ending and spells it back, and throws on letters that are none", () => {
    for (const ending of Object.values(ENDING)) assert.equal(endingOfCode(endingCode(ending)), ending);
    assert.throws(() => endingOfCode(asCode("x")), /spells no ending/);
    assert.equal(isEnding("x"), false);
  });

  it("spells an ending for a learner as the given inventory spells its job", () => {
    const traded = movedFormInventory(defaultFormInventory(), ENDING_SET, spellingMoves([["l", "n"], ["n", "l"]]), "traded");
    assert.equal(endingSpelling(ENDING.concrete, defaultFormInventory()), formOf("concrete"));
    assert.equal(endingSpelling(ENDING.concrete, traded), formOf("named"));
    assert.equal(endingSpelling(ENDING.named, traded), formOf("concrete"));
  });
});

const formOf = (job: string): string => membersByJob(defaultFormInventory(), ENDING_SET)[job]!;
