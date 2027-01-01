/** A discourse special with a greeting suffix (gloss-leaf-greeting-special.ts). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { builtText } from "../forms/built.js";
import { specialGreetingCandidates } from "./gloss-leaf-greeting-special.js";
import { defaultFormInventory } from "../forms/inventory.js";
import type { GlossIndex } from "./gloss-inverse.js";
import { ab } from "../ageben-marks.js";

const index = { inventory: defaultFormInventory() } as GlossIndex;

describe("specialGreetingCandidates", () => {
  it("spells the speaker word's greeting from the glosser's tables, and nothing for another label or word", () => {
    assert.deepEqual(
      ["speaker-passing", "speaker-soon", "dog-passing"].map((core) => specialGreetingCandidates(core, index).map(builtText)),
      [[ab("uwexun")], [], []],
    );
  });
});
