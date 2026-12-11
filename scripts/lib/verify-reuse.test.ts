import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { LINT_JOBS } from "./changed-scope.ts";
import { EPICS_DIR, IDEAS_DIR, PLANS_ACTIVE_DIR, PLANS_ROOT, STORIES_DIR } from "./plan-paths.ts";
import { READER_JOBS, readerPaths, reusedKeys, reuseDecision, unkeyedFailure, type LastFull } from "./verify-reuse.ts";

const record: LastFull = { saved: "2026-12-01T00:00:00.000Z", head: "0123456789abcdef0123456789abcdef01234567", keys: ["tsc | x"] };

describe("reuseDecision", () => {
  it("reuses when only the backlog and plans changed", () => {
    assert.deepEqual(reuseDecision(record, [`${PLANS_ACTIVE_DIR}/plan.md`, `${IDEAS_DIR}/x.md`], [`${PLANS_ACTIVE_DIR}/y.md`, `${EPICS_DIR}/e.md`]), { reuse: true });
  });

  it("reuses when only docs/plans/ changed", () => {
    assert.deepEqual(reuseDecision(record, [`${PLANS_ROOT}active/plan.md`], [`${PLANS_ROOT}run-state/plan/notes.md`]), { reuse: true });
  });

  it("reuses when only tmp/ changed", () => {
    assert.deepEqual(reuseDecision(record, ["tmp/state/notes.json"], ["tmp/scratch/probe.ts"]), { reuse: true });
  });

  it("refuses when a docs/meta/ path changed, naming it", () => {
    const decision = reuseDecision(record, [`${PLANS_ACTIVE_DIR}/plan.md`, "docs/meta/interpreter.md"], []);
    assert.equal(decision.reuse, false);
    assert.match(!decision.reuse ? decision.reason : "", /docs\/meta\/interpreter\.md changed since 0123456789ab/);
  });

  it("refuses when several paths changed, counting the rest", () => {
    const decision = reuseDecision(record, ["docs/meta/interpreter.md", `${PLANS_ACTIVE_DIR}/plan.md`, "src/parser.ts", "scripts/verify.ts"], []);
    assert.equal(decision.reuse, false);
    assert.equal(!decision.reuse ? decision.reason : "", "docs/meta/interpreter.md and 2 more paths changed since 0123456789ab");
  });

  it("refuses when a src/ path is dirty", () => {
    const decision = reuseDecision(record, [], ["src/parser.ts"]);
    assert.equal(decision.reuse, false);
    assert.match(!decision.reuse ? decision.reason : "", /src\/parser\.ts has uncommitted changes/);
  });

  it("refuses when several paths are dirty, counting the rest", () => {
    const decision = reuseDecision(record, [], ["src/parser.ts", "tmp/scratch/probe.ts", "src/lexer.ts"]);
    assert.equal(decision.reuse, false);
    assert.equal(!decision.reuse ? decision.reason : "", "src/parser.ts and 1 more paths have uncommitted changes");
  });

  it("refuses with no record", () => {
    const decision = reuseDecision(undefined, [], []);
    assert.equal(decision.reuse, false);
    assert.match(!decision.reuse ? decision.reason : "", /no record/);
  });

  it("refuses when the recorded commit no longer exists", () => {
    const decision = reuseDecision(record, null, []);
    assert.equal(decision.reuse, false);
    assert.match(!decision.reuse ? decision.reason : "", /no longer exists/);
  });
});

describe("READER_JOBS", () => {
  it("names lint jobs build.mjs runs, under their build labels", () => {
    for (const job of READER_JOBS) assert.ok(LINT_JOBS.some((j) => j.label === job), job);
  });
});

describe("readerPaths", () => {
  it("keeps the backlog and plan paths, sorted and once each, and drops tmp/", () => {
    const story = `${STORIES_DIR}/s.md`;
    assert.deepEqual(readerPaths(["tmp/state/x.json", story, `${PLANS_ACTIVE_DIR}/p.md`, story]), [`${PLANS_ACTIVE_DIR}/p.md`, story].sort());
  });
});

describe("reusedKeys", () => {
  it("takes the reader jobs' keys from the rerun and keeps the record's other keys", () => {
    const old = ["tsc | src/a.ts | x", "lint anchors | docs/backlog/stories/s.md | gone", "lint meta docs | a.md | old", "test | t | y"];
    const rerun = ["lint anchors | docs/backlog/stories/s.md | broken link", "test | u | z"];
    assert.deepEqual(reusedKeys(old, rerun), ["tsc | src/a.ts | x", "test | t | y", "lint anchors | docs/backlog/stories/s.md | broken link", "test | u | z"]);
  });

  it("keeps a key once when the record and the rerun both hold it", () => {
    assert.deepEqual(reusedKeys(["test | t | y"], ["test | t | y"]), ["test | t | y"]);
  });
});

describe("unkeyedFailure", () => {
  it("is true only of a job's catch-all key", () => {
    assert.equal(unkeyedFailure("lint anchors | (failed) | Error: boom"), true);
    assert.equal(unkeyedFailure("lint anchors | docs/x.md | broken link"), false);
  });
});
