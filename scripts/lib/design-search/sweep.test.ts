import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { applyCandidate, treeDesign } from "./cost.js";
import { firstSwap, fixtureDesign, rowDrivenSets } from "./fixture-design.js";
import { movedSets } from "./oracle.js";
import { runSweep, sweepLine, sweepPlacements } from "./sweep.js";

const cite = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
const row = (fields: Partial<ConstructionRow>): ConstructionRow => ({ id: "fixture.row", shape: "word", status: "allowed", cite, accept: [], reject: [], ...fields });
const set = { set: "closed.fixture" as "closed.turn" };
const files = [
  { file: "src/grammar/fixture/hooks.ts", constructions: [row({ id: "fixture.hook", slots: [set], accept: ["al zalazun."] })] },
  { file: "src/grammar/partner/core.ts", constructions: [row({ id: "partner.row", partner: { side: "before", need: "required", adjacent: true, slot: set }, accept: ["zalazun el."] })] },
  { file: "src/grammar/other/core.ts", constructions: [row({ id: "other.row", accept: ["al zalazun."] })] },
] as GrammarFile[];
const design = fixtureDesign(files, { "closed.fixture": { in: "al", amid: "am", at: "el", kept: "ul" } });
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

  it("places the sets a swap of each row-driven set moves, a form.* set among them", () => {
    const tree = treeDesign();
    const swept = new Map(rowDrivenSets().map((s) => [s, sweepPlacements(tree, movedSets(tree.inventory, applyCandidate(tree, { name: s, trade: firstSwap(tree.inventory, s).trade }).inventory))]));
    assert.ok(swept.get("parser.JOIN_SERIES_CONSTRUCTIONS")!.some((p) => p.set === "parser.JOIN_SERIES"));
    const letters = swept.get("parser.JOIN_BY_POS")!.filter((p) => p.set === "form.roleLetter");
    assert.ok(letters.length > 0);
    for (const p of letters.slice(0, 20)) assert.ok(p.text.split(" ").some((word) => word.startsWith(p.from)), p.text);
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
