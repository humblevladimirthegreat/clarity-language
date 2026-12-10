import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { parseStoryFile, writeStoryFile } from "./backlog-files.ts";
import { refillFront } from "./backlog-standing.ts";
import { EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyFile } from "./plan-paths.ts";
import type { GitResult } from "./run-queue-procs.ts";
import { addLone, world, limitsOf, type World, putStory } from "./run-queue-world.ts";
import { QueueRun } from "../run-queue.ts";

const REFUSED = "error: unable to write new index file";

/** Makes the world's git refuse the calls `refuse` picks, with `REFUSED`; every other call goes to the world's git. */
function refusing(w: World, refuse: (cwd: string, args: string[]) => boolean): void {
  const git = w.deps.git;
  w.deps.git = (cwd, ...args): GitResult => (refuse(cwd, args) ? { ok: false, out: `${REFUSED}\n`, reason: "other" } : git(cwd, ...args));
}

/** A planner that reports a blocking decision, after `edit` wrote it into its run worktree. */
function blockedPlanner(w: World, edit: (cwd: string) => void): void {
  const agent = w.deps.agent;
  w.deps.agent = async (launch) => {
    if (launch.role !== "planner") return agent(launch);
    edit(launch.cwd);
    return { session: "s", exit: 0, result: { outcome: "blocked", blocking: "which spelling" }, log: "log" };
  };
}

const STANDING_EPIC = [
  "# opt.md",
  "",
  "**Status:** READY, 2026-12-01.",
  "**Priority:** 1",
  "**Standing:** stories 5",
  "",
  "## Charter",
  "",
  "Make the tools faster.",
  "",
  "## Refill",
  "",
  "### Phases",
  "",
  "- **P1, the scout and the writer.** Units: R1, R2.",
  "",
  "### Units",
  "",
  "**R1 Scout.** Agent `scout`, `model: sonnet`, effort `high`.",
  "(1) Search the charter's ground for story `{story}`.",
  "",
  "**R2 Writer.** Agent `worker`, `model: opus`, effort `high`.",
  "(1) Write the stories the scout found.",
  "",
].join("\n");

/** A world whose backlog holds standing epic `opt.md` and its written refill story, priority 1; returns it with the story's id. */
function refillWorld(): { w: World; id: string } {
  const w = world([]);
  mkdirSync(join(w.root, EPICS_READY_DIR), { recursive: true });
  writeFileSync(join(w.root, EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
  w.limits = limitsOf({ ceiling: 98, stories: 1 });
  w.usage = [10];
  const makeWorktree = w.deps.makeWorktree;
  w.deps.makeWorktree = (id) => {
    const made = makeWorktree(id);
    mkdirSync(join(w.deps.worktree(id), EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(w.deps.worktree(id), EPICS_READY_DIR, "opt.md"), STANDING_EPIC);
    return made;
  };
  const id = "opt-refill-2026-12-05";
  putStory(w.root, { ...refillFront("opt.md"), id, priority: 1, body: "The refill of `opt.md`.\n\n**Design authority:** `opt.md`, its `## Refill` section\n" });
  return { w, id };
}

describe("run-queue writes on main", () => {
  it("bug D: a refused commit of the epic's move to refining/ stops with git's message and leaves main as it was", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const from = `${EPICS_READY_DIR}/alpha-epic.md`;
    const to = `${EPICS_REFINING_DIR}/alpha-epic.md`;
    const before = readFileSync(join(w.root, from), "utf8");
    blockedPlanner(w, (cwd) => {
      mkdirSync(join(cwd, EPICS_READY_DIR), { recursive: true });
      writeFileSync(join(cwd, from), "# Epic\n\n**Priority:** 1\n\n## Open decisions\n\nwhich spelling\n");
    });
    refusing(w, (cwd, args) => cwd === w.root && args[0] === "commit" && /moved to refining/.test(args[2] ?? ""));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const stop = w.story("alpha").stop!;
    assert.match(stop.reason, new RegExp(`moving \`${from}\` to refining/ on main failed: ${REFUSED}`));
    assert.equal(stop.parked, undefined);
    assert.equal(readFileSync(join(w.root, from), "utf8"), before, "the epic is back in ready/ as it was");
    assert.equal(existsSync(join(w.root, to)), false);
    assert.ok(w.mainGit.some((a) => a.join(" ") === `reset -q -- ${from} ${to}`), "the two paths are unstaged");
  });

  it("bug D: a refused undo of the planner's epic edit in the run worktree stops with git's message", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    const from = `${EPICS_READY_DIR}/alpha-epic.md`;
    blockedPlanner(w, (cwd) => {
      mkdirSync(join(cwd, EPICS_READY_DIR), { recursive: true });
      writeFileSync(join(cwd, from), "# Epic\n\n## Open decisions\n\nwhich spelling\n");
    });
    refusing(w, (cwd, args) => cwd !== w.root && args[0] === "checkout");
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    assert.match(w.story("alpha").stop!.reason, new RegExp(`undoing the planner's edit of \`${from}\` in the run worktree failed: ${REFUSED}`));
    assert.equal(existsSync(join(w.root, EPICS_REFINING_DIR, "alpha-epic.md")), true, "the move on main landed");
  });

  it("bug D: a refused commit of a lone story's decision stops with git's message and leaves the story file on main as it was", async () => {
    const w = world([]);
    addLone(w, "solo", 1);
    w.usage = [10];
    const file = storyFile(w.root, "solo");
    const before = readFileSync(file, "utf8");
    blockedPlanner(w, (cwd) => {
      const story = parseStoryFile("solo", readFileSync(storyFile(cwd, "solo"), "utf8"), false).file;
      writeStoryFile(cwd, { ...story, body: `${story.body}\n## Open decisions\n\nwhich spelling\n` });
    });
    refusing(w, (cwd, args) => cwd === w.root && args[0] === "commit" && /in its body/.test(args[2] ?? ""));
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 3);
    const solo = w.story("solo");
    assert.match(solo.stop!.reason, new RegExp(`writing the decision into \`${STORIES_DIR}/solo.md\` on main failed: ${REFUSED}`));
    assert.equal(solo.stop!.parked, undefined);
    assert.doesNotMatch(solo.body, /which spelling/);
    assert.equal(readFileSync(file, "utf8"), before);
    assert.ok(w.mainGit.some((a) => a.join(" ") === `reset -q -- ${STORIES_DIR}/solo.md`), "the story file is unstaged");
  });

  it("bug D: a refused commit of a refill story's plan in the run worktree stops with git's message", async () => {
    const run = refillWorld();
    refusing(run.w, (cwd, args) => cwd !== run.w.root && args[0] === "commit");
    assert.equal(await new QueueRun(run.w.deps, { resume: false }).run(), 3);
    assert.match(run.w.story(run.id).stop!.reason, new RegExp(`committing the refill plan in the run worktree failed: ${REFUSED}`));
    assert.equal(run.w.story(run.id).status === "planned", false);
  });
});
