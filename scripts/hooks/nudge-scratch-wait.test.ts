import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { nudgeDue, recordNudgeDue, recordsEveryTest, runsScratchScript } from "./nudge-scratch-wait.mjs";

describe("nudge-scratch-wait", () => {
  it("finds a run of a script under tmp/scratch/, by its path or through a runner", () => {
    for (const command of [
      "npx tsx tmp/scratch/probe3.ts > tmp/scratch/out.txt 2>&1",
      "cd /w/wt && node --import tsx tmp/scratch/kt/probe.mjs",
      "timeout 580 bash tmp/scratch/kt/pairs.sh claims 3",
      "/w/wt/tmp/scratch/pairs.sh",
    ]) {
      assert.equal(runsScratchScript(command), true, command);
    }
    for (const command of [
      "cat tmp/scratch/probe3.ts",
      "npm test -- scripts/brief.test.ts > tmp/scratch/out.txt",
      "npx tsx scripts/a.ts tmp/scratch/cases.txt",
      "cat > tmp/scratch/a.sh <<'EOT'\nnode tmp/scratch/b.mjs\nEOT",
      "node tmp/scratch/a.mjs 'open", // cannot be read
    ]) {
      assert.equal(runsScratchScript(command), false, command);
    }
  });

  it("nudges a session once, for a long foreground run, and never a subagent", () => {
    const dir = mkdtempSync(join(tmpdir(), "scratch-wait-"));
    try {
      const tool_input = { command: "npx tsx tmp/scratch/probe3.ts", timeout: 600_000 };
      const input = { session_id: "s1", tool_input };
      assert.equal(nudgeDue({ ...input, tool_input: { ...tool_input, timeout: 120_000 } }, dir), false, "a short timeout");
      assert.equal(nudgeDue({ ...input, tool_input: { command: tool_input.command } }, dir), false, "the default timeout");
      assert.equal(nudgeDue({ ...input, tool_input: { ...tool_input, run_in_background: true } }, dir), false, "in the background");
      assert.equal(nudgeDue({ ...input, agent_id: "a1" }, dir), false, "a subagent");
      assert.equal(nudgeDue(input, dir), true);
      assert.equal(nudgeDue(input, dir), false, "once a session");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("finds a recording of every test file, not one that names a file or has --since", () => {
    for (const command of [
      "npm run test-doc-reads -- --write --jobs 5",
      "cd /w/wt && npm run -s test-doc-reads -- --jobs=8 --write > tmp/logs/record.log 2>&1",
      "npm run test-doc-reads -- --write | tail -5",
    ]) {
      assert.equal(recordsEveryTest(command), true, command);
    }
    for (const command of [
      "npm run test-doc-reads",
      "npm run test-doc-reads -- --write scripts/brief.test.ts",
      "npm run test-doc-reads -- --write --jobs 5 $(cat tmp/scratch/batch.txt)",
      "npm run test-doc-reads -- --write --since main",
      "npm run test-doc-reads -- --write --since=main",
      "xargs npm run test-doc-reads -- --write < tmp/scratch/batch.txt",
      "npm run test-doc-reads -- --write --help",
      "echo 'npm run test-doc-reads -- --write'",
    ]) {
      assert.equal(recordsEveryTest(command), false, command);
    }
  });

  it("nudges a recording once a session, whatever its timeout, beside the scratch-script nudge", () => {
    const dir = mkdtempSync(join(tmpdir(), "scratch-wait-"));
    try {
      const tool_input = { command: "npm run test-doc-reads -- --write --jobs 5" };
      const input = { session_id: "s1", tool_input };
      assert.equal(nudgeDue({ ...input, tool_input: { command: "npx tsx tmp/scratch/probe3.ts", timeout: 600_000 } }, dir), true);
      assert.equal(recordNudgeDue({ ...input, tool_input: { ...tool_input, run_in_background: true } }, dir), false, "in the background");
      assert.equal(recordNudgeDue({ ...input, agent_id: "a1" }, dir), false, "a subagent");
      assert.equal(recordNudgeDue(input, dir), true, "after the other nudge");
      assert.equal(recordNudgeDue(input, dir), false, "once a session");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
