import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { reloadReason, runnerCode } from "./run-queue-reload.ts";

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
});
