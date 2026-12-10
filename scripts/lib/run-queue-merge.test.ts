import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { after, beforeEach, describe, it } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

import { QueueRun } from "../run-queue.ts";
import { readStory, writeStory, writeStoryState, type StoryState } from "./backlog.ts";
import { merge } from "./run-queue-phases.ts";
import type { GitResult } from "./run-queue-procs.ts";
import { world, type World } from "./run-queue-world.ts";
import { mergeLockPath, mergeLockPoll } from "./runner-lock.ts";
import { AGENT_DECISIONS_FILE } from "./plan-paths.ts";

describe("merge: the merge lock and a recorded retro", () => {
  const poll = mergeLockPoll.ms;
  beforeEach(() => {
    mergeLockPoll.ms = 5;
  });
  after(() => {
    mergeLockPoll.ms = poll;
  });

  /** A world whose story alpha is at `finishing`, its retro and optimize recorded under `spent`, and its merge, not yet run. */
  function finishing(): { w: World; run: () => Promise<void> } {
    const w = world(["alpha"]);
    writeStory(w.root, { ...readStory(w.root, "alpha"), status: "finishing" });
    writeStoryState(w.root, "alpha", {
      spent: [
        { step: "phase P1", points: 2 },
        { step: "retro", points: 1 },
        { step: "optimize", points: 0.5 },
      ],
    });
    mkdirSync(w.deps.worktree("alpha"), { recursive: true });
    const tr = new QueueRun(w.deps, { resume: false });
    return { w, run: () => merge(tr, "alpha") };
  }

  function lockNaming(w: World, pid: number): string {
    const file = mergeLockPath(w.root);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${pid}\nsince 2026-12-05T00:00:00.000Z\n`);
    return file;
  }

  it("merges a story whose retro and optimize are recorded without running either, and releases the lock", async () => {
    const { w, run } = finishing();
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(w.agents.filter((a) => a.role === "retro"), []);
    assert.deepEqual(w.detached.filter((d) => d.includes("optimize")), []);
    assert.ok(w.commits.some((c) => c.startsWith("merge --no-ff")));
    assert.equal(existsSync(mergeLockPath(w.root)), false);
  });

  it("merges a story stopped after its retro was skipped and resumed, with no second retro and no optimize", async () => {
    const w = world(["alpha"]);
    // The skip was recorded, then a stop (counted in `stops`, which the resume keeps) came before the merge; the gate
    // would now run the retro, but the recorded skip stands.
    writeStory(w.root, { ...readStory(w.root, "alpha"), status: "finishing" });
    writeStoryState(w.root, "alpha", {
      stops: 1,
      spent: [
        { step: "planning", points: 1, usd: 1.5 },
        { step: "phase P1", points: 2, usd: 0.8 },
        { step: "retro", points: 0, usd: 0, skipped: "small: $2.30, no incident" },
      ],
    });
    mkdirSync(w.deps.worktree("alpha"), { recursive: true });
    await merge(new QueueRun(w.deps, { resume: true }), "alpha");
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "done");
    assert.deepEqual(w.agents.filter((a) => a.role === "retro"), []);
    assert.deepEqual(w.detached.filter((d) => d.includes("optimize")), []);
    assert.deepEqual(alpha.spent!.filter((e) => e.step === "retro" || e.step === "optimize"), [{ step: "retro", points: 0, usd: 0, skipped: "small: $2.30, no incident" }]);
    assert.ok(!w.lines.some((l) => l.includes("retro for alpha")), w.lines.join("\n"));
  });

  it("commits the move to done without the state file's old path when that path was never tracked (a cloud story)", async () => {
    const { w, run } = finishing();
    // Only the story file is tracked in stories/: git ls-files names it alone.
    w.gitHook = (cwd, args) => (cwd === w.root && args[0] === "ls-files" ? { ok: true, out: args.filter((a) => a === "docs/backlog/stories/alpha.md").join("\n") } : null);
    await run();
    const done = w.mainGit.find((a) => a[0] === "commit" && a[2] === "alpha: merged")!;
    assert.deepEqual(done.slice(done.indexOf("--") + 1).sort(), ["docs/backlog/done/alpha.md", "docs/backlog/done/alpha.state.json", "docs/backlog/stories/alpha.md"]);
    assert.ok(!w.lines.some((l) => l.includes("left uncommitted")));
  });

  it("logs a commit git refuses instead of dropping it", async () => {
    const { w, run } = finishing();
    w.gitHook = (cwd, args) => (cwd === w.root && args[0] === "commit" && args[2] === "alpha: merged" ? { ok: false, out: "error: something refused", reason: "other" } : null);
    await run();
    assert.ok(w.lines.some((l) => l === 'run-queue: alpha commit "merged" failed, its files are left uncommitted: error: something refused'));
  });

  it("bug N: runs no optimize after a retro recorded with a failing exit, nor after one recorded with no exit", async () => {
    for (const exit of [1, undefined]) {
      const { w, run } = finishing();
      writeStoryState(w.root, "alpha", { spent: [{ step: "phase P1", points: 2 }, { step: "retro", points: 1, ...(exit === undefined ? {} : { exit }) }] });
      await run();
      assert.equal(w.story("alpha").status, "done");
      assert.deepEqual(w.agents.filter((a) => a.role === "retro"), []);
      assert.deepEqual(w.detached.filter((d) => d.includes("optimize")), [], `retro exit ${exit}`);
    }
  });

  it("bug N: records the retro's exit in its spent entry, and runs the optimize after a retro recorded with exit 0", async () => {
    const failed = finishing();
    writeStoryState(failed.w.root, "alpha", { spent: [{ step: "phase P1", points: 2 }] });
    failed.w.retroExit = 2;
    await failed.run();
    assert.equal(failed.w.story("alpha").spent!.find((e) => e.step === "retro")!.exit, 2);
    assert.deepEqual(failed.w.detached.filter((d) => d.includes("optimize")), []);
    const recorded = finishing();
    writeStoryState(recorded.w.root, "alpha", { spent: [{ step: "retro", points: 1, exit: 0 }] });
    await recorded.run();
    assert.equal(recorded.w.detached.filter((d) => d.includes("optimize")).length, 1);
  });

  it("waits while the lock names another live pid, and merges once it is removed", async () => {
    const { w, run } = finishing();
    const file = lockNaming(w, process.ppid);
    let settled = false;
    const done = run().finally(() => (settled = true));
    await sleep(50);
    assert.equal(settled, false);
    assert.equal(w.story("alpha").status, "finishing");
    assert.deepEqual(w.lines.filter((l) => l.includes("merge lock held")), [`run-queue: merge lock held by pid ${process.ppid}; waiting`]);
    rmSync(file);
    await done;
    assert.equal(w.story("alpha").status, "done");
    assert.equal(existsSync(file), false);
  });

  it("pushes main after the merge when it is ahead of origin/main, and pushes nothing when it is not", async () => {
    for (const ahead of ["3", "0"]) {
      const { w, run } = finishing();
      const pushes: string[][] = [];
      w.gitHook = (_cwd, args) => {
        if (args[0] === "rev-list" && args.includes("origin/main..main")) return { ok: true, out: ahead };
        if (args[0] === "push") pushes.push(args);
        return null;
      };
      await run();
      assert.equal(w.story("alpha").status, "done");
      assert.deepEqual(pushes, ahead === "0" ? [] : [["push", "origin", "main"]]);
      assert.ok(w.lines.includes("run-queue: alpha main pushed"));
    }
  });

  it("logs a refused push and still marks the story done", async () => {
    const { w, run } = finishing();
    w.gitHook = (_cwd, args) => {
      if (args[0] === "rev-list" && args.includes("origin/main..main")) return { ok: true, out: "2" };
      if (args[0] === "push") return { ok: false, out: "rejected", reason: "other" };
      return null;
    };
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.ok(w.lines.some((l) => l.startsWith("run-queue: alpha main not pushed (git push origin main refused: rejected)")));
  });

  it("takes over a lock whose pid is dead", async () => {
    const { w, run } = finishing();
    const dead = spawnSync(process.execPath, ["-e", ""]).pid!;
    lockNaming(w, dead);
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.ok(w.lines.some((l) => l.includes(`names pid ${dead}, which is not alive; taking it over`)));
    assert.equal(w.lines.some((l) => l.includes("merge lock held")), false);
    assert.equal(existsSync(mergeLockPath(w.root)), false);
  });
});

describe("merge: a stop or a crash after git merge lands, resumed", () => {
  type Fault = (cwd: string, args: string[]) => GitResult | null;

  /**
   * A world whose story alpha is at `finishing` with `state`, and whose git keeps the ancestry of main and `run/alpha`:
   * the merge puts the branch in main and main past the branch, a rebase puts the branch past main, and git refuses to
   * run in a removed worktree. `fault` answers a git call first. `run` merges as a fresh runner process does.
   */
  function finishing(state: StoryState = {}, fault: Fault = () => null): { w: World; wt: string; run: () => Promise<void> } {
    const w = world(["alpha"]);
    const wt = w.deps.worktree("alpha");
    writeStory(w.root, { ...readStory(w.root, "alpha"), status: "finishing" });
    writeStoryState(w.root, "alpha", { spent: [{ step: "retro", points: 1 }, { step: "optimize", points: 0.5 }], ...state });
    mkdirSync(wt, { recursive: true });
    let inMain = false;
    let based = true;
    w.gitHook = (cwd, args) => {
      const hooked = fault(cwd, args);
      if (hooked) return hooked;
      const line = args.join(" ");
      if (cwd === wt && !existsSync(wt)) return { ok: false, out: `fatal: cannot change to '${wt}': No such file or directory`, reason: "other" };
      if (line === "merge-base --is-ancestor main run/alpha") return based ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
      if (line === "merge-base --is-ancestor run/alpha main") return inMain ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
      if (cwd === w.root && args[0] === "merge" && args[args.length - 1] === "run/alpha") [inMain, based] = [true, false];
      if (cwd === wt && line === "rebase main") based = true;
      if (cwd === w.root && line === `worktree remove ${wt}`) {
        if (!existsSync(wt)) return { ok: false, out: `fatal: '${wt}' is not a working tree`, reason: "other" };
        rmSync(wt, { recursive: true });
      }
      return null;
    };
    const run = () => merge(new QueueRun(w.deps, { resume: true }), "alpha");
    return { w, wt, run };
  }

  /** Refuses (or throws at) the first git call that `match` picks, then lets it through. */
  function once(match: (cwd: string, args: string[]) => boolean, answer: () => GitResult): Fault {
    let fired = false;
    return (cwd, args) => {
      if (fired || !match(cwd, args)) return null;
      fired = true;
      return answer();
    };
  }

  const merges = (w: World) => w.commits.filter((c) => c.startsWith("merge --no-ff")).length;
  const folds = (calls: string[]) => calls.filter((c) => c === "fold-run-state").length;

  it("bug B: goes on past a merge main already holds when a crash came before anything was recorded", async () => {
    const { w, wt, run } = finishing(
      {},
      once(
        (cwd, args) => args.join(" ") === "rev-parse HEAD",
        () => {
          throw new Error("crash");
        },
      ),
    );
    await assert.rejects(run(), /crash/);
    const at = w.mainGit.length;
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    assert.equal(existsSync(wt), false);
    assert.ok(!w.mainGit.slice(at).some((a) => a[0] === "merge" && a[1] === "--no-ff"));
    assert.ok(!w.lines.some((l) => l.includes("needs the user") || l.includes("main moved")));
  });

  it("bug C: stops on a failed fold before the worktree is removed, and folds again on resume", async () => {
    const { w, wt, run } = finishing();
    const npm: string[] = [];
    let fail = true;
    w.npmHook = (_cwd, script) => {
      npm.push(script);
      if (script !== "fold-run-state" || !fail) return null;
      fail = false;
      return false;
    };
    await assert.rejects(run(), /fold-run-state wt\/alpha failed/);
    assert.ok(existsSync(wt), "the run worktree, and its run state, stay");
    assert.ok(!w.mainGit.some((a) => a[0] === "worktree"));
    assert.equal(w.story("alpha").merge, "merged");
    assert.equal(w.story("alpha").status, "finishing");
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    assert.equal(folds(npm), 2);
    assert.equal(existsSync(wt), false);
  });

  it("bug B: goes on at the removal after git worktree remove refused, without folding again", async () => {
    const { w, wt, run } = finishing({}, once((cwd, args) => cwd === w.root && args[0] === "worktree", () => ({ ok: false, out: "fatal: contains modified files", reason: "other" })));
    const npm: string[] = [];
    w.npmHook = (_cwd, script) => (npm.push(script), null);
    await assert.rejects(run(), /git worktree remove .* refused: fatal: contains modified files/);
    assert.equal(w.story("alpha").merge, "folded");
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    assert.equal(folds(npm), 1);
    assert.equal(existsSync(wt), false);
  });

  it("bug B: goes on at the branch's deletion after git branch -d refused, with the worktree already removed", async () => {
    const { w, run } = finishing({}, once((cwd, args) => cwd === w.root && args[0] === "branch", () => ({ ok: false, out: "error: the branch is not fully merged", reason: "other" })));
    await assert.rejects(run(), /git branch -d run\/alpha refused/);
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    // The hook answered the refused call, so the world records only the second.
    assert.equal(w.mainGit.filter((a) => a[0] === "branch").length, 1);
    assert.equal(w.mainGit.filter((a) => a[0] === "worktree" && a[1] === "remove").length, 1, "the removed worktree is not removed again");
    assert.ok(!w.lines.some((l) => l.includes("needs the user")));
    assert.equal(w.agents.length, 0);
  });

  it("bug B: only marks the story done when its merge was recorded as cleaned", async () => {
    const { w, wt, run } = finishing({ merge: "cleaned" });
    rmSync(wt, { recursive: true });
    const npm: string[] = [];
    w.npmHook = (_cwd, script) => (npm.push(script), null);
    await run();
    const done = w.story("alpha");
    assert.equal(done.status, "done");
    assert.equal(done.merge, undefined);
    assert.equal(merges(w), 0);
    assert.deepEqual(npm, []);
    assert.ok(!w.mainGit.some((a) => a[0] === "worktree" || a[0] === "branch"));
  });
});

describe("merge: a finished epic", () => {
  const EPIC = "docs/backlog/epics/ready/alpha-epic.md";

  /** A world whose story alpha, the only story of `alpha-epic.md` unless `others` add some, is at `finishing`, its retro and optimize recorded, and `state` added to its state. */
  function finishing(epicText?: string, others: string[] = [], state: StoryState = {}): { w: World; run: () => Promise<void>; done: () => string[] } {
    const w = world(["alpha"]);
    writeStory(w.root, { ...readStory(w.root, "alpha"), status: "finishing" });
    for (const id of others) {
      writeStory(w.root, { ...readStory(w.root, "alpha"), id, status: "planned" });
      writeStoryState(w.root, id, { phases: ["P1"], phase: "P1" });
    }
    if (epicText !== undefined) writeFileSync(join(w.root, EPIC), epicText);
    writeStoryState(w.root, "alpha", { spent: [{ step: "phase P1", points: 2 }, { step: "retro", points: 1, exit: 0 }, { step: "optimize", points: 0.5 }], ...state });
    mkdirSync(w.deps.worktree("alpha"), { recursive: true });
    const tr = new QueueRun(w.deps, { resume: false });
    const done = (): string[] => {
      const commit = w.mainGit.find((a) => a[0] === "commit" && a[2] === "alpha: merged")!;
      return commit.slice(commit.indexOf("--") + 1);
    };
    return { w, run: () => merge(tr, "alpha"), done };
  }

  it("bug Q: deletes the epic of the last story merged, in the done commit", async () => {
    const { w, run, done } = finishing();
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.equal(existsSync(join(w.root, EPIC)), false);
    assert.ok(done().includes(EPIC));
    assert.ok(w.lines.includes("run-queue: alpha-epic.md is finished: its file is deleted in alpha's done commit"));
  });

  it("carries over the deletion of an epic a stopped merge deleted before its done commit", async () => {
    // The stopped merge was recorded as cleaned and had deleted the file; its done commit never ran, so main still tracks it.
    const { w, run, done } = finishing(undefined, [], { merge: "cleaned" });
    rmSync(join(w.root, EPIC));
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.ok(done().includes(EPIC));
    assert.ok(w.lines.some((l) => l.includes("alpha-epic.md") && l.includes("carried over from a stopped merge")));
  });

  it("passes over an epic with no file that git does not track", async () => {
    const { w, run, done } = finishing();
    rmSync(join(w.root, EPIC));
    w.gitHook = (_cwd, args) => (args[0] === "ls-files" && args[1] === "--error-unmatch" ? { ok: false, out: "error: pathspec did not match", reason: "other" } : null);
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.ok(!done().some((p) => p.includes("alpha-epic.md")));
    assert.ok(!w.lines.some((l) => l.includes("carried over")));
  });

  it("bug Q: keeps an epic with another open story, and a standing epic", async () => {
    const standing = "# Epic\n\n**Status:** READY\n**Priority:** 1\n**Standing:** stories 1\n\n## Problem\n";
    for (const [text, others] of [[undefined, ["beta"]], [standing, []]] as const) {
      const { w, run, done } = finishing(text, [...others]);
      await run();
      assert.equal(w.story("alpha").status, "done");
      assert.equal(existsSync(join(w.root, EPIC)), true);
      assert.ok(!done().includes(EPIC));
    }
  });

  it("deletes a finished epic with Decided by agent entries, moving them to the audit log in the done commit", async () => {
    const decided = "# Epic\n\n**Status:** READY, 2026-12-01. *Decided by agent* (`alpha.md`): 2026-12-02, a choice (high, not flagged, `abc123`).\n\n**Priority:** 1\n\n## Problem\n";
    const { w, run, done } = finishing(decided);
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.equal(existsSync(join(w.root, EPIC)), false);
    assert.ok(done().includes(EPIC));
    assert.ok(done().includes(AGENT_DECISIONS_FILE));
    assert.match(readFileSync(join(w.root, AGENT_DECISIONS_FILE), "utf8"), /\*Decided by agent\* \(`alpha\.md`\): 2026-12-02, a choice/);
    assert.ok(w.lines.some((l) => l.includes(`Decided by agent entries moved to ${AGENT_DECISIONS_FILE}`)), w.lines.join("\n"));
  });
});
