import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { applyCandidate, treeDesign } from "./cost.js";
import { firstSwap, fixtureDesign } from "./fixture-design.js";
import { bareWord } from "./letters.js";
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
const forms = { in: "al", amid: "am", at: "el", kept: "ul" };
const design = fixtureDesign(files, { "closed.fixture": forms });
const swap = new Map([["closed.fixture", new Map([[forms.in, forms.at], [forms.at, forms.in]])]]);

describe("the sweep", () => {
  it("puts each moved member's old spelling wherever a member of its set stands in a witness of a family naming the set", () => {
    const texts = sweepPlacements(design, swap).map((p) => `${p.row}: ${p.text} (${p.from} → ${p.to})`);
    assert.deepEqual(texts, [
      `fixture.hook: ${forms.in} zalazun. (${forms.in} → ${forms.at})`,
      `fixture.hook: ${forms.at} zalazun. (${forms.at} → ${forms.in})`,
      `partner.row: zalazun ${forms.in}. (${forms.in} → ${forms.at})`,
      `partner.row: zalazun ${forms.at}. (${forms.at} → ${forms.in})`,
    ]);
  });

  /** The tree's placements of `sets`, each moved by the swap of `traded`'s first two members (cost.test.ts swaps every row-driven set). */
  const swept = (traded: string, sets: readonly string[]) => {
    const tree = treeDesign();
    const moves = movedSets(tree.inventory, applyCandidate(tree, { name: traded, trade: firstSwap(tree.inventory, traded).trade }).inventory);
    return sweepPlacements(tree, new Map([...moves].filter(([set]) => sets.includes(set))));
  };

  it("places each set that moves along with a traded one", () => {
    const sets = ["parser.STAND_IN_CONSTRUCTIONS", "parser.TIME_JOINS"];
    assert.deepEqual([...new Set(swept("parser.JOIN_JOB_STANDALONE", sets).map((p) => p.set))].sort(), sets);
  });

  it("places a traded role letter, a form.* set, where a word starts with it", () => {
    const letters = swept("form.roleLetter", ["form.roleLetter"]);
    assert.ok(letters.length > 0);
    for (const p of letters) assert.ok(p.text.split(" ").some((word) => bareWord(word).startsWith(p.from)), p.text);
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
