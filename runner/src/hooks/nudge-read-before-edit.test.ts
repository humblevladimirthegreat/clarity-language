import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { bashReadFile, bashRewriteFile, firstFire, nudgeDue, REWRITE_TEXT, rewriteNudgeDue, TEXT } from "./nudge-read-before-edit.mjs";

// Hook runs here must not land in the real hook-fire log.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const hook = join(root, "runner", "src", "hooks", "nudge-read-before-edit.mjs");

// Spawned once, by the one test of the hook as a script.
const run = (input: object, dir: string): string =>
  spawnSync("node", [hook], { input: JSON.stringify(input), env: { ...process.env, READ_NUDGE_DIR: dir } }).stdout.toString();

describe("nudge-read-before-edit", () => {
  it("finds the one file a sed -n, cat or head reads under scripts/, src/ or docs/", () => {
    for (const [command, file] of [
      ["cat runner/src/lib/run-queue-life.ts", "runner/src/lib/run-queue-life.ts"],
      ["cd /workspaces/x/.claude/worktrees/F3 && cat runner/src/lib/run-queue-life.ts", "runner/src/lib/run-queue-life.ts"],
      ["sed -n '120,180p' /w/wt/src/interpret/read.ts", "/w/wt/src/interpret/read.ts"],
      ["head -40 docs/meta/procedures/conducting.md | tail -5", "docs/meta/procedures/conducting.md"],
      ["sed -n '1,43p;248,312p' docs/a.md", "docs/a.md"],
      ["for l in 5 9; do sed -n ${l}p docs/a.md; done", "docs/a.md"],
      ["head -5 < docs/a.md", "docs/a.md"],
    ]) {
      assert.equal(bashReadFile(command), file, command);
    }
  });

  it("passes other commands, other paths and reads of several files", () => {
    for (const command of [
      "grep -n Deps runner/src/run-queue.ts",
      "sed -i 's/a/b/' scripts/brief.ts",
      "cat tmp/logs/verify.log",
      "cat scripts/a.ts scripts/b.ts",
      "head -5 package.json",
      "npm test -- scripts/brief.test.ts",
      "cat >> docs/a.md <<'EOF'\ncat docs/b.md\nEOF",
      "cat docs/a.md && echo 'open", // cannot be read
    ]) {
      assert.equal(bashReadFile(command), null, command);
    }
  });

  it("nudges a subagent once, and never the main session", () => {
    const dir = mkdtempSync(join(tmpdir(), "read-nudge-"));
    try {
      const input = { agent_id: "a1", agent_type: "worker", tool_input: { command: "cat runner/src/lib/run-queue-life.ts" } };
      assert.deepEqual(JSON.parse(run(input, dir)), { hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: TEXT } });
      assert.equal(nudgeDue(input, dir), false, "once an agent");
      assert.equal(nudgeDue({ tool_input: input.tool_input }, dir), false, "never the main session");
      assert.equal(nudgeDue({ ...input, agent_id: "a4", tool_input: { command: "npm test" } }, dir), false);
      assert.equal(nudgeDue({ ...input, agent_id: "a4" }, dir), true);
      assert.equal(firstFire(dir, "a2"), true);
      assert.equal(firstFire(dir, "a2"), false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // The P1 owner's call 27 in grammar-follow-ups-2026-12-17, before its handoff Write was refused as stale.
  const handoffRewrite =
    "cd /workspaces/clarity-language/.claude/worktrees/grammar-follow-ups-2026-12-17 && sed -i 's/^- C1 (D1 to D10 by id: D1, D2, D3, D4, D5, D6, D7, D8, D9, D10; D15, D16)/- C1 (D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D15, D16)/; s/^- D25 (Part 8, `check.test.ts`): C8 and C9, C10 (step 4), open./- D25 (Part 8, `check.test.ts`): C7, C8, C9 and C10, open./' docs/plans/active/grammar-follow-ups-2026-12-17.md && npm run -s handoff-check -- docs/plans/active/grammar-follow-ups-2026-12-17.md docs/backlog/stories/grammar-follow-ups-2026-12-17.md";

  it("finds the file a sed -i or perl -i rewrites under scripts/, src/ or docs/", () => {
    assert.equal(bashRewriteFile(handoffRewrite), "docs/plans/active/grammar-follow-ups-2026-12-17.md");
    assert.equal(bashRewriteFile("perl -pi -e 's/a/b/' src/a.ts"), "src/a.ts");
    for (const command of ["sed -n 5p docs/a.md", "sed -i 's/a/b/' tmp/x.md", "perl -e 'print 1' scripts/a.ts", "cat > tmp/a.sh <<'EOF'\nsed -i s/a/b/ docs/a.md\nEOF", "sed -i s/a/b/ docs/a.md 'open"]) {
      assert.equal(bashRewriteFile(command), null, command);
    }
  });

  it("nudges a subagent's first in-place rewrite once, beside the read nudge", () => {
    const dir = mkdtempSync(join(tmpdir(), "read-nudge-"));
    try {
      const input = { agent_id: "a5", agent_type: "phase-owner", tool_input: { command: handoffRewrite } };
      assert.deepEqual(JSON.parse(run(input, dir)), { hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: REWRITE_TEXT } });
      assert.equal(rewriteNudgeDue(input, dir), false, "once an agent");
      assert.equal(rewriteNudgeDue({ tool_input: input.tool_input }, dir), false, "never the main session");
      assert.equal(nudgeDue({ ...input, tool_input: { command: "cat scripts/brief.ts" } }, dir), true, "its own key");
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
