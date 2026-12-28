import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { resultIssues } from "../../runner/src/lib/phase-gate.ts";
import { readCheckResult } from "../../runner/src/lib/project-checks.ts";
import { keyFiles, verifyErrors, type VerifyResult, writeVerifyResult } from "./verify-result.ts";

const HANDOFF = "## Closed files\n\n- `scripts/a.ts`\n\n## Clusters left\n\n1. C2: `scripts/c.ts`\n";

/** What the gate makes of the errors of a failed verify, written and read back. */
function gated(result: VerifyResult): { issues: string[]; held: number } {
  const root = mkdtempSync(join(tmpdir(), "verify-result-"));
  try {
    const file = join(root, "state", "result.json");
    writeVerifyResult(file, result);
    return resultIssues("verify", readCheckResult(file)!, HANDOFF, false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

describe("verify's result", () => {
  it("names a key's files: its context when that is a path, then each place it was printed for", () => {
    assert.deepEqual(keyFiles("tsc | scripts/a.ts | TS2322: a type error", ["scripts/a.ts(12,3)", "scripts/c.ts:3", "scripts/d.ts:3:9"]), ["scripts/a.ts", "scripts/c.ts", "scripts/d.ts"]);
    assert.deepEqual(keyFiles("lint ageben | Learning order", []), []);
  });

  it("lets the gate decide: a closed file's error and one naming no file fail it, a later cluster's is held, and a test is left to npm test", () => {
    const places = new Map([["lint x | a rule", ["scripts/a.ts:3"]]]);
    assert.deepEqual(gated({ errors: verifyErrors(["tsc | scripts/a.ts | bad", "tsc | scripts/c.ts | left", "lint x | a rule", "lint y | no file", "test | a test"], places) }), { issues: ["`verify` has 3 new error(s) in closed files or naming no file: tsc | scripts/a.ts | bad; lint x | a rule; lint y | no file"], held: 1 });
    assert.deepEqual(gated({ errors: verifyErrors(["tsc | scripts/c.ts | left"], new Map()) }), { issues: [], held: 1 });
    assert.deepEqual(gated({ errors: verifyErrors(["test | a test"], new Map()) }), { issues: [], held: 0 });
  });

  it("fails the gate on a changed test with no doc-reads record, whoever owns it, naming the command that records it", () => {
    const { issues, held } = gated({ errors: verifyErrors(["tsc | scripts/c.ts | left"], new Map(), { unrecorded: ["scripts/c.test.ts", "src/d.test.ts"] }) });
    assert.deepEqual(issues, ["`verify` fails: 2 changed test file(s) with no current doc-reads record: scripts/c.test.ts src/d.test.ts; run `npm run test-doc-reads -- --write scripts/c.test.ts src/d.test.ts` and commit the record"]);
    assert.equal(held, 1);
  });

  it("names the jobs a build never reached only when nothing else explains the failure", () => {
    assert.deepEqual(verifyErrors([], new Map(), { missed: ["test", "lint x"] }), [{ message: "did not run: test, lint x" }]);
    assert.equal(verifyErrors(["tsc | scripts/c.ts | left"], new Map(), { missed: ["test"] }).length, 1);
  });
});
