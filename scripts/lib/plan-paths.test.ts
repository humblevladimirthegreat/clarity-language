import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { isEditorNote, isNoLinkPath, newPlanFile, PLANS_ACTIVE_DIR, PLANS_READY_DIR, planFile, PROPOSALS_DRAFT_DIR, proposalFile, QUEUES_DIR, queueFile, RUN_STATE_DIR, runStateDir } from "./plan-paths.ts";

let root = "";

function checkout(files: string[]): string {
  root = mkdtempSync(join(tmpdir(), "plan-paths-"));
  for (const rel of files) {
    mkdirSync(join(root, rel, ".."), { recursive: true });
    writeFileSync(join(root, rel), "x\n");
  }
  return root;
}

describe("plan-paths", () => {
  afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
    root = "";
  });

  it("finds a plan in the active folder before the ready one, with or without .md", () => {
    const r = checkout([`${PLANS_READY_DIR}/a.md`, `${PLANS_ACTIVE_DIR}/a.md`, `${PLANS_READY_DIR}/b.md`]);
    assert.equal(planFile(r, "a"), join(r, PLANS_ACTIVE_DIR, "a.md"));
    assert.equal(planFile(r, "b.md"), join(r, PLANS_READY_DIR, "b.md"));
    assert.equal(planFile(r, "c"), null);
    assert.equal(newPlanFile(r, "c"), join(r, PLANS_READY_DIR, "c.md"));
  });

  it("finds a proposal in ready or draft", () => {
    const r = checkout([`${PROPOSALS_DRAFT_DIR}/p.md`]);
    assert.equal(proposalFile(r, "p"), join(r, PROPOSALS_DRAFT_DIR, "p.md"));
    assert.equal(proposalFile(r, "q"), null);
  });

  it("names run state and queue files", () => {
    assert.equal(runStateDir("/r", "x.md"), join("/r", RUN_STATE_DIR, "x"));
    assert.equal(queueFile("/r", "q"), join("/r", QUEUES_DIR, "q.json"));
    assert.equal(queueFile("/r", "q.json"), join("/r", QUEUES_DIR, "q.json"));
  });

  it("classifies editor notes and no-link paths", () => {
    assert.equal(isEditorNote("docs/meta/x.md"), true);
    assert.equal(isEditorNote("docs/proposals/accepted/x.md"), true);
    assert.equal(isEditorNote("docs/plans/active/x.md"), true);
    assert.equal(isEditorNote("docs/grammar/x.md"), false);
    assert.equal(isNoLinkPath("docs/plans"), true);
    assert.equal(isNoLinkPath("docs/proposals/ideas/x.md"), true);
    assert.equal(isNoLinkPath("docs/meta/x.md"), false);
  });
});
