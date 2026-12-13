// The Cluster growth measure: cluster ids in commit messages, each session's spans, start and end, the file tokens a
// span read, and the section's lines.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLUSTER_FACTOR } from "./cluster-size.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { clusterGrowthLines, commitClusters, gitTextAt, sessionGrowth, sessionGrowthSessions, storyGrowthSessions, type GrowthSession, type TextAt } from "./token-report-clusters.ts";
import type { Analysis, ToolCallRow } from "./token-report-parse.ts";
import type { StoryRun } from "./token-report-story.ts";

const ROOT = "/repo";
const call = (ctx: number, name: string, input: ToolCallRow["input"], error?: true): ToolCallRow => ({ ctx, name, input, ...(error ? { error } : {}) }) as ToolCallRow;
const bash = (ctx: number, command: string) => call(ctx, "Bash", { command });
const commit = (ctx: number, message: string) => bash(ctx, `git add scripts && git commit -m "${message}"`);
const analysis = (session: string, ctx0: number, calls: ToolCallRow[], sub = false, start = "2026-12-10T10:00:00Z") =>
  ({ session, sub, start, ctx0, toolCalls: calls }) as unknown as Analysis;
const owner = (calls: ToolCallRow[], ctx0 = 8000): GrowthSession => ({ story: null, phase: "s1", analysis: analysis("s1", ctx0, calls) });

/** scripts/a.ts is 1000 tokens, scripts/b.ts three lines of 100 tokens each, scripts/c.ts 500 tokens; nothing else exists. */
const FILES: Record<string, string> = { "scripts/a.ts": "a".repeat(4000), "scripts/b.ts": ["b".repeat(400), "b".repeat(400), "b".repeat(400)].join("\n"), "scripts/c.ts": "c".repeat(2000) };
const textAt: TextAt = (file) => FILES[file] ?? null;

/** A phase: reads its story, sizes its clusters, then C1 (a.ts read and edited), C2 (two lines of b.ts, all of c.ts), then the handoff. */
const PHASE = [
  call(10000, "Read", { file_path: "docs/backlog/stories/story.md" }),
  bash(12000, "npm run -s outline -- --cluster scripts/a.ts scripts/b.ts"),
  call(15000, "Read", { file_path: `${ROOT}/.claude/worktrees/story/scripts/a.ts` }),
  call(20000, "Edit", { file_path: `${ROOT}/.claude/worktrees/story/scripts/a.ts` }),
  commit(30000, "story C1: the a module"),
  call(32000, "Read", { file_path: "scripts/b.ts", offset: 1, limit: 2 }),
  bash(35000, "cat scripts/c.ts tmp/logs/test-last.log"),
  commit(50000, "story C2: b and c"),
  call(52000, "Write", { file_path: "docs/plans/active/story.md" }),
  commit(55000, "story: handoff"),
];

