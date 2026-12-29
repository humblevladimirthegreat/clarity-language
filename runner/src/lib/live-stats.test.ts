import assert from "node:assert/strict";
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { checkoutsMemory, phaseWaits, slotWaits, storyCheckouts } from "./live-locks.ts";
import { agentTranscript } from "./live-log.ts";
import { fakeMachine } from "./live-process-fake.ts";
import { slotLive, summarize, tailReads, transcriptReadouts } from "./live-stats.ts";
import { worktreePath } from "./run-queue-procs.ts";
import type { RunnerLock } from "./runner-lock.ts";
import { machineLoadLog } from "./machine-load.ts";

const T0 = Date.parse("2026-12-18T10:00:00.000Z");
const at = (min: number): string => new Date(T0 + min * 60_000).toISOString();
const line = (o: unknown): string => `${JSON.stringify(o)}\n`;
const call = (min: number, id: string, name: string, input: unknown, usage?: Record<string, number>): string =>
  line({ type: "assistant", timestamp: at(min), message: { content: [{ type: "tool_use", id, name, input }], ...(usage ? { usage } : {}) } });
/** A tool result; a passing one prints a pass line, which a check's verdict reads (`checkVerdict`). */
const result = (min: number, id: string, isError = false): string =>
  line({ type: "user", timestamp: at(min), message: { content: [{ type: "tool_result", tool_use_id: id, content: isError ? "x" : "verify: PASS, 0 new", is_error: isError }] } });
const usage = { input_tokens: 10, cache_read_input_tokens: 140_000, cache_creation_input_tokens: 2_000 };
/** Transcript lines as a subagent's own file holds them: every record marked `isSidechain`. */
const side = (text: string): string => text.split("\n").filter(Boolean).map((l) => line({ ...JSON.parse(l), isSidechain: true })).join("");

/** A main checkout under a temp folder with story `id`'s open `claude -p` session `sess`, and its projects folder. */
function fixture(id = "s1", sess = "sess"): { root: string; projects: string; owner: string; done(): void } {
  const root = mkdtempSync(join(tmpdir(), "live-stats-"));
  const state = join(worktreePath(id, root), "tmp", "state");
  mkdirSync(state, { recursive: true });
  writeFileSync(join(state, "full-runs.jsonl"), line({ role: "phase", story: id, phase: "1", session: sess, start: at(0) }));
  const projects = join(root, "projects");
  mkdirSync(join(projects, "p", sess, "subagents"), { recursive: true });
  return { root, projects, owner: join(projects, "p", `${sess}.jsonl`), done: () => rmSync(root, { recursive: true, force: true }) };
}

