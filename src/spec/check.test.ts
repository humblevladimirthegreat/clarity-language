import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it } from "node:test";

import { runChecks } from "./check.js";
import { readSpec } from "./file.js";
import { specRecords } from "./ir.js";
import { warmSolver } from "../interpret/solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const here = dirname(fileURLToPath(import.meta.url));
const spec = readSpec(join(here, "fixtures", "ir.spec.ab"));
const records = specRecords(spec);

describe("runChecks", () => {
  it("runs every check, findings sorted by level, then line, then check order", async () => {
    const { findings, ready } = await runChecks(spec, records);
    assert.deepEqual(
      findings.map((f) => [f.level, f.check, f.ids.join(",")]),
      [
        ["fail", "question", "q1"],
        ["fail", "nameBeforeGlossary", "q1,r1,f1"],
        ["fail", "nameBeforeGlossary", "w1,L45"],
        ["fail", "nameBeforeGlossary", "s1"],
        ["note", "left", "q1"],
        ["note", "left", "n1"],
        ["note", "left", "t1"],
        ["note", "left", "nr1"],
      ],
    );
    assert.equal(ready, false);
  });
});