describe("cluster growth", () => {
  it("reads the story and the clusters a commit message names, in -m, a heredoc or a git -C commit", () => {
    assert.deepEqual(commitClusters(`git commit -m "phase-owners C6b: the gate"`), { story: "phase-owners", clusters: ["C6b"] });
    assert.deepEqual(commitClusters(`git -C tmp/worktrees/x.U1 commit -m "$(cat <<'EOF'\ncluster-growth C2, C3: both\n\nCo-Authored-By: x\nEOF\n)"`), {
      story: "cluster-growth",
      clusters: ["C2", "C3"],
    });
    assert.deepEqual(commitClusters(`git commit -m 'story C2+C3: both'`)?.clusters, ["C2", "C3"]);
    assert.deepEqual(commitClusters(`git commit -m "phase-owners C6a, C6b code: the gate"`)?.clusters, ["C6a", "C6b"]);
    assert.equal(commitClusters(`git commit -m "story: handoff"`), null, "a commit naming no cluster");
    assert.equal(commitClusters(`echo "story C1: not a commit"`), null);
  });

  it("gives each cluster its span from the previous commit through its own, after the start, with its read, growth and calls", () => {
    const { spans, edges } = sessionGrowth(owner(PHASE), textAt, ROOT);
    assert.deepEqual(spans, [
      { story: "story", phase: "s1", clusters: ["C1"], calls: 3, read: 1000, growth: 18000 },
      { story: "story", phase: "s1", clusters: ["C2"], calls: 3, read: 700, growth: 20000 },
    ]);
    assert.deepEqual(edges, { story: "story", phase: "s1", start: { calls: 2, from: 8000, to: 12000 }, end: { calls: 2, from: 50000, to: 55000 } });
  });

  it("prints one line per cluster, then the session's start and end, then the mean ratio beside CLUSTER_FACTOR", () => {
    const lines = clusterGrowthLines([owner(PHASE)], textAt, ROOT);
    assert.match(lines[0]!, /^\n## Cluster growth: /);
    assert.deepEqual(lines.slice(1), [
      "  story · s1 · C1: read 1k · growth 18k · ratio 18.0 · 3 calls",
      "  story · s1 · C2: read 1k · growth 20k · ratio 28.6 · 3 calls",
      "  story · s1: start 2 calls, context 8k → 12k · end 2 calls, context 50k → 55k",
      `  mean ratio 23.29 over 2 spans in 1 phase · CLUSTER_FACTOR ${CLUSTER_FACTOR}`,
    ]);
  });

  it("ends one span for both clusters a commit names, from the session's first call when nothing marks a start", () => {
    const calls = [call(9000, "Edit", { file_path: "scripts/a.ts" }), commit(20000, "story C3: part"), call(22000, "Edit", { file_path: "scripts/c.ts" }), commit(40000, "story C3, C4: rest")];
    const { spans, edges } = sessionGrowth(owner(calls), textAt, ROOT);
    assert.deepEqual(spans, [{ story: "story", phase: "s1", clusters: ["C3", "C4"], calls: 4, read: 1500, growth: 32000 }]);
    assert.deepEqual(edges?.start, { calls: 0, from: 8000, to: 8000 });
  });

  it("ends the start at the preflight's commit, after the handoff it wrote, and counts the lines a sed -n range took", () => {
    const calls = [
      call(9000, "Write", { file_path: "docs/plans/active/story.md" }),
      commit(11000, "story: preflight handoff"),
      bash(12000, "sed -n '1,2p' scripts/b.ts"),
      call(14000, "Edit", { file_path: "scripts/c.ts" }),
      commit(20000, "story C1: c"),
    ];
    const { spans, edges } = sessionGrowth(owner(calls), textAt, ROOT);
    assert.deepEqual(edges?.start, { calls: 2, from: 8000, to: 11000 });
    assert.deepEqual(spans, [{ story: "story", phase: "s1", clusters: ["C1"], calls: 3, read: 700, growth: 9000 }]);
    // With no edit before the first cluster commit, the start may end as late as that commit.
    const noEdit = sessionGrowth(owner([bash(9000, "ls"), commit(11000, "story: preflight handoff"), bash(12000, "cat scripts/c.ts"), commit(20000, "story C1: c")]), textAt, ROOT);
    assert.deepEqual(noEdit.edges?.start, { calls: 2, from: 8000, to: 11000 });
  });

  it("prints no cluster commits for a session whose commits name none", () => {
    assert.deepEqual(clusterGrowthLines([owner([commit(20000, "story: handoff")])], textAt, ROOT).slice(1), ["  no cluster commits"]);
  });

  it("leaves a subagent's calls out, in --session and in --story", () => {
    const leaf = analysis("s1", 1000, [call(2000, "Read", { file_path: "scripts/c.ts" }), commit(90000, "story C9: a leaf's commit")], true);
    const main = analysis("s1", 8000, PHASE);
    const viaSession = sessionGrowthSessions([leaf, main]);
    assert.deepEqual(viaSession.map((s) => s.analysis), [main]);
    const run = { id: "story", sessions: [{ id: "s1", role: "phase-owner", phase: "P1", start: "t" }] } as unknown as StoryRun;
    const viaStory = storyGrowthSessions(run, [leaf, main]);
    assert.deepEqual(viaStory.map((s) => [s.story, s.phase, s.analysis]), [["story", "P1", main]]);
    const lines = clusterGrowthLines(viaStory, textAt, ROOT);
    assert.deepEqual(lines.slice(1), [
      "  story · P1 · C1: read 1k · growth 18k · ratio 18.0 · 3 calls",
      "  story · P1 · C2: read 1k · growth 20k · ratio 28.6 · 3 calls",
      "  story · P1: start 2 calls, context 8k → 12k · end 2 calls, context 50k → 55k",
      `  mean ratio 23.29 over 2 spans in 1 phase · CLUSTER_FACTOR ${CLUSTER_FACTOR}`,
    ]);
  });

  it("keeps a span whose context fell, or that read no file, out of the mean", () => {
    const calls = [call(9000, "Edit", { file_path: "scripts/a.ts" }), commit(20000, "story C1: a"), bash(21000, "ls"), commit(5000, "story C2: compacted"), bash(6000, "ls"), commit(9000, "story C3: nothing read")];
    const lines = clusterGrowthLines([owner(calls)], textAt, ROOT);
    assert.deepEqual(lines.slice(2, 4), [
      "  story · s1 · C2: read 0k · growth -15k · ratio none (context fell) · 2 calls",
      "  story · s1 · C3: read 0k · growth 4k · ratio none (no file read) · 2 calls",
    ]);
    assert.equal(lines.at(-1), `  mean ratio 12.00 over 1 span in 1 phase · CLUSTER_FACTOR ${CLUSTER_FACTOR}`);
  });
});

describe("gitTextAt", () => {
  it("reads a file as it stood at the commit a call made, else as it is now, and asks git once per file and commit", () => {
    const run = mockGit({
      log: "bbbbbbbbbb\x002026-12-10T11:00:00Z\x00story C2: b and c\naaaaaaaaaa\x002026-12-10T10:30:00Z\x00story C1: the a module\n",
      "show aaaaaaaaaa:scripts/a.ts": "a at C1",
      "show bbbbbbbbbb:scripts/gone.ts": gitFail("fatal: path 'scripts/gone.ts' does not exist in 'bbbbbbbbbb'"),
      "show bbbbbbbbbb:scripts/b.ts": gitFail("fatal: bad object bbbbbbbbbb"),
    });
    const textAt = gitTextAt("/nowhere", [owner(PHASE)], run);
    assert.equal(textAt("scripts/a.ts", PHASE[4]!), "a at C1");
    assert.equal(textAt("scripts/a.ts", PHASE[4]!), "a at C1");
    assert.equal(textAt("scripts/gone.ts", PHASE[7]!), null);
    assert.equal(textAt("scripts/c.ts", PHASE[0]!), null);
    assert.throws(() => textAt("scripts/b.ts", PHASE[7]!), /^Error: git show bbbbbbbbbb:scripts\/b\.ts in \/nowhere: fatal: bad object/);
    assert.deepEqual(gitCalls(run), [
      "log --all --abbrev=10 --format=%h%x00%aI%x00%s --since=2026-12-09T10:00:00.000Z",
      "show aaaaaaaaaa:scripts/a.ts",
      "show bbbbbbbbbb:scripts/gone.ts",
      "show bbbbbbbbbb:scripts/b.ts",
    ]);
  });

  it("throws on a git failure rather than reading it as no commits", () => {
    assert.throws(() => gitTextAt("/nowhere", [], mockGit({ log: gitFail("fatal: not a git repository") })), /not a git repository/);
  });
});
