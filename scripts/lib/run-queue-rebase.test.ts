import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { describe, it } from "node:test";

import { QueueRun } from "../run-queue.ts";
import { rebaseOntoMain } from "./run-queue-phases.ts";
import { type GitResult, resultPath } from "./run-queue-procs.ts";
import { world, type World, putStory } from "./run-queue-world.ts";
import { seedState } from "./backlog-store-seed.ts";
import { stopOf } from "./run-queue-life.ts";

describe("rebaseOntoMain: a failed git call is read as a failure", () => {
  /**
   * A world whose story alpha is at `finishing`, its worktree made; `git` answers a git call first, and `merger` is the
   * run-merger's result file. `rebase` rebases as the merge does.
   */
  function rebasing(git: (cwd: string, line: string) => GitResult | null, merger: unknown = null): { w: World; wt: string; tr: QueueRun; rebase: () => Promise<string[]> } {
    const w = world(["alpha"]);
    const wt = w.deps.worktree("alpha");
    seedState(w.root, "alpha", {}, "finishing");
    mkdirSync(wt, { recursive: true });
    w.gitHook = (cwd, args) => git(cwd, args.join(" "));
    const agent = w.deps.agent;
    w.deps.agent = async (launch) => {
      const run = await agent(launch);
      return launch.role === "run-merger" ? { ...run, result: merger } : run;
    };
    const tr = new QueueRun(w.deps, { resume: false });
    return { w, wt, tr, rebase: () => rebaseOntoMain(tr, "alpha", wt, "rebase") };
  }

  const mergers = (w: World) => w.agents.filter((a) => a.role === "run-merger").length;

  it("bug E: stops with git's message when merge-base fails, before any diff or rebase", async () => {
    const calls: string[] = [];
    const { w, rebase } = rebasing((_cwd, line) => {
      calls.push(line);
      return line === "merge-base main HEAD" ? { ok: false, out: "fatal: Not a valid object name main", reason: "no-such-ref" } : null;
    });
    await assert.rejects(rebase(), /Not a valid object name main/);
    assert.ok(!calls.some((c) => c.startsWith("diff") || c.startsWith("rebase")));
    assert.equal(mergers(w), 0);
  });

  it("bug E: reads main's changed paths with git diff -z", async () => {
    const { rebase } = rebasing((_cwd, line) => {
      if (line === "merge-base main HEAD") return { ok: true, out: "abc123" };
      if (line === "diff --name-only -z abc123 main") return { ok: true, out: "docs/a b.md\0scripts/x.ts\0" };
      return null;
    });
    assert.deepEqual(await rebase(), ["docs/a b.md", "scripts/x.ts"]);
  });

  it("bug E: stops with git's message when the diff of main fails", async () => {
    const { rebase } = rebasing((_cwd, line) => (line.startsWith("diff") ? { ok: false, out: "fatal: bad revision 'abc123'", reason: "no-such-ref" } : null));
    await assert.rejects(rebase(), /bad revision 'abc123'/);
  });

  it("bug E: aborts and stops with git's message on a rebase refused for a dirty tree, without the run merger", async () => {
    const calls: string[] = [];
    const { w, rebase } = rebasing((_cwd, line) => {
      calls.push(line);
      return line === "rebase main" ? { ok: false, out: "error: cannot rebase: You have unstaged changes.", reason: "dirty" } : null;
    });
    await assert.rejects(rebase(), /cannot rebase: You have unstaged changes/);
    assert.ok(calls.includes("rebase --abort"));
    assert.equal(mergers(w), 0);
  });

  it("bug E: hands a conflict to the run merger, whose result may carry keys it does not know", async () => {
    const { w, rebase } = rebasing(
      (_cwd, line) => (line === "rebase main" ? { ok: false, out: "CONFLICT (content): Merge conflict in a.ts", reason: "conflict" } : null),
      { outcome: "rebased", note: "kept both", files: ["a.ts"] },
    );
    await rebase();
    assert.equal(mergers(w), 1);
    assert.ok(!w.lines.some((l) => l.includes("STOPPED")));
  });

  it("bug E: stops on a conflict the run merger could not settle, with its note", async () => {
    const { rebase } = rebasing((_cwd, line) => (line === "rebase main" ? { ok: false, out: "CONFLICT (content): Merge conflict in a.ts", reason: "conflict" } : null), {
      outcome: "stopped",
      note: "both sides rewrote a.ts",
    });
    await assert.rejects(rebase(), /needs the user: both sides rewrote a\.ts/);
  });

  it("stops naming the result file and the issue paths when the run merger's result does not parse", async () => {
    const { wt, rebase } = rebasing((_cwd, line) => (line === "rebase main" ? { ok: false, out: "CONFLICT (content): Merge conflict in a.ts", reason: "conflict" } : null), {
      outcome: "done",
      note: 3,
    });
    const file = resultPath(wt, { id: "alpha", role: "run-merger" });
    await assert.rejects(rebase(), (e: Error) => e.message.includes(file) && /outcome/.test(e.message) && /note/.test(e.message));
  });
  it("records a refused rebase as a plain stop, with git's message", async () => {
    const { w, tr, rebase } = rebasing((_cwd, line) => (line === "rebase main" ? { ok: false, out: "error: cannot rebase: You have unstaged changes.", reason: "dirty" } : null));
    const calls: unknown[][] = [];
    const stop = tr.stop.bind(tr);
    tr.stop = (...args: Parameters<typeof stop>) => {
      calls.push(args);
      return stop(...args);
    };
    await assert.rejects(rebase(), /cannot rebase: You have unstaged changes/);
    assert.deepEqual(calls.map((c) => c.length), [2], "the stop is given an id and a reason, nothing more");
    assert.match(stopOf(w.run("alpha").life)!.reason, /^git rebase main failed \(dirty\)/);
  });
});

describe("the planner's result, read through its schema", () => {
  it("drops a key the schema does not know", async () => {
    const w = world(["alpha"]);
    w.planHook = () => ({ result: { thoughts: "one phase is enough" } });
    assert.equal(await new QueueRun(w.deps, { resume: false }).run(), 0);
    assert.equal(w.story("alpha").status, "done");
  });

  it("stops naming the result file and the issue paths when the result does not parse", async () => {
    const w = world(["alpha"]);
    w.planHook = () => ({ result: { small: "yes", paths: ["a.ts", 3] } });
    assert.notEqual(await new QueueRun(w.deps, { resume: false }).run(), 0);
    const file = resultPath(w.deps.worktree("alpha"), { id: "alpha", role: "planner" });
    const stop = w.lines.find((l) => l.includes("STOPPED at alpha")) ?? "";
    assert.ok(stop.includes(file), stop);
    assert.match(stop, /small: .*paths\.1: /);
  });
});
