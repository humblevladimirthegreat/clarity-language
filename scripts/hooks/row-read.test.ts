import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { readsRows, rule, TEXT } from "./row-read.mjs";

/** The call of a phase owner that the nudge is for, as its transcript holds it. */
const command =
  "cd /w && grep -rn \"hosted:\" src/grammar --include='*.ts' | grep -v \"test\\|types.ts\" | cut -c1-330; " +
  'grep -n "hosted" src/grammar/types.ts | cut -c1-300; sed -n 604,650p src/grammar/roles/core.ts | cut -c1-1400';
const call = (cmd: string, more: object = {}) => ({ tool_input: { command: cmd }, agent_type: "phase-owner", agent_id: "a1", session_id: "s1", ...more });

describe("row-read: a first read of grammar rows through the shell", () => {
  it("finds a grep, sed or cat over src/grammar", () => {
    for (const cmd of [command, "grep -rn 'hosted:' src/grammar", "sed -n 604,650p src/grammar/roles/core.ts", "cat /w/src/grammar/knowing/core.ts | cut -c1-400"]) assert.ok(readsRows(cmd), cmd);
  });

  it("leaves out tests, other folders, and calls that print no row", () => {
    for (const cmd of [
      "cat src/grammar/check.test.ts",
      "grep -rn 'hosted' src/parse",
      "grep -rn 'src/grammar' scripts",
      "grep -rln 'hosted:' src/grammar",
      "sed -i 's/a/b/' src/grammar/roles/core.ts",
      "npm run -s grammar-rows -- --show hook-job",
      "git log --oneline -3 -- src/grammar/roles/core.ts",
    ]) assert.ok(!readsRows(cmd), cmd);
  });

  it("advises each agent once, and never denies", () => {
    const dir = mkdtempSync(join(tmpdir(), "row-read-"));
    process.env["ROW_READ_NUDGE_DIR"] = dir;
    try {
      assert.deepEqual(rule(call(command)), { context: TEXT });
      assert.equal(rule(call(command)), null);
      assert.deepEqual(rule(call(command, { agent_id: "a2" })), { context: TEXT });
    } finally {
      delete process.env["ROW_READ_NUDGE_DIR"];
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
