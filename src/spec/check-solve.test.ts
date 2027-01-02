import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { clash, left, tension } from "./check-solve.js";
import { parseSpec, readSpec } from "./file.js";
import type { Finding, SpecFile } from "./types.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();
const fixture = (name: string): SpecFile => readSpec(join(here, "fixtures", `check-solve-${name}.spec.ab`), tables);
/** The checks read only the log: no record is needed. */
const run = async (check: typeof clash, spec: SpecFile): Promise<Finding[]> => check(spec, []);
const brief = (found: Finding[]): [Finding["level"], string[], string][] => found.map((f) => [f.level, f.ids, f.message]);

describe("clash", () => {
  it("fails a universal ban against one stated instance, naming every sentence, with the set to give up as a note", async () => {
    assert.deepEqual(brief(await run(clash, fixture("clash"))), [
      ["fail", ["c1", "c2", "c3"], "These cannot all hold: c1, c2, c3."],
      ["note", ["c3"], "Giving up c3 resolves every clash."],
      // The universal's own act is beyond the solver: its say words are never ranked, and the check says so.
      ["note", ["c1"], "The solver cannot rank the say words on this act: it leaves `slot:adj`."],
    ]);
  });

  it("fails two say words that no test orders", async () => {
    assert.deepEqual(brief(await run(clash, fixture("unsettled"))), [
      ["fail", ["u1", "u2"], "No test orders the say words on one act: u1 (requires), u2 (forbids)."],
    ]);
  });

  it("finds nothing in a rule and a stakeholder that disagree: that is a tension", async () => {
    assert.deepEqual(await run(clash, fixture("tension")), []);
  });
});

describe("tension", () => {
  it("warns of a rule over a stakeholder, naming the say word that holds and the test", async () => {
    assert.deepEqual(brief(await run(tension, fixture("tension"))), [
      ["warn", ["s1", "s2"], "s1 (requires) holds over s2 (forbids), by the test `rule-over-person`: the rules beat a person."],
    ]);
  });

  it("warns of a say word a later one withdrew", async () => {
    assert.deepEqual(brief(await run(tension, fixture("clash"))), [
      ["warn", ["c1", "c3"], "c3 (requires) holds over c1 (forbids), by the test `withdrawn`: a later say word withdrew it."],
    ]);
  });

  it("finds nothing when the say words hold side by side", async () => {
    assert.deepEqual(await run(tension, fixture("unsettled")), []);
  });
});

describe("left", () => {
  it("notes each sentence the solver leaves (it cannot tell), never one it reads", async () => {
    assert.deepEqual(brief(await run(left, fixture("left"))), [
      ["note", ["l2"], "Cannot tell what l2 adds: the solver has no row for `overlay.deduced.stance` (`overlay:evidential:stance`)."],
    ]);
  });

  it("names the part the solver's rows leave unused", async () => {
    // u1 says two things at once of two people, which no row reads.
    const spec = parseSpec(ab("zazozon welazem gelazem.\n@ u1\nzazozon zalazun zal guzemel gelazem gal.\n"), "x.ab", tables);
    assert.deepEqual(
      brief(await run(left, spec)).filter(([, ids]) => ids[0] === "u1"),
      [["note", ["u1"], 'Cannot tell what u1 adds: the rows for `shared:distribute` leave `link shared:distribute "zal"`, `shared slot:adj "guzemel"` unused.']],
    );
  });
});
