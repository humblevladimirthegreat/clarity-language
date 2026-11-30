import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { check } from "./guard-worktree-cd.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "guard-worktree-cd.mjs");
const wt = join(root, "tmp", "worktrees", "u1");

describe("guard-worktree-cd", () => {
  it("refuses a bare cd into a worktree without agent_type or for phase-executor", () => {
    assert.ok(check(`cd ${wt}`, root, root));
    assert.ok(check(`cd ${wt} && git status`, root, root));
    assert.ok(check("cd tmp/worktrees/u1 && ls", root, root));
    assert.ok(check(`cd ${wt}`, root, root, "phase-executor"));
  });

  it("allows parentheses, worker types and a cd elsewhere", () => {
    assert.ok(!check(`( cd ${wt} && ls )`, root, root));
    assert.ok(!check(`(cd ${wt} && ls)`, root, root));
    for (const t of ["proposal-worker", "checkpoint-writer", "style-editor", "Explore"]) {
      assert.ok(!check(`cd ${wt} && ls`, root, root, t));
    }
    assert.ok(!check("cd src && ls", root, root));
    assert.ok(!check(`git -C ${wt} status`, root, root));
  });

  it("exits 2 naming the fix when run as the hook, and 0 on bad input", () => {
    const input = JSON.stringify({ tool_input: { command: `cd ${wt}` }, cwd: root });
    try {
      execFileSync("node", [hook], { input, stdio: ["pipe", "pipe", "pipe"] });
      assert.fail("the hook let a bare cd through");
    } catch (error) {
      const e = error as { status: number; stderr: Buffer };
      assert.equal(e.status, 2);
      assert.match(e.stderr.toString(), /git -C .*\( cd /s);
    }
    execFileSync("node", [hook], { input: "not json", stdio: ["pipe", "pipe", "pipe"] });
  });
});
