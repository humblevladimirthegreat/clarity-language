import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { BROKEN_BASELINE, brokenBaselineDue, nudgeDue, runningWorkers, text } from "./nudge-leaf-cap.mjs";

// Hook runs here must not land in the real hook-fire log.
process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const hook = join(root, "runner", "src", "hooks", "nudge-leaf-cap.mjs");

const launch = (id: string, input: object) =>
  JSON.stringify({ type: "assistant", message: { id: `m-${id}`, content: [{ type: "tool_use", id, name: "Agent", input }] } });
const worker = { subagent_type: "worker", description: "C3a", prompt: "…", run_in_background: true };
const notice = (id: string) =>
  JSON.stringify({ type: "user", message: { content: `<task-notification>\n<task-id>b-${id}</task-id>\n<tool-use-id>${id}</tool-use-id>\n<status>completed</status>\n</task-notification>` } });

describe("nudge-leaf-cap", () => {
  it("counts background worker launches with no completion notice", () => {
    const text = [
      launch("t1", worker),
      launch("t2", worker),
      launch("t3", { ...worker, run_in_background: false }),
      launch("t4", { ...worker, subagent_type: "researcher" }),
      notice("t1"),
      launch("t5", worker),
      '{"type":"assistant","message":{"content":[{"type":"tool_u', // cut off mid-write
    ].join("\n");
    assert.deepEqual(runningWorkers(text), ["t2", "t5"]);
  });

  it("nudges a background worker past the leaf cap once per agent, and passes one at the cap", () => {
    const dir = mkdtempSync(join(tmpdir(), "leaf-cap-nudge-"));
    try {
      const transcript = join(dir, "t.jsonl");
      // P1 of urgent-follow-ups started C3a, C3b and C3c in one turn while C4 still ran.
      writeFileSync(transcript, [launch("c4", worker), launch("c3a", worker), launch("c3b", worker)].join("\n") + "\n");
      // The hook reads the machine's cap (MAX_WORKERS); with a cap of 2, c3b is the launch past it.
      const input = { session_id: "s1", transcript_path: transcript, tool_use_id: "c3b", tool_name: "Agent", tool_input: worker };
      const out = spawnSync("node", [hook], { input: JSON.stringify(input), env: { ...process.env, CLAUDE_PROJECT_DIR: dir, LEAF_CAP_NUDGE_DIR: dir, MAX_WORKERS: "2" } }).stdout.toString();
      assert.deepEqual(JSON.parse(out), { hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: text(2) } });
      assert.match(text(2), /^2 background workers are still running, this machine's leaf cap/);
      assert.equal(nudgeDue(input, dir, 2), false, "once an agent");
      assert.equal(nudgeDue({ ...input, session_id: "s2" }, dir, 3), false, "two running under a cap of 3: the third worker passes");
      assert.equal(nudgeDue({ ...input, session_id: "s3", tool_input: { ...worker, run_in_background: false } }, dir, 2), false);
      assert.equal(nudgeDue({ ...input, session_id: "s4" }, dir, 2), true);
      // A phase owner that runs as a subagent: its own transcript holds its launches, not its session's.
      const read: string[] = [];
      const own = (file: string) => (read.push(file), [launch("c4", worker), launch("c3a", worker)].join("\n"));
      assert.equal(nudgeDue({ ...input, agent_id: "a1", agent_type: "phase-owner", transcript_path: join(dir, "driver.jsonl"), tool_use_id: "x" }, dir, 2, own), true);
      assert.deepEqual(read, [join(dir, "driver", "subagents", "agent-a1.jsonl")]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("says once per agent that the full baseline stopped before its tests", () => {
    const dir = mkdtempSync(join(tmpdir(), "broken-baseline-nudge-"));
    try {
      const transcript = join(dir, "t.jsonl");
      writeFileSync(transcript, launch("c1", worker) + "\n");
      const owner = join(dir, "worktree");
      const save = (checkout: string, content: string) => {
        mkdirSync(join(checkout, "tmp", "state"), { recursive: true });
        writeFileSync(join(checkout, "tmp", "state", "verify-baseline.json"), content);
      };
      const input = { session_id: "s1", transcript_path: transcript, tool_use_id: "c1", tool_name: "Agent", tool_input: worker };
      const env = { CLAUDE_PROJECT_DIR: dir };
      const due = (session: string, over: object = {}) => brokenBaselineDue({ ...input, session_id: session, ...over }, join(dir, "markers"), env);

      assert.equal(due("s1"), false, "no baseline");
      for (const passes of [{ fast: false, keys: [], ran: ["tsc", "test"] }, { fast: true, keys: [], ran: ["tsc"] }, { fast: false, keys: [] }]) {
        save(dir, JSON.stringify(passes));
        assert.equal(due("s1"), false, JSON.stringify(passes));
      }
      save(dir, '{ "fast": false, "ra'); // cut off mid-write
      assert.equal(due("s1"), false);

      // P1 of plan-resume: the build failed at tsc for want of a package.
      save(dir, JSON.stringify({ fast: false, keys: [], ran: ["tsc"] }));
      const out = spawnSync("node", [hook], { input: JSON.stringify(input), env: { ...process.env, ...env, LEAF_CAP_NUDGE_DIR: join(dir, "cap"), BROKEN_BASELINE_NUDGE_DIR: join(dir, "markers"), MAX_WORKERS: "2" } }).stdout.toString();
      assert.deepEqual(JSON.parse(out), { hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: BROKEN_BASELINE } });
      assert.equal(due("s1"), false, "once an agent");
      assert.equal(due("s2", { tool_input: { ...worker, run_in_background: false } }), false);
      assert.equal(due("s2"), true);

      // A phase owner that runs as a subagent: the baseline of its launch request's worktree, not the driver's.
      save(owner, JSON.stringify({ fast: false, keys: [], ran: ["tsc", "test"] }));
      const agent = join(dir, "t", "subagents", "agent-a1.jsonl");
      mkdirSync(dirname(agent), { recursive: true });
      writeFileSync(agent, "Your launch request is `r1`.");
      const launches = join(dir, "tmp", "state", "queues", "launches");
      mkdirSync(launches, { recursive: true });
      writeFileSync(join(launches, "r1.request.json"), JSON.stringify({ cwd: owner }));
      assert.equal(due("s3", { agent_id: "a1", agent_type: "phase-owner" }), false);
      save(owner, JSON.stringify({ fast: false, keys: [], ran: ["tsc"] }));
      assert.equal(due("s3", { agent_id: "a1", agent_type: "phase-owner" }), true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
