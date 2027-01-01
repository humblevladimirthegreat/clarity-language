import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { formOfJob } from "../../../src/forms/inventory.js";
import { endingPattern, onEnding, PLAIN_ENDINGS } from "../../../src/forms/word-endings.js";
import { ENDING } from "../../../src/grammar/jobs.generated.js";
import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { call } from "../../../src/interpret/solve-clingo.js";
import { treeDesign, type Candidate } from "./cost.js";
import { fixtureDesign } from "./fixture-design.js";
import { familySpace } from "./form-space.js";
import { treeRates } from "./frequency.js";
import { readPins, resolvePins, type Pinned } from "./pins.js";
import { candidateFacts, candidateSpaces, checkCandidate, HARD_CONSTRAINT, movedBy, program, refusalLine, solveRefusals } from "./program.js";
import { ab } from "../../../src/ageben-marks.js";

const cite = { anchor: "fixture.md#ends", quote: "A sentence ends in a period." };
const row = (fields: Partial<ConstructionRow>): ConstructionRow => ({ id: "fixture.row", shape: "word", status: "allowed", cite, accept: [], reject: [], ...fields });
const file = {
  file: "src/grammar/fixture/hooks.ts",
  constructions: [
    row({ id: "fixture.hook", slots: [{ set: "closed.fixture" as "closed.turn" }], accept: [ab("al zalazun.")] }),
    row({ id: "fixture.um", status: "closed", decision: "D-1", rejection: "sentenceEndMark", reject: [ab("um zalazun.")] }),
  ],
} as GrammarFile;
const forms = { in: ab("al"), amid: ab("am"), at: ab("el"), kept: ab("ul") };
const design = fixtureDesign([file], { "closed.fixture": forms });
const options = { parses: (t: string) => new RegExp(`^(${[ab("al"), ab("am"), ab("el"), ab("ul"), ab("ol")].join("|")}) `).test(t), table: treeRates(), stems: new Map<string, string>(), keys: { keys: new Map(), bands: new Map() } };
const pins: Pinned = { rules: new Set(["phonotactics", "orthography", "closed"]), jobs: [{ set: "closed.fixture", job: "kept", why: "fixture pin" }], forms: [{ form: ab("oel"), why: "fixture form" }] };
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
    const taken = ab("ol");
    assert.deepEqual(await refused({ in: taken }), [ab(`closed.fixture.in: taken (the parser accepts ${taken} zalazun.)`, "zalazun.)")]);
    const rooted = { ...options, stems: new Map([[taken, ab("root ol (fixture)", "ol")]]) };
    assert.deepEqual((await checkCandidate(design, trade({ in: taken }), pins, rooted)).map(refusalLine), [ab("closed.fixture.in: taken (root ol (fixture))", "ol")]);
    assert.deepEqual(await refused({ in: forms.at }), [`closed.fixture.in: collision (${forms.at})`]);
    assert.deepEqual(await refused({ kept: ab("uel") }), ["closed.fixture.kept: pin (fixture pin)"]);
    assert.deepEqual(await refused({ in: ab("oel") }), ["closed.fixture.in: pin (fixture form)"]);
    assert.deepEqual(await refused({ in: ab("um") }), ["closed.fixture.in: blocked by D-1"]);
    assert.deepEqual(await refused({ in: ab("el"), at: ab("al") }), []);
    assert.deepEqual(await refused({ in: ab("ael") }), []);
  });

  it("lets a hosted member take another ending of its own root, and refuses it another row's root, a bare root and a kept spelling", async () => {
    const hosted = fixtureDesign([file], { "closed.fixture": { in: ab("avel"), amid: ab("uwen"), at: ab("aver") }, "closed.beside": { held: ab("oel") } });
    const stems = new Map([["ave", "root ave (hatch)"], ["uwe", "root uwe (microphone)"], [ab("awem"), ab("compound awem (fixture)", "awem")], ["awe", "root awe (fixture)"]]);
    const parses = (t: string) => new RegExp(ab(`^(ave|uwe|awe)${endingPattern(PLAIN_ENDINGS)}? |^oel `, "? |^oel")).test(t);
    const accepting = { ...options, stems, parses };
    const witnessed = { ...hosted, files: [{ ...file, constructions: [row({ id: "fixture.hook", slots: [{ set: "closed.fixture" as "closed.turn" }], accept: [ab("avel zalazun.")] }), row({ id: "fixture.beside", slots: [{ set: "closed.beside" as "closed.turn" }], accept: [ab("oel zalazun.")] })] }] };
    const refused = async (byJob: Record<string, string>) => (await checkCandidate(witnessed, trade(byJob), { ...pins, jobs: [] }, accepting)).map(refusalLine);
    assert.deepEqual(await refused({ in: ab("avem") }), []);
    assert.deepEqual(await refused({ in: ab("aven"), amid: ab("uwel") }), []);
    assert.deepEqual(await refused({ in: ab("uwem") }), ["closed.fixture.in: taken (root uwe (microphone))"]);
    assert.deepEqual(await refused({ in: ab("awem") }), [ab("closed.fixture.in: taken (compound awem (fixture))", "awem")]);
    assert.deepEqual(await refused({ in: "ave" }), ["closed.fixture.in: taken (root ave (hatch))"]);
    assert.deepEqual(await refused({ in: ab("aver") }), [ab("closed.fixture.in: collision (aver)", "aver")]);
    const shared = { ...witnessed, inventory: fixtureDesign([], { "closed.fixture": { in: ab("avel") }, "closed.beside": { held: ab("avem") } }).inventory };
    shared.files = [{ ...shared.files[0]!, constructions: shared.files[0]!.constructions!.map((r) => (r.id === "fixture.beside" ? { ...r, accept: [ab("avem zalazun.")] } : r)) }];
    const kept = await checkCandidate(shared, trade({ in: ab("avem") }), { ...pins, jobs: [] }, accepting);
    assert.deepEqual(kept.map(refusalLine), ["closed.fixture.in: taken (root ave (hatch))"], "a member of another set in the place keeps it");
  });

  it("refuses no overlay sense or pronoun its own host root when the word endings trade", async () => {
    const tree = treeDesign();
    const endings = { name: "trade concrete and named", trade: { "parser.WORD_ENDING_CONSTRUCTIONS": { concrete: onEnding("", ENDING.named), named: onEnding("", ENDING.concrete) } } };
    const moved = movedBy(tree, endings).trade!;
    assert.ok(moved["overlay.phasal"]?.["alreadyLasting"] === ab("aven") && moved["closed.pronoun"]?.["speaker"] === ab("uwel"));
    assert.deepEqual((await checkCandidate(tree, endings, resolvePins(tree, readPins()), { table: treeRates() })).map(refusalLine), []);
  });

  it("judges every searched set the trade moves, and reads a spelling the trade takes out of its place as free", async () => {
    const tree = treeDesign();
    const inventory = tree.inventory;
    const swap = (set: string, one: string, two: string): Candidate => ({ name: "swap", trade: { [set]: { [one]: formOfJob(inventory, set, two), [two]: formOfJob(inventory, set, one) } } });
    const reported = swap("overlay.evidential", "live", "liveStrong");
    assert.ok(movedBy(tree, reported).trade!["overlay.evidential"]);
    const pinned = resolvePins(tree, readPins());
    const refused = await checkCandidate(tree, reported, pinned, { table: treeRates() });
    assert.deepEqual(refused.map((r) => `${r.set}.${r.job} ${r.kind}`), ["overlay.evidential.live pin"]);
    const letters = await checkCandidate(tree, swap("form.roleLetter", "subject", "object"), pinned, { table: treeRates() });
    assert.deepEqual(letters.filter((r) => r.kind === "pin").map((r) => `${r.set}.${r.job}`), ["form.roleLetter.object", "form.roleLetter.subject"]);
    const joins = swap("parser.JOIN_SERIES", "and", "rankMore");
    const moved = Object.keys(movedBy(tree, joins).trade!);
    assert.ok(moved.includes("parser.STAND_IN_CONSTRUCTIONS") && !moved.includes("form.vowelSeries"));
    // *Please* (`yom`) is on the series the trade moves, so its pin refuses the trade.
    const onSeries = await checkCandidate(tree, joins, pinned, { table: treeRates() });
    assert.deepEqual(onSeries.map((r) => `${r.set}.${r.job} ${r.kind}`), ["closed.stance.please pin"]);
    const free = swap("parser.JOIN_SERIES", "andOr", "equalRank");
    assert.deepEqual(await checkCandidate(tree, free, pinned, { table: treeRates() }), []);
  });

  it("holds the refusals as a hard constraint: a breaking candidate leaves the program no world", async () => {
    const text = (byJob: Record<string, string>) => [program(design, candidateSpaces(design, trade(byJob), options), pins, ["closed.fixture"]), ...candidateFacts(trade(byJob)), HARD_CONSTRAINT].join("\n");
    assert.equal((await solveRefusals(text({ in: "aal" }))).unsat, true);
    assert.equal((await solveRefusals(text({ in: ab("ael") }))).unsat, false);
  });

  it("reads the pins from their file, the Claritish forms from their keywords file", () => {
    const pinned = resolvePins(treeDesign(), readPins());
    assert.deepEqual([...pinned.rules].sort(), ["closed", "orthography", "phonotactics"]);
    assert.ok(pinned.jobs.some((j) => j.set === "form.roleLetter" && j.job === "subject"));
    assert.ok(pinned.jobs.some((j) => j.set === "overlay.may" && j.job === "may" && j.why.endsWith(ab("thomam"))));
    assert.ok(pinned.forms.some((f) => f.form === "agebe"));
  });

  it("writes each cell with its letter, vowels, ending, position and state", () => {
    const text = program(design, familySpace(design, "fixture", options), pins, ["closed.fixture"]);
    assert.match(text, /^cell\("fixture","closed\.fixture","word","um","","u","m","closed"\)\.$/m);
    assert.match(text, /^decision\("closed\.fixture","um","D-1"\)\.$/m);
  });
});