describe("live stats: transcripts", () => {
  it("reads the open call, the last check passed or failed, and the context", () => {
    const text = call(1, "a", "Bash", { command: "cd /wt && npm run verify -- --changed" }) + result(3, "a", true) + call(4, "b", "Bash", { command: "npm test -- x.ts" }) + result(5, "b") + call(6, "c", "Edit", { file_path: "/x" }, usage);
    const s = summarize(text);
    assert.deepEqual(s.open, { word: "editing", since: at(6), title: null, label: "x", description: null });
    assert.deepEqual(s.lastCheck, { word: "tests", passed: true, at: at(5) });
    assert.equal(s.context, 142_010);
    assert.deepEqual(summarize(call(1, "a", "Bash", { command: "npm run build" }) + result(2, "a", true)).lastCheck, { word: "build", passed: false, at: at(2) });
    assert.equal(summarize(call(1, "a", "Read", { file_path: "/x" }) + result(2, "a")).open, null, "no call open: thinking");
    const owner = call(1, "a", "Bash", { command: "npm run build" }) + result(2, "a");
    assert.equal(summarize(owner + side(call(3, "b", "Bash", { command: "npm test" }) + result(4, "b"))).lastCheck?.at, at(2), "a file of its own leaves a subagent's records out");
    assert.deepEqual(summarize(side(owner)).lastCheck, { word: "build", passed: true, at: at(2) }, "a subagent's own file, every record a sidechain, keeps them");
  });

  it("keeps the last closed call, its label and verdict, and the last line of text", () => {
    const text = (min: number, t: string): string => line({ type: "assistant", timestamp: at(min), message: { content: [{ type: "text", text: t }] } });
    const check = call(1, "a", "Bash", { command: "cd /wt && npm test -- a.test.ts", description: "shape tests of C1" });
    assert.deepEqual(summarize(check + result(2, "a")).last, { word: "tests", label: "shape tests of C1", at: at(2), passed: true }, "after a passed check");
    assert.deepEqual(summarize(check + result(2, "a", true)).last, { word: "tests", label: "shape tests of C1", at: at(2), passed: false }, "after a failed check");
    const edit = call(1, "a", "Edit", { file_path: "/wt/a/live-stats.ts" });
    assert.deepEqual(summarize(edit + result(2, "a")).last, { word: "editing", label: "live-stats.ts", at: at(2), passed: null }, "a call with no verdict");
    assert.equal(summarize(edit + result(2, "a", true)).last?.passed, false, "a failed call");
    const s = summarize(text(1, "  Now C2: the schema.  ") + check + text(2, " ") + result(3, "a") + line({ type: "user", timestamp: at(4), message: { content: [{ type: "text", text: "not the owner's" }] } }));
    assert.deepEqual(s.step, { text: "Now C2: the schema.", at: at(1) }, "the last non-empty assistant text, trimmed");
    assert.equal(summarize(check).step, null, "no text yet");
  });

  it("reads a check's verdict from its output, not its exit code, since a check piped into `tail` exits 0", () => {
    const piped = (out: unknown): boolean | null | undefined =>
      summarize(call(1, "a", "Bash", { command: "npm run -s verify 2>&1 | tail -15" }) + line({ type: "user", timestamp: at(2), message: { content: [{ type: "tool_result", tool_use_id: "a", content: out, is_error: false }] } })).lastCheck?.passed;
    assert.equal(piped("verify: started: table blocks\nmem-guard: stopped npm run verify (pid 1) and all 41 of its processes"), false, "the memory guard's stop");
    assert.equal(piped("verify --changed: FAIL, 5 new, 0 resolved"), false);
    assert.equal(piped([{ type: "text", text: "build FAILED" }]), false, "a result of text blocks");
    assert.equal(piped("3 failing tests in a.test.ts; each is listed above"), false);
    assert.equal(piped("verify: PASS, 0 new, 2 resolved"), true);
    assert.equal(piped("✓ all 1,234 tests passed; 0 test cost warning line(s) above"), true);
    assert.equal(piped("waiting for memory before a heavy run"), null, "no verdict line: unknown");
  });

  it("shows a subagent's activity beside the owner's, marks its check, and reads the context against the threshold", () => {
    const f = fixture();
    try {
      writeFileSync(f.owner, call(1, "a", "Agent", { subagent_type: "worker", description: "C1 leaf" }, usage));
      const subs = join(f.projects, "p", "sess", "subagents");
      writeFileSync(join(subs, "agent-x1.meta.json"), JSON.stringify({ agentType: "worker", description: "C1 leaf" }));
      writeFileSync(join(subs, "agent-x1.jsonl"), side(call(2, "s", "Bash", { command: "npm run verify -- --changed" }) + result(4, "s") + call(5, "t", "Bash", { command: "npm test" })));
      const read = transcriptReadouts("s1", { mainRoot: f.root, projects: f.projects, threshold: 180_000 });
      assert.deepEqual(read.activity, {
        word: "subagent",
        since: at(1),
        title: "worker: C1 leaf",
        label: "worker: C1 leaf",
        last: null,
        sub: { type: "worker", word: "tests", since: at(5), title: null, label: "npm test", last: { word: "scoped verify", label: "npm run verify -- --changed", at: at(4), passed: true } },
      });
      assert.deepEqual(read.lastCheck, { word: "scoped verify", passed: true, at: at(4), agent: "worker" });
      assert.deepEqual(read.context, { tokens: 142_010, limit: 180_000, warned: false });
      const markers = join(worktreePath("s1", f.root), "tmp", "cache", "context-threshold");
      mkdirSync(markers, { recursive: true });
      writeFileSync(join(markers, "sess"), "warned\n");
      assert.equal(transcriptReadouts("s1", { mainRoot: f.root, projects: f.projects, threshold: 180_000 }).context?.warned, true, "orange once warned");
    } finally {
      f.done();
    }
  });

  it("reads a transcript's tail again only once its size changes", () => {
    const f = fixture();
    try {
      writeFileSync(f.owner, call(1, "a", "Read", { file_path: "/x" }));
      const env = { mainRoot: f.root, projects: f.projects };
      transcriptReadouts("s1", env);
      const before = tailReads.count;
      assert.equal(transcriptReadouts("s1", env).activity?.word, "reading");
      assert.equal(tailReads.count, before, "same size: the summary is reused");
      appendFileSync(f.owner, result(2, "a"));
      const after = transcriptReadouts("s1", env).activity;
      assert.equal(after?.word, "thinking");
      assert.deepEqual([after?.label, after?.last], [null, { word: "reading", label: "x", at: at(2), passed: null }], "between calls: the last closed one");
      assert.equal(tailReads.count, before + 1);
    } finally {
      f.done();
    }
  });

  it("finds a session-transport owner by its launch request, and takes its threshold from the request", () => {
    const f = fixture("s2", "req-1");
    try {
      writeFileSync(join(worktreePath("s2", f.root), "tmp", "state", "full-runs.jsonl"), line({ role: "phase", story: "s2", session: "req-1", start: at(0), transport: "session" }));
      const subs = join(f.projects, "p", "driver", "subagents");
      mkdirSync(subs, { recursive: true });
      writeFileSync(join(subs, "agent-other.jsonl"), line({ type: "user", message: { content: "Your launch request is `req-9`." } }));
      writeFileSync(join(subs, "agent-own.jsonl"), line({ type: "user", message: { content: "Your launch request is `req-1`. Go." } }) + call(1, "a", "Bash", { command: "git commit -m x" }, usage));
      const launches = join(f.root, "tmp", "state", "queues", "launches");
      mkdirSync(launches, { recursive: true });
      writeFileSync(join(launches, "req-1.request.json"), JSON.stringify({ contextThreshold: 300_000 }));
      assert.equal(agentTranscript("req-1", at(0), f.projects), join(subs, "agent-own.jsonl"));
      const read = transcriptReadouts("s2", { mainRoot: f.root, projects: f.projects, threshold: 180_000 });
      assert.equal(read.activity?.word, "committing");
      assert.equal(read.activity?.label, "git commit -m x");
      assert.deepEqual(read.context, { tokens: 142_010, limit: 300_000, warned: false });
    } finally {
      f.done();
    }
  });
});

