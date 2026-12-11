import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { DONE_STORIES_DIR, EPICS_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, epicFile, epicFiles, epicPath, findEpic, formatPhase, isEditorNote, isNoLinkPath, phaseName, PLANS_ACTIVE_DIR, PLANS_READY_DIR, planFile, runBranch, storyId, RUN_STATE_DIR, runLogFile, runRecordFile, runStateDir, STORIES_DIR, STORY_DIRS, storyDir, storyFile, storyStateFile } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { type MainCheckout, runCheckout } from "./checkouts.ts";

let root: MainCheckout;

function checkout(files: string[]): MainCheckout {
  root = tempCheckout("plan-paths-");
  for (const rel of files) {
    mkdirSync(join(root, rel, ".."), { recursive: true });
    writeFileSync(join(root, rel), "x\n");
  }
  return root;
}

describe("plan-paths", () => {
  afterEach(() => {
    if (root) rmSync(root, { recursive: true, force: true });
  });

  it("finds a handoff in the active folder only, with or without .md", () => {
    const r = checkout([`${PLANS_ACTIVE_DIR}/a.md`, `${PLANS_READY_DIR}/b.md`]);
    assert.equal(planFile(r, "a"), join(r, PLANS_ACTIVE_DIR, "a.md"));
    assert.equal(planFile(r, "a.md"), join(r, PLANS_ACTIVE_DIR, "a.md"));
    assert.equal(planFile(r, "b"), null, "plans/ready/ is never read");
  });

  it("finds an epic in the one folder only, never in the old ones", () => {
    const r = checkout([`${EPICS_DIR}/d.md`, `${EPICS_READY_DIR}/e.md`, `${EPICS_REFINING_DIR}/f.md`]);
    assert.equal(findEpic(r, epicFile("d")), join(r, EPICS_DIR, "d.md"));
    assert.equal(findEpic(r, epicFile("e")), null);
    assert.equal(findEpic(r, epicFile("f.md")), null);
    assert.equal(epicPath(r, epicFile("g")), join(r, EPICS_DIR, "g.md"));
    assert.deepEqual(epicFiles(r), [{ name: "d.md", rel: `${EPICS_DIR}/d.md` }]);
  });

  it("makes each name once: story ids, epic files, run branches and phases", () => {
    assert.equal(storyId("a-b"), "a-b");
    assert.throws(() => storyId("a.md"), /no `\.md`/);
    assert.throws(() => storyId("a/b"), /not a story id/);
    assert.throws(() => storyId(""), /not a story id/);
    assert.equal(epicFile("e"), "e.md");
    assert.equal(epicFile("e.md"), "e.md");
    assert.throws(() => epicFile("x/e.md"), /not an? epic file/);
    assert.equal(runBranch("a-b"), "run/a-b");
    assert.deepEqual([phaseName("2"), phaseName("P2"), phaseName(3), phaseName("2a")], ["2", "2", "3", "2a"]);
    assert.throws(() => phaseName("two"), /not a phase name/);
    assert.equal(formatPhase(phaseName("P2")), "P2");
  });

  it("names story and story state files", () => {
    assert.equal(storyFile(runCheckout("/r"), "s"), join("/r", STORIES_DIR, "s.md"));
    assert.equal(storyStateFile(runCheckout("/r"), "s"), join("/r", STORIES_DIR, "s.state.json"));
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
    assert.equal(runStateDir(runCheckout("/r"), "x.md"), join("/r", RUN_STATE_DIR, "x"));
  });

  it("names a story's record and log files in its run-state folder", () => {
    assert.equal(RUN_STATE_DIR, "docs/plans/run-state");
    assert.equal(runRecordFile(runCheckout("/r"), "s"), join("/r", RUN_STATE_DIR, "s", "record.json"));
    assert.equal(runLogFile(runCheckout("/r"), "s"), join("/r", RUN_STATE_DIR, "s", "cloud.log"));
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
