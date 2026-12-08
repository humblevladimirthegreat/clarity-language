import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { runStateDir } from "./plan-paths.ts";
import { storyRun, type StoryRun } from "./run-queue-state.ts";
import { readStory } from "./backlog.ts";
import { world, type World } from "./run-queue-world.ts";

/** Story `id` of the world as the runner holds it while a phase runs. */
function running(w: World, id: string): StoryRun {
  const spec = readStory(w.root, id);
  return storyRun(w.root, { ...spec, status: "running" });
}

/** What phase `phase` of story `id` leaves in its run worktree: its report, and the launch log's `lines`. */
function phaseLeft(w: World, id: string, phase: string, lines: object[]): void {
  const state = join(w.deps.worktree(id), "tmp", "state");
  mkdirSync(join(state, "full-runs"), { recursive: true });
  writeFileSync(join(state, "full-runs", `${id}-phase-${phase}.md`), "- Outcome: DONE\n");
  writeFileSync(join(state, "full-runs.jsonl"), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
}

describe("the run state a stop moves", () => {
  it("merges the launch log's lines into the run-state copy by session, so a second stop adds no duplicate", async () => {
    const w = world(["alpha"]);
    const run = new QueueRun(w.deps, { resume: false });
    const story = running(w, "alpha");
    const first = { proposal: "alpha.md", session: "s-1", start: 1 };
    phaseLeft(w, "alpha", "P1", [first, { proposal: "beta.md", session: "s-9", start: 2 }]);
    await assert.rejects(run.stop(story, "stopped on request, before P2"));
    // The launch log keeps every line: the next phase finishes its own and adds the next session's.
    const ended = { ...first, end: 5 };
    phaseLeft(w, "alpha", "P2", [ended, { proposal: "beta.md", session: "s-9", start: 2 }, { proposal: "alpha.md", session: "s-2", start: 6 }]);
    delete story.stop;
    await assert.rejects(run.stop(story, "stopped on request, before P3"));
    const copy = readFileSync(join(runStateDir(w.deps.worktree("alpha"), "alpha"), "full-runs.jsonl"), "utf8");
    assert.deepEqual(
      copy.split("\n").filter((l) => l),
      [JSON.stringify(ended), JSON.stringify({ proposal: "alpha.md", session: "s-2", start: 6 })],
    );
  });

  it("stops with git's message when the run worktree refuses the run state's commit", async () => {
    const w = world(["alpha"]);
    const wt = w.deps.worktree("alpha");
    const git = w.deps.git;
    w.deps.git = (cwd, ...args) => (cwd === wt && args[0] === "commit" ? { ok: false, out: "fatal: cannot lock ref 'HEAD'\n", reason: "other" } : git(cwd, ...args));
    const run = new QueueRun(w.deps, { resume: false });
    const story = running(w, "alpha");
    phaseLeft(w, "alpha", "P1", [{ proposal: "alpha.md", session: "s-1", start: 1 }]);
    await assert.rejects(run.stop(story, "phase P1 BLOCKED", true));
    assert.equal(w.story("alpha").stop!.reason, "phase P1 BLOCKED; committing its run state on the run branch failed: fatal: cannot lock ref 'HEAD'");
    assert.equal(w.story("alpha").stop!.parked, undefined, "a run state left uncommitted stops the runner, parked or not");
  });

  it("stops with git's message when the run worktree refuses to stage the run state", async () => {
    const w = world(["alpha"]);
    const wt = w.deps.worktree("alpha");
    const git = w.deps.git;
    const calls: string[] = [];
    w.deps.git = (cwd, ...args) => {
      if (cwd === wt) calls.push(args[0]!);
      return cwd === wt && args[0] === "add" ? { ok: false, out: "fatal: Unable to create index.lock: File exists", reason: "busy" } : git(cwd, ...args);
    };
    const run = new QueueRun(w.deps, { resume: false });
    const story = running(w, "alpha");
    phaseLeft(w, "alpha", "P1", [{ proposal: "alpha.md", session: "s-1", start: 1 }]);
    await assert.rejects(run.stop(story, "stopped on request, before P2"));
    assert.equal(w.story("alpha").stop!.reason, "stopped on request, before P2; committing its run state on the run branch failed: fatal: Unable to create index.lock: File exists");
    assert.ok(!calls.includes("commit"), "no commit follows a refused add");
  });
});
