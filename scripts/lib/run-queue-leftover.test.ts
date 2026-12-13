import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { replayAsync } from "./git-replay.ts";
import { ENTRY, REMOVED, SCENES } from "./git-scenes/run-queue-leftover.ts";
import { AGENT_DECISIONS_FILE, DONE_STORIES_DIR, EPICS_DIR, PLANS_ACTIVE_DIR, planFile, RUN_STATE_DIR, runStateDir, storyId } from "./plan-paths.ts";
import { handoffWith, putStory, storyOf, world, type World } from "./run-queue-world.ts";

const LOG = "run-queue: alpha phase 2 was the last, but the plan was left in the tree; the runner removed it";
const EPIC = `${EPICS_DIR}/alpha-epic.md`;
/** The paths the removal commit takes besides the epic or the audit log: the handoff and its run-state folder. */
const LEFT = [`${PLANS_ACTIVE_DIR}/alpha.md`, `${RUN_STATE_DIR}/alpha`];

/**
 * Whether `alpha` went on to its merge: the store's log holds its *finishing*, its run branch holds the done step's
 * commit, and main took the branch in one merge, with no commit of its own.
 */
const merged = (on: World): boolean =>
  on.store.events({ kind: "story", id: storyId("alpha") }).some((e) => e.command.kind === "finishing") &&
  on.commits.includes(`alpha: done, its story file moved to ${DONE_STORIES_DIR}/`) &&
  on.mainGit.some((a) => a[0] === "merge" && a[1] === "--no-ff" && a[a.length - 1] === "run/alpha") &&
  !on.mainGit.some((a) => a[0] === "commit");

describe("run-queue: a handoff its last phase left in the tree", () => {
  it("removes the handoff and its run-state folder in one commit, with the landed clause on its epic's Status line, then merges", async () => {
    const { result: r } = await replayAsync(SCENES, "landed");
    assert.deepEqual(r.codes, [0]);
    assert.equal(r.w.story("alpha").stop, undefined);
    assert.deepEqual(r.paths, [...LEFT, EPIC]);
    assert.deepEqual(r.committed, { [EPIC]: "# Epic\n\n**Status:** READY, 2026-12-01. Plan `alpha.md` landed 2026-12-05.\n**Priority:** 1\n\n## Problem\n" });
    assert.ok(r.w.lines.includes(LOG));
    assert.ok(!r.w.lines.some((l) => l.includes("no landed clause")));
    assert.ok(merged(r.w));
  });

  it("removes it on a resume after a stop that came after the last phase's DONE report", async () => {
    const { result: r } = await replayAsync(SCENES, "refusedOnce");
    assert.deepEqual(r.codes, [3, 0]);
    assert.ok(r.w.lines.includes("run-queue: STOPPED at alpha (running): git rm of the plan its last phase left behind refused: error: the following file has local modifications:\n    docs/plans/active/alpha.md\n(use --cached to keep the file, or -f to force removal)"), r.w.lines.join("\n"));
    assert.equal(r.w.story("alpha").stop, undefined);
    assert.deepEqual(r.w.phases, ["alpha:1", "alpha:2"]);
    assert.deepEqual(r.paths, [...LEFT, EPIC]);
    assert.ok(merged(r.w));
  });

  it("moves the handoff's Decided by agent entries to its epic's Status line, in the same commit", async () => {
    const { result: r } = await replayAsync(SCENES, "decided");
    assert.deepEqual(r.committed, { [EPIC]: `# Epic\n\n**Status:** READY, 2026-12-01. Plan \`alpha.md\` landed 2026-12-05.\n${ENTRY}\n**Priority:** 1\n\n## Problem\n` });
  });

  it("keeps an in-page link of a moved Decided by agent entry pointing into the plan, not the epic", async () => {
    const { result: r } = await replayAsync(SCENES, "linked");
    assert.deepEqual(r.committed, { [EPIC]: "# Epic\n\n**Status:** READY, 2026-12-01. Plan `alpha.md` landed 2026-12-05.\n*Decided by agent* (`alpha.md`): 2026-12-02, a choice, see the map (`alpha.md#work-map`) (high, not flagged, `abc123`).\n\n## Problem\n" });
  });

  it("moves a lone story's handoff's Decided by agent entries to the audit log, in the removal commit, with no stop", async () => {
    const { result: r } = await replayAsync(SCENES, "lone");
    assert.deepEqual(r.codes, [0]);
    assert.equal(r.w.story("alpha").stop, undefined);
    assert.deepEqual(r.paths, [...LEFT, AGENT_DECISIONS_FILE]);
    const log = r.committed[AGENT_DECISIONS_FILE]!;
    assert.ok(log.includes("## plan `alpha.md` (alpha is a lone story), "), log);
    assert.ok(log.includes(`${ENTRY}`), log);
    assert.equal(r.w.story("alpha").status, "done");
  });

  it("removes a lone story's handoff with no Decided by agent entries with no stop, and logs that no clause was written", async () => {
    const lone = world([]);
    try {
      putStory(lone.root, storyOf("alpha", { epic: null, body: "Do alpha.\n\n**Design authority:** `docs/meta/alpha.md`\n\n## Definition of Done\n\n- Alpha is done.\n" }));
      lone.usage = [10];
      // After phase 2, the handoff is back in alpha's run worktree, with a file in its run-state folder.
      lone.afterPhase = (count) => {
        if (count !== 2) return;
        const cwd = lone.deps.worktree("alpha");
        mkdirSync(join(cwd, PLANS_ACTIVE_DIR), { recursive: true });
        writeFileSync(join(cwd, PLANS_ACTIVE_DIR, "alpha.md"), handoffWith("alpha", "2").replace(/\n\n/, "\n\n**Status:** READY\n\n"));
        mkdirSync(runStateDir(cwd, "alpha"), { recursive: true });
        writeFileSync(join(runStateDir(cwd, "alpha"), "notes.md"), "notes\n");
      };
      assert.equal(await new QueueRun(lone.deps, { resume: false }).run(), 0);
      assert.equal(lone.story("alpha").stop, undefined);
      assert.equal(planFile(lone.deps.worktree("alpha"), "alpha"), null);
      assert.ok(lone.commits.includes(REMOVED));
      assert.ok(lone.lines.includes("run-queue: alpha no landed clause was written for the plan `alpha.md` (alpha is a lone story)"), lone.lines.join("\n"));
      assert.equal(lone.story("alpha").status, "done");
    } finally {
      rmSync(lone.root, { recursive: true, force: true });
    }
  });
});
