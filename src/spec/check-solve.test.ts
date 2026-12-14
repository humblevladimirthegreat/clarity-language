import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { clash, left, tension } from "./check-solve.js";
import { readSpec } from "./file.js";
import type { Finding, SpecFile } from "./types.js";

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();
const fixture = (name: string): SpecFile => readSpec(join(here, "fixtures", `check-solve-${name}.spec.ab`), tables);
/** The checks read only the log: no record is needed. */
const run = async (check: typeof clash, spec: SpecFile): Promise<Finding[]> => check(spec, []);
const brief = (found: Finding[]): [Finding["level"], string[]][] => found.map((f) => [f.level, f.ids]);

describe("clash", () => {
  it("fails a universal ban against one stated instance, naming every sentence, with the set to give up as a note", async () => {
    const found = await run(clash, fixture("clash"));
    assert.deepEqual(brief(found), [
      ["fail", ["c1", "c2", "c3"]],
      ["note", ["c3"]],
      ["note", ["c1"]],
    ]);
    assert.equal(found[0]!.message, "These cannot all hold: c1, c2, c3.");
    assert.equal(found[1]!.message, "Giving up c3 resolves every clash.");
    // The universal's own act is beyond the solver: its say words are never ranked, and the check says so.
    assert.equal(found[2]!.message, "The solver cannot rank the say words on this act: it leaves `slot:adj`.");
  });

  it("fails two say words that no test orders", async () => {
    const found = await run(clash, fixture("unsettled"));
    assert.deepEqual(brief(found), [["fail", ["u1", "u2"]]]);
    assert.match(found[0]!.message, /No test orders.*u1 \(requires\), u2 \(forbids\)/);
  });

  it("finds nothing in a rule and a stakeholder that disagree: that is a tension", async () => {
    assert.deepEqual(await run(clash, fixture("tension")), []);
  });
});

describe("tension", () => {
  it("warns of a rule over a stakeholder, naming the say word that holds and the test", async () => {
    const found = await run(tension, fixture("tension"));
    assert.deepEqual(brief(found), [["warn", ["s1", "s2"]]]);
    assert.match(found[0]!.message, /^s1 \(requires\) holds over s2 \(forbids\), by the test `rule-over-person`/);
  });

  it("warns of a say word a later one withdrew", async () => {
    const found = await run(tension, fixture("clash"));
    assert.deepEqual(brief(found), [["warn", ["c1", "c3"]]]);
    assert.match(found[0]!.message, /^c3 \(requires\) holds over c1 \(forbids\), by the test `withdrawn`/);
  });

  it("finds nothing when the say words hold side by side", async () => {
    assert.deepEqual(await run(tension, fixture("unsettled")), []);
  });
});

describe("left", () => {
  it("notes each sentence the solver leaves: it cannot tell", async () => {
    const found = await run(left, fixture("left"));
    assert.deepEqual(brief(found), [["note", ["l2"]]]);
    assert.match(found[0]!.message, /^Cannot tell what l2 adds: the solver has no row for `overlay\.anam\.th`/);
  });

  it("notes nothing when the solver reads every sentence", async () => {
    assert.deepEqual(await run(left, fixture("clash")), []);
  });
});
