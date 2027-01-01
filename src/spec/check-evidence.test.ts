import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { noChannel, question, thinEvidence } from "./check-evidence.js";
import { readSpec } from "./file.js";
import { specRecords } from "./ir.js";
import type { Check, Finding } from "./types.js";
import { ab } from "../ageben-marks.js";

const here = dirname(fileURLToPath(import.meta.url));
const tables = loadDefaultTables();

/** The check's findings on the fixture `check-evidence-<name>.spec.ab`. */
async function run(check: Check, name: string): Promise<Finding[]> {
  const spec = readSpec(join(here, "fixtures", `check-evidence-${name}.spec.ab`), tables);
  assert.deepEqual(spec.rejected, [], "the fixture's log takes every sentence");
  return check(spec, specRecords(spec));
}

const finding = (check: Finding["check"], level: Finding["level"], id: string, message: string): Finding => ({ check, level, ids: [id], message });

describe("question", () => {
  it(ab("fails each question and each `thomal`, never a statement or `thomam`"), async () => {
    const answer = "answer it before the spec is ready to implement";
    assert.deepEqual(await run(question, "question"), [
      finding("question", "fail", "q1", ab(`q1 is a question, not a statement: \`yel dar zahelan vayebel.\` (What does Ahelan see?); ${answer}`, "Ahelan")),
      finding("question", "fail", "q2", ab(`q2 is a question, not a statement: \`zahelan vowurol thomal.\` (Ahelan may walk; I will find out.); ${answer}`, "Ahelan")),
    ]);
  });
});

describe("thinEvidence", () => {
  it(ab("warns on a closed universal backed only by `-r`, never one with none, a strong one, or an open universal", "-r"), async () => {
    const weak = ab("allows no exceptions on weak (`-r`) evidence only", "-r");
    const fix = ab("give stronger evidence or leave exceptions open (`-m`)", "-m");
    assert.deepEqual(await run(thinEvidence, "thin"), [
      finding("thinEvidence", "warn", "t1", ab(`t1 ${weak}: \`thubor zazozon hual vowurol.\` (Azozon always walks, as far as I can tell from a pattern.); ${fix}`, "Azozon")),
      finding("thinEvidence", "warn", "t2", ab(`t2 ${weak}: \`zual gogozel zwal vezuvel hual thubor.\` (Every cat always sleeps, from a weak pattern.); ${fix}`)),
    ]);
  });
});

describe("noChannel", () => {
  it("warns on a fact with no channel, never one with a channel, a question or a task", async () => {
    assert.deepEqual(await run(noChannel, "channel"), [
      finding("noChannel", "warn", "c1", ab("c1 states a fact with no evidence channel: `zahelan vowurol.` (Ahelan walks.); say how it is known", "Ahelan")),
    ]);
  });
});
