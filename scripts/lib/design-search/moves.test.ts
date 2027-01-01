import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { formsOfJobs } from "../../../src/forms/inventory.js";
import { onEnding } from "../../../src/forms/word-endings.js";
import { ENDING } from "../../../src/grammar/jobs.generated.js";
import { call } from "../../../src/interpret/solve-clingo.js";
import { warmSolver } from "../../../src/interpret/solve-warm.js";
import { designCost, RANKED_TERMS, treeDesign } from "./cost.js";
import { fixtureDesign } from "./fixture-design.js";
import { familyDimensions, type Paradigm } from "./dimensions.js";
import { splitForm, type Cell, type CellState, type SetSpace } from "./form-space.js";
import { treeRates } from "./frequency.js";
import { currentTerms, familyInput, movesProgram, searchMoves, splitRuns, treeJudge, units, type MoveInput, type Ranked } from "./moves.js";
import type { Pinned } from "./pins.js";
import { ab } from "../../../src/ageben-marks.js";

/** The tree's design, rates and cost, which every family's input is read from. */
let tree: { design: ReturnType<typeof treeDesign>; table: ReturnType<typeof treeRates>; cost: ReturnType<typeof designCost> };
before(warmSolver);
before(() => {
  const [design, table] = [treeDesign(), treeRates()];
  tree = { design, table, cost: designCost(design, table) };
});

const SET = "parser.TOY";
const pins: Pinned = { rules: new Set(["phonotactics", "orthography", "closed"]), jobs: [], forms: [] };
const pass = async () => [];

const cell = (set: string, spelling: string, state: CellState): Cell => ({ family: "toy", set, position: "word", spelling, state, probe: "", ...splitForm(spelling)! });
const space = (set: string, cells: Record<string, CellState>): SetSpace => ({ family: "toy", set, position: "word", cells: Object.entries(cells).map(([s, state]) => cell(set, s, state)) });

/** A made-up paradigm of number by vowel and distance by ending, each job named by its two values. */
function paradigm(fields: Partial<Paradigm> = {}): Paradigm {
  return {
    family: "toy",
    name: "toy by ending",
    sets: [SET],
    source: "jobs",
    dimensions: [
      { name: "number", exponents: ["vowels"], values: { a: { english: "one" }, e: { english: "two" }, u: { english: "three" } } },
      { name: "distance", exponents: ["ending"], values: { [onEnding("", ENDING.concrete)]: { english: "near" }, [onEnding("", ENDING.abstract)]: { english: "far" } } },
    ],
    departs: [],
    names: { "one + near": "oneNear", "one + far": "oneFar", "two + near": "twoNear", "two + far": "twoFar", "three + near": "threeNear", "three + far": "threeFar" },
    strict: false,
    ...fields,
  };
}

/** A search's input over made-up sets: each member's spelling, each set's cells, one rate per job (1 by default). */
function toy(sets: Record<string, Record<string, string>>, spaces: SetSpace[], fields: Partial<MoveInput> & { rates?: Record<string, number> } = {}): MoveInput {
  const { rates = {}, ...rest } = fields;
  return {
    design: fixtureDesign([], sets),
    families: ["toy"],
    spaces,
    paradigms: [paradigm()],
    named: { toy: Object.keys(sets) },
    rate: (_set, job) => rates[job] ?? 1,
    taught: new Set(),
    constants: { exceptions: 0, rules: 0 },
    pins,
    ...rest,
  };
}

const live = (spellings: string[]): Record<string, CellState> => Object.fromEntries(spellings.map((s) => [s, "live" as const]));
/** Rows one and three mark distance by ending one way, row two the other: only the swap of row two's cells regularizes it. */
const irregularSets = { oneNear: ab("al"), oneFar: ab("am"), twoNear: ab("em"), twoFar: ab("el"), threeNear: ab("ul"), threeFar: ab("um") };
const irregular = () => toy({ [SET]: irregularSets }, [space(SET, live(Object.values(irregularSets)))]);
const names = (list: { name: string }[]) => list.map((f) => f.name);

