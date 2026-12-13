// The Dollars and commits section of --session on synthetic transcripts: commit calls, matching them to main, and
// each session's dollars.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { RunLine } from "./full-runs-line.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/token-report-session-cost.ts";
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
  const { result } = replay(SCENES, "history");
  const sizes = (commits: Commit[] | null) => commits?.map((c) => [c.subject, c.lines]);

  it("keeps a commit authored by `until` though rebased after it, drops one authored later, and diffs sizes only when asked", () => {
    assert.match(result.dates, /^early: rebased later: authored 2026-01-01T10:00:00Z, committed 2026-01-01T11:15:00Z$/m);
    assert.deepEqual(result.window?.map(({ at, subject, lines }) => ({ at, subject, lines })), [{ at: "2026-01-01T10:00:00Z", subject: "early: rebased later", lines: 2 }]);
    assert.deepEqual(sizes(result.noSizes), [["late: after the sessions", 0], ["early: rebased later", 0], ["first", 0]]);
    assert.deepEqual(sizes(result.all), [["late: after the sessions", 1], ["early: rebased later", 2], ["first", 3]]);
    assert.deepEqual(result.all?.map((c) => c.hash), result.noSizes?.map((c) => c.hash));
  });

  it("is null for a missing ref, probes no `-` option, and throws on any other git failure rather than reading it as no commits", () => {
    assert.equal(result.missing, null);
    const noRepo = replay(SCENES, "noRepo");
    const refused = "fatal: not a git repository (or any of the parent directories): .git";
    assert.deepEqual(noRepo.result, {
      main: `git rev-parse --verify --quiet main^{commit} in ${noRepo.root}: ${refused}`,
      all: `git log --all --abbrev=10 --format=%h%x00%aI%x00%s in ${noRepo.root}: ${refused}`,
    });
  });
});

describe("sessionCosts", () => {
  const main = [commit("i1", "10:00:20", "runner: stop after step", 40), commit("r1", "11:00:10", "phase 1: rows", 100)];
  const inter = transcript("inter", [use("a", HEREDOC, at("10:00:00")), result("a", at("10:00:30"))]);
  const sub = transcript("inter", [use("s", "git status", at("10:00:40"))], { sub: true, id: "sub1" });
  const runner = transcript("run", [use("b", 'git commit -m "phase 1: rows"', at("11:00:00")), result("b", at("11:00:15"))], { start: at("11:00:00") });
  const lines = [{ proposal: "demo.md", story: "demo", role: "phase", phase: "P1", session: "run", start: at("11:00:00"), cost_usd: 3 }] as RunLine[];
  const costs = sessionCosts([runner, inter, sub], lines, main);

  it("prices a session no run line names from its transcripts, subagents included, and a runner session by its recorded dollars, with the commits each landed and a total", () => {
    assert.deepEqual(
      costs.map((c) => [c.session, c.usd, c.recorded, c.subagents, c.commits.map((k) => k.hash)]),
      [
        ["inter", 2, false, 1, ["i1"]], // two calls of 250k input tokens at $4 per million
        ["run", 3, true, 0, ["r1"]],
      ],
    );
    const out = sessionCostLines(costs).join("\n");
    assert.match(out, /inter {2}2026-01-01T10:00 {2}opus-5-5 {2}\$2\.00 \(priced\) {2}1 subagents {2}1 commits {2}40 lines/);
    assert.match(out, /total: \$5\.00, 2 commits, 140 lines/);
  });
});
