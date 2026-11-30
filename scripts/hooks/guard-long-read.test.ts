import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { refusal } from "./guard-long-read.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "guard-long-read.mjs");
const long = join(root, "docs", "meta", "solver.md");
const blocked = (input: object, agentType?: string): boolean => refusal(input, agentType, root, root) !== null;

describe("guard-long-read", () => {
  it("blocks a subagent's Read of a long page with no limit", () => {
    assert.ok(blocked({ file_path: long }, "proposal-worker"));
    assert.ok(blocked({ file_path: long, offset: 40 }, "checkpoint-writer"));
    assert.ok(blocked({ file_path: "docs/meta/solver.md" }, "Explore"));
  });

  it("lets a Read with limit, a short page, or a file outside the guarded paths through", () => {
    assert.ok(!blocked({ file_path: long, limit: 2000 }, "proposal-worker"));
    assert.ok(!blocked({ file_path: long, offset: 1, limit: 40 }, "proposal-worker"));
    assert.ok(!blocked({ file_path: join(root, "docs", "meta", "procedures", "ideas.md") }, "proposal-worker"));
    assert.ok(!blocked({ file_path: join(root, "scripts", "verify.ts") }, "proposal-worker"));
    assert.ok(!blocked({ file_path: join(root, ".claude", "agents", "proposal-worker.md") }, "proposal-worker"));
  });

  it("lets the main session and the exempt agent types read a long page whole", () => {
    assert.ok(!blocked({ file_path: long }, undefined));
    assert.ok(!blocked({ file_path: long }, "style-editor"));
    assert.ok(!blocked({ file_path: long }, "phase-executor"));
  });

  it("judges a file in a worktree by its own checkout", () => {
    const wt = mkdtempSync(join(tmpdir(), "fake-wt-"));
    try {
      writeFileSync(join(wt, ".git"), "gitdir: /nowhere\n");
      mkdirSync(join(wt, "docs", "meta"), { recursive: true });
      writeFileSync(join(wt, "docs", "meta", "long.md"), "line\n".repeat(200));
      writeFileSync(join(wt, "docs", "meta", "short.md"), "line\n".repeat(20));
      assert.ok(blocked({ file_path: join(wt, "docs", "meta", "long.md") }, "proposal-worker"));
      assert.ok(!blocked({ file_path: join(wt, "docs", "meta", "short.md") }, "proposal-worker"));
    } finally {
      rmSync(wt, { recursive: true, force: true });
    }
  });

  it("exits 2 with the outline advice when run as the hook, and 0 for the main session", () => {
    const run = (input: object) => execFileSync("node", [hook], { input: JSON.stringify(input), stdio: ["pipe", "pipe", "pipe"] });
    run({ tool_input: { file_path: long }, cwd: root });
    try {
      run({ tool_input: { file_path: long }, cwd: root, agent_type: "proposal-worker" });
      assert.fail("the hook let a whole read through");
    } catch (error) {
      const e = error as { status: number; stderr: Buffer };
      assert.equal(e.status, 2);
      assert.match(e.stderr.toString(), /npm run -s outline -- docs\/meta\/solver\.md/);
    }
  });
});
