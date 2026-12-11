import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { check } from "./guard-worktree-cd.mjs";

// Hook runs here must not land in the real hook-fire log; the fire-log cases set their own.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "guard-worktree-cd.mjs");
const wt = join(root, "tmp", "worktrees", "u1");

describe("guard-worktree-cd", () => {
  it("refuses a bare cd into a worktree without agent_type or for phase-owner", () => {
    assert.ok(check(`cd ${wt}`, root, root));
    assert.ok(check(`cd ${wt} && git status`, root, root));
    assert.ok(check("cd tmp/worktrees/u1 && ls", root, root));
    assert.ok(check(`cd ${wt}`, root, root, "phase-owner"));
  });

  it("allows parentheses, worker types and a cd elsewhere", () => {
    assert.ok(!check(`( cd ${wt} && ls )`, root, root));
    assert.ok(!check(`(cd ${wt} && ls)`, root, root));
    for (const t of ["worker", "checkpoint-writer", "style-editor", "Explore"]) {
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
    const bad = spawnSync("node", [hook], { input: "not json", encoding: "utf8" });
    assert.equal(bad.status, 2);
    assert.match(bad.stderr, /the guard-worktree-cd hook .* crashed[^]*SyntaxError/);
  });
});

describe("guard-worktree-cd: fire log", () => {
  it("logs one line for a block and none for a pass-through", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    const run = (input: object) =>
      spawnSync("node", [hook], { input: JSON.stringify(input), env: { ...process.env, HOOK_FIRE_LOG: log } });
    try {
      run({ tool_input: { command: "cd src && ls" }, cwd: root, session_id: "s1" });
      assert.ok(!existsSync(log));
      run({ tool_input: { command: `cd ${wt}` }, cwd: root, session_id: "s1" });
      const lines = readFileSync(log, "utf8").trimEnd().split("\n");
      assert.equal(lines.length, 1);
      const line = JSON.parse(lines[0]!);
      assert.deepEqual([line.hook, line.kind, line.session], ["guard-worktree-cd", "deny", "s1"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
