import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../../src/tmp-paths.ts";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { bump, CAP, contextTokens, COUNTED, IDLE, IDLE_TEXT, idleDue, isWrite, readTail, reminder, STEP, transcriptPath } from "./count-calls.mjs";

const hook = join(dirname(fileURLToPath(import.meta.url)), "count-calls.mjs");

describe("count-calls", () => {
  it("reminds at the cap and every STEP calls after, never before", () => {
    assert.equal(reminder(CAP - 1), null);
    assert.match(reminder(CAP), new RegExp(`${CAP} tool calls`));
    assert.equal(reminder(CAP + 1), null);
    assert.match(reminder(CAP + STEP), /left:/);
  });

  it("counts each agent apart", () => {
    const dir = mkdtempSync(join(tmpdir(), "count-calls-"));
    try {
      assert.equal(bump(dir, "a1"), 1);
      assert.equal(bump(dir, "a1"), 2);
      assert.equal(bump(dir, "b/2"), 1);
      assert.equal(bump(dir, "a1"), 3);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("counts only the proposal agent types", () => {
    assert.ok(COUNTED.has("worker") && COUNTED.has("checkpoint-writer"));
    assert.ok(!COUNTED.has("Explore") && !COUNTED.has("conductor"));
  });
  it("finds the transcript from agent_transcript_path, else from transcript_path and agent_id", () => {
    assert.equal(transcriptPath({ agent_transcript_path: "/x/a.jsonl", transcript_path: "/p/s.jsonl", agent_id: "q" }), "/x/a.jsonl");
    assert.equal(
      transcriptPath({ transcript_path: "/p/sess.jsonl", agent_id: "abc" }),
      join("/p/sess", "subagents", "agent-abc.jsonl"),
    );
    assert.equal(transcriptPath({ transcript_path: "/p/sess.jsonl" }), null);
    assert.equal(transcriptPath({}), null);
  });

  it("reads the context from the last assistant message's usage, skipping a cut first line", () => {
    const line = (o: unknown) => JSON.stringify(o);
    const tail = [
      'ut": 3}}}',
      line({ type: "assistant", message: { usage: { input_tokens: 1, cache_read_input_tokens: 2, cache_creation_input_tokens: 3 } } }),
      line({ type: "user", message: { content: "x" } }),
      line({ type: "assistant", message: { usage: { input_tokens: 10, cache_read_input_tokens: 50_000, cache_creation_input_tokens: 2_000 } } }),
      line({ type: "user", message: { content: "tool result" } }),
      "",
    ].join("\n");
    assert.equal(contextTokens(tail), 52_010);
    assert.equal(contextTokens([line({ type: "user" }), "not json", line({ type: "assistant", message: {} })].join("\n")), null);
    assert.equal(contextTokens(null), null);
  });

  it("reads only the transcript's tail, and a missing file gives null", () => {
    const dir = mkdtempSync(join(tmpdir(), "count-calls-"));
    try {
      const file = join(dir, "t.jsonl");
      const last = JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 7 } } });
      writeFileSync(file, "x".repeat(300 * 1024) + "\n" + last + "\n");
      const text = readTail(file);
      assert.ok(text.length <= 256 * 1024);
      assert.equal(contextTokens(text), 7);
      assert.equal(readTail(join(dir, "missing.jsonl")), null);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("words the reminder by the context", () => {
    const today = reminder(CAP);
    assert.equal(reminder(CAP, null), today);
    assert.match(today, /your brief's cap is about 40\. Stop at the next item boundary/);
    const under = reminder(CAP, 62_400);
    assert.equal(
      under,
      "You have made 40 tool calls; your context is about 62k, under the 100k limit. " +
        "Go on with the items whose files you have already read. " +
        "Stop at the first item boundary once your context passes 100k, or now if the next item needs files you have not read; " +
        "then leave the tree green and report done, **left:** (as steps), **read:** (file ranges and what you found there) and files touched.",
    );
    const over = reminder(CAP + STEP, 120_000);
    assert.match(over, /^You have made 50 tool calls; your context is about 120k; your brief's cap is about 40\. /);
    assert.ok(over.endsWith(today.slice(today.indexOf("Stop at the next item boundary"))));
    assert.match(reminder(CAP, 100_000), /about 100k; your brief's cap/);
    assert.equal(reminder(CAP + 1, 5_000), null);
  });
});

describe("count-calls: idle nudge", () => {
  const calls = (dir: string, agent: string, wrote: boolean[]) => wrote.map((w) => idleDue(dir, agent, w));

  it("fires once at the 20th call with no write", () => {
    const dir = mkdtempSync(join(tmpdir(), "idle-calls-"));
    try {
      assert.equal(IDLE, 20);
      assert.match(IDLE_TEXT, /^You have made 20 tool calls and written nothing\./);
      const fired = calls(dir, "a1", Array(IDLE + 15).fill(false));
      assert.deepEqual(fired.flatMap((f, i) => (f ? [i + 1] : [])), [IDLE]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("a write at call 15 resets the count", () => {
    const dir = mkdtempSync(join(tmpdir(), "idle-calls-"));
    try {
      const wrote = Array(40).fill(false);
      wrote[14] = true;
      const fired = calls(dir, "a1", wrote);
      assert.deepEqual(fired.flatMap((f, i) => (f ? [i + 1] : [])), [15 + IDLE]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("counts Edit, Write and the Bash write shapes as writes, and reads as none", () => {
    for (const tool of ["Edit", "Write", "MultiEdit", "NotebookEdit"]) assert.ok(isWrite(tool, {}), tool);
    const bash = (command: string) => isWrite("Bash", { command });
    assert.ok(bash("sed -i 's/a/b/' docs/x.md"));
    assert.ok(bash("sed -E -i.bak 's/a/b/' x"));
    assert.ok(bash("echo row > data/out.txt"));
    assert.ok(bash("printf x >> notes.md"));
    assert.ok(bash("cat > tmp/scratch/a.md <<'EOF'\nrow\nEOF"));
    assert.ok(bash("python3 - <<'EOF'\np='a.ts'\nopen(p, \"w\").write(s)\nEOF"));
    assert.ok(!bash("sed -n '1,40p' src/grammar/types.ts"));
    assert.ok(!bash("grep -c foo src/a.ts 2>/dev/null"));
    assert.ok(!bash("npm test -- x.test.ts 2>&1 | tail -20"));
    assert.ok(!bash("node x.mjs > /dev/null"));
    assert.ok(!bash("python3 - <<'EOF'\nprint(open('a.ts').read())\nEOF"));
    assert.ok(!isWrite("Read", { file_path: "a.ts" }));
    assert.ok(!isWrite("Grep", {}));
  });
});

describe("count-calls: fire log", () => {
  it("logs one line for a nudge and none for a pass-through", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    const agent = `fire-log-test-${process.pid}`;
    const counts = tmpPath("cache", "call-counts");
    const run = (input: object) =>
      spawnSync("node", [hook], { input: JSON.stringify(input), env: { ...process.env, HOOK_FIRE_LOG: log } });
    try {
      mkdirSync(counts, { recursive: true });
      writeFileSync(join(counts, agent), String(CAP - 1));
      run({ session_id: "s1", agent_id: agent, agent_type: "Explore" });
      assert.ok(!existsSync(log));
      run({ session_id: "s1", agent_id: agent, agent_type: "worker" });
      run({ session_id: "s1", agent_id: agent, agent_type: "worker" });
      const lines = readFileSync(log, "utf8").trimEnd().split("\n");
      assert.equal(lines.length, 1);
      const line = JSON.parse(lines[0]!);
      assert.deepEqual([line.hook, line.kind, line.session, line.agent, line.agentType], ["count-calls", "nudge", "s1", agent, "worker"]);
    } finally {
      rmSync(join(counts, agent), { force: true });
      rmSync(tmpPath("cache", "idle-calls", agent), { force: true });
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
