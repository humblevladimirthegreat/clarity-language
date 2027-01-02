/** Goals' slices over the wizard world (docs/meta/knowledge-store.md#slice): the solver answers the same on a slice as on the whole store. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { casesToRun, EVERY_CASE_ENV } from "../../scripts/lib/every-case.js";
import { readRequired } from "../fs-required.js";
import type { Log } from "../interpret/log.js";
import { readText } from "../interpret/read.js";
import { clashes } from "../interpret/solve.js";
import { follows } from "../interpret/solve-questions.js";
import { warmSolver } from "../interpret/solve-warm.js";
import type { Reading } from "../interpret/types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { loadPack, PackError, STORE_SPEAKER } from "./pack.js";
import { readPack } from "./read-pack.js";
import { ruleMap } from "./rule-map.js";
import { sliceFor, type Slice } from "./slice.js";
import { spellGloss } from "./spell.js";
import { joinPacks, solverLog } from "./store.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const fixture = (name: string): string => readRequired(new URL(`./fixtures/${name}`, import.meta.url).pathname);
const packOf = (name: string, gloss: string) => loadPack({ "pack.json": JSON.stringify({ name, layer: "domain", roots: [], closed: false }), "e.gloss": gloss }, tables);
const store = joinPacks([readPack("core", tables), readPack("wizard", tables), packOf("episodes", fixture("wizard-episodes.gloss"))], tables);
const map = ruleMap(store, tables);
const read = (gloss: string): Reading => {
  const spelled = spellGloss(gloss, tables);
  assert.ok("text" in spelled, gloss);
  return readText(spelled.text, tables)[0]!;
};
const slice = (gloss: string): Slice => sliceFor(store, map, [read(gloss)], tables);
const ids = (gloss: string): string[] => slice(gloss).entries.map((e) => e.id);
const options = { lexicon: tables, widen: true, asker: STORE_SPEAKER };

/** The goals `npm test` asks, one for each verdict; `npm run full-check` asks them all (its `goal-slices`). */
const KEPT_GOALS = {
  "z-{lion} | [in | bl-room]": "the `yes`, whose slice leads through the walks to most of the store",
  "z-{lion} | d-book | v-hold": "the `unknown`: a source's claim alone gives it, which no slice may take as known",
  "z-door | g-openness": "the `no`: the pack denies it itself",
};
/** The goals of `text` to ask now, from its `<verdict> <gloss>` lines: each goal with what the whole store answers. */
const goalsToRun = (text: string, env?: NodeJS.ProcessEnv) =>
  casesToRun(text.trim().split("\n").map((line) => ({ verdict: line.slice(0, line.indexOf(" ")), gloss: line.slice(line.indexOf(" ") + 1) })), ({ gloss }) => gloss, KEPT_GOALS, env);
const goals = fixture("wizard-goals.txt");

describe("a goal's slice", () => {
  const whole = solverLog(store, store.entries);
  for (const { verdict, gloss } of goalsToRun(goals))
    it(`answers as the whole store does: ${gloss}`, async () => {
      const goal = read(gloss);
      const { log } = slice(gloss);
      const [part, all] = [await follows(log, goal, options), await follows(whole, goal, options)];
      assert.equal(all.verdict, verdict);
      assert.deepEqual([part.verdict, part.because], [all.verdict, all.because]);
      // The goal said as a claim of its own: it clashes with the slice as it does with the store.
      const claimed = ({ readings, ...rest }: Log): Log => ({ ...rest, readings: [...readings, { ...goal, id: "goal:0.0" }] });
      assert.deepEqual((await clashes(claimed(log), options)).clashes, (await clashes(claimed(whole), options)).clashes);
      assert.ok(log.readings.length < whole.readings.length);
    });

  it("is asked by the full check of a goal added to the fixture, with no other edit", () => {
    const lines = [...goals.trim().split("\n"), "no z-dog | v-hold"];
    assert.deepEqual(goalsToRun(lines.join("\n"), { [EVERY_CASE_ENV]: "1" }).map(({ verdict, gloss }) => `${verdict} ${gloss}`), lines);
  });

  it("follows the rule map from a result to its conditions, with who and what the goal names", () => {
    const held = ids("z-{lion} | d-money | v-hold");
    for (const id of ["paid.holds-money", "guard.animal", "seen.lion-paid", "give.gives", "give.needs", "carry.gives", "pay.gives"]) assert.ok(held.includes(id), id);
    // What is carried must be in sight, and finding it may take opening what it is in.
    assert.ok(held.includes("box.closed"));
    for (const id of ["drink.can-pour", "burn.gives", "eat.gives", "unmake.gives", "place.rule-held"]) assert.ok(!held.includes(id), id);
  });

  it("holds a source's claim, which stays out of the solver's log", () => {
    const { entries, log } = slice("z-{lion} | d-book | v-hold");
    assert.ok(entries.some((e) => e.id === "told.lion-has-book"));
    assert.ok(!log.readings.some((r) => r.id.startsWith("told.")));
  });
});

describe("the rule map", () => {
  it("gives each condition the units whose result can meet it", () => {
    const fedBy = (id: string): string[] => [...new Set(map.fedBy.get(map.units.find((u) => u.id === id)!)!.flat().map((u) => u.id))];
    assert.ok(fedBy("walk.goes-to-room").includes("seen.lion-walks"));
    assert.ok(fedBy("go.in-room").includes("walk.goes-to-room"));
    assert.ok(fedBy("give").includes("carry"));
    assert.ok(!fedBy("go.in-room").includes("give"));
  });
});

describe("packs joined as one store", () => {
  it("keep one turn for each entry, and refuse an id two packs use", () => {
    assert.ok(store.entries.every((e, i) => e.turn === i && store.log.entries[i]!.at === i && store.log.entries[i]!.readings[0] === e.readings[0]));
    const a = packOf("a", "@ x\nz-dog | g-animal\n");
    assert.throws(() => joinPacks([a, packOf("b", "@ x\nz-dog | g-big\n")], tables), (e) => e instanceof PackError && e.problems.length === 1);
  });
});
