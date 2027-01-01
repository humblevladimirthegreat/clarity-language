import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { onEnding } from "../../../src/forms/word-endings.js";
import { ENDING } from "../../../src/grammar/jobs.generated.js";
import { treeDesign } from "./cost.js";
import { fixtureDesign } from "./fixture-design.js";
import { checkTable, departures, DIMENSION_TABLES, familyDimensions, inferFromJobs, ruleVariants } from "./dimensions.js";
import { ab } from "../../../src/ageben-marks.js";

const design = treeDesign();
const [concrete, named] = [onEnding("", ENDING.concrete), onEnding("", ENDING.named)];

describe("a paradigm's dimensions", () => {
  it("reads a dimension off the jobs a set's members share a suffix in, and names the members that depart", () => {
    const set = new Map([["in", ab("al")], ["inNamed", ab("an")], ["at", ab("el")], ["atNamed", ab("en")], ["from", ab("ul")], ["around", ab("un")], ["amid", ab("am")]]);
    const [p] = inferFromJobs("fixture", "closed.fixture", set);
    assert.equal(p!.name, "closed.fixture by ending");
    assert.deepEqual(Object.fromEntries(Object.entries(p!.dimensions[1]!.values).map(([k, v]) => [k, v.english])), { [concrete]: "plain", [named]: "named" });
    assert.deepEqual(Object.fromEntries(Object.entries(p!.dimensions[0]!.values).map(([k, v]) => [k, v.job])), { a: "in", e: "at", u: "from" });
    assert.deepEqual(p!.departs, ["closed.fixture.around"]);
  });

  it("counts departures against the base's paradigm, under the base's rules or one transposition of two keys", () => {
    const base = new Map([["in", ab("al")], ["inNamed", ab("an")], ["at", ab("el")], ["atNamed", ab("en")], ["from", ab("ul")], ["around", ab("un")], ["amid", ab("am")]]);
    const [p] = inferFromJobs("fixture", "closed.fixture", base);
    const count = (byJob: [string, string][]) => departures(p!, fixtureDesign([], { "closed.fixture": Object.fromEntries([...base, ...byJob]) }));
    assert.equal(ruleVariants(p!).length, 1 + 3 + 1);
    assert.deepEqual(count([]).members, ["closed.fixture.around"]);
    assert.deepEqual(count([["in", ab("an")], ["inNamed", ab("al")]]).members, ["closed.fixture.in", "closed.fixture.inNamed", "closed.fixture.around"]);
    const swapped = count([["in", ab("an")], ["inNamed", ab("al")], ["at", ab("en")], ["atNamed", ab("el")], ["from", ab("un")], ["around", ab("ul")]]);
    assert.deepEqual(swapped.members, ["closed.fixture.around"]);
    assert.deepEqual(swapped.variant.swap, { dimension: 1, keys: [concrete, named].sort() });
  });

  it("finds the tree's own rules the best description of each paradigm", () => {
    for (const f of familyDimensions(design)) for (const p of f.paradigms) assert.deepEqual(departures(p, design).members.sort(), [...p.departs].sort(), `${f.family} ${p.name}`);
  });

  it("holds each literal table to its family's sets and accept witnesses", () => {
    for (const [family, tables] of Object.entries(DIMENSION_TABLES)) for (const t of tables) assert.deepEqual(checkTable(design, family, t), [], `${family} ${t.paradigm}`);
    const bad = { paradigm: "bad", sets: ["closed.pronoun", "closed.turn"], dimensions: [{ name: "set", exponents: ["ending" as const], values: { q: "none" } }] };
    assert.deepEqual(checkTable(design, "plurality", bad), [
      "plurality bad: closed.turn is no set of the family's rows",
      "plurality bad: set `q` is spelled by no member in an accept witness of the family's rows",
    ]);
  });

  it("states each family's dimensions, or names it not searchable", () => {
    const fams = new Map(familyDimensions(design).map((f) => [f.family, f]));
    for (const f of fams.values()) assert.ok(f.paradigms.length > 0 !== (f.notSearchable !== undefined), f.family);
    assert.ok(fams.get("knowing")!.paradigms.some((p) => p.name === "overlay.evidential by ending"));
    assert.ok(fams.get("plurality")!.paradigms.some((p) => p.source === "table"));
    assert.match(fams.get("compounds")!.notSearchable!, /no inventory set/);
  });
});
