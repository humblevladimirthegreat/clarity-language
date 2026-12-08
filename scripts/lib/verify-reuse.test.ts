import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { EPICS_READY_DIR, IDEAS_DIR, PLANS_ACTIVE_DIR, PLANS_ROOT, PLANS_READY_DIR } from "./plan-paths.ts";
import { reuseDecision, type LastFull } from "./verify-reuse.ts";

const record: LastFull = { saved: "2026-12-01T00:00:00.000Z", head: "0123456789abcdef0123456789abcdef01234567", keys: ["tsc | x"] };

describe("reuseDecision", () => {
  it("reuses when only the backlog and plans changed", () => {
    assert.deepEqual(reuseDecision(record, [`${PLANS_ACTIVE_DIR}/plan.md`, `${IDEAS_DIR}/x.md`], [`${PLANS_READY_DIR}/y.md`, `${EPICS_READY_DIR}/e.md`]), { reuse: true });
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
