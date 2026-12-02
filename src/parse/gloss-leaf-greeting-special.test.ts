/** A discourse special with a greeting suffix (gloss-leaf-greeting-special.ts). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { specialGreetingCandidates } from "./gloss-leaf-greeting-special.js";

describe("specialGreetingCandidates", () => {
  it("spells the speaker word's greeting from the glosser's tables", () => {
    assert.deepEqual(specialGreetingCandidates("speaker-passing"), ["uwexun"]);
  });

  it("takes only a special and a greeting label", () => {
    assert.deepEqual(specialGreetingCandidates("speaker-soon"), []);
    assert.deepEqual(specialGreetingCandidates("dog-passing"), []);
  });
});
