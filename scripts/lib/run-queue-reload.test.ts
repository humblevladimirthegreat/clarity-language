import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { reloadDecision, reloadReason, runnerCode, skipLine, staleLine } from "./run-queue-reload.ts";

describe("run-queue reload", () => {
  it("lists the runner's code as the closure of its relative imports", () => {
    const code = runnerCode(REPO_ROOT);
    for (const file of ["scripts/run-queue.ts", "scripts/lib/runner-lock.ts", "scripts/lib/run-queue-reload.ts", "src/repo-paths.ts"]) assert.ok(code.includes(file), file);
    assert.ok(code.every((f) => !f.startsWith("node:") && !f.includes("node_modules") && existsSync(join(REPO_ROOT, f))), "no node: module or package");
    assert.deepEqual(code, [...code].sort());
  });

  it("gives the story flag and the runner files a merge changed, five named and the rest counted", () => {
    const code = new Set(["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "f.ts", "g.ts"]);
    assert.equal(reloadReason(true, [], code), "story flag");
    assert.equal(reloadReason(false, ["docs/x.md", "b.ts"], code), "the merge changed b.ts");
    assert.equal(reloadReason(false, ["g.ts", "f.ts", "e.ts", "d.ts", "c.ts", "b.ts", "a.ts"], code), "the merge changed a.ts, b.ts, c.ts, d.ts, e.ts, and 2 more");
    assert.equal(reloadReason(true, ["a.ts"], code), "story flag; the merge changed a.ts");
    assert.equal(reloadReason(false, ["docs/x.md"], code), null);
  });

  it("reloads on a code change only at parallel 1, and on the story flag at any parallel", () => {
    const code = new Set(["a.ts", "b.ts"]);
    const changed = ["docs/x.md", "b.ts", "a.ts"];
    assert.deepEqual(reloadDecision(false, ["docs/x.md"], code, 1), { reason: null, skipped: [] });
    assert.deepEqual(reloadDecision(false, ["docs/x.md"], code, 3), { reason: null, skipped: [] });
    assert.deepEqual(reloadDecision(true, ["docs/x.md"], code, 1), { reason: "story flag", skipped: [] });
    assert.deepEqual(reloadDecision(true, ["docs/x.md"], code, 3), { reason: "story flag", skipped: [] });
    assert.deepEqual(reloadDecision(false, changed, code, 1), { reason: "the merge changed a.ts, b.ts", skipped: [] });
    assert.deepEqual(reloadDecision(false, changed, code, 3), { reason: null, skipped: ["a.ts", "b.ts"] });
    assert.deepEqual(reloadDecision(true, changed, code, 1), { reason: "story flag; the merge changed a.ts, b.ts", skipped: [] });
    assert.deepEqual(reloadDecision(true, changed, code, 3), { reason: "story flag; the merge changed a.ts, b.ts", skipped: [] });
  });

  it("words the skip line and the stale-code note with five files named and the rest counted", () => {
    const files = ["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "f.ts", "g.ts"];
    assert.equal(
      skipLine("s1", files, 3),
      "run-queue: s1 changed the runner's code (a.ts, b.ts, c.ts, d.ts, e.ts, and 2 more); no reload at parallel 3, so the runner goes on with its launch code until a reload (--reload or the runner UI)",
    );
    assert.equal(staleLine("s1", files), "runner code changed since launch (by s1: a.ts, b.ts, c.ts, d.ts, e.ts, and 2 more); reload to pick it up");
  });
});
