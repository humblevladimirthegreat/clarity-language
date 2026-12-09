import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { refusal } from "./guard-long-read.mjs";

// Hook runs here must not land in the real hook-fire log; the fire-log cases set their own.
process.env.HOOK_FIRE_LOG = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "guard-long-read.mjs");
const long = join(root, "docs", "meta", "design-decisions.md");
const blocked = (input: object, agentType?: string): boolean => refusal(input, agentType, root, root) !== null;

describe("guard-long-read", () => {
  it("blocks a subagent's Read of a long page with no limit", () => {
    assert.ok(blocked({ file_path: long }, "worker"));
    assert.ok(blocked({ file_path: long, offset: 40 }, "checkpoint-writer"));
    assert.ok(blocked({ file_path: "docs/meta/design-decisions.md" }, "Explore"));
  });

  it("lets a Read with limit, a short page, or a file outside the guarded paths through", () => {
    assert.ok(!blocked({ file_path: long, limit: 2000 }, "worker"));
    assert.ok(!blocked({ file_path: long, offset: 1, limit: 40 }, "worker"));
    assert.ok(!blocked({ file_path: join(root, "docs", "meta", "procedures", "ideas.md") }, "worker"));
    assert.ok(!blocked({ file_path: join(root, "scripts", "verify.ts") }, "worker"));
    assert.ok(!blocked({ file_path: join(root, ".claude", "agents", "worker.md") }, "worker"));
  });

  it("lets the main session and the exempt agent types read a long page whole", () => {
    assert.ok(!blocked({ file_path: long }, undefined));
    assert.ok(!blocked({ file_path: long }, "style-editor"));
    assert.ok(!blocked({ file_path: long }, "conductor"));
  });

  it("judges a file in a worktree by its own checkout", () => {
    const wt = mkdtempSync(join(tmpdir(), "fake-wt-"));
    try {
      writeFileSync(join(wt, ".git"), "gitdir: /nowhere\n");
      mkdirSync(join(wt, "docs", "meta"), { recursive: true });
      writeFileSync(join(wt, "docs", "meta", "long.md"), "line\n".repeat(200));
      writeFileSync(join(wt, "docs", "meta", "short.md"), "line\n".repeat(20));
      assert.ok(blocked({ file_path: join(wt, "docs", "meta", "long.md") }, "worker"));
      assert.ok(!blocked({ file_path: join(wt, "docs", "meta", "short.md") }, "worker"));
    } finally {
      rmSync(wt, { recursive: true, force: true });
    }
  });

  it("exits 2 with the outline advice when run as the hook, and 0 for the main session", () => {
    const run = (input: object) => execFileSync("node", [hook], { input: JSON.stringify(input), stdio: ["pipe", "pipe", "pipe"] });
    run({ tool_input: { file_path: long }, cwd: root });
    try {
      run({ tool_input: { file_path: long }, cwd: root, agent_type: "worker" });
      assert.fail("the hook let a whole read through");
    } catch (error) {
      const e = error as { status: number; stderr: Buffer };
      assert.equal(e.status, 2);
      assert.match(e.stderr.toString(), /npm run -s outline -- docs\/meta\/design-decisions\.md/);
    }
  });
});

describe("guard-long-read: fire log", () => {
  it("logs one line for a block and none for a pass-through", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    const run = (input: object) =>
      spawnSync("node", [hook], { input: JSON.stringify(input), env: { ...process.env, HOOK_FIRE_LOG: log } });
    try {
      run({ tool_input: { file_path: long }, cwd: root, session_id: "s1" });
      assert.ok(!existsSync(log));
      run({ tool_input: { file_path: long }, cwd: root, agent_type: "worker", session_id: "s1" });
      const lines = readFileSync(log, "utf8").trimEnd().split("\n");
      assert.equal(lines.length, 1);
      const line = JSON.parse(lines[0]!);
      assert.deepEqual([line.hook, line.kind, line.session], ["guard-long-read", "deny", "s1"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
