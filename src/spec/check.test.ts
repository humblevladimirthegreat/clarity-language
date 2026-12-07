import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { CHECKS, LEVELS, runChecks } from "./check.js";
import { readSpec } from "./file.js";

const here = dirname(fileURLToPath(import.meta.url));

describe("runChecks", () => {
  it("runs every check on the lending spec, findings sorted by level then line", async () => {
    const spec = readSpec(join(here, "fixtures", "lending.spec.ab"));
    const { records, findings, ready } = await runChecks(spec);
    assert.equal(records.length, spec.sentences.length);
    const names = new Set(Object.keys(CHECKS));
    for (const f of findings) {
      assert.ok(names.has(f.check), f.check);
      assert.ok(LEVELS.includes(f.level), f.level);
    }
    const levels = findings.map((f) => LEVELS.indexOf(f.level));
    assert.deepEqual(levels, [...levels].sort((a, b) => a - b));
    assert.equal(ready, !findings.some((f) => f.level === "fail"));
  });
});
