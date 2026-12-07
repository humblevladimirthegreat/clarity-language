import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { after, beforeEach, describe, it } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

import { QueueRun } from "../run-queue.ts";
import { readStory, writeStory, writeStoryState } from "./backlog.ts";
import { merge } from "./run-queue-phases.ts";
import { storyRun } from "./run-queue-state.ts";
import { world, type World } from "./run-queue-world.ts";
import { mergeLockPath, mergeLockPoll } from "./runner-lock.ts";

describe("merge: the merge lock and a recorded retro", () => {
  const poll = mergeLockPoll.ms;
  beforeEach(() => {
    mergeLockPoll.ms = 5;
  });
  after(() => {
    mergeLockPoll.ms = poll;
  });

  /** A world whose story alpha is at `merging`, its retro and optimize recorded under `spent`, and its merge, not yet run. */
  function merging(): { w: World; run: () => Promise<void> } {
    const w = world(["alpha"]);
    writeStory(w.root, { ...readStory(w.root, "alpha"), status: "merging" });
    writeStoryState(w.root, "alpha", {
      spent: [
        { step: "phase P1", points: 2 },
        { step: "retro", points: 1 },
        { step: "optimize", points: 0.5 },
      ],
    });
    mkdirSync(w.deps.worktree("alpha"), { recursive: true });
    const tr = new QueueRun(w.deps, { resume: false });
    return { w, run: () => merge(tr, storyRun(w.root, readStory(w.root, "alpha"))) };
  }

  function lockNaming(w: World, pid: number): string {
    const file = mergeLockPath(w.root);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${pid}\nsince 2026-12-05T00:00:00.000Z\n`);
    return file;
  }

  it("merges a story whose retro and optimize are recorded without running either, and releases the lock", async () => {
    const { w, run } = merging();
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(w.agents.filter((a) => a.role === "retro"), []);
    assert.deepEqual(w.detached.filter((d) => d.includes("optimize")), []);
    assert.ok(w.commits.some((c) => c.startsWith("merge --no-ff")));
    assert.equal(existsSync(mergeLockPath(w.root)), false);
  });

  it("commits the move to done without the state file's old path when that path was never tracked (a cloud story)", async () => {
    const { w, run } = merging();
    // Only the story file is tracked in stories/: git ls-files names it alone.
    w.gitHook = (cwd, args) => (cwd === w.root && args[0] === "ls-files" ? { ok: true, out: args.filter((a) => a === "docs/backlog/stories/alpha.md").join("\n") } : null);
    await run();
    const done = w.mainGit.find((a) => a[0] === "commit" && a[2] === "alpha: merged")!;
    assert.deepEqual(done.slice(done.indexOf("--") + 1).sort(), ["docs/backlog/done/alpha.md", "docs/backlog/done/alpha.state.json", "docs/backlog/stories/alpha.md"]);
    assert.ok(!w.lines.some((l) => l.includes("left uncommitted")));
  });

  it("logs a commit git refuses instead of dropping it", async () => {
    const { w, run } = merging();
    w.gitHook = (cwd, args) => (cwd === w.root && args[0] === "commit" && args[2] === "alpha: merged" ? { ok: false, out: "error: something refused" } : null);
    await run();
    assert.ok(w.lines.some((l) => l === 'run-queue: alpha commit "merged" failed, its files are left uncommitted: error: something refused'));
  });

  it("waits while the lock names another live pid, and merges once it is removed", async () => {
    const { w, run } = merging();
    const file = lockNaming(w, process.ppid);
    let settled = false;
    const done = run().finally(() => (settled = true));
    await sleep(50);
    assert.equal(settled, false);
    assert.equal(w.story("alpha").status, "merging");
    assert.deepEqual(w.lines.filter((l) => l.includes("merge lock held")), [`run-queue: merge lock held by pid ${process.ppid}; waiting`]);
    rmSync(file);
    await done;
    assert.equal(w.story("alpha").status, "done");
    assert.equal(existsSync(file), false);
  });

  it("takes over a lock whose pid is dead", async () => {
    const { w, run } = merging();
    const dead = spawnSync(process.execPath, ["-e", ""]).pid!;
    lockNaming(w, dead);
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.ok(w.lines.some((l) => l.includes(`names pid ${dead}, which is not alive; taking it over`)));
    assert.equal(w.lines.some((l) => l.includes("merge lock held")), false);
    assert.equal(existsSync(mergeLockPath(w.root)), false);
  });
});
