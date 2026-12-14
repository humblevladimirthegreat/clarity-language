import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { noChannel, question, thinEvidence } from "./check-evidence.js";
import { readSpec } from "./file.js";
import { specRecords } from "./ir.js";
import type { Check, Finding } from "./types.js";

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();

/** The check's findings on the fixture `check-evidence-<name>.spec.ab`. */
async function run(check: Check, name: string): Promise<Finding[]> {
  const spec = readSpec(join(here, "fixtures", `check-evidence-${name}.spec.ab`), tables);
  assert.deepEqual(spec.rejected, [], "the fixture's log takes every sentence");
  return check(spec, specRecords(spec));
}

describe("question", () => {
  it("fails each question and each `thomal`, never a statement or `thomam`", async () => {
    const findings = await run(question, "question");
    assert.deepEqual(
      findings.map((f) => [f.ids, f.level]),
      [
        [["q1"], "fail"],
        [["q2"], "fail"],
      ],
    );
    assert.ok(findings.every((f) => f.check === "question" && /question/.test(f.message)));
  });
});

describe("thinEvidence", () => {
  it("warns on a closed universal backed only by `-r`, never one with none, a strong one, or an open universal", async () => {
    const findings = await run(thinEvidence, "thin");
    assert.deepEqual(
      findings.map((f) => [f.ids, f.level]),
      [
        [["t1"], "warn"],
        [["t2"], "warn"],
      ],
    );
    assert.ok(findings.every((f) => f.check === "thinEvidence"));
  });
});

describe("noChannel", () => {
  it("warns on a fact with no channel, never one with a channel, a question or a task", async () => {
    const findings = await run(noChannel, "channel");
    assert.deepEqual(
      findings.map((f) => [f.ids, f.level]),
      [[["c1"], "warn"]],
    );
    assert.ok(findings.every((f) => f.check === "noChannel"));
  });
});
