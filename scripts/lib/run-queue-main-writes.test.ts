import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { refillFront } from "./backlog-standing.ts";
import { EPICS_READY_DIR } from "./plan-paths.ts";
import type { GitResult } from "./run-queue-procs.ts";
import { world, limitsOf, type World, putStory } from "./run-queue-world.ts";
import { QueueRun } from "../run-queue.ts";

const REFUSED = "error: unable to write new index file";

/** Makes the world's git refuse the calls `refuse` picks, with `REFUSED`; every other call goes to the world's git. */
function refusing(w: World, refuse: (cwd: string, args: string[]) => boolean): void {
  const git = w.deps.git;
  w.deps.git = (cwd, ...args): GitResult => (refuse(cwd, args) ? { ok: false, out: `${REFUSED}\n`, reason: "other" } : git(cwd, ...args));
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
  it("bug D: a refused commit of a refill story's plan in the run worktree stops with git's message", async () => {
    const run = refillWorld();
    refusing(run.w, (cwd, args) => cwd !== run.w.root && args[0] === "commit");
    assert.equal(await new QueueRun(run.w.deps, { resume: false }).run(), 3);
    assert.match(run.w.story(run.id).stop!.reason, new RegExp(`committing the refill plan in the run worktree failed: ${REFUSED}`));
    assert.equal(run.w.story(run.id).status === "planned", false);
  });
});
