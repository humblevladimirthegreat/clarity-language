import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { treeDesign } from "./cost.js";
import { checkTable, DIMENSION_TABLES, familyDimensions, inferFromJobs } from "./dimensions.js";

const design = treeDesign();

describe("a paradigm's dimensions", () => {
  it("reads a dimension off the jobs a set's members share a suffix in, and names the members that depart", () => {
    const set = new Map([["in", "al"], ["inNamed", "an"], ["at", "el"], ["atNamed", "en"], ["from", "ul"], ["around", "un"], ["amid", "am"]]);
    const [p] = inferFromJobs("fixture", "closed.fixture", set);
    assert.equal(p!.name, "closed.fixture by ending");
    assert.deepEqual(Object.fromEntries(Object.entries(p!.dimensions[1]!.values).map(([k, v]) => [k, v.english])), { l: "plain", n: "named" });
    assert.deepEqual(Object.fromEntries(Object.entries(p!.dimensions[0]!.values).map(([k, v]) => [k, v.job])), { a: "in", e: "at", u: "from" });
    assert.deepEqual(p!.departs, ["closed.fixture.around"]);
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
