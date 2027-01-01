import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { inventoryMovedBy } from "../../../src/forms/moved-inventory.js";
import { defaultFormInventory, formsOfJobs, membersByJob } from "../../../src/forms/inventory.js";
import { familyOf } from "../../../src/grammar/render-reserved.js";
import type { GrammarFile } from "../../../src/grammar/types.js";
import { REPO_ROOT } from "../../../src/repo-paths.js";
import { applyCandidate, clusters, designCost, namedSets, oneApart, RANKED_TERMS, REPORTED_TERMS, syllables, treeDesign, verdictOf, type Terms } from "./cost.js";
import { firstSwap, rowDrivenSets } from "./fixture-design.js";
import { searchedSets } from "./form-space.js";
import { memberKeys, memberRate, treeRates } from "./frequency.js";
import { movedSets } from "./oracle.js";
import { ab } from "../../../src/ageben-marks.js";

const base = treeDesign();
const cost = designCost(base);
const terms = (over: Partial<Terms>): Terms => ({ exceptions: 10, rules: 10, inventory: 10, speaker: 10, listener: 10, singability: 10, ...over });

describe("design-search cost", () => {
  it("counts each exception grammar-exceptions.md lists, once, and no solver pair", () => {
    const page = readFileSync(join(REPO_ROOT, "docs/meta/grammar-exceptions.md"), "utf8");
    const solverPairs = page.indexOf("### Solver pairs");
    assert.ok(solverPairs > 0);
    const block = page.slice(page.indexOf("<!-- generated:grammar-exceptions"), solverPairs);
    const rows = block.split("\n").filter((line) => line.startsWith("| ") && !line.startsWith("| Where |"));
    assert.equal(cost.whole.parts.listed, rows.length);
    assert.equal(
      cost.families.reduce((n, f) => n + f.parts.listed, 0),
      rows.length,
    );
  });

  it("holds six terms, ranked and reported apart, and no total", () => {
    assert.deepEqual(Object.keys(cost.whole.terms).sort(), [...RANKED_TERMS, ...REPORTED_TERMS].sort());
    assert.ok(cost.families.length > 20);
  });

  it("counts a set row once under rules, and a family that states no dimension as not searchable", () => {
    const joins = cost.families.find((f) => f.name === "joins")!;
    const written = base.files.filter((f) => f.file.startsWith("src/grammar/joins/")).flatMap((f) => f.constructions ?? []);
    assert.equal(joins.parts.rows, written.filter((r) => r.status === "allowed" || r.status === "unruled").length);
    assert.ok(written.some((r) => r.eachMember));
    const compounds = cost.families.find((f) => f.name === "compounds")!;
    assert.equal(compounds.searchable, false);
    assert.equal(compounds.terms.exceptions, compounds.parts.listed);
  });

  it("counts a paradigm's departures under exceptions, once in the whole language, and a candidate's against the base", () => {
    const residue = cost.families.find((f) => f.name === "residue")!;
    assert.equal(residue.parts.departures, 2);
    assert.equal(residue.terms.exceptions, residue.parts.listed + residue.parts.traitDiffs + residue.parts.unpredicted + 2);
    const hinge = ["causation", "dependents", "relations"].map((n) => cost.families.find((f) => f.name === n)!.parts.departures);
    assert.deepEqual(hinge, [6, 6, 6]);
    assert.ok(cost.whole.parts.departures < cost.families.reduce((n, f) => n + f.parts.departures, 0));
    const swap = applyCandidate(base, { name: "swap", trade: { "overlay.phasal": { already: ab("aver"), alreadyForNow: ab("avem") } } });
    const after = designCost(swap, treeRates(), base);
    assert.equal(after.families.find((f) => f.name === "residue")!.parts.departures, 4);
    assert.equal(after.whole.terms.exceptions, cost.whole.terms.exceptions + 2);
  });

  it("counts a set a row names only in a template position among its family's named sets", () => {
    const file = { file: "src/grammar/probe/probe.yaml", constructions: [{ id: "probe.row", shape: "fixed", placement: { scope: "clause", positions: [{ name: "turn", slot: { set: "closed.polar" }, min: 1, max: 1 }] } }] } as unknown as GrammarFile;
    const named = namedSets({ ...base, files: [file] });
    assert.deepEqual([...named.get(familyOf(file))!], ["closed.polar"]);
  });

  it("respells a traded member, weighs its syllables by its rate, and drops a removed row", () => {
    const set = "closed.polar"; // no other set takes a spelling from it
    const [job, form] = Object.entries(membersByJob(base.inventory, set))[0]!;
    const row = base.files.flatMap((f) => f.constructions ?? []).find((r) => r.status === "allowed" && !r.eachMember)!;
    const after = applyCandidate(base, { name: "probe", trade: { [set]: { [job]: `${form}aa` } }, rows: { remove: [row.id] } });
    const next = designCost(after).whole;
    const rate = memberRate(treeRates(), memberKeys().get(set)!.get(job));
    assert.ok(Math.abs(next.terms.speaker - (cost.whole.terms.speaker + 2 * rate)) < 0.01);
    assert.equal(next.parts.rows, cost.whole.parts.rows - 1);
    assert.throws(() => applyCandidate(base, { name: "bad", trade: { "closed.none": {} } }), /no spelling set closed.none/);
    assert.throws(() => applyCandidate(base, { name: "bad", rows: { remove: ["no.such.row"] } }), /no written row/);
  });

  it("holds the engines' whole inventory, and searches and counts every set of it but the form.* parts", () => {
    assert.equal(base.inventory, defaultFormInventory());
    const kept = Object.keys(base.inventory.sets).filter((set) => !searchedSets(base).has(set));
    assert.ok(kept.includes("form.roleLetter") && kept.every((set) => set.startsWith("form.")));
    assert.ok([...namedSets(base).values()].every((sets) => [...sets].every((set) => searchedSets(base).has(set))));
  });

  it("moves with a traded member every set the engines move, for each set the drill reports row-driven", () => {
    const inventory = base.inventory;
    for (const set of rowDrivenSets()) {
      const { trade, moves } = firstSwap(inventory, set);
      const engines = movedSets(inventory, inventoryMovedBy(inventory, new Map([[set, moves]]), "swap"));
      assert.deepEqual(movedSets(inventory, applyCandidate(base, { name: set, trade }).inventory), engines, set);
    }
    const joins = applyCandidate(base, { name: "and and more", trade: { "parser.JOIN_SERIES": { and: "o", rankMore: "a" } } });
    assert.deepEqual([...movedSets(inventory, joins.inventory).keys()].sort(), ["closed.stance", "closed.turn", "overlay.joinRelation", "overlay.listVerb", "parser.JOIN_JOB_STANDALONE", "parser.JOIN_SERIES", "parser.STAND_IN_CONSTRUCTIONS", "parser.TIME_JOINS"], "the act words, the bare restrictors, the list verbs and the join relations on the two series move with them");
  });

  it("moves two traded sets that name one member once, and refuses a trade that spells it two ways", () => {
    // The stand-ins' *that* and *to* are the join series' *and* and *rankMore*.
    const [one = "", other = ""] = formsOfJobs(base.inventory, "parser.JOIN_SERIES", ["and", "rankMore"]);
    const swap = { and: other, rankMore: one };
    const alone = applyCandidate(base, { name: "one", trade: { "parser.JOIN_SERIES": swap } });
    const both = applyCandidate(base, { name: "two", trade: { "parser.JOIN_SERIES": swap, "parser.STAND_IN_CONSTRUCTIONS": { that: other, to: one } } });
    assert.deepEqual(both.inventory.sets, alone.inventory.sets);
    const split = { "parser.JOIN_SERIES": { and: `${one}a` }, "parser.STAND_IN_CONSTRUCTIONS": { that: `${one}e` } };
    assert.throws(() => applyCandidate(base, { name: "split", trade: split }), /candidate split: .*another member of the trade spells it/);
  });

  it("gives the verdict by the first term that differs, never by a sum", () => {
    assert.deepEqual(verdictOf(terms({}), terms({ singability: 99 })), { verdict: "same" });
    assert.deepEqual(verdictOf(terms({}), terms({ rules: 9, speaker: 50 })), { verdict: "improvement", term: "rules", by: -1 });
    assert.deepEqual(verdictOf(terms({}), terms({ exceptions: 11, speaker: 0 })), { verdict: "trade", term: "speaker", by: -10 });
    assert.deepEqual(verdictOf(terms({}), terms({ inventory: 11 })), { verdict: "worse", term: "inventory", by: 1 });
  });

  it("measures a spelling", () => {
    assert.equal(syllables(ab("zazozon")), 3);
    assert.equal(syllables(ab("glonumul")), 3);
    assert.equal(syllables("xl"), 1);
    assert.ok(oneApart(ab("al"), ab("ol")));
    assert.ok(oneApart(ab("al"), ab("ael")));
    assert.ok(oneApart("tha", "a"));
    assert.ok(!oneApart("tha", "zua"));
    assert.ok(!oneApart(ab("al"), ab("al")));
    assert.ok(!oneApart(ab("al"), ab("um")));
    assert.equal(clusters(ab("glonumul")), 1);
    assert.equal(clusters("thala"), 0);
  });
});
