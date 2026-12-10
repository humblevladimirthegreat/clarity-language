import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import { OWN_STORE_VERSION, STORE_VERSION_FILE, clearOwedReloads, owedReload, owedReloads, reloadDecision, runnerCode, skipLine, staleLine, storeVersionOf } from "./run-queue-reload.ts";
import { putRun, world } from "./run-queue-world.ts";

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

  it("reloads on a store version above the runner's own, with and without the story flag", () => {
    const code = new Set(["a.ts", "b.ts"]);
    const changed = ["docs/x.md", "b.ts", "a.ts"];
    const raised = { own: 1, merged: 2 };
    assert.deepEqual(reloadDecision(false, [], code, raised), { reason: "store version 2 above the runner's 1", skipped: [] });
    assert.deepEqual(reloadDecision(false, changed, code, raised), { reason: "store version 2 above the runner's 1; the merge changed a.ts, b.ts", skipped: [] });
    assert.deepEqual(reloadDecision(true, [], code, raised), { reason: "story flag; store version 2 above the runner's 1", skipped: [] });
    assert.deepEqual(reloadDecision(true, changed, code, raised), {
      reason: "story flag; store version 2 above the runner's 1; the merge changed a.ts, b.ts",
      skipped: [],
    });
  });

  it("does not reload on an equal or a lower store version, or on one it could not read", () => {
    const code = new Set(["a.ts", "b.ts"]);
    const changed = ["b.ts", "a.ts"];
    for (const store of [{ own: 2, merged: 2 }, { own: 2, merged: 1 }, null]) {
      assert.deepEqual(reloadDecision(false, changed, code, store), { reason: null, skipped: ["a.ts", "b.ts"] });
      assert.deepEqual(reloadDecision(true, changed, code, store), { reason: "story flag; the merge changed a.ts, b.ts", skipped: [] });
    }
  });

  it("reads the store version from the version file's text, and its own at load", () => {
    assert.equal(storeVersionOf('{ "version": 3 }\n'), 3);
    for (const text of ["", "not json", "null", "{}", '{ "version": "3" }', '{ "version": 1.5 }', '{ "version": 0 }']) assert.equal(storeVersionOf(text), null, text);
    assert.ok(existsSync(join(REPO_ROOT, STORE_VERSION_FILE)), STORE_VERSION_FILE);
    assert.ok(OWN_STORE_VERSION !== null && OWN_STORE_VERSION > 0);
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

describe("a reload owed in the records", () => {
  it("lists the stories that owe one, earliest first, and clears each as the runner", () => {
    const w = world(["alpha", "beta", "gamma"]);
    assert.deepEqual(owedReloads(w.root), []);
    assert.equal(owedReload(w.root), null);
    putRun(w.root, "alpha", { status: "done", reloadOwed: { why: "story flag", at: "2026-01-02T00:00:00.000Z" } });
    putRun(w.root, "beta", { status: "finishing", reloadOwed: { why: "store version 3 above the runner's 2", at: "2026-01-01T00:00:00.000Z" } });
    putRun(w.root, "gamma", { status: "done" });
    assert.deepEqual(owedReloads(w.root), [
      { id: "beta", reason: "store version 3 above the runner's 2" },
      { id: "alpha", reason: "story flag" },
    ]);
    assert.deepEqual(owedReload(w.root), { id: "beta", reason: "store version 3 above the runner's 2" });
    assert.deepEqual(clearOwedReloads(w.root, "runner"), ["beta", "alpha"]);
    assert.deepEqual(owedReloads(w.root), []);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(w.story("beta").status, "finishing");
    assert.deepEqual(clearOwedReloads(w.root, "runner"), [], "nothing is left to clear");
  });
});
