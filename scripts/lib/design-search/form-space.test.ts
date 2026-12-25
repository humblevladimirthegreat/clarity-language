import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { onEnding } from "../../../src/forms/word-endings.js";
import { ENDING } from "../../../src/grammar/jobs.generated.js";
import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { tryParse } from "../../../src/parse/index.js";
import { treeDesign } from "./cost.js";
import { fixtureDesign } from "./fixture-design.js";
import { CELL_STATES, familySpace, splitForm } from "./form-space.js";
import { treeRates } from "./frequency.js";

const cite = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
const row = (fields: Partial<ConstructionRow>): ConstructionRow => ({ id: "fixture.row", shape: "word", status: "allowed", cite, accept: [], reject: [], ...fields });
const table = treeRates();

describe("the form space", () => {
  it("splits a spelling into its letter, its vowels and its ending", () => {
    assert.deepEqual(splitForm("thevum"), { letter: "th", vowels: "evu", ending: "m" });
    assert.deepEqual(splitForm("uwenx"), { letter: "", vowels: "uwe", ending: `${onEnding("", ENDING.named)}x` });
    assert.deepEqual(splitForm("ua"), { letter: "", vowels: "ua", ending: "" });
    assert.equal(splitForm("#-"), undefined);
  });

  it("gives each cell the first of the five states that holds", () => {
    const file: GrammarFile = {
      file: "src/grammar/fixture/hooks.ts",
      constructions: [
        row({ id: "fixture.hook", slots: [{ set: "closed.fixture" as "closed.turn" }], accept: ["al zalazun."] }),
        row({ id: "fixture.um", status: "closed", decision: "D-1", rejection: "sentenceEndMark", accept: [], reject: ["um zalazun."] }),
        row({ id: "fixture.em", status: "open", note: "no reading yet", rejection: "sentenceEndMark", accept: [], reject: ["em"] }),
      ],
    } as GrammarFile;
    const design = fixtureDesign([file], { "closed.fixture": { in: "al", amid: "am", at: "el" } });
    const parses = (t: string) => new RegExp(`^(${["al", "am", "el", "ol"].join("|")}) `).test(t);
    const space = familySpace(design, "fixture", { parses, table, stems: new Map([["aol", "root aol (fixture)"]]), keys: { keys: new Map(), bands: new Map() } });
    const state = new Map(space[0]!.cells.map((c) => [c.spelling, c]));
    assert.equal(space[0]!.position, "word");
    assert.equal(state.get("al")!.state, "live");
    assert.equal(state.get("al")!.job, "in");
    assert.deepEqual([state.get("um")!.state, state.get("um")!.decision], ["closed", "D-1"]);
    assert.deepEqual([state.get("em")!.state, state.get("em")!.row], ["open", "fixture.em"]);
    assert.deepEqual([state.get("ol")!.state, state.get("ol")!.takenBy], ["taken", "parser"]);
    assert.equal(state.get("aol")!.takenBy, "root aol (fixture)");
    assert.equal(state.get("uel")!.state, "free");
    assert.equal(state.get("uel")!.probe, "uel zalazun.");
  });

  it("holds a sample of the tree's cells to the parser's own verdict", () => {
    const cells = familySpace(treeDesign(), "hooks", { table }).flatMap((s) => s.cells);
    assert.ok(cells.every((c) => CELL_STATES.includes(c.state)));
    const sample = (state: string) => cells.filter((c) => c.state === state && !c.takenBy?.startsWith("root")).slice(0, 4);
    for (const c of [...sample("taken"), ...sample("free")]) assert.equal(tryParse(c.probe) !== undefined, c.state === "taken", `${c.set} ${c.spelling}: ${c.probe}`);
    for (const c of sample("live")) assert.ok(tryParse(c.probe), `${c.set} ${c.spelling}: ${c.probe}`);
    assert.ok(sample("free").length && sample("live").length);
  });
});
