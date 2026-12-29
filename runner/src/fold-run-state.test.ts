import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { foldCaches, foldResults, foldRunState, mergeJsonl, sessionKey } from "./fold-run-state.js";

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

  it("adds a run's paid replies to those of the main checkout, losing none that either has, and copies a newer report", () => {
    const root = mkdtempSync(join(tmpdir(), "fold-results-"));
    try {
      const [run, main] = [join(root, "run"), join(root, "main")];
      const put = (checkout: string, name: string, text: string, at: number): void => {
        mkdirSync(join(checkout, "tmp", "state", name, ".."), { recursive: true });
        writeFileSync(join(checkout, "tmp", "state", name), text);
        utimesSync(join(checkout, "tmp", "state", name), at, at);
      };
      const read = (name: string) => readFileSync(join(main, "tmp", "state", name), "utf8");
      // The run began with the replies `a` and `b`; since then each checkout paid for one of its own, and the main one's file is newer.
      put(run, "guess/replies.jsonl", '{"r":"a"}\n{"r":"b"}\n{"r":"run"}\n{"r":"b"}\n', 100);
      put(main, "guess/replies.jsonl", '{"r":"a"}\n{"r":"b"}\n{"r":"main"}', 200);
      put(run, "guess/report.md", "run", 200);
      put(main, "guess/report.md", "old", 100);
      put(run, "guess/strong.md", "seeded", 100);
      put(main, "guess/strong.md", "a later run's", 200);
      put(run, "eval/first/results.jsonl", '{"r":"new"}\n', 100);
      put(run, "other/notes.jsonl", "{}\n", 100);
      const folders = ["tmp/state/guess", "tmp/state/eval", "tmp/state/never-made"];
      assert.match(foldRunState(run, join(main, "tmp", "state"), folders), /, 3 files of paid results brought in$/);
      assert.equal(read("guess/replies.jsonl"), '{"r":"a"}\n{"r":"b"}\n{"r":"main"}\n{"r":"run"}\n{"r":"b"}\n');
      assert.deepEqual([read("guess/report.md"), read("guess/strong.md"), read("eval/first/results.jsonl")], ["run", "a later run's", '{"r":"new"}\n']);
      assert.ok(!existsSync(join(main, "tmp", "state", "other")), "only the folders the settings name");
      assert.equal(foldResults(run, main, folders), 0, "a second fold, as after a stop, adds nothing");
      assert.ok(!foldRunState(run, join(main, "tmp", "state"), folders).includes("paid"));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("hands the files the settings name to the main checkout where they are newer, and nothing else of the run's cache folder", () => {
    const root = mkdtempSync(join(tmpdir(), "fold-caches-"));
    try {
      const [run, main] = [join(root, "run", "tmp", "cache"), join(root, "main", "tmp", "cache")];
      const put = (dir: string, name: string, text: string, at: number): void => {
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, name), text);
        utimesSync(join(dir, name), at, at);
      };
      put(run, "jobs.json", "run", 200);
      put(main, "jobs.json", "old", 100);
      put(run, "tests.json", "seeded", 100);
      put(main, "tests.json", "a later merge's", 200);
      put(run, "passes.json", "first", 100);
      put(run, "eslint", "paths of the run", 200);
      const fold = () => foldCaches(join(root, "run"), join(root, "main"), ["jobs.json", "passes.json", "tests.json", "never-made.json"].map((name) => `tmp/cache/${name}`));
      assert.equal(fold(), "fold-run-state: 2 kept files handed back");
      const held = Object.fromEntries(readdirSync(main).map((name) => [name, readFileSync(join(main, name), "utf8")]));
      assert.deepEqual(held, { "jobs.json": "run", "passes.json": "first", "tests.json": "a later merge's" });
      assert.equal(fold(), "fold-run-state: 0 kept files handed back", "each keeps the time it was made");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
