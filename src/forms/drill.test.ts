import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseOverlayCsv } from "../lexicon-search.js";
import { readData } from "../repo-paths.js";
import { cycleOf, heldBackMembers, measureSets, partIndex, tradedInventory } from "./drill-sets.js";
import { compareLines, drillContext, drillSet, resultLine, resultLines, verdictOf } from "./drill.js";

describe("forms drill sets", () => {
  it("holds back the resume hooks, whose row gives them a second job", () => {
    const held = heldBackMembers().filter((h) => h.set === "closed.discourseHook");
    assert.deepEqual(held.map((h) => h.member).sort(), ["ar", "er", "or"]);
    assert.ok(held.every((h) => h.row === "src/grammar/hooks/discourse.ts#hook"));
  });

  it("measures what a set's members are made of from the parse", () => {
    const sets = {
      "closed.turn": { members: ["yal", "yel", "yol", "yul"] },
      "parser.ENDINGS": { members: ["l", "m", "n"] },
      "overlay.want": { members: ["alol", "alom", "alor"] },
      "parser.HOOK_JOBS": { members: ["clause", "discourse"] },
    };
    const made = new Map(measureSets(partIndex(["yel zazozon vowurol.", "yal zanal walom zazozon vowurol."]), sets).map((m) => [m.set, m]));
    assert.deepEqual([made.get("closed.turn")!.kind, made.get("closed.turn")!.covered], ["words", ["yal", "yel"]]);
    assert.deepEqual([made.get("parser.ENDINGS")!.kind, made.get("parser.ENDINGS")!.slot], ["slot", "ending"]);
    assert.deepEqual([made.get("overlay.want")!.kind, made.get("overlay.want")!.covered], ["senses", ["alom"]]);
    assert.equal(made.get("parser.HOOK_JOBS")!.kind, "none");
  });

  it("trades each member for the next, an overlay set's senses keyed by role letter", () => {
    assert.deepEqual([...cycleOf(["a", "b", "c"])], [["a", "b"], ["b", "c"], ["c", "a"]]);
    assert.equal(cycleOf(["a"]).size, 0);
    const madeOf = { set: "overlay.want", kind: "senses" as const, members: ["alol", "alom", "alor"], covered: ["alol", "alom", "alor"], sharedWith: [] };
    const inventory = tradedInventory(madeOf, [], partIndex([]), parseOverlayCsv(readData("lexicon-overlays.csv")))!;
    assert.equal(inventory.senses.get("thalol"), "alom");
    assert.equal(inventory.senses.get("thalor"), "alol");
  });
});

describe("forms drill", () => {
  it("counts the texts that use a set and those whose values differ", async () => {
    const ctx = drillContext([
      { kind: "doc", text: "yel zazozon vowurol.", page: "p.md", line: 1 },
      { kind: "doc", text: "zazozon vowurol.", page: "p.md", line: 2 },
      { kind: "doc", text: "yal zazozon vowurol.", page: "p.md", line: 3 },
    ]);
    // The engines read the act words by job, so the respelled texts give what the originals give.
    const turn = await drillSet("closed.turn", ctx);
    assert.equal(turn.texts, 2);
    assert.equal(turn.differ, 0);
    assert.match(resultLine(turn), /^closed\.turn: row-driven \(2 texts\); made of words 2\/4/);
    assert.equal(verdictOf(await drillSet("parser.HOOK_JOBS", ctx)), "no-trade");
  });

  it("reads a traded overlay word as its job's code, its resume too, and writes the code as the trade spells it", async () => {
    const ctx = drillContext([
      // A bar the trade moves onto -r (`thevum` → `thevur`), which the realizer writes as the traded inventory spells it.
      { kind: "doc", text: "zazozon thevum zol gelazem.", page: "p.md", line: 1 },
      { kind: "doc", text: "zanal thebam zuol gagebem.", page: "p.md", line: 2 },
      // A likeness word on another ending (`hewem` → `hewel`), whose resume finds it by the letters it is written with.
      { kind: "doc", text: "zalazun hewem blazozon vemowul. zahelan dewer vayebel.", page: "p.md", line: 3 },
      { kind: "doc", text: "zalazun hewel blazozon vemowul.", page: "p.md", line: 4 },
    ]);
    for (const set of ["overlay.evidential", "overlay.likeness"]) {
      const result = await drillSet(set, ctx);
      assert.ok(result.texts >= 2, `${set} respells the texts that use it`);
      assert.equal(verdictOf(result), "row-driven", resultLines(result).join("\n"));
    }
  });

  it("logs each first difference with the line where the two values part", () => {
    const { madeOf } = drillContext([{ kind: "doc", text: "yel zazozon vowurol.", page: "p.md", line: 1 }]);
    const first = { source: "p.md:1", text: "yel.", respelled: "yol.", stage: "read" as const, expected: "a\nb", got: "a\nc" };
    const result = { set: "closed.turn", madeOf: madeOf.get("closed.turn")!, held: [], traded: [], noTrade: false, texts: 1, differ: 1, first: [first] };
    assert.deepEqual(resultLines(result).slice(1), ["  read p.md:1: yel. → yol.", "    expected: b", "    got:      c"]);
  });

  it("names each set whose saved result moved", () => {
    const set = { verdict: "differs" as const, texts: 4, differ: 2, madeOf: "words 4/4", held: [] };
    assert.deepEqual(compareLines({ a: set, b: set }, { a: set, b: { ...set, verdict: "row-driven", differ: 0 } }), ["b: differs 2/4 → row-driven 0/4"]);
  });
});
