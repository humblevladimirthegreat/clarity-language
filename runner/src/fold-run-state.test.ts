import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { BUILD_CACHES, foldCaches, foldRunState, mergeJsonl, sessionKey } from "./fold-run-state.js";
import * as jobCache from "../../scripts/lib/build-job-cache.ts";
import * as testCache from "../../scripts/lib/test-cache.ts";

describe("fold-run-state", () => {
  it("keeps one launch-log line per session, the finished one, in start order", () => {
    const started = '{"session":"s1","start":"2026-12-02T10:00:00Z"}';
    const finished = '{"session":"s1","start":"2026-12-02T10:00:00Z","end":"2026-12-02T10:20:00Z","exit":0}';
    const earlier = '{"session":"s0","start":"2026-12-01T10:00:00Z","end":"2026-12-01T10:20:00Z","exit":0}';
    assert.deepEqual(mergeJsonl([[finished], [started, earlier]], "start", sessionKey), [earlier, finished]);
    assert.deepEqual(mergeJsonl([[started], [finished]], "start", sessionKey), [finished]);
    const resumed = '{"session":"s1","start":"2026-12-02T10:00:00Z","end":"2026-12-02T11:00:00Z","exit":0,"cost_usd":3}';
    assert.deepEqual(mergeJsonl([[finished], [resumed]], "start", sessionKey), [resumed]);
    assert.deepEqual(mergeJsonl([[resumed], [finished]], "start", sessionKey), [resumed]);
  });

  it("unions usage readings and hook fires by the whole line, sorted by captured_at seconds or an ISO t", () => {
    const a = '{"captured_at":100,"label":"before x"}';
    const b = '{"captured_at":200,"label":"after x"}';
    const fire = (t: string, hook: string) => JSON.stringify({ t, hook, kind: "deny", session: "s1", agent: null, agentType: null });
    const f1 = fire("2026-12-02T10:00:00Z", "read-guard");
    const f2 = fire("2026-12-02T10:05:00Z", "call-counter");
    const f3 = fire("2026-12-02T10:05:00Z", "read-guard");
    const whole = (l: string) => l;
    assert.deepEqual(
      [mergeJsonl([[b, a], [a]], "captured_at", whole), mergeJsonl([[f1, f3], [f2, f1]], "t", whole)],
      [
        [a, b],
        [f1, f3, f2],
      ],
    );
  });

  it("writes a target whose first line starts with NUL bytes back without them, through a rename", () => {
    const root = mkdtempSync(join(tmpdir(), "fold-run-state-"));
    try {
      const into = join(root, "main", "tmp", "state");
      const runState = join(root, "run", "tmp", "state");
      mkdirSync(into, { recursive: true });
      mkdirSync(runState, { recursive: true });
      const fire = (t: string) => JSON.stringify({ t, hook: "read-guard", kind: "deny", session: "s1", agent: null, agentType: null });
      writeFileSync(join(into, "hook-fires.jsonl"), "\0".repeat(173) + fire("2026-12-02T10:00:00Z") + "\n");
      writeFileSync(join(runState, "hook-fires.jsonl"), fire("2026-12-02T10:05:00Z") + "\n");
      foldRunState(join(root, "run"), into);
      const text = readFileSync(join(into, "hook-fires.jsonl"), "utf8");
      assert.ok(!text.includes("\0"));
      const lines = text.trim().split("\n");
      assert.equal(lines.length, 2);
      for (const line of lines) JSON.parse(line);
      assert.deepEqual(readdirSync(into).filter((n) => n.endsWith(".tmp")), []);
      assert.ok(existsSync(join(into, "hook-fires.jsonl")));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("hands a run's build caches to the main checkout where they are newer, and nothing else of its cache folder", () => {
    const root = mkdtempSync(join(tmpdir(), "fold-caches-"));
    try {
      const [run, main] = [join(root, "run", "tmp", "cache"), join(root, "main", "tmp", "cache")];
      const put = (dir: string, name: string, text: string, at: number): void => {
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, name), text);
        utimesSync(join(dir, name), at, at);
      };
      put(run, "build-jobs.json", "run", 200);
      put(main, "build-jobs.json", "old", 100);
      put(run, "test-results.json", "seeded", 100);
      put(main, "test-results.json", "a later merge's", 200);
      put(run, "claims.json", "first", 100);
      put(run, "eslint", "paths of the run", 200);
      assert.equal(foldCaches(join(root, "run"), main), "fold-run-state: 2 build caches copied");
      const held = Object.fromEntries(readdirSync(main).map((name) => [name, readFileSync(join(main, name), "utf8")]));
      assert.deepEqual(held, { "build-jobs.json": "run", "claims.json": "first", "test-results.json": "a later merge's" });
      assert.equal(foldCaches(join(root, "run"), main), "fold-run-state: 0 build caches copied", "each keeps the time it was made");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("names the files the result caches are kept in", () => {
    for (const file of [jobCache.RESULTS_FILE, jobCache.SCANS_FILE, testCache.RESULTS_FILE, testCache.SCANS_FILE]) assert.ok((BUILD_CACHES as readonly string[]).includes(basename(file)), file);
  });
});
