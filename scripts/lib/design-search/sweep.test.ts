import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import type { Design } from "./cost.js";
import { runSweep, sweepLine, sweepPlacements } from "./sweep.js";

const cite = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
const row = (fields: Partial<ConstructionRow>): ConstructionRow => ({ id: "fixture.row", shape: "word", status: "allowed", cite, accept: [], reject: [], ...fields });
const set = { set: "closed.fixture" as "closed.turn" };
const files = [
  { file: "src/grammar/fixture/hooks.ts", constructions: [row({ id: "fixture.hook", slots: [set], accept: ["al zalazun."] })] },
  { file: "src/grammar/partner/core.ts", constructions: [row({ id: "partner.row", partner: { side: "before", need: "required", adjacent: true, slot: set }, accept: ["zalazun el."] })] },
  { file: "src/grammar/other/core.ts", constructions: [row({ id: "other.row", accept: ["al zalazun."] })] },
] as GrammarFile[];
const design: Design = { files, sets: new Map([["closed.fixture", new Map([["in", "al"], ["amid", "am"], ["at", "el"], ["kept", "ul"]])]]) };
const swap = new Map([["closed.fixture", new Map([["al", "el"], ["el", "al"]])]]);

describe("the sweep", () => {
  it("puts each moved member's old spelling wherever a member of its set stands in a witness of a family naming the set", () => {
    const texts = sweepPlacements(design, swap).map((p) => `${p.row}: ${p.text} (${p.from} → ${p.to})`);
    assert.deepEqual(texts, [
      "fixture.hook: al zalazun. (al → el)",
      "fixture.hook: el zalazun. (el → al)",
      "partner.row: zalazun al. (al → el)",
      "partner.row: zalazun el. (el → al)",
    ]);
  });

  it("runs to its budget and says how much of it ran", async () => {
    const placements = sweepPlacements(design, swap);
    let clock = 0;
    const now = () => (clock += 1000) - 1000;
    const cut = await runSweep(placements, async (p) => p.text, 3, now);
    assert.equal(cut.ran, 2);
    assert.equal(sweepLine(cut), "sweep: cut short: 2 of 4 placements ran (50%), 4.0 s of a 3 s budget");
    const full = await runSweep(placements, async (p) => p.text, 60);
    assert.deepEqual(full.results.map((r) => r.result), placements.map((p) => p.text));
    assert.match(sweepLine(full), /^sweep: all 4 placements ran \(100%\), \d+\.\d s of a 60 s budget$/);
  });
});
