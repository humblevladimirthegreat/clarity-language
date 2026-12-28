import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";

import { land } from "./land.ts";
import { replayAsync } from "./lib/git-replay.ts";
import type { GitRun } from "./lib/git-run.ts";
import { SCENES } from "./lib/git-scenes/land.ts";
import { LANDING_PROJECT } from "./lib/run-queue-world.ts";
import { mergeLockPath } from "./lib/runner-lock.ts";

const RECORD = "test-doc-reads --write --since main";

describe("land", () => {
  it("rebases, checks the branch once and fast-forwards main, then frees the lock", async () => {
    const { result: r, root } = await replayAsync(SCENES, "lands");
    assert.equal(r.code, 0, r.lines.join("\n"));
    assert.deepEqual(r.npm, [RECORD, "verify --since main"]);
    assert.deepEqual(r.calls.filter((c) => /rebase|merge --/.test(c)), ["wt: rebase main", "root: merge --ff-only topic"]);
    assert.match(r.lines[0]!, /^land: topic landed, main is [0-9a-f]+$/);
    assert.equal(existsSync(mergeLockPath(root)), false);
  });

  it("goes round again when main moves during the check, checking since the old base only when main changed what the build reads", async () => {
    const { result: code } = await replayAsync(SCENES, "movesCode");
    assert.equal(code.code, 0, code.lines.join("\n"));
    assert.match(code.npm.at(-1)!, /^verify --since [0-9a-f]{40}$/);
    assert.deepEqual([code.npm.length, code.lines[0]], [4, "land: main moved after the rebase (try 1 of 5)"]);
    const { result: notes } = await replayAsync(SCENES, "movesNotes");
    assert.deepEqual([notes.code, notes.npm], [0, [RECORD, "verify --since main", RECORD]]);
  });

  it("lands nothing, and frees the lock, when the check fails or the rebase conflicts", async () => {
    const red = await replayAsync(SCENES, "red");
    assert.equal(red.result.code, 1);
    assert.match(red.result.lines[0]!, /^land: FAIL npm run -s verify -- --since main failed after the rebase onto main; see tmp\/logs\/land-check\.log in the worktree; nothing landed, and the merge lock is free; topic is in /);
    const conflict = await replayAsync(SCENES, "conflict");
    assert.equal(conflict.result.code, 1);
    assert.match(conflict.result.lines[0]!, /^land: FAIL the rebase onto main conflicts; it was aborted: run `git rebase main` in the worktree/);
    assert.ok(conflict.result.calls.includes("wt: rebase --abort"));
    for (const { result, root } of [red, conflict]) {
      assert.ok(!result.calls.some((c) => c.includes("merge --ff-only")));
      assert.equal(existsSync(mergeLockPath(root)), false);
    }
  });

  it("asks for no lock when there is nothing it can land", async () => {
    const [dirty, nothing, onMain] = await Promise.all((["dirty", "nothing", "onMain"] as const).map((name) => replayAsync(SCENES, name)));
    assert.match(dirty!.result.lines[0]!, /uncommitted changes, which would not land: commit or drop them first\n\?\? new\.md$/);
    assert.deepEqual([nothing!.result.code, nothing!.result.lines], [0, ["land: topic has no commit that main lacks"]]);
    assert.match(onMain!.result.lines[0]!, /^land: FAIL main lands nowhere/);
    assert.deepEqual([dirty, nothing, onMain].flatMap((r) => r!.result.npm), []);
  });

  it("refuses a branch another command lands, with no git call", async () => {
    const git: GitRun = (_cwd, ...args) => assert.fail(`git ${args.join(" ")}`);
    for (const branch of ["run/alpha", "opt/alpha", "unit/a.U1"]) {
      const lines: string[] = [];
      const code = await land(branch, { root: "/r", cwd: "/r", pid: 1, log: (l) => lines.push(l), git, gitRaw: git, project: () => LANDING_PROJECT, setup: () => assert.fail("a setup"), check: () => assert.fail("a check"), pause: () => {} });
      assert.deepEqual([code, lines.length, lines[0]!.startsWith(`land: FAIL ${branch}: `)], [1, 1, true]);
    }
  });
});
