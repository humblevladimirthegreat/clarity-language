import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { after, beforeEach, describe, it } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";

import { QueueRun } from "../run-queue.ts";
import type { StoryState } from "./backlog.ts";
import { narrow } from "./run-queue-life.ts";
import { merge, runPhases } from "./run-queue-phases.ts";
import type { GitResult } from "./run-queue-procs.ts";
import { world, type World, putStory, storyOf, writeStoryFileOf } from "./run-queue-world.ts";
import { mergeLockPath, mergeLockPoll } from "./runner-lock.ts";
import { AGENT_DECISIONS_FILE } from "./plan-paths.ts";
import { seedState } from "./backlog-store-seed.ts";
import { sendCommand } from "./run-queue-store.ts";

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
    seedState(w.root, "alpha", {
      spent: [
        { step: "phase P1", points: 2 },
        { step: "retro", points: 1 },
        { step: "optimize", points: 0.5 },
      ],
    }, "finishing");
    assert.ok(w.deps.makeWorktree("alpha").ok);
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
    seedState(w.root, "alpha", {
      stops: 1,
      spent: [
        { step: "planning", points: 1, usd: 1.5 },
        { step: "phase P1", points: 2, usd: 0.8 },
        { step: "retro", points: 0, usd: 0, skipped: "small: $2.30, no incident" },
      ],
    }, "finishing");
    assert.ok(w.deps.makeWorktree("alpha").ok);
    await merge(new QueueRun(w.deps, { resume: true }), "alpha");
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "done");
    assert.deepEqual(w.agents.filter((a) => a.role === "retro"), []);
    assert.deepEqual(w.detached.filter((d) => d.includes("optimize")), []);
    assert.deepEqual(alpha.spent!.filter((e) => e.step === "retro" || e.step === "optimize"), [{ step: "retro", points: 0, usd: 0, skipped: "small: $2.30, no incident" }]);
    assert.ok(!w.lines.some((l) => l.includes("retro for alpha")), w.lines.join("\n"));
  });

  it("moves the story's file to done in one commit on the run branch before the merge, and commits nothing on main", async () => {
    const { w, run } = finishing();
    const wt = w.deps.worktree("alpha");
    const onBranch: string[][] = [];
    w.gitHook = (cwd, args) => {
      if (cwd === wt && args[0] === "commit") onBranch.push(args);
      return null;
    };
    await run();
    assert.equal(onBranch.length, 1);
    const [commit] = onBranch;
    assert.deepEqual(commit!.slice(0, 4), ["commit", "-m", "alpha: done, its story file moved to docs/backlog/done/", "--"]);
    // Both ends of the move, and the epic the story finishes, which the same commit deletes.
    assert.deepEqual(commit!.slice(4).sort(), ["docs/backlog/done/alpha.md", "docs/backlog/epics/ready/alpha-epic.md", "docs/backlog/stories/alpha.md"]);
    // The merge is the one commit main gets, and it brings the move with it.
    assert.deepEqual(w.commits, ["alpha: done, its story file moved to docs/backlog/done/", "merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"]);
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "commit" || a[0] === "add" || a[0] === "mv" || a[0] === "rm"), []);
    assert.equal(existsSync(join(w.root, "docs/backlog/done/alpha.md")), true);
    assert.equal(existsSync(join(w.root, "docs/backlog/stories/alpha.md")), false);
    // Each step is begun in the journal before it runs, and the story's end is its last event, sent once the merge is cleaned up.
    assert.deepEqual(w.store.events().map((e) => (e.command.kind === "step-begun" ? e.command.step : e.command.kind)).slice(-5), ["rebase", "merge", "fold", "cleanup", "done"]);
    assert.equal(w.story("alpha").status, "done");
  });

  it("stops the story when git refuses the commit of its last files, with the worktree as it was and nothing merged", async () => {
    const { w, run } = finishing();
    const wt = w.deps.worktree("alpha");
    w.gitHook = (cwd, args) => (cwd === wt && args[0] === "commit" ? { ok: false, out: "error: something refused", reason: "other" } : null);
    await assert.rejects(run(), /committing alpha's last files on run\/alpha failed, so nothing is merged: error: something refused/);
    assert.equal(existsSync(join(wt, "docs/backlog/stories/alpha.md")), true);
    assert.equal(existsSync(join(wt, "docs/backlog/done/alpha.md")), false);
    assert.deepEqual(w.commits, []);
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "finishing");
    assert.match(alpha.stop!.reason, /^committing alpha's last files on run\/alpha failed/);
    assert.equal(existsSync(join(w.root, "docs/backlog/stories/alpha.md")), true);
  });

  /** A git hook for main's checkout: `git status` reports `docs/backlog/follow-ups.md` modified while `dirty()` says so, and the branch changes it. */
  function dirtyMain(w: World, dirty: () => boolean): void {
    w.gitHook = (cwd, args) => {
      if (cwd !== w.root) return null;
      if (args[0] === "status" && dirty()) return { ok: true, out: " M docs/backlog/follow-ups.md\0" };
      if (args[0] === "diff" && args.includes("main...run/alpha")) return { ok: true, out: "docs/backlog/follow-ups.md\0" };
      return null;
    };
  }

  it("waits three times while main has a dirty file the branch changes, then stops naming it, with no merge", async () => {
    const { w, run } = finishing();
    dirtyMain(w, () => true);
    await assert.rejects(run(), /main has uncommitted changes to files the branch changes: docs\/backlog\/follow-ups\.md/);
    assert.deepEqual(w.pauses, [20_000, 20_000, 20_000]);
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "merge"), []);
    assert.equal(w.story("alpha").status, "finishing");
    assert.match(w.story("alpha").stop!.reason, /^main has uncommitted changes to files the branch changes: docs\/backlog\/follow-ups\.md$/);
  });

  it("merges once main's dirty file clears on the second try", async () => {
    const { w, run } = finishing();
    dirtyMain(w, () => w.pauses.length === 0);
    await run();
    assert.deepEqual(w.pauses, [20_000]);
    assert.ok(w.commits.some((c) => c.startsWith("merge --no-ff")));
    assert.equal(w.story("alpha").status, "done");
  });

  it("bug N: runs no optimize after a retro recorded with a failing exit, nor after one recorded with no exit", async () => {
    for (const exit of [1, undefined]) {
      const { w, run } = finishing();
      seedState(w.root, "alpha", { spent: [{ step: "phase P1", points: 2 }, { step: "retro", points: 1, ...(exit === undefined ? {} : { exit }) }] });
      await run();
      assert.equal(w.story("alpha").status, "done");
      assert.deepEqual(w.agents.filter((a) => a.role === "retro"), []);
      assert.deepEqual(w.detached.filter((d) => d.includes("optimize")), [], `retro exit ${exit}`);
    }
  });

  it("bug N: records the retro's exit in its spent entry, and runs the optimize after a retro recorded with exit 0", async () => {
    const failed = finishing();
    seedState(failed.w.root, "alpha", { spent: [{ step: "phase P1", points: 2 }] });
    failed.w.retroExit = 2;
    await failed.run();
    assert.equal(failed.w.story("alpha").spent!.find((e) => e.step === "retro")!.exit, 2);
    assert.deepEqual(failed.w.detached.filter((d) => d.includes("optimize")), []);
    const recorded = finishing();
    seedState(recorded.w.root, "alpha", { spent: [{ step: "retro", points: 1, exit: 0 }] });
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
    seedState(w.root, "alpha", { spent: [{ step: "retro", points: 1 }, { step: "optimize", points: 0.5 }], ...state }, "finishing");
    assert.ok(w.deps.makeWorktree("alpha").ok);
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
  /** The step story alpha's journal names as begun. */
  const stepOf = (w: World) => narrow(w.run("alpha"), "finishing").life.end?.step;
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

  it("commits the story's last files once when git merge refused: the resumed merge finds them made and commits nothing", async () => {
    const { w, wt, run } = finishing({}, once((cwd, args) => cwd === w.root && args[0] === "merge" && args[1] === "--no-ff", () => ({ ok: false, out: "fatal: refused", reason: "other" })));
    await assert.rejects(run(), /git merge --no-ff run\/alpha refused: fatal: refused/);
    assert.deepEqual(w.commits, ["alpha: done, its story file moved to docs/backlog/done/"]);
    assert.equal(existsSync(join(wt, "docs/backlog/done/alpha.md")), true);
    assert.equal(existsSync(join(w.root, "docs/backlog/done/alpha.md")), false, "main has the move only with the merge");
    assert.equal(w.story("alpha").status, "finishing");
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(w.commits, ["alpha: done, its story file moved to docs/backlog/done/", "merge --no-ff --no-edit -m alpha: merge run/alpha run/alpha"]);
    assert.equal(existsSync(join(w.root, "docs/backlog/done/alpha.md")), true);
    assert.equal(existsSync(join(w.root, "docs/backlog/stories/alpha.md")), false);
    assert.deepEqual(w.mainGit.filter((a) => a[0] === "commit"), []);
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
    assert.equal(stepOf(w), "fold");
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
    assert.equal(stepOf(w), "cleanup");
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

  it("resumes at the merge step after a crash right after git merge, and makes no second merge", async () => {
    let merged = false;
    let crashed = false;
    // Commit ids for main and the branch tip, and an ancestry check on the tip the journal recorded.
    const { w, wt, run } = finishing({}, (cwd, args) => {
      const line = args.join(" ");
      if (line === "rev-parse --verify --quiet main") return { ok: true, out: merged ? "m2" : "m1" };
      if (line === "rev-parse --verify --quiet run/alpha") return { ok: true, out: "t1" };
      if (line === "merge-base --is-ancestor t1 main") return merged ? { ok: true, out: "" } : { ok: false, out: "", reason: "other" };
      if (merged && !crashed && cwd === w.root) {
        crashed = true;
        throw new Error("crash");
      }
      if (cwd === w.root && args[0] === "merge" && args[1] === "--no-ff") merged = true;
      return null;
    });
    await assert.rejects(run(), /crash/);
    assert.equal(merges(w), 1);
    assert.deepEqual(narrow(w.run("alpha"), "finishing").life.end, { step: "merge", main: "m1", tip: "t1", at: narrow(w.run("alpha"), "finishing").life.end!.at });
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    assert.equal(w.mainGit.filter((a) => a[0] === "merge" && a[1] === "--no-ff").length, 1);
    assert.ok(w.lines.includes("run-queue: alpha main already holds run/alpha; the merge goes on from the fold"));
    assert.equal(existsSync(wt), false);
  });

  it("resumes at the cleanup after a crash once the fold ended, without folding again", async () => {
    const { w, wt, run } = finishing(
      {},
      once(
        (cwd, args) => cwd === w.root && args[0] === "worktree",
        () => {
          throw new Error("crash");
        },
      ),
    );
    const npm: string[] = [];
    w.npmHook = (_cwd, script) => (npm.push(script), null);
    await assert.rejects(run(), /crash/);
    assert.equal(stepOf(w), "cleanup");
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.equal(merges(w), 1);
    assert.equal(folds(npm), 1);
    assert.equal(existsSync(wt), false);
  });

  it("bug B: a story whose journal is at the cleanup, its worktree removed, merges and folds nothing again and removes only what is left", async () => {
    const { w, wt, run } = finishing();
    sendCommand(w.root, { kind: "step-begun", id: "alpha", step: "cleanup", main: "m1", tip: "t1", at: "2026-12-05T10:00:00.000Z" }, "runner");
    rmSync(wt, { recursive: true });
    const npm: string[] = [];
    w.npmHook = (_cwd, script) => (npm.push(script), null);
    await run();
    const done = w.story("alpha");
    assert.equal(done.status, "done");
    assert.equal(merges(w), 0);
    assert.deepEqual(npm, []);
    assert.ok(!w.mainGit.some((a) => a[0] === "worktree"), "git finds no worktree left to remove");
  });
});

describe("merge: a finished epic", () => {
  const EPIC = "docs/backlog/epics/ready/alpha-epic.md";
  type Finishing = { w: World; wt: string; run: (resume?: boolean) => Promise<void>; last: () => string[] };

  /**
   * A world whose story alpha, the only story of `alpha-epic.md` unless `others` add some, is at `finishing`, its retro
   * and optimize recorded, and its run worktree forked from main as main then is. `last` gives the paths of the one
   * commit the merge made on the run branch for the story's end.
   */
  function finishing(epicText?: string, others: string[] = []): Finishing {
    const w = world(["alpha"]);
    for (const id of others) putStory(w.root, storyOf(id, { epic: "alpha-epic.md", status: "planned" }), { phases: ["P1"], phase: "P1" });
    if (epicText !== undefined) writeFileSync(join(w.root, EPIC), epicText);
    seedState(w.root, "alpha", { spent: [{ step: "phase P1", points: 2 }, { step: "retro", points: 1, exit: 0 }, { step: "optimize", points: 0.5 }] }, "finishing");
    assert.ok(w.deps.makeWorktree("alpha").ok);
    const wt = w.deps.worktree("alpha");
    const onBranch: string[][] = [];
    w.gitHook = (cwd, args) => {
      if (cwd === wt && args[0] === "commit") onBranch.push(args);
      return null;
    };
    const last = (): string[] => {
      assert.equal(onBranch.length, 1, "the story's end is one commit on its run branch");
      const [commit] = onBranch;
      return commit!.slice(commit!.indexOf("--") + 1);
    };
    return { w, wt, run: (resume = false) => merge(new QueueRun(w.deps, { resume }), "alpha"), last };
  }

  const noCommitOnMain = (w: World) => assert.deepEqual(w.mainGit.filter((a) => a[0] === "commit"), []);
  const finishedLine = (w: World) => w.lines.filter((l) => l.includes("alpha-epic.md is finished"));

  it("bug Q: deletes the epic of the last story merged, in the story's last commit on its run branch", async () => {
    const { w, run, last } = finishing();
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.deepEqual(last().sort(), ["docs/backlog/done/alpha.md", EPIC, "docs/backlog/stories/alpha.md"].sort());
    assert.equal(existsSync(join(w.root, EPIC)), false, "the merge brings the deletion to main");
    noCommitOnMain(w);
    assert.deepEqual(finishedLine(w), ["run-queue: alpha-epic.md is finished: its file is deleted in alpha's last commit on its run branch"]);
  });

  it("leaves the epic on main while the merge has not landed, and a resumed merge deletes it there without a second commit", async () => {
    const { w, wt, run, last } = finishing();
    const record = w.gitHook!;
    let refuse = true;
    w.gitHook = (cwd, args) => {
      if (!refuse || cwd !== w.root || args[0] !== "merge" || args[1] !== "--no-ff") return record(cwd, args);
      refuse = false;
      return { ok: false, out: "fatal: refused", reason: "other" };
    };
    await assert.rejects(run(), /git merge --no-ff run\/alpha refused/);
    assert.equal(existsSync(join(wt, EPIC)), false);
    assert.equal(existsSync(join(w.root, EPIC)), true);
    await run(true);
    assert.equal(w.story("alpha").status, "done");
    assert.ok(last().includes(EPIC));
    assert.equal(existsSync(join(w.root, EPIC)), false);
    noCommitOnMain(w);
    assert.equal(finishedLine(w).length, 1, "the resumed merge finds the epic gone from the worktree and says nothing more");
  });

  it("passes over an epic with no file", async () => {
    const { w, wt, run, last } = finishing();
    for (const checkout of [w.root, wt]) rmSync(join(checkout, EPIC));
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.ok(!last().some((p) => p.includes("alpha-epic.md")));
    assert.deepEqual(finishedLine(w), []);
  });

  it("bug Q: keeps an epic with another open story, and a standing epic", async () => {
    const standing = "# Epic\n\n**Status:** READY\n**Priority:** 1\n**Standing:** stories 1\n\n## Problem\n";
    for (const [text, others] of [[undefined, ["beta"]], [standing, []]] as const) {
      const { w, run, last } = finishing(text, [...others]);
      await run();
      assert.equal(w.story("alpha").status, "done");
      assert.equal(existsSync(join(w.root, EPIC)), true);
      assert.ok(!last().includes(EPIC));
      assert.deepEqual(finishedLine(w), []);
    }
  });

  it("keeps an epic with an open story in one checkout only: a story the run wrote on its branch, and one main got since the worktree forked", async () => {
    for (const side of ["branch", "main"] as const) {
      const { w, wt, run, last } = finishing();
      const rest = storyOf("alpha-rest", { epic: "alpha-epic.md", priority: null });
      // The branch's story has a file and no record yet, as a carryover has; main's is a story like any other.
      if (side === "branch") writeStoryFileOf(wt, rest);
      else putStory(w.root, rest);
      await run();
      assert.equal(w.story("alpha").status, "done", side);
      assert.equal(existsSync(join(w.root, EPIC)), true, side);
      assert.ok(!last().includes(EPIC), side);
      assert.deepEqual(finishedLine(w), [], side);
    }
  });

  it("deletes a finished epic with Decided by agent entries, moving them to the audit log in the same commit", async () => {
    const decided = "# Epic\n\n**Status:** READY, 2026-12-01. *Decided by agent* (`alpha.md`): 2026-12-02, a choice (high, not flagged, `abc123`).\n\n**Priority:** 1\n\n## Problem\n";
    const { w, run, last } = finishing(decided);
    await run();
    assert.equal(w.story("alpha").status, "done");
    assert.ok(last().includes(EPIC));
    assert.ok(last().includes(AGENT_DECISIONS_FILE));
    assert.equal(existsSync(join(w.root, EPIC)), false);
    assert.match(readFileSync(join(w.root, AGENT_DECISIONS_FILE), "utf8"), /\*Decided by agent\* \(`alpha\.md`\): 2026-12-02, a choice/);
    noCommitOnMain(w);
    assert.ok(w.lines.some((l) => l.includes(`Decided by agent entries moved to ${AGENT_DECISIONS_FILE}`)), w.lines.join("\n"));
  });
});

describe("runPhases: finishing only on evidence", () => {
  /** A world whose story alpha is running its plan's last phase P2, with `finished`, and no plan left in its run worktree. */
  function running(finished: string[]): { w: World; tr: QueueRun } {
    const w = world(["alpha"]);
    seedState(w.root, "alpha", { phases: ["P1", "P2"], phase: "P2", finished }, "running");
    assert.ok(w.deps.makeWorktree("alpha").ok);
    return { w, tr: new QueueRun(w.deps, { resume: true }) };
  }

  it("stops a running story whose run worktree is removed, and leaves it running", async () => {
    const { w, tr } = running(["P1", "P2"]);
    rmSync(w.deps.worktree("alpha"), { recursive: true });
    await assert.rejects(runPhases(tr, "alpha"));
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "running");
    assert.equal(alpha.stop!.reason, "the run worktree wt/alpha is missing");
  });

  it("stops a running story whose plan is gone with a phase of its accepted plan not finished, and leaves it running", async () => {
    const { w, tr } = running(["P1"]);
    await assert.rejects(runPhases(tr, "alpha"));
    const alpha = w.story("alpha");
    assert.equal(alpha.status, "running");
    assert.equal(alpha.stop!.reason, "the plan is gone from the run worktree, but phase P2 of the accepted plan is not finished");
  });

  it("moves a story to finishing once its worktree is there and its phases are finished", async () => {
    const { w, tr } = running(["P1", "P2"]);
    await runPhases(tr, "alpha");
    assert.equal(w.story("alpha").status, "finishing");
  });
});
