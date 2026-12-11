import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { DONE_STORIES_DIR, EPIC_DIRS, EPICS_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, epicFile, epicFiles, epicPaths, isEditorNote, isNoLinkPath, newEpicFile, newPlanFile, PLANS_ACTIVE_DIR, PLANS_READY_DIR, planFile, RUN_STATE_DIR, runLogFile, runRecordFile, runStateDir, STORIES_DIR, STORY_DIRS, storyDir, storyFile, storyStateFile } from "./plan-paths.ts";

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

  it("finds an epic in the one folder before the old ones, with or without .md", () => {
    const r = checkout([`${EPICS_DIR}/d.md`, `${EPICS_READY_DIR}/d.md`, `${EPICS_READY_DIR}/e.md`, `${EPICS_REFINING_DIR}/e.md`, `${EPICS_REFINING_DIR}/f.md`]);
    assert.deepEqual([...EPIC_DIRS], [EPICS_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR]);
    assert.equal(epicFile(r, "d"), join(r, EPICS_DIR, "d.md"));
    assert.equal(epicFile(r, "e"), join(r, EPICS_READY_DIR, "e.md"));
    assert.equal(epicFile(r, "f.md"), join(r, EPICS_REFINING_DIR, "f.md"));
    assert.equal(epicFile(r, "g"), null);
    assert.equal(newEpicFile(r, "g"), join(r, EPICS_DIR, "g.md"));
    assert.deepEqual(epicPaths(r, "g.md"), [join(r, EPICS_DIR, "g.md"), join(r, EPICS_READY_DIR, "g.md"), join(r, EPICS_REFINING_DIR, "g.md")]);
    assert.deepEqual(epicFiles(r), [
      { name: "d.md", rel: `${EPICS_DIR}/d.md` },
      { name: "e.md", rel: `${EPICS_READY_DIR}/e.md` },
      { name: "f.md", rel: `${EPICS_REFINING_DIR}/f.md` },
    ]);
  });

  it("names story and story state files", () => {
    assert.equal(storyFile("/r", "s"), join("/r", STORIES_DIR, "s.md"));
    assert.equal(storyStateFile("/r", "s"), join("/r", STORIES_DIR, "s.state.json"));
    assert.equal(STORIES_DIR, "docs/backlog/stories");
    assert.equal(DONE_STORIES_DIR, "docs/backlog/done");
    assert.deepEqual([storyDir(true), storyDir(false)], [DONE_STORIES_DIR, STORIES_DIR]);
  });

  it("finds a story file open first, then done, with its state file beside it", () => {
    const r = checkout([`${STORIES_DIR}/a.md`, `${DONE_STORIES_DIR}/a.md`, `${DONE_STORIES_DIR}/b.md`]);
    assert.deepEqual([...STORY_DIRS], [STORIES_DIR, DONE_STORIES_DIR]);
    assert.equal(storyFile(r, "a"), join(r, STORIES_DIR, "a.md"));
    assert.equal(storyFile(r, "b"), join(r, DONE_STORIES_DIR, "b.md"));
    assert.equal(storyStateFile(r, "b"), join(r, DONE_STORIES_DIR, "b.state.json"));
    assert.equal(storyFile(r, "c"), join(r, STORIES_DIR, "c.md"));
  });

  it("names run state", () => {
    assert.equal(runStateDir("/r", "x.md"), join("/r", RUN_STATE_DIR, "x"));
  });

  it("names a story's record and log files in its run-state folder", () => {
    assert.equal(RUN_STATE_DIR, "docs/plans/run-state");
    assert.equal(runRecordFile("/r", "s"), join("/r", RUN_STATE_DIR, "s", "record.json"));
    assert.equal(runLogFile("/r", "s"), join("/r", RUN_STATE_DIR, "s", "cloud.log"));
  });

  it("classifies editor notes and no-link paths", () => {
    assert.equal(isEditorNote("docs/meta/x.md"), true);
    assert.equal(isEditorNote("docs/backlog/epics/ready/x.md"), true);
    assert.equal(isEditorNote("docs/proposals/accepted/x.md"), false);
    assert.equal(isEditorNote("docs/plans/active/x.md"), true);
    assert.equal(isEditorNote("docs/grammar/x.md"), false);
    assert.equal(isNoLinkPath("docs/plans"), true);
    assert.equal(isNoLinkPath("docs/backlog/ideas/x.md"), true);
    assert.equal(isNoLinkPath("docs/backlog"), true);
    assert.equal(isNoLinkPath("docs/meta/x.md"), false);
  });
});
