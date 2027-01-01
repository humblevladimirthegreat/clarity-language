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
import { ab } from "../../../src/ageben-marks.js";

const cite = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
const row = (fields: Partial<ConstructionRow>): ConstructionRow => ({ id: "fixture.row", shape: "word", status: "allowed", cite, accept: [], reject: [], ...fields });
const table = treeRates();

describe("the form space", () => {
  it("splits a spelling into its letter, its vowels and its ending", () => {
    assert.deepEqual(splitForm(ab("thevum")), { letter: "th", vowels: "evu", ending: "m" });
    assert.deepEqual(splitForm(ab("uwenx")), { letter: "", vowels: "uwe", ending: `${onEnding("", ENDING.named)}x` });
    assert.deepEqual(splitForm("ua"), { letter: "", vowels: "ua", ending: "" });
    assert.equal(splitForm("#-"), undefined);
  });

  it("gives each cell the first of the five states that holds", () => {
    const file: GrammarFile = {
      file: "src/grammar/fixture/hooks.ts",
      constructions: [
        row({ id: "fixture.hook", slots: [{ set: "closed.fixture" as "closed.turn" }], accept: [ab("al zalazun.")] }),
        row({ id: "fixture.um", status: "closed", decision: "D-1", rejection: "sentenceEndMark", accept: [], reject: [ab("um zalazun.")] }),
        row({ id: ab("fixture.em", "em"), status: "open", note: "no reading yet", rejection: "sentenceEndMark", accept: [], reject: [ab("em")] }),
      ],
    } as GrammarFile;
    const design = fixtureDesign([file], { "closed.fixture": { in: ab("al"), amid: ab("am"), at: ab("el") } });
    const parses = (t: string) => new RegExp(`^(${[ab("al"), ab("am"), ab("el"), ab("ol")].join("|")}) `).test(t);
    const space = familySpace(design, "fixture", { parses, table, stems: new Map([[ab("aol"), ab("root aol (fixture)", "aol")]]), keys: { keys: new Map(), bands: new Map() } });
    const state = new Map(space[0]!.cells.map((c) => [c.spelling, c]));
    assert.equal(space[0]!.position, "word");
    assert.equal(state.get(ab("al"))!.state, "live");
    assert.equal(state.get(ab("al"))!.job, "in");
    assert.deepEqual([state.get(ab("um"))!.state, state.get(ab("um"))!.decision], ["closed", "D-1"]);
    assert.deepEqual([state.get(ab("em"))!.state, state.get(ab("em"))!.row], ["open", ab("fixture.em", "em")]);
    assert.deepEqual([state.get(ab("ol"))!.state, state.get(ab("ol"))!.takenBy], ["taken", "parser"]);
    assert.equal(state.get(ab("aol"))!.takenBy, ab("root aol (fixture)", "aol"));
    assert.equal(state.get(ab("uel"))!.state, "free");
    assert.equal(state.get(ab("uel"))!.probe, ab("uel zalazun."));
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