describe("the moves program", () => {
  it("counts each searchable family's current assignment as --cost does", async () => {
    const searchable = familyDimensions(tree.design).filter((d) => !d.notSearchable).map((d) => d.family);
    assert.ok(searchable.length >= 7);
    for (const family of searchable) {
      const want = tree.cost.families.find((f) => f.name === family)!.terms;
      const got = await currentTerms(familyInput([family], tree));
      assert.deepEqual(got, Object.fromEntries(RANKED_TERMS.map((t) => [t, want[t]])), family);
    }
  });

  it("counts the members the engines move with a swap as --cost does", async () => {
    const input = familyInput(["hooks"], tree);
    const set = "parser.HOOK_EXTRA_NOUN";
    const [there = "", withIt = ""] = formsOfJobs(input.design.inventory, set, ["there", "withIt"]);
    const raw = await call(`${movesProgram(input)}\n:- not move(swap("${set}","there","withIt")).`, 0, []);
    assert.ok(raw.ok && !raw.unsat);
    const atoms = raw.witnesses.at(-1)!;
    assert.ok(atoms.some((a) => a.startsWith('cand("closed.pointBackHook","there",')));
    const total = (level: number) => atoms.reduce((n, a) => n + Number(new RegExp(`^cost\\(${level},(\\d+),`).exec(a)?.[1] ?? 0), 0);
    const want = treeJudge(input).terms({ name: "swap", trade: { [set]: { there: withIt, withIt: there } } });
    assert.deepEqual({ exceptions: total(4), rules: total(3), inventory: total(2), speaker: total(1) / 1000 }, want);
  });

  it("finds the cell swap that makes a made-up paradigm regular, and nothing in one already regular", async () => {
    const r = await searchMoves(irregular(), { check: pass });
    assert.deepEqual(names(r.improvements), ["cell swap: parser.TOY twoFar and twoNear"]);
    assert.deepEqual(r.improvements[0]!.candidate.trade, { [SET]: { twoFar: ab("em"), twoNear: ab("el") } });
    assert.deepEqual([r.base, r.improvements[0]!.after], [{ exceptions: 2, rules: 0, inventory: 6, speaker: 6 }, { exceptions: 0, rules: 0, inventory: 6, speaker: 6 }]);
    const regular = await searchMoves(toy({ [SET]: { oneNear: ab("al"), oneFar: ab("am"), twoNear: ab("el"), twoFar: ab("em") } }, [space(SET, live([ab("al"), ab("am"), ab("el"), ab("em")]))]), { check: pass });
    assert.deepEqual([regular.improvements, regular.trades, regular.blocked], [[], [], []]);
  });

  it("finds an exponent swap that keeps the paradigm regular, and lists a shorter form bought with exceptions as a trade", async () => {
    const dimensions = paradigm().dimensions.map((d, i) => (i ? d : { ...d, values: { ala: { english: "one" }, e: { english: "two" } } }));
    const input = toy({ [SET]: { oneNear: ab("alal"), oneFar: ab("alam"), twoNear: ab("el"), twoFar: ab("em") } }, [space(SET, live([ab("alal"), ab("alam"), ab("el"), ab("em")]))], { paradigms: [paradigm({ dimensions })], rates: { oneNear: 10, oneFar: 10 } });
    const r = await searchMoves(input, { check: pass });
    assert.deepEqual(names(r.improvements), ["exponent swap: toy by ending, number ala and e"]);
    assert.deepEqual([r.base.speaker, r.improvements[0]!.after.speaker, r.improvements[0]!.after.exceptions], [42, 24, 0]);
    assert.ok(r.trades.length && r.trades.every((t) => t.lowered === "speaker" && t.after.exceptions > t.before.exceptions && t.after.speaker < t.before.speaker));
  });

  it("evicts into a free cell, and sends a refusal back so the next move stands", async () => {
    const free = ab("el");
    const input = toy({ [SET]: { oneNear: ab("ol"), twoNear: ab("al"), oneFar: ab("am") } }, [space(SET, { [ab("ol")]: "live", [ab("al")]: "live", [ab("am")]: "live", [free]: "free" })], { paradigms: [paradigm({ strict: true })] });
    const r = await searchMoves(input, { check: pass });
    const second = ["cell swap: parser.TOY oneNear and twoNear", `evict: parser.TOY oneNear to ${free}, oneFar to its cell`];
    assert.deepEqual([names(r.improvements)[0], names(r.improvements).slice(1).sort()], [`evict: parser.TOY twoNear to ${free}, oneNear to its cell`, second]);
    assert.deepEqual(r.improvements.map((f) => f.after.exceptions), [0, 1, 1]);
    const refuse = async (c: { trade?: Record<string, Record<string, string>> }) => (c.trade?.[SET]?.["twoNear"] === free ? [{ kind: "taken" as const, set: SET, job: "twoNear", detail: "a fake refusal" }] : []);
    const checked = await searchMoves(input, { check: refuse });
    assert.deepEqual([names(checked.improvements).sort(), checked.refused], [second, ["parser.TOY.twoNear: taken (a fake refusal)"]]);
  });

  it("places a fill job in the cell its paradigm predicts", async () => {
    const [predicted, other] = [ab("em"), ab("ol")];
    const input = toy({ [SET]: { oneNear: ab("al"), oneFar: ab("am"), twoNear: ab("el") } }, [space(SET, { [ab("al")]: "live", [ab("am")]: "live", [ab("el")]: "live", [predicted]: "free", [other]: "free" })], {
      paradigms: [paradigm({ strict: true, names: { "one + near": "oneNear", "one + far": "oneFar", "two + near": "twoNear" } })],
      fill: { set: SET, job: "twoFar", rate: 1, tuple: "two + far" },
    });
    const r = await searchMoves(input, { check: pass, limit: 2 });
    assert.deepEqual(names(r.fills), [`fill: parser.TOY twoFar at ${predicted}`, `fill: parser.TOY twoFar at ${other}`]);
    assert.deepEqual(r.fills.map((f) => f.after.exceptions), [0, 1]);
    assert.deepEqual(r.improvements, []);
  });

  it("with fillsOnly, places the fill only in its own set, beside another set that can move", async () => {
    const OTHER = "parser.OTHER";
    const input = toy({ [SET]: { oneNear: ab("al") }, [OTHER]: { x: ab("ol") } }, [space(SET, { [ab("al")]: "live", [ab("em")]: "free" }), space(OTHER, { [ab("ol")]: "live", [ab("ul")]: "free" })], { fill: { set: SET, job: "twoFar", rate: 1 } });
    const r = await searchMoves(input, { check: pass, fillsOnly: true });
    assert.deepEqual(names(r.fills), [ab("fill: parser.TOY twoFar at em", "em"), ab("evict: parser.TOY oneNear to em, twoFar to its cell", "em")]);
    assert.deepEqual([r.improvements, r.trades, r.blocked], [[], [], []]);
  });

  it("lists an improvement a pin blocks, with the pin", async () => {
    const r = await searchMoves({ ...irregular(), pins: { ...pins, jobs: [{ set: SET, job: "twoFar", why: "a fixture pin" }] } }, { check: pass });
    assert.deepEqual([r.improvements, names(r.blocked), r.blocked[0]!.why], [[], ["cell swap: parser.TOY twoFar and twoNear"], ["parser.TOY.twoFar: pin (a fixture pin)"]]);
  });

  it("splits a run over the size limit by paradigm, says so, and finds the same moves", async () => {
    const input = toy({ [SET]: irregularSets, "parser.TOY2": { near: ab("ol"), far: ab("om") } }, [space(SET, live(Object.values(irregularSets))), space("parser.TOY2", live([ab("ol"), ab("om")]))]);
    const sizes = units(input).map((u) => new TextEncoder().encode(movesProgram(input, u)).length);
    assert.equal(sizes.length, 2);
    const maxBytes = Math.max(...sizes);
    assert.equal(splitRuns(input, maxBytes).runs.length, 2);
    const r = await searchMoves(input, { check: pass, maxBytes });
    assert.match(r.notes[0]!, /^split: the program is \d+ bytes, over the \d+-byte limit, so the search ran as 2 runs/);
    assert.deepEqual(names(r.improvements), ["cell swap: parser.TOY twoFar and twoNear"]);
    assert.throws(() => splitRuns(input, 100), /over the 100-byte limit/);
  });

  it("holds each move's terms to the judge's, and lists an improvement the judge finds not robust apart", async () => {
    const before: Ranked = { exceptions: 2, rules: 0, inventory: 6, speaker: 6 };
    const terms = (c: { trade?: object }): Ranked => (c.trade ? { ...before, exceptions: 0 } : before);
    const r = await searchMoves(irregular(), { check: pass, judge: { terms, robust: () => false } });
    assert.deepEqual([r.improvements, names(r.notRobust)], [[], ["cell swap: parser.TOY twoFar and twoNear"]]);
    await assert.rejects(searchMoves(irregular(), { check: pass, judge: { terms: () => before, robust: () => true } }), /terms after it .* differ from --cost's/);
  });
});
