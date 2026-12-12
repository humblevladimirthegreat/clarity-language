import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { bashReadFile, firstFire, TEXT } from "./nudge-read-before-edit.mjs";

// Hook runs here must not land in the real hook-fire log.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "nudge-read-before-edit.mjs");

const run = (input: object, dir: string): string =>
  spawnSync("node", [hook], { input: JSON.stringify(input), env: { ...process.env, READ_NUDGE_DIR: dir } }).stdout.toString();

describe("nudge-read-before-edit", () => {
  it("finds the one file a sed -n, cat or head reads under scripts/, src/ or docs/", () => {
    for (const [command, file] of [
      ["cat scripts/lib/run-queue-life.ts", "scripts/lib/run-queue-life.ts"],
      ["cd /workspaces/x/.claude/worktrees/F3 && cat scripts/lib/run-queue-life.ts", "scripts/lib/run-queue-life.ts"],
      ["sed -n '120,180p' /w/wt/src/interpret/read.ts", "/w/wt/src/interpret/read.ts"],
      ["head -40 docs/meta/procedures/conducting.md | tail -5", "docs/meta/procedures/conducting.md"],
    ]) {
      assert.equal(bashReadFile(command), file, command);
    }
  });

  it("passes other commands, other paths and reads of several files", () => {
    for (const command of [
      "grep -n Deps scripts/run-queue.ts",
      "sed -i 's/a/b/' scripts/brief.ts",
      "cat tmp/logs/verify.log",
      "cat scripts/a.ts scripts/b.ts",
      "head -5 package.json",
      "npm test -- scripts/brief.test.ts",
    ]) {
      assert.equal(bashReadFile(command), null, command);
    }
  });

  it("nudges a subagent once, and never the main session", () => {
    const dir = mkdtempSync(join(tmpdir(), "read-nudge-"));
    try {
      const input = { agent_id: "a1", agent_type: "worker", tool_input: { command: "cat scripts/lib/run-queue-life.ts" } };
      const first = JSON.parse(run(input, dir));
      assert.equal(first.hookSpecificOutput.additionalContext, TEXT);
      assert.equal(first.hookSpecificOutput.permissionDecision, undefined);
      assert.equal(run(input, dir), "");
      assert.equal(run({ tool_input: input.tool_input }, dir), "");
      assert.equal(firstFire(dir, "a2"), true);
      assert.equal(firstFire(dir, "a2"), false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("throws on a marker read error other than a missing file", () => {
    const dir = mkdtempSync(join(tmpdir(), "read-nudge-"));
    try {
      mkdirSync(join(dir, "a3"));
      assert.throws(() => firstFire(dir, "a3"), { code: "EISDIR" });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
