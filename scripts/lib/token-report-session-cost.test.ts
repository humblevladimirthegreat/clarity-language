// The Dollars and commits section of --session on synthetic transcripts: commit calls, matching them to main, and
// each session's dollars.
import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";

import type { RunLine } from "./full-runs-line.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git, type GitInputRun } from "./git-run.ts";
import type { Transcript } from "./token-report-parse.ts";
import { mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { commitCalls, mainCommits, matchCommits, sessionByTitle, sessionCostLines, sessionCosts, transcriptTitle, type Commit } from "./token-report-session-cost.ts";

const at = (hhmmss: string) => `2026-01-01T${hhmmss}.000Z`;
const use = (id: string, command: string, time: string) =>
  JSON.stringify({ type: "assistant", timestamp: time, message: { id: `m-${id}`, model: "claude-opus-5-5", usage: { input_tokens: 250000 }, content: [{ type: "tool_use", id, name: "Bash", input: { command } }] } });
const result = (id: string, time: string) => JSON.stringify({ type: "user", timestamp: time, message: { content: [{ type: "tool_result", tool_use_id: id, content: "" }] } });
const transcript = (session: string, lines: string[], extra: Partial<Transcript> = {}): Transcript => ({ session, sub: false, lines, start: at("10:00:00"), id: "", desc: "", type: "", parent: null, depth: 0, ...extra });
const commit = (hash: string, time: string, subject: string, lines = 10): Commit => ({ hash, at: `2026-01-01T${time}Z`, subject, lines });

const HEREDOC = "git add a.ts && git commit -q -F - <<'EOF'\nrunner: stop after step\n\nbody\nEOF\ngit log --oneline -1";
const QUOTED = 'git commit -m "docs: the \\"firm\\" reading" -m "more"';

describe("titles", () => {
  const title = (kind: "ai" | "custom", t: string) => JSON.stringify(kind === "ai" ? { type: "ai-title", aiTitle: t } : { type: "custom-title", customTitle: t });
  it("takes a transcript's last title, a rename over the AI's", () => {
    assert.equal(transcriptTitle([title("ai", "First"), title("ai", "Second")].join("\n")), "Second");
    assert.equal(transcriptTitle([title("custom", "Mine"), title("ai", "Later AI")].join("\n")), "Mine");
    assert.equal(transcriptTitle('{"type":"user"}'), null);
    // A title line cut off at the end is one still being written; one cut off mid-file throws, naming the file and line.
    assert.equal(transcriptTitle([title("ai", "First"), '{"type":"ai-title","ai'].join("\n"), "s.jsonl"), "First");
    assert.throws(() => transcriptTitle([title("ai", "First"), '{"type":"ai-title","ai', title("ai", "Last")].join("\n"), "s.jsonl"), /s\.jsonl:2: not a JSON line/);
  });
  it("finds the newest session whose title holds the text, case aside, and leaves an id prefix alone", () => {
    const dir = mkdtempSync(join(tmpdir(), "session-title-"));
    try {
      const write = (id: string, t: string, secs: number) => {
        writeFileSync(join(dir, `${id}.jsonl`), title("ai", t) + "\n");
        utimesSync(join(dir, `${id}.jsonl`), secs, secs);
      };
      write("old", "Memory usage over time", 1000);
      write("new", "Memory usage over time", 2000);
      write("other", "Something else", 3000);
      assert.deepEqual(sessionByTitle([dir], "memory USAGE"), { session: "new", title: "Memory usage over time" });
      assert.equal(sessionByTitle([dir], "no such title"), null);
      assert.equal(sessionByTitle([dir], "oth"), null); // starts other.jsonl: an id prefix
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("commitCalls", () => {
  it("takes each git commit call with when it was issued and when its result came back", () => {
    const t = transcript("s", [use("a", HEREDOC, at("10:00:00")), result("a", at("10:00:30")), use("b", "git status", at("10:01:00")), use("c", QUOTED, at("10:02:00"))]);
    assert.deepEqual(commitCalls(t), [
      { command: HEREDOC, from: at("10:00:00"), to: at("10:00:30") },
      { command: QUOTED, from: at("10:02:00"), to: null },
    ]);
  });
});

describe("matchCommits", () => {
  const calls = [
    { command: HEREDOC, from: at("10:00:00"), to: at("10:00:30") },
    { command: QUOTED, from: at("10:02:00"), to: null },
  ];
  it("matches a commit by author date inside the call and subject named in the command, quotes and backslashes aside", () => {
    const main = [commit("aaa", "10:00:20", "runner: stop after step"), commit("bbb", "10:02:03", 'docs: the "firm" reading'), commit("ccc", "10:00:25", "other: not named")];
    assert.deepEqual(matchCommits(calls, main, new Set()).map((c) => c.hash), ["aaa", "bbb"]);
  });
  it("leaves a commit outside the call's window, and one already taken", () => {
    const main = [commit("aaa", "09:59:00", "runner: stop after step"), commit("bbb", "10:02:03", 'docs: the "firm" reading')];
    assert.deepEqual(matchCommits(calls, main, new Set(["bbb"])), []);
  });
});

describe("mainCommits", () => {
  const LOG = "bbbbbbbbbb\x002026-01-01T11:30:00Z\x00late: after the sessions\naaaaaaaaaa\x002026-01-01T10:00:00Z\x00early: rebased later\n";
  const numstat = () => mock.fn<GitInputRun>(() => ({ ok: true, out: "\x01aaaaaaaaaa\n\n2\t1\ta.txt\n" }));

  it("keeps a commit authored by `until` though rebased after it, drops one authored later, and diffs sizes only when asked", () => {
    const run = mockGit({ "rev-parse --verify --quiet main^{commit}": "aaaaaaaaaa\n", "log main": LOG });
    const runInput = numstat();
    const until = new Date(at("11:00:00"));
    assert.deepEqual(mainCommits("/repo", new Date(at("09:00:00")), { until, run, runInput }), [{ hash: "aaaaaaaaaa", at: "2026-01-01T10:00:00Z", subject: "early: rebased later", lines: 3 }]);
    assert.deepEqual(runInput.mock.calls.map((c) => c.arguments), [["/repo", "aaaaaaaaaa\n", "log", "--stdin", "--no-walk=unsorted", "--abbrev=10", "--format=%x01%h", "--numstat"]]);
    assert.deepEqual(mainCommits("/repo", null, { sizes: false, run, runInput })?.map((c) => [c.subject, c.lines]), [["late: after the sessions", 0], ["early: rebased later", 0]]);
    assert.equal(runInput.mock.callCount(), 1);
    assert.deepEqual(gitCalls(run), [
      "rev-parse --verify --quiet main^{commit}",
      `log main --abbrev=10 --format=%h%x00%aI%x00%s --since=${at("09:00:00")}`,
      "rev-parse --verify --quiet main^{commit}",
      "log main --abbrev=10 --format=%h%x00%aI%x00%s",
    ]);
  });

  it("is null for a missing ref, probes no `-` option, and throws on any other git failure rather than reading it as no commits", () => {
    assert.equal(mainCommits("/repo", null, { ref: "nope", run: mockGit({ "rev-parse": gitFail("") }) }), null);
    assert.throws(() => mainCommits("/repo", null, { run: mockGit({ "rev-parse": gitFail("fatal: not a git repository") }) }), /not a git repository/);
    const all = mockGit({ log: gitFail("fatal: not a git repository") });
    assert.throws(() => mainCommits("/repo", null, { ref: "--all", run: all }), /not a git repository/);
    assert.deepEqual(gitCalls(all), ["log --all --abbrev=10 --format=%h%x00%aI%x00%s"]);
  });

  it("reads a real repository's commits and their sizes", () => {
    const root = mkdtempSync(join(tmpdir(), "main-commits-"));
    try {
      const run = (...args: string[]) => assert.ok(git(root, ...args).ok, args.join(" "));
      run("init", "-q", "-b", "main");
      writeFileSync(join(root, "a.txt"), "1\n2\n3\n");
      run("add", "a.txt");
      run("-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "-m", "first");
      assert.deepEqual(mainCommits(root, null)?.map((c) => [c.subject, c.lines]), [["first", 3]]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("sessionCosts", () => {
  const main = [commit("i1", "10:00:20", "runner: stop after step", 40), commit("r1", "11:00:10", "phase 1: rows", 100)];
  const inter = transcript("inter", [use("a", HEREDOC, at("10:00:00")), result("a", at("10:00:30"))]);
  const sub = transcript("inter", [use("s", "git status", at("10:00:40"))], { sub: true, id: "sub1" });
  const runner = transcript("run", [use("b", 'git commit -m "phase 1: rows"', at("11:00:00")), result("b", at("11:00:15"))], { start: at("11:00:00") });
  const lines = [{ proposal: "demo.md", story: "demo", role: "phase", phase: "P1", session: "run", start: at("11:00:00"), cost_usd: 3 }] as RunLine[];
  const costs = sessionCosts([runner, inter, sub], lines, main);

  it("prices a session no run line names from its transcripts, subagents included, and a runner session by its recorded dollars", () => {
    assert.deepEqual(
      costs.map((c) => [c.session, c.usd, c.recorded, c.subagents]),
      [
        ["inter", 2, false, 1], // two calls of 250k input tokens at $4 per million
        ["run", 3, true, 0],
      ],
    );
  });
  it("gives each session the commits it landed, and prints them with a total", () => {
    assert.deepEqual(costs.map((c) => c.commits.map((k) => k.hash)), [["i1"], ["r1"]]);
    const out = sessionCostLines(costs).join("\n");
    assert.match(out, /inter {2}2026-01-01T10:00 {2}opus-5-5 {2}\$2\.00 \(priced\) {2}1 subagents {2}1 commits {2}40 lines/);
    assert.match(out, /total: \$5\.00, 2 commits, 140 lines/);
  });
});
