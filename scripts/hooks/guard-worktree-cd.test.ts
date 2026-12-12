import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { check } from "./guard-worktree-cd.mjs";

// Hook runs here must not land in the real hook-fire log; the spawn case sets its own.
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

  it("exits 2 naming the fix and logs one fire line when run as the hook", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    try {
      const input = JSON.stringify({ tool_input: { command: `cd ${wt}` }, cwd: root, session_id: "s1" });
      const out = spawnSync("node", [hook], { input, encoding: "utf8", env: { ...process.env, HOOK_FIRE_LOG: log } });
      assert.equal(out.status, 2);
      assert.match(out.stderr, /git -C .*\( cd /s);
      const lines = readFileSync(log, "utf8").trimEnd().split("\n");
      assert.equal(lines.length, 1);
      const line = JSON.parse(lines[0]!);
      assert.deepEqual([line.hook, line.kind, line.session], ["guard-worktree-cd", "deny", "s1"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
