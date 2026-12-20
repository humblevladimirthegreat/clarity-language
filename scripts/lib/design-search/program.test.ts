import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { call } from "../../../src/interpret/solve-clingo.js";
import { treeDesign, type Candidate, type Design } from "./cost.js";
import { familySpace } from "./form-space.js";
import { treeRates } from "./frequency.js";
import { readPins, resolvePins, type Pinned } from "./pins.js";
import { candidateFacts, candidateSpaces, checkCandidate, HARD_CONSTRAINT, program, refusalLine, solveRefusals } from "./program.js";

const cite = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
const row = (fields: Partial<ConstructionRow>): ConstructionRow => ({ id: "fixture.row", shape: "word", status: "allowed", cite, accept: [], reject: [], ...fields });
const file = {
  file: "src/grammar/fixture/hooks.ts",
  constructions: [
    row({ id: "fixture.hook", slots: [{ set: "closed.fixture" as "closed.turn" }], accept: ["al zalazun."] }),
    row({ id: "fixture.um", status: "closed", decision: "D-1", rejection: "sentenceEndMark", reject: ["um zalazun."] }),
  ],
} as GrammarFile;
const design: Design = { files: [file], sets: new Map([["closed.fixture", new Map([["in", "al"], ["amid", "am"], ["at", "el"], ["kept", "ul"]])]]) };
const options = { parses: (t: string) => /^(al|am|el|ul|ol) /.test(t), table: treeRates(), stems: new Map<string, string>(), keys: { keys: new Map(), bands: new Map() } };
const pins: Pinned = { rules: new Set(["phonotactics", "orthography", "closed"]), jobs: [{ set: "closed.fixture", job: "kept", why: "fixture pin" }], forms: [{ form: "oel", why: "fixture form" }] };
const trade = (byJob: Record<string, string>): Candidate => ({ name: "probe", trade: { "closed.fixture": byJob } });

// Start the Clingo solver once, as the shard's setup (docs/meta/testing.md#test-hooks): loading its wasm is most of
// this file's time, and the probes below then reuse the started solver. Not warmSolver, which also builds the parser.
before(() => call("a.", 1, []));

describe("the hard constraints", () => {
  it("refuses a candidate that breaks each one, and passes one that breaks none", async () => {
    const refused = async (byJob: Record<string, string>) => (await checkCandidate(design, trade(byJob), pins, options)).map(refusalLine);
    assert.deepEqual(await refused({ in: "at" }), ["closed.fixture.in: orthography (t)", "closed.fixture.in: phonotactics (ending)"]);
    assert.deepEqual(await refused({ in: "aal" }), ["closed.fixture.in: phonotactics (vowels not a stack)"]);
    assert.deepEqual(await refused({ in: "aok" }), ["closed.fixture.in: orthography (k)", "closed.fixture.in: phonotactics (ending)"]);
    assert.deepEqual(await refused({ in: "ol" }), ["closed.fixture.in: taken (the parser accepts ol zalazun.)"]);
    const rooted = { ...options, stems: new Map([["ol", "root ol (fixture)"]]) };
    assert.deepEqual((await checkCandidate(design, trade({ in: "ol" }), pins, rooted)).map(refusalLine), ["closed.fixture.in: taken (root ol (fixture))"]);
    assert.deepEqual(await refused({ in: "el" }), ["closed.fixture.in: collision (el)"]);
    assert.deepEqual(await refused({ kept: "uel" }), ["closed.fixture.kept: pin (fixture pin)"]);
    assert.deepEqual(await refused({ in: "oel" }), ["closed.fixture.in: pin (fixture form)"]);
    assert.deepEqual(await refused({ in: "um" }), ["closed.fixture.in: blocked by D-1"]);
    assert.deepEqual(await refused({ in: "el", at: "al" }), []);
    assert.deepEqual(await refused({ in: "ael" }), []);
  });

  it("holds the refusals as a hard constraint: a breaking candidate leaves the program no world", async () => {
    const text = (byJob: Record<string, string>) => [program(design, candidateSpaces(design, trade(byJob), options), pins, ["closed.fixture"]), ...candidateFacts(trade(byJob)), HARD_CONSTRAINT].join("\n");
    assert.equal((await solveRefusals(text({ in: "aal" }))).unsat, true);
    assert.equal((await solveRefusals(text({ in: "ael" }))).unsat, false);
  });

  it("reads the pins from their file, the Claritish forms from their keywords file", () => {
    const pinned = resolvePins(treeDesign(), readPins());
    assert.deepEqual([...pinned.rules].sort(), ["closed", "orthography", "phonotactics"]);
    assert.ok(pinned.jobs.some((j) => j.set === "parser.JOIN_BY_POS" && j.job === "subject"));
    assert.ok(pinned.jobs.some((j) => j.set === "overlay.may" && j.job === "may" && j.why.endsWith("thomam")));
    assert.ok(pinned.forms.some((f) => f.form === "agebe"));
  });

  it("writes each cell with its letter, vowels, ending, position and state", () => {
    const text = program(design, familySpace(design, "fixture", options), pins, ["closed.fixture"]);
    assert.match(text, /^cell\("fixture","closed\.fixture","word","um","","u","m","closed"\)\.$/m);
    assert.match(text, /^decision\("closed\.fixture","um","D-1"\)\.$/m);
  });
});
