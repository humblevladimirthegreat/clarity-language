import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { reloadDecision, runnerCode, skipLine, staleLine } from "./run-queue-reload.ts";

describe("run-queue reload", () => {
  it("lists the runner's code as the closure of its relative imports", () => {
    const code = runnerCode(REPO_ROOT);
    for (const file of ["scripts/run-queue.ts", "scripts/lib/runner-lock.ts", "scripts/lib/run-queue-reload.ts", "src/repo-paths.ts"]) assert.ok(code.includes(file), file);
    assert.ok(code.every((f) => !f.startsWith("node:") && !f.includes("node_modules") && existsSync(join(REPO_ROOT, f))), "no node: module or package");
    assert.deepEqual(code, [...code].sort());
  });

  it("reloads only on the story flag, never on a code change alone, naming the runner files the merge changed", () => {
    const code = new Set(["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "f.ts", "g.ts"]);
    const changed = ["docs/x.md", "b.ts", "a.ts"];
    assert.deepEqual(reloadDecision(false, ["docs/x.md"], code), { reason: null, skipped: [] });
    assert.deepEqual(reloadDecision(true, ["docs/x.md"], code), { reason: "story flag", skipped: [] });
    assert.deepEqual(reloadDecision(true, [], code), { reason: "story flag", skipped: [] });
    assert.deepEqual(reloadDecision(false, changed, code), { reason: null, skipped: ["a.ts", "b.ts"] });
    assert.deepEqual(reloadDecision(true, changed, code), { reason: "story flag; the merge changed a.ts, b.ts", skipped: [] });
    assert.deepEqual(reloadDecision(true, ["g.ts", "f.ts", "e.ts", "d.ts", "c.ts", "b.ts", "a.ts"], code), {
      reason: "story flag; the merge changed a.ts, b.ts, c.ts, d.ts, e.ts, and 2 more",
      skipped: [],
    });
  });

  it("words the skip line and the stale-code note with five files named and the rest counted", () => {
    const files = ["a.ts", "b.ts", "c.ts", "d.ts", "e.ts", "f.ts", "g.ts"];
    assert.equal(
      skipLine("s1", files),
      "run-queue: s1 changed the runner's code (a.ts, b.ts, c.ts, d.ts, e.ts, and 2 more); no reload without the story's reload flag, so the runner goes on with its launch code until a reload (--reload or the runner UI)",
    );
    assert.equal(staleLine("s1", files), "runner code changed since launch (by s1: a.ts, b.ts, c.ts, d.ts, e.ts, and 2 more); reload to pick it up");
  });
});
