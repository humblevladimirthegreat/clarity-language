import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { commitDue, DEFAULT_THRESHOLD, due, isCommit, threshold, THRESHOLD_ENV } from "./context-threshold.mjs";

const hook = join(dirname(fileURLToPath(import.meta.url)), "context-threshold.mjs");

/** A transcript line of an assistant call whose context is `tokens`. */
const call = (tokens: number): string => JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 10, cache_read_input_tokens: tokens - 110, cache_creation_input_tokens: 100 } } });

describe("context-threshold", () => {
  const owner = { [THRESHOLD_ENV]: "1000" };
  const input = (extra: object = {}) => ({ session_id: "s1", transcript_path: "/t.jsonl", ...extra });

  it("reads the threshold from the environment, with the default for a bad value, and null for no phase owner", () => {
    assert.equal(threshold({ [THRESHOLD_ENV]: "250000" }), 250000);
    assert.equal(threshold({ [THRESHOLD_ENV]: "" }), DEFAULT_THRESHOLD);
    assert.equal(threshold({ [THRESHOLD_ENV]: "lots" }), DEFAULT_THRESHOLD);
    assert.equal(threshold({}), null);
  });

  it("fires once per session, the first time the context passes the threshold", () => {
    const dir = mkdtempSync(join(tmpdir(), "context-threshold-"));
    try {
      let tokens = 999;
      const context = () => tokens;
      assert.equal(due(input(), owner, dir, context), null);
      tokens = 1000;
      assert.match(due(input(), owner, dir, context), /context is at 1k tokens, past the context threshold of 1k\. Hand off at a cluster boundary/);
      tokens = 5000;
      assert.equal(due(input(), owner, dir, context), null);
      assert.match(due(input({ session_id: "s2" }), owner, dir, context), /Hand off/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("never fires for a leaf or a specialist, or in a session that is no phase owner's", () => {
    const dir = mkdtempSync(join(tmpdir(), "context-threshold-"));
    try {
      const context = () => 10_000;
      assert.equal(due(input({ agent_id: "a1", agent_type: "worker" }), owner, dir, context), null);
      assert.equal(due(input({ agent_id: "a2", agent_type: "style-editor" }), owner, dir, context), null);
      assert.equal(due(input(), {}, dir, context), null);
      // Neither wrote the marker: the owner's own call past the threshold still fires.
      assert.match(due(input(), owner, dir, context), /Hand off/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("stays silent when the context is unknown", () => {
    const dir = mkdtempSync(join(tmpdir(), "context-threshold-"));
    try {
      assert.equal(due(input(), owner, dir, () => null), null);
      assert.equal(due({ session_id: "s1" }, owner, dir, () => 10_000), null);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("reads the session's transcript and answers with PostToolUse additionalContext, once", () => {
    const dir = mkdtempSync(join(tmpdir(), "context-threshold-"));
    const session = `test-${process.pid}-${Date.now()}`;
    const marker = tmpPath("cache", "context-threshold", session);
    try {
      const transcript = join(dir, "t.jsonl");
      writeFileSync(transcript, [call(500), call(2000), ""].join("\n"));
      const env = { ...process.env, [THRESHOLD_ENV]: "1500", HOOK_FIRE_LOG: join(dir, "fires.jsonl") };
      const run = () => spawnSync("node", [hook], { input: JSON.stringify({ session_id: session, transcript_path: transcript }), env, encoding: "utf8" });
      const first = run();
      assert.equal(first.status, 0);
      const out = JSON.parse(first.stdout);
      assert.equal(out.hookSpecificOutput.hookEventName, "PostToolUse");
      assert.match(out.hookSpecificOutput.additionalContext, /context is at 2k tokens/);
      assert.equal(run().stdout, "");
    } finally {
      rmSync(dir, { recursive: true, force: true });
      rmSync(marker, { force: true });
    }
  });

  it("knows a git commit from other Bash calls", () => {
    const bash = (command: string) => ({ tool_name: "Bash", tool_input: { command } });
    assert.ok(isCommit(bash("git add a.ts && git commit -q -m \"x C1: y\"")));
    assert.ok(isCommit(bash("git -C /w/run commit -m x")));
    assert.ok(!isCommit(bash("git log --oneline -1")));
    assert.ok(!isCommit(bash("git commit-tree abc")));
    assert.ok(!isCommit({ tool_name: "Read", tool_input: { file_path: "git commit" } }));
  });

  it("reports the context and what is left after each of the owner's own commits under the threshold", () => {
    const commit = input({ tool_name: "Bash", tool_input: { command: "git commit -m \"s C2: z\"" } });
    const report = commitDue(commit, owner, () => 400);
    assert.match(report, /Context after this commit: 0k tokens, 1k left before the context threshold of 1k\./);
    assert.match(report, /outline -- --cluster/);
    // Every commit, not once: a second one reports again.
    assert.match(commitDue(commit, owner, () => 600), /after this commit/);
    assert.equal(commitDue(commit, owner, () => 1000), null, "past the threshold the warning speaks instead");
    assert.equal(commitDue({ ...commit, agent_id: "a1" }, owner, () => 400), null);
    assert.equal(commitDue(commit, {}, () => 400), null);
    assert.equal(commitDue(input({ tool_name: "Bash", tool_input: { command: "npm test" } }), owner, () => 400), null);
  });
});
