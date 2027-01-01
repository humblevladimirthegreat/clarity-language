/** Derived results (docs/meta/knowledge-store.md#derived): kept while the hashes of their inputs are the same, and worked out again when one is not. */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { readText } from "../interpret/read.js";
import { follows } from "../interpret/solve-questions.js";
import { warmSolver } from "../interpret/solve-warm.js";
import type { Reading } from "../interpret/types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { asStore, derivedResults } from "./derived.js";
import { hashOf } from "./hash.js";
import { hashesOf, withSource } from "./names.js";
import { entryById, loadPack, PackError, type Pack } from "./pack.js";
import { usedGloss } from "./runs.js";
import { spellGloss } from "./spell.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const packOf = (files: Record<string, string>): Pack => loadPack({ "pack.json": JSON.stringify({ name: "p", layer: "domain", roots: [], closed: false }), ...files }, tables);
const RULE = "@ guards-walk\n[z-everything | g-guard] | v-walk\n";
const LION = "@ lion\nz-{lion} | g-guard\n";
const DOG = "@ dog\nz-dog | g-animal\n";
const pack = (...entries: string[]): Pack => packOf({ "e.gloss": entries.join("\n") });
const read = (gloss: string): Reading => {
  const spelled = spellGloss(gloss, tables);
  assert.ok("text" in spelled, gloss);
  return readText(spelled.text, tables)[0]!;
};
const WALKS = "z-{lion} | v-walk";

describe("a goal's slice and its solver rules", () => {
  /** What asking a store for the goal has to work out, after `first` was asked. */
  const madeBy = async (first: Pack, then: Pack, goal = WALKS) => {
    const derived = derivedResults(tables);
    await derived.follows(await derived.slice(first, [read(WALKS)]), read(WALKS));
    assert.deepEqual(derived.made, { slice: 1, rules: 1, run: 0 });
    const slice = await derived.slice(then, [read(goal)]);
    const answer = await derived.follows(slice, read(goal));
    assert.deepEqual(answer, await follows(slice.log, read(goal), asStore(tables)));
    return { slice: derived.made.slice - 1, rules: derived.made.rules - 1, entries: slice.entries.map((e) => e.id), verdict: answer.verdict };
  };
  const first = pack(RULE, LION, DOG);

  it("are kept while no input changes, whatever the words and the goal's list", async () => {
    const kept = { slice: 0, rules: 0, entries: ["guards-walk", "lion"], verdict: "yes" };
    assert.deepEqual(await madeBy(first, first), kept);
    assert.deepEqual(await madeBy(first, pack(RULE, "@ lion\ng-guard | z-{lion}\n", DOG)), kept);
  });

  it("are worked out again for another goal, or a changed, renamed or withdrawn entry", async () => {
    const made = { slice: 1, rules: 1 };
    assert.deepEqual(await madeBy(first, first, "z-{bear} | v-walk"), { ...made, entries: ["guards-walk"], verdict: "unknown" });
    assert.deepEqual(await madeBy(first, pack(RULE, "@ lion\nz-{lion} | g-animal\n", DOG)), { ...made, entries: ["guards-walk"], verdict: "unknown" });
    assert.deepEqual(await madeBy(first, pack(RULE, LION.replace("lion", "seen.lion"), DOG)), { ...made, entries: ["guards-walk", "seen.lion"], verdict: "yes" });
    // The same words, but what the fact was derived from does not stand.
    const unsupported = packOf({ "e.gloss": [RULE, LION, DOG].join("\n"), "sidecar.json": '{"lion":{"from":["gone"]}}' });
    assert.deepEqual(await madeBy(first, unsupported), { ...made, entries: ["guards-walk", "lion"], verdict: "unknown" });
  });

  it("keep the rules when an entry outside the slice changes", async () => {
    const outside = { slice: 1, rules: 0, entries: ["guards-walk", "lion"], verdict: "yes" };
    assert.deepEqual(await madeBy(first, pack(RULE, LION)), outside);
    assert.deepEqual(await madeBy(first, pack("@ door\nz-door | g-openness\n", RULE, LION, DOG)), outside);
  });

  it("are filled from the store in hand", async () => {
    const derived = derivedResults(tables);
    await derived.slice(first, [read(WALKS)]);
    const again = withSource(first, "lion", { id: "lion-too", batch: "b" });
    const { entries } = await derived.slice(again as Pack, [read(WALKS)]);
    assert.deepEqual([derived.made.slice, entries.find((e) => e.id === "lion")], [1, entryById(again, "lion")]);
  });
});

describe("an entry's counts", () => {
  const store = packOf({
    "e.gloss": [LION, DOG].join("\n"),
    "t.gloss": "@ open.call\nth-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-open\n\n@ open.gives\nz-tag.O | g-openness | th-CAUSE | [th-if | bl-that-clause] | z-tag.A | d-←tag.O | v-open\n",
    "t.binding.json": JSON.stringify({ application: ab("eguyen"), functions: { open: { protocol: "game", tool: "open", params: { what: { from: "d", as: "handle" } } } } }),
  });
  const run = (reached: boolean, ...hashes: string[]): string =>
    ["@ goal\nz-door | th-WANT-these-days | g-openness\n", ...hashes.map((h, i) => `@ use.${i}\n${usedGloss(h)}\n`), ...(reached ? ["@ seen\nz-door | g-openness\n"] : [])].join("\n");
  const byId = (counts: ReadonlyMap<number, unknown>) => Object.fromEntries(store.entries.flatMap((e) => (counts.has(e.turn) ? [[e.id, counts.get(e.turn)]] : [])));

  it("come from the runs that used it, each read once", async () => {
    const [lion, , open] = await hashesOf(store.entries, tables);
    const derived = derivedResults(tables);
    const runs = [run(true, lion!, open!), run(false, open!)];
    const want = { lion: { uses: 1, successes: 1 }, "open.call": { uses: 2, successes: 1 }, "open.gives": { uses: 2, successes: 1 } };
    assert.deepEqual(byId(await derived.counts(store, runs)), want);
    assert.deepEqual(byId(await derived.counts(store, runs)), want);
    assert.equal(derived.made.run, 2);
    assert.deepEqual(byId(await derived.counts(store, [...runs, run(true, lion!)]))["lion"], { uses: 2, successes: 2 });
    assert.equal(derived.made.run, 3);
    // A log that does not read is refused each time, and never kept.
    for (const made of [4, 5]) {
      await assert.rejects(derived.counts(store, ["@ bad\nz-no-such-sense\n"]), PackError);
      assert.equal(derived.made.run, made);
    }
  });

  it("follow a hash that a run recorded under an earlier version, once for a run that has both", async () => {
    const now = await hashOf(entryById(store, "dog")!.readings, tables);
    const old = `1.${"a".repeat(64)}`;
    const derived = derivedResults(tables, { version: 1, moved: { [old]: now } });
    assert.deepEqual(byId(await derived.counts(store, [run(true, old), run(false, old, now)])), { dog: { uses: 2, successes: 1 } });
  });
});
