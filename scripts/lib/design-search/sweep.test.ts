import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { membersByJob } from "../../../src/forms/inventory.js";
import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { applyCandidate, treeDesign } from "./cost.js";
import { firstSwap, fixtureDesign } from "./fixture-design.js";
import { splitForm } from "./form-space.js";
import { bareWord } from "./letters.js";
import { movedSets } from "./oracle.js";
import { runSweep, sweepLine, sweepPlacements } from "./sweep.js";
import { ab } from "../../../src/ageben-marks.js";

const cite = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
const row = (fields: Partial<ConstructionRow>): ConstructionRow => ({ id: "fixture.row", shape: "word", status: "allowed", cite, accept: [], reject: [], ...fields });
const set = { set: "closed.fixture" as "closed.turn" };
const files = [
  { file: "src/grammar/fixture/hooks.ts", constructions: [row({ id: "fixture.hook", slots: [set], accept: [ab("al zalazun.")] })] },
  { file: "src/grammar/partner/core.ts", constructions: [row({ id: "partner.row", partner: { side: "before", need: "required", adjacent: true, slot: set }, accept: [ab("zalazun el.")] })] },
  { file: "src/grammar/other/core.ts", constructions: [row({ id: "other.row", accept: [ab("al zalazun.")] })] },
] as GrammarFile[];
const forms = { in: ab("al"), amid: ab("am"), at: ab("el"), kept: ab("ul") };
const design = fixtureDesign(files, { "closed.fixture": forms });
const swap = new Map([["closed.fixture", new Map([[forms.in, forms.at], [forms.at, forms.in]])]]);

describe("the sweep", () => {
  it("puts each moved member's old spelling wherever a member of its set stands in a witness of a family naming the set", () => {
    const texts = sweepPlacements(design, swap).map((p) => `${p.row}: ${p.text} (${p.from} → ${p.to})`);
    assert.deepEqual(texts, [
      ab(`fixture.hook: ${forms.in} zalazun. (${forms.in} → ${forms.at})`, "zalazun. ("),
      ab(`fixture.hook: ${forms.at} zalazun. (${forms.at} → ${forms.in})`, "zalazun. ("),
      ab(`partner.row: zalazun ${forms.in}. (${forms.in} → ${forms.at})`, "zalazun"),
      ab(`partner.row: zalazun ${forms.at}. (${forms.at} → ${forms.in})`, "zalazun"),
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

  it("places a traded role letter, a form.* set, for the role letter one word starts with, before its first vowel", () => {
    const members: readonly string[] = Object.values(membersByJob(treeDesign().inventory, "form.roleLetter"));
    const split = (text: string) => text.split(" ").map((word) => splitForm(bareWord(word)));
    const respelled = new Set<string>();
    for (const { witness, text, from } of swept("form.roleLetter", ["form.roleLetter"])) {
      const [was, now] = [split(witness), split(text)];
      const words = text.split(" ");
      const moved = witness.split(" ").flatMap((word, at) => (word === words[at] ? [] : [at]));
      // The witness as it stands is a placement too, where the traded letter is the one the word has.
      const [at = was.findIndex((word) => word?.letter === from && word.vowels !== "")] = moved;
      const word = was[at];
      assert.ok(moved.length <= 1 && word && word.vowels !== "" && members.includes(word.letter), `${witness}: ${text}`);
      assert.deepEqual(now[at], { ...word, letter: from }, `${witness}: ${text}`);
      if (moved.length) respelled.add(from);
    }
    assert.equal(respelled.size, 2, "each of the two letters traded stands where the witness has another");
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