describe("live stats: checkouts and locks", () => {
  /** A unit worktree `key` under `root` whose owner record names `owner`. */
  function unit(root: string, key: string, owner: string): string {
    const wt = join(root, "tmp", "worktrees", key);
    const gitDir = join(root, ".git", "worktrees", key);
    mkdirSync(wt, { recursive: true });
    mkdirSync(gitDir, { recursive: true });
    writeFileSync(join(wt, ".git"), `gitdir: ${gitDir}\n`);
    writeFileSync(join(gitDir, "unit-owner.json"), JSON.stringify({ owner, lock: "x" }));
    return wt;
  }

  it("sums the memory of the run worktree and its units from the latest sample, and shows none with no recent sample", () => {
    const f = fixture();
    try {
      unit(f.root, "s1.C1", worktreePath("s1", f.root));
      unit(f.root, "s9.C1", worktreePath("s9", f.root));
      const checkouts = storyCheckouts(f.root, "s1");
      assert.deepEqual(checkouts.map((c) => c.label), ["run/s1", "unit/s1.C1"]);
      const env = { STORY_RUNNER_MACHINE: join(f.root, "machine") };
      const log = machineLoadLog(f.root, env);
      mkdirSync(dirname(log), { recursive: true });
      const sample = { t: at(10), checkoutKb: { main: 9, "run/s1": 1000, "unit/s1.C1": 500, "unit/s9.C1": 7 }, overload: [] };
      writeFileSync(log, line(sample));
      assert.deepEqual(checkoutsMemory(f.root, checkouts, T0 + 11 * 60_000, env), { kb: 1500, at: at(10), parts: [{ checkout: "run/s1", kb: 1000 }, { checkout: "unit/s1.C1", kb: 500 }] });
      assert.equal(checkoutsMemory(f.root, checkouts, T0 + 13 * 60_000, env), null, "older than two minutes");
    } finally {
      f.done();
    }
  });

  it("shows a wait on the heavy lock or a test slot with its holders, and none for a dead ticket", () => {
    const f = fixture();
    try {
      const wt = unit(f.root, "s1.C2", worktreePath("s1", f.root));
      const checkouts = storyCheckouts(f.root, "s1");
      const heavy = join(f.root, "slots", "heavy");
      const test = join(f.root, "slots", "test");
      mkdirSync(heavy, { recursive: true });
      mkdirSync(test, { recursive: true });
      writeFileSync(join(heavy, `wait-${T0}-101.json`), JSON.stringify({ pid: 101, asked: T0, checkout: worktreePath("s1", f.root), command: "scripts/verify.ts" }));
      writeFileSync(join(heavy, "0.holder.json"), JSON.stringify({ pid: 200, project: "other", checkout: "/other", command: "scripts/build.mjs", started: at(-5) }));
      writeFileSync(join(test, `wait-${T0 + 1}-102.json`), JSON.stringify({ pid: 102, asked: T0 + 1, checkout: wt, command: "scripts/test.ts x" }));
      writeFileSync(join(test, `wait-${T0}-103.json`), JSON.stringify({ pid: 103, asked: T0, checkout: "/other", command: "scripts/test.ts" }));
      const machine = fakeMachine({ 101: { start: 1 }, 103: { start: 1 }, 200: { start: 1 }, 300: { start: 1 } });
      const { waits, holds } = slotWaits(checkouts, { heavy, test }, machine);
      assert.deepEqual(waits, [{ lock: "heavy lock", since: at(0), checkout: worktreePath("s1", f.root), holders: [{ project: "other", checkout: "/other", command: "scripts/build.mjs", since: at(-5), pid: 200 }] }]);
      assert.equal(holds, false);
      writeFileSync(join(test, "1.holder.json"), JSON.stringify({ pid: 300, checkout: wt, command: "scripts/test.ts", started: at(0) }));
      assert.equal(slotWaits(checkouts, { heavy, test }, machine).holds, true);
    } finally {
      f.done();
    }
  });

  it("sums the phase's heavy-lock and test-slot waits and its time holding the lock so far, and none when all are zero", () => {
    const f = fixture();
    try {
      const checkouts = storyCheckouts(f.root, "s1");
      const wt = worktreePath("s1", f.root);
      const log = join(f.root, "heavy-runs.jsonl");
      writeFileSync(log, [
        { checkout: wt, asked: at(-10), waitedMs: 9_000 },
        { checkout: wt, asked: at(1), waitedMs: 60_000, ranMs: 120_000 },
        { kind: "test", checkout: wt, asked: at(2), waitedMs: 30_000, ranMs: 40_000 },
        { checkout: "/other", asked: at(3), waitedMs: 5_000, ranMs: 5_000 },
      ].map(line).join(""));
      const shared = join(f.root, "shared-holds.jsonl");
      writeFileSync(shared, [
        { kind: "shared", checkout: wt, asked: at(-1), waitedMs: 0, ranMs: 90_000 },
        { kind: "shared", checkout: wt, asked: at(2), waitedMs: 7_000, ranMs: 50_000 },
        { kind: "shared", checkout: wt, asked: at(3), waitedMs: 0, ranMs: 10_000 },
      ].map(line).join(""));
      assert.deepEqual(phaseWaits({ log, shared }, checkouts, at(0)), { heavyMs: 60_000, testMs: 30_000, heldMs: 120_000, sharedMs: 60_000 });
      assert.equal(phaseWaits({ log, shared }, checkouts, at(5)), null);
      assert.deepEqual(phaseWaits({ log, shared: join(f.root, "none.jsonl") }, checkouts, at(0))?.sharedMs, 0, "no shared-hold log, no shared time");
    } finally {
      f.done();
    }
  });

  it("goes quiet after 15 minutes unwritten, not while a checkout waits; and shows the merge-lock wait", () => {
    const f = fixture();
    try {
      writeFileSync(f.owner, call(1, "a", "Bash", { command: "sleep 9" }));
      utimesSync(f.owner, new Date(T0), new Date(T0));
      const lock: RunnerLock = { pid: 1, started: null, merged: [], stories: ["s1"] };
      const env = { mainRoot: f.root, projects: f.projects, procEnv: {}, machine: fakeMachine() };
      assert.equal(slotLive("s1", lock, T0 + 14 * 60_000, env).quietSince, null);
      assert.equal(slotLive("s1", lock, T0 + 15 * 60_000, env).quietSince, at(0));
      const merging: RunnerLock = { ...lock, mergeWait: { s1: at(10) } };
      mkdirSync(join(f.root, "tmp", "state", "queues"), { recursive: true });
      writeFileSync(join(f.root, "tmp", "state", "queues", "merge.lock"), "4242\nsince x\n");
      const live = slotLive("s1", merging, T0 + 20 * 60_000, env);
      assert.equal(live.quietSince, null, "a lock wait is not quiet");
      assert.deepEqual(live.waits, [{ lock: "merge lock", since: at(10), checkout: null, holders: [{ project: null, checkout: null, command: null, since: null, pid: 4242 }] }]);
    } finally {
      f.done();
    }
  });
});
