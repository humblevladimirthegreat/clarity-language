/** The planner's block: a planner that meets a user decision parks its story before the plan check. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { parseStoryFile, writeStoryFile, type StoryFile } from "./lib/backlog-files.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyFile } from "./lib/plan-paths.ts";
import { QueueRun } from "./run-queue.ts";
import { addLone, world } from "./lib/run-queue-world.ts";

/** Story `id`'s file in the checkout at `root`, which holds none of its record. */
function fileOf(root: string, id: string): StoryFile {
  const path = storyFile(root, id);
  return parseStoryFile(id, readFileSync(path, "utf8"), dirname(path) === join(root, DONE_STORIES_DIR)).file;
}

describe("run-queue planner block", () => {
  it("a planner that meets a user decision moves the epic to refining/ on main and parks the story before the plan check", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      if (launch.role !== "planner") return agent(launch);
      // The planner writes the decision into the epic in its worktree and moves nothing.
      mkdirSync(join(launch.cwd, EPICS_READY_DIR), { recursive: true });
      writeFileSync(join(launch.cwd, EPICS_READY_DIR, "alpha-epic.md"), "# Epic\n\n**Priority:** 1\n\n## Open decisions\n\nwhich spelling\n");
      return { session: "s", exit: 0, result: { outcome: "blocked", blocking: "which spelling" }, log: "log" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const reason = /blocking decision .*refining\/alpha-epic\.md` on main.*which spelling/;
    assert.match(w.story("alpha").stop!.reason, reason);
    assert.equal(w.story("alpha").stop!.parked, true);
    assert.deepEqual(
      w.agents.map((a) => a.role),
      [],
    );
    // On main, the epic is in refining/ with the planner's Open decisions, in a commit of those two paths alone.
    assert.equal(existsSync(join(w.root, EPICS_READY_DIR, "alpha-epic.md")), false);
    assert.match(readFileSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"), "utf8"), /Open decisions\n\nwhich spelling/);
    const moved = w.mainGit.find((a) => a[0] === "commit" && a[2] === "alpha: alpha-epic.md waits on a user decision, moved to refining")!;
    assert.deepEqual(moved.slice(moved.indexOf("--") + 1), [`${EPICS_READY_DIR}/alpha-epic.md`, `${EPICS_REFINING_DIR}/alpha-epic.md`]);
    // A resumed run leaves it parked until the user moves the epic back; then a plain launch plans it.
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, reason);
    assert.equal(w.agents.length, 0);
    renameSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md"), join(w.root, EPICS_READY_DIR, "alpha-epic.md"));
    w.deps.agent = agent;
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
    assert.equal(w.story("alpha").stop, undefined);
  });

  it("a planner that meets a user decision on a lone story writes it into the story's body on main, which keeps it from being ready", async () => {
    const w = world([]);
    addLone(w, "solo", 1);
    w.usage = [10];
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      if (launch.role !== "planner") return agent(launch);
      writeStoryFile(launch.cwd, { ...fileOf(w.root, "solo"), body: `${fileOf(w.root, "solo").body}\n## Open decisions\n\nwhich spelling\n` });
      return { session: "s", exit: 0, result: { outcome: "blocked", blocking: "which spelling" }, log: "log" };
    };
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const solo = w.story("solo");
    assert.match(solo.stop!.reason, /blocking decision .*stories\/solo\.md` on main.*which spelling/);
    assert.match(solo.body, /## Open decisions\n\nwhich spelling/);
    const written = w.mainGit.find((a) => a[0] === "commit" && a[2] === "solo: waits on a user decision, in its body")!;
    assert.deepEqual(written.slice(written.indexOf("--") + 1), [`${STORIES_DIR}/solo.md`]);
    assert.equal(await new QueueRun(w.deps, { resume: true }).run(), 3);
    assert.match(w.story("solo").stop!.reason, /blocking decision .*stories\/solo\.md` on main.*which spelling/);
    assert.equal(w.story("solo").stop!.parked, true);
  });
});
