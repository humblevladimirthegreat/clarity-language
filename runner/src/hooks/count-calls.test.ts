import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { tmpPath } from "../lib/tmp-paths.ts";
import { DEFAULT_CONTEXT, parseArgs } from "../conduct.ts";
import { contextTokens as thresholdTokens, DEFAULT_CONTEXT_THRESHOLD, NO_STANDING, standingOf } from "../lib/run-queue-settings.ts";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { agentTypes, CACHE_MS, contextDue, contextTokens, DEFAULT_THRESHOLD, IDLE, IDLE_TEXT, idleDue, isSingleCheck, isWrite, latestTurn, longTurnDue, longTurnText, nudgeFor, peakContextTokens, readTail, THRESHOLD_ENV, transcriptPath, WORKER_CAP, workerThreshold, workerWarning } from "./count-calls.mjs";

const hook = join(dirname(fileURLToPath(import.meta.url)), "count-calls.mjs");

describe("count-calls", () => {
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

  it("reads a whole transcript's peak context by the same measure, and null when no call has a usage", () => {
    const call = (input: number, read: number, write: number) => JSON.stringify({ type: "assistant", message: { usage: { input_tokens: input, cache_read_input_tokens: read, cache_creation_input_tokens: write } } });
    const lines = [call(1, 2, 3), JSON.stringify({ type: "user", message: { content: "x" } }), call(10, 80_000, 2_000), call(5, 60_000, 100)];
    assert.equal(peakContextTokens(lines), 82_010);
    assert.equal(peakContextTokens([JSON.stringify({ type: "user" }), JSON.stringify({ type: "assistant", message: {} })]), null);
    assert.equal(peakContextTokens([]), null);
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
  it("throws on a read error other than a missing file, in readTail and idleDue", () => {
    const dir = mkdtempSync(join(tmpdir(), "count-calls-"));
    try {
      assert.throws(() => readTail(dir), { code: "EISDIR" });
      mkdirSync(join(dir, "agent"));
      assert.throws(() => idleDue(dir, "agent", false), { code: "EISDIR" });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("takes the phase owner's threshold, else the default, which is also the default of the runner's contextThreshold and of conduct's --context", () => {
    assert.equal(thresholdTokens(DEFAULT_CONTEXT_THRESHOLD), DEFAULT_THRESHOLD);
    assert.equal(thresholdTokens(standingOf(NO_STANDING).contextThreshold), DEFAULT_THRESHOLD);
    assert.equal(DEFAULT_CONTEXT, DEFAULT_THRESHOLD);
    assert.equal(parseArgs(["x", "1"]).context, DEFAULT_THRESHOLD);
    assert.equal(workerThreshold({ [THRESHOLD_ENV]: "150000" }), 150_000);
    assert.equal(workerThreshold({ [THRESHOLD_ENV]: "60000" }), 60_000);
  });

  it("caps a worker's threshold at WORKER_CAP on every path, the default's too", () => {
    assert.equal(WORKER_CAP, 200_000);
    assert.ok(DEFAULT_THRESHOLD > WORKER_CAP);
    assert.equal(workerThreshold({}), WORKER_CAP);
    assert.equal(workerThreshold({ [THRESHOLD_ENV]: "250000" }), WORKER_CAP);
    assert.equal(workerThreshold({ [THRESHOLD_ENV]: "1000000" }), WORKER_CAP);
    assert.equal(workerThreshold({ [THRESHOLD_ENV]: "" }), WORKER_CAP);
    assert.equal(workerThreshold({ [THRESHOLD_ENV]: "lots" }), WORKER_CAP);
  });

  it("gives a leaf of a phase-owner subagent its owner's launch request threshold, unless the environment sets one", () => {
    const root = mkdtempSync(join(tmpdir(), "worker-threshold-"));
    try {
      const launches = join(root, "tmp", "state", "queues", "launches");
      const agents = join(root, "driver", "subagents");
      mkdirSync(launches, { recursive: true });
      mkdirSync(agents, { recursive: true });
      writeFileSync(join(launches, "x-p2-a.request.json"), JSON.stringify({ id: "x-p2-a", contextThreshold: 150_000 }));
      writeFileSync(join(launches, "y-p1-b.request.json"), JSON.stringify({ id: "y-p1-b", contextThreshold: 400_000 }));
      const big = { type: "user", message: { role: "user", content: "Carry out phase 1 of story `y`. Your launch request is `y-p1-b`." } };
      writeFileSync(join(agents, "agent-big.jsonl"), `${JSON.stringify(big)}\n`);
      const prompt = { type: "user", message: { role: "user", content: "Carry out phase 2 of story `x`. Your launch request is `x-p2-a`." } };
      writeFileSync(join(agents, "agent-own.jsonl"), `${JSON.stringify(prompt)}\n`);
      const leaf = (agent: string, parent: string | null) => {
        writeFileSync(join(agents, `agent-${agent}.meta.json`), JSON.stringify({ agentType: "worker", ...(parent ? { parentAgentId: parent } : {}) }));
        return { agent_id: agent, agent_type: "worker", transcript_path: join(root, "driver.jsonl") };
      };
      assert.deepEqual(
        [
          workerThreshold({}, leaf("w1", "own"), root),
          workerThreshold({ [THRESHOLD_ENV]: "120000" }, leaf("w1", "own"), root),
          workerThreshold({ [THRESHOLD_ENV]: "300000" }, leaf("w1", "own"), root),
          workerThreshold({}, leaf("w4", "big"), root),
          workerThreshold({}, leaf("w2", null), root),
          workerThreshold({}, leaf("w3", "gone"), root),
        ],
        [150_000, 120_000, WORKER_CAP, WORKER_CAP, WORKER_CAP, WORKER_CAP],
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("warns a worker once past the threshold, never before, and never another agent type", () => {
    const dir = mkdtempSync(join(tmpdir(), "worker-context-"));
    const worker = { agent_id: "w1", agent_type: "worker", transcript_path: "/p/s.jsonl" };
    const at = (tokens: number | null) => () => tokens;
    try {
      assert.equal(contextDue(worker, {}, dir, at(WORKER_CAP - 1)), null);
      assert.equal(contextDue(worker, {}, dir, at(null)), null);
      assert.equal(contextDue({ ...worker, agent_type: "Explore" }, {}, dir, at(400_000)), null);
      assert.equal(contextDue({ ...worker, agent_id: undefined }, {}, dir, at(400_000)), null);
      const text = contextDue(worker, {}, dir, at(212_400));
      assert.equal(
        text,
        "Your context is at 212k tokens, past the context threshold of 200k. " +
          "If more than half of your work is still ahead, stop at the next green point; otherwise finish the item you are on. " +
          "Start no new one; then leave the tree green and report done, **left:** (as steps), " +
          "**read:** (file ranges and what you found there) and files touched.",
      );
      assert.equal(contextDue(worker, {}, dir, at(350_000)), null);
      assert.equal(contextDue({ ...worker, agent_id: "w2" }, { [THRESHOLD_ENV]: "300000" }, dir, at(250_000))?.includes("threshold of 200k"), true, "an owner's 300k capped");
      assert.match(contextDue({ ...worker, agent_id: "c1", agent_type: "researcher" }, { [THRESHOLD_ENV]: "1000" }, dir, at(1_500)), /threshold of 1k/);
      assert.match(contextDue({ ...worker, agent_id: "r1", agent_type: "researcher" }, {}, dir, at(200_000)), /Stop reading: write the report with what you have/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

});

describe("count-calls: idle nudge", () => {
  const calls = (dir: string, agent: string, wrote: boolean[]) => wrote.map((w) => idleDue(dir, agent, w));

  it("fires once at the 20th call with no write", () => {
    const dir = mkdtempSync(join(tmpdir(), "idle-calls-"));
    try {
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

  it("takes a write from the commands that run, not from quoted text, a heredoc's body or a command it cannot read", () => {
    const bash = (command: string) => isWrite("Bash", { command });
    for (const command of ["npm test 2> tmp/err.txt", "npm test &> out.txt", "ls docs | xargs sed -i 's/a/b/'", "find docs -name x.md -exec sed -i 's/a/b/' {} +", "bash -c 'echo x > a.txt'", "for f in a b; do echo x > $f; done"]) assert.ok(bash(command), command);
    for (const command of ["awk 'length > 120' a.ts", "grep -n 'sed -i\\|cat > a' x.md", "node - <<'EOF'\nif (a > b) f();\nEOF", "ls >&2", "ls 2>&-", "echo x > a.txt; echo 'open"]) assert.ok(!bash(command), command);
  });
});

describe("count-calls: long-turn nudge", () => {
  const START = Date.parse("2026-12-23T10:00:00.000Z");
  const bash = (command: string) => ({ type: "tool_use", name: "Bash", input: { command } });
  const call = (id: string, at: number, command: string) =>
    JSON.stringify({ type: "assistant", timestamp: new Date(at).toISOString(), message: { id, content: [bash(command)] } });
  const result = (at: number) => JSON.stringify({ type: "user", timestamp: new Date(at).toISOString(), message: { content: "x" } });

  it("reads the latest turn's time and all its calls, skipping a cut first line", () => {
    const tail = ['ut": 3}}}', call("m1", START - 9_000, "ls"), result(START - 8_000), call("m2", START - 1_000, "a"), call("m2", START, "b"), result(START + 5_000), ""].join("\n");
    assert.deepEqual(latestTurn(tail), { at: START, calls: [bash("a"), bash("b")] });
    assert.equal(latestTurn(result(START)), null);
    assert.equal(latestTurn(null), null);
  });

  it("takes one npm check for a wait the agent cannot split, and no loop, second check or second call", () => {
    for (const command of ["npm run verify -- --changed 2>&1 | tail -20", "cd /w && npm test -- a.test.ts", "X=1 npm run -s round-trip", "timeout 300 npm test -- a.test.ts", "npm --prefix /w run verify", "npm run backlog -- done x \"built; merged\""]) assert.ok(isSingleCheck([bash(command)]), command);
    for (const command of ["bash tmp/scratch/bench.sh", "for i in 1 2 3; do npm run round-trip; done", "npm run a && npm run b", "npm run a & npm run b", "npm run a 'open"]) assert.ok(!isSingleCheck([bash(command)]), command);
    assert.ok(!isSingleCheck([bash("npm test"), bash("npm run build")]));
    assert.ok(!isSingleCheck([]));
    const timed = (timeout: number) => [{ type: "tool_use", name: "Bash", input: { command: "npm run verify -- --changed", timeout } }];
    assert.ok(isSingleCheck(timed(175_000)) && isSingleCheck(timed(CACHE_MS)));
    assert.ok(!isSingleCheck(timed(600_000)), "a timeout past the cache is the agent's own choice");
  });

  it("fires once per agent from 5 minutes on, logged as long-turn, and never for a single check or another agent type", () => {
    const dir = mkdtempSync(join(tmpdir(), "long-turn-"));
    const log = join(dir, "fires.jsonl");
    const subagents = join(dir, "sess", "subagents");
    const was = process.env["HOOK_FIRE_LOG"];
    process.env["HOOK_FIRE_LOG"] = log;
    const agent = (id: string, type: string, lines: string[]) => {
      writeFileSync(join(subagents, `agent-${id}.jsonl`), lines.join("\n") + "\n");
      return { session_id: "s1", agent_id: id, agent_type: type, transcript_path: join(dir, "sess.jsonl"), tool_name: "Bash" };
    };
    const dirs = { context: join(dir, "context"), idle: join(dir, "idle"), longTurn: join(dir, "long-turn") };
    try {
      mkdirSync(subagents, { recursive: true });
      const s2 = agent("s2", "researcher", [call("m1", START, "bash bench.sh a"), call("m1", START, "bash bench.sh b")]);
      assert.equal(nudgeFor(s2, {}, dirs, START + CACHE_MS - 1), null);
      assert.equal(nudgeFor(s2, {}, dirs, START + 6.5 * 60_000), longTurnText(6.5 * 60_000));
      assert.match(longTurnText(6.5 * 60_000), /^This turn ran 6 minutes, past your 5-minute prompt cache/);
      assert.match(longTurnText(6.5 * 60_000), /a Bash timeout of 175000 ms.*calls of at most 170 s/);
      assert.equal(nudgeFor(s2, {}, dirs, START + 2 * CACHE_MS), null, "once per agent");
      assert.equal(longTurnDue(agent("w1", "worker", [call("m1", START, "npm run verify -- --changed")]), dirs.longTurn, START + 2 * CACHE_MS), null);
      assert.equal(longTurnDue(agent("p1", "phase-owner", [call("m1", START, "bash bench.sh")]), dirs.longTurn, START + 2 * CACHE_MS), null);
      const lines = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l) as Record<string, unknown>);
      assert.deepEqual(lines.map((l) => [l["hook"], l["kind"], l["agent"]]), [["long-turn", "nudge", "s2"]]);
    } finally {
      if (was === undefined) delete process.env["HOOK_FIRE_LOG"];
      else process.env["HOOK_FIRE_LOG"] = was;
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("count-calls: fire log", () => {
  it("logs one line for each nudge and none for a pass-through", () => {
    const dir = mkdtempSync(join(tmpdir(), "fire-log-"));
    const log = join(dir, "fires.jsonl");
    const dirs = { context: join(dir, "context"), idle: join(dir, "idle"), longTurn: join(dir, "long-turn") };
    const transcript = join(dir, "sess.jsonl");
    const subagents = join(dir, "sess", "subagents");
    const env = { [THRESHOLD_ENV]: "1000" };
    const was = process.env["HOOK_FIRE_LOG"];
    process.env["HOOK_FIRE_LOG"] = log;
    try {
      mkdirSync(subagents, { recursive: true });
      writeFileSync(join(subagents, "agent-w1.jsonl"), JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 2_000 } } }) + "\n");
      assert.equal(nudgeFor({ session_id: "s1", agent_id: "w1", agent_type: "Explore", transcript_path: transcript }, env, dirs), null);
      const researcher = { session_id: "s1", agent_id: "r1", agent_type: "researcher", transcript_path: join(dir, "none.jsonl") };
      for (let i = 0; i < IDLE + 5; i++) assert.equal(nudgeFor(researcher, env, dirs), null, "a researcher gets no idle nudge");
      assert.ok(!existsSync(log));
      const worker = { session_id: "s1", agent_id: "w1", agent_type: "worker", transcript_path: transcript };
      assert.match(nudgeFor(worker, env, dirs), /^Your context is at 2k tokens, past the context threshold of 1k\./);
      assert.equal(nudgeFor(worker, env, dirs), null);
      const idle = { session_id: "s1", agent_id: "w2", agent_type: "worker", transcript_path: join(dir, "none.jsonl"), tool_name: "Read" };
      const texts = Array.from({ length: IDLE }, () => nudgeFor(idle, env, dirs));
      assert.deepEqual(texts, [...Array(IDLE - 1).fill(null), IDLE_TEXT]);
      const lines = readFileSync(log, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l) as Record<string, unknown>);
      assert.deepEqual(
        lines.map((l) => [l["hook"], l["kind"], l["session"], l["agent"], l["agentType"]]),
        [
          ["count-calls", "nudge", "s1", "w1", "worker"],
          ["count-calls-idle", "nudge", "s1", "w2", "worker"],
        ],
      );
    } finally {
      if (was === undefined) delete process.env["HOOK_FIRE_LOG"];
      else process.env["HOOK_FIRE_LOG"] = was;
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // Spawned on purpose, once: the hook reads its input from stdin and prints the nudge as a PostToolUse answer.
  it("run as the hook, prints the warning as additionalContext", () => {
    const dir = mkdtempSync(join(tmpdir(), "count-calls-hook-"));
    const agent = `count-calls-test-${process.pid}`;
    const subagents = join(dir, "sess", "subagents");
    try {
      mkdirSync(subagents, { recursive: true });
      writeFileSync(join(subagents, `agent-${agent}.jsonl`), JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 2_000 } } }) + "\n");
      const input = { session_id: "s1", agent_id: agent, agent_type: "researcher", transcript_path: join(dir, "sess.jsonl") };
      const ran = spawnSync("node", [hook], { input: JSON.stringify(input), encoding: "utf8", env: { ...process.env, HOOK_FIRE_LOG: join(dir, "fires.jsonl"), [THRESHOLD_ENV]: "1000" } });
      assert.deepEqual(JSON.parse(ran.stdout), {
        hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: workerWarning(2_000, 1_000, "researcher") },
      });
    } finally {
      rmSync(tmpPath("cache", "worker-context", agent), { force: true });
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("acts on a worker, a researcher and the project's own agents, and counts no idle calls of one that reads pages whole", () => {
    const { counted, warned } = agentTypes({ agents: ["planner", "editor"], wholePages: ["editor"] });
    assert.deepEqual([[...counted], [...warned]], [["worker", "planner"], ["worker", "planner", "editor", "researcher"]]);
    assert.deepEqual([...agentTypes({}).warned], ["worker", "researcher"]);
  });
});
