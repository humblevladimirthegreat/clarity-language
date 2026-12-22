import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { runStateDir, phaseName } from "./plan-paths.ts";
import { putRun, world, type World } from "./run-queue-world.ts";
import { stop } from "./run-queue-taken-up.ts";

/** Story `id` of the world set as the runner holds it while its first phase runs; returns its id. */
function running(w: World, id: string): string {
  putRun(w.root, id, { status: "running", phases: [phaseName("1"), phaseName("2"), phaseName("3")], phase: phaseName("1"), rest: false, finished: [] });
  return id;
}

/** What phase `phase` of story `id` leaves in its run worktree: its report, and the launch log's `lines`. */
function phaseLeft(w: World, id: string, phase: string, lines: object[]): void {
  const state = join(w.deps.worktree(id), "tmp", "state");
  mkdirSync(join(state, "full-runs"), { recursive: true });
  writeFileSync(join(state, "full-runs", `${id}-phase-${phase}.md`), "- Outcome: DONE\n");
  writeFileSync(join(state, "full-runs.jsonl"), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
}

describe("the run state a stop moves", () => {
  it("bug F: merges the launch log's lines into the run-state copy by session, so a second stop adds no duplicate", async () => {
    const w = world(["alpha"]);
    const run = new QueueRun(w.deps, { resume: false });
    const story = running(w, "alpha");
    const first = { proposal: "alpha.md", session: "s-1", start: 1 };
    phaseLeft(w, "alpha", "P1", [first, { proposal: "beta.md", session: "s-9", start: 2 }]);
    await assert.rejects(stop(run, story, "stopped on request, before P2", "story"));
    // The launch log keeps every line: the next phase finishes its own and adds the next session's.
    const ended = { ...first, end: 5 };
    phaseLeft(w, "alpha", "P2", [ended, { proposal: "beta.md", session: "s-9", start: 2 }, { proposal: "alpha.md", session: "s-2", start: 6 }]);
    run.apply({ kind: "stop-cleared", id: story });
    await assert.rejects(stop(run, story, "stopped on request, before P3", "story"));
    const copy = readFileSync(join(runStateDir(w.deps.worktree("alpha"), "alpha"), "full-runs.jsonl"), "utf8");
    assert.deepEqual(
      copy.split("\n").filter((l) => l),
      [JSON.stringify(ended), JSON.stringify({ proposal: "alpha.md", session: "s-2", start: 6 })],
    );
  });

  it("bug D: stops with git's message when the run worktree refuses the run state's commit", async () => {
    const w = world(["alpha"]);
    const wt = w.deps.worktree("alpha");
    const git = w.deps.git;
    w.deps.git = (cwd, ...args) => (cwd === wt && args[0] === "commit" ? { ok: false, out: "fatal: cannot lock ref 'HEAD'\n", reason: "other" } : git(cwd, ...args));
    const run = new QueueRun(w.deps, { resume: false });
    const story = running(w, "alpha");
    phaseLeft(w, "alpha", "P1", [{ proposal: "alpha.md", session: "s-1", start: 1 }]);
    await assert.rejects(stop(run, story, "phase P1 BLOCKED", "story"));
    assert.equal(w.story("alpha").stop!.reason, "phase P1 BLOCKED; committing its run state on the run branch failed: fatal: cannot lock ref 'HEAD'");
  });

  it("bug D: stops with git's message when the run worktree refuses to stage the run state", async () => {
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
    await assert.rejects(stop(run, story, "stopped on request, before P2", "story"));
    assert.equal(w.story("alpha").stop!.reason, "stopped on request, before P2; committing its run state on the run branch failed: fatal: Unable to create index.lock: File exists");
    assert.ok(!calls.includes("commit"), "no commit follows a refused add");
  });
});
