import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { checkoutRoot } from "../lib/checkout-root.ts";
// @ts-expect-error: a plain .mjs module with no type declarations
import { hookSettings } from "./project-rules.mjs";
// @ts-expect-error: a plain .mjs hook with no type declarations
import { check } from "./guard-worktree-cd.mjs";

// Hook runs here must not land in the real hook-fire log; the spawn case sets its own.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = checkoutRoot();
const hook = join(root, "runner", "src", "hooks", "guard-worktree-cd.mjs");
const wt = join(root, "tmp", "worktrees", "u1");

describe("guard-worktree-cd", () => {
  it("refuses a bare cd into a worktree without agent_type or for phase-owner", () => {
    assert.ok(check(`cd ${wt}`, root, root));
    assert.ok(check(`cd ${wt} && git status`, root, root));
    assert.ok(check("cd tmp/worktrees/u1 && ls", root, root));
    assert.ok(check(`cd ${wt}`, root, root, "phase-owner"));
    assert.ok(check(`if true; then cd ${wt}; fi`, root, root));
  });

  it("allows parentheses, worker types and a cd elsewhere", () => {
    assert.ok(!check(`( cd ${wt} && ls )`, root, root));
    assert.ok(!check(`(cd ${wt} && ls)`, root, root));
    for (const t of ["worker", "Explore", ...(hookSettings().agents ?? [])]) {
      assert.ok(!check(`cd ${wt} && ls`, root, root, t));
    }
    assert.ok(!check("cd src && ls", root, root));
    assert.ok(!check(`git -C ${wt} status`, root, root));
    // In a heredoc's body, in quotes, and in a command that cannot be read.
    for (const command of [`cat > a.sh <<'EOF'\ncd ${wt}\nEOF`, `echo 'first; cd ${wt}'`, `cd ${wt} && echo "open`]) {
      assert.equal(check(command, root, root), null, command);
    }
  });

  it("allows a phase-owner subagent into a unit worktree, and any session into a run worktree", () => {
    assert.equal(check(`cd ${wt} && ls`, root, root, "phase-owner", "a1"), null);
    const run = join(root, ".claude", "worktrees", "story-x");
    assert.equal(check(`cd ${run} && git status`, root, root, "phase-owner", "a1"), null);
    assert.equal(check(`cd ${run} && git status`, root, root, "phase-owner"), null);
    assert.equal(check(`cd ${run}`, root, root), null);
  });

  it("exits 2 naming the fix and logs one fire line when run as the hook", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    try {
      const input = JSON.stringify({ tool_input: { command: `cd ${wt}` }, cwd: root, session_id: "s1" });
      const out = spawnSync("node", [hook], { input, encoding: "utf8", env: { ...process.env, HOOK_FIRE_LOG: log } });
      assert.equal(out.status, 2);
      assert.match(out.stderr, /git -C .*\( cd /s);
      const lines = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
      assert.deepEqual(lines.map((l) => [l.hook, l.kind, l.session]), [["guard-worktree-cd", "deny", "s1"]]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
