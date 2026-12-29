// The Cluster growth measure: cluster ids in commit messages, each session's spans, start and end, the file tokens a
// span read, and the section's lines.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLUSTER_FACTOR } from "./cluster-size.ts";
import { replay } from "./git-replay.ts";
import { analysis, bash, call, commit, owner, PHASE, ROOT, SCENES } from "./git-scenes/token-report-clusters.ts";
import { clusterGrowthLines, commitClusters, sessionGrowth, sessionGrowthSessions, storyGrowthSessions, type TextAt } from "./token-report-clusters.ts";
import type { ToolCallRow } from "./token-report-parse.ts";
import type { StoryRun } from "./token-report-story.ts";

/** scripts/a.ts is 1000 tokens, scripts/b.ts three lines of 100 tokens each, scripts/c.ts 1000 tokens; nothing else exists. */
const FILES: Record<string, string> = { "scripts/a.ts": "a".repeat(4000), "scripts/b.ts": ["b".repeat(400), "b".repeat(400), "b".repeat(400)].join("\n"), "scripts/c.ts": "c".repeat(4000) };
const textAt: TextAt = (file) => FILES[file] ?? null;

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
      { story: "story", phase: "s1", clusters: ["C2"], calls: 3, read: 1200, growth: 20000 },
    ]);
    assert.deepEqual(edges, { story: "story", phase: "s1", start: { calls: 2, from: 8000, to: 12000 }, end: { calls: 2, from: 50000, to: 55000 } });
  });

  it("prints one line per cluster, then the session's start and end, then the mean ratio beside CLUSTER_FACTOR", () => {
    const lines = clusterGrowthLines([owner(PHASE)], textAt, ROOT);
    assert.match(lines[0]!, /^\n## Cluster growth: /);
    assert.deepEqual(lines.slice(1), [
      "  story · s1 · C1: read 1k · growth 18k · ratio 18.0 · 3 calls",
      "  story · s1 · C2: read 1k · growth 20k · ratio 16.7 · 3 calls",
      "  story · s1: start 2 calls, context 8k → 12k · end 2 calls, context 50k → 55k",
      `  mean ratio 17.33 over 2 spans in 1 phase · CLUSTER_FACTOR ${CLUSTER_FACTOR}`,
    ]);
  });

  it("ends one span for both clusters a commit names, from the session's first call when nothing marks a start", () => {
    const calls = [call(9000, "Edit", { file_path: "scripts/a.ts" }), commit(20000, "story C3: part"), call(22000, "Edit", { file_path: "scripts/c.ts" }), commit(40000, "story C3, C4: rest")];
    const { spans, edges } = sessionGrowth(owner(calls), textAt, ROOT);
    assert.deepEqual(spans, [{ story: "story", phase: "s1", clusters: ["C3", "C4"], calls: 4, read: 2000, growth: 32000 }]);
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
    assert.deepEqual(spans, [{ story: "story", phase: "s1", clusters: ["C1"], calls: 3, read: 1200, growth: 9000 }]);
    // With no edit before the first cluster commit, the start may end as late as that commit.
    const noEdit = sessionGrowth(owner([bash(9000, "ls"), commit(11000, "story: preflight handoff"), bash(12000, "cat scripts/c.ts"), commit(20000, "story C1: c")]), textAt, ROOT);
    assert.deepEqual(noEdit.edges?.start, { calls: 2, from: 8000, to: 11000 });
  });

  it("ends the start at a Bash write to a repo file, but not at one under docs/plans/ or tmp/, or outside the repo", () => {
    const calls = [
      commit(9000, "story: preflight handoff"),
      bash(10000, "sed -i 's/x/y/' tmp/scratch/y"),
      bash(10500, "echo note >> tmp/scratch/notes.md"),
      bash(10600, "echo note > /tmp/scratchpad/notes.md"),
      bash(10800, `python3 - <<'EOF'\nopen("docs/plans/active/story.md", "w").write("x")\nEOF`),
      commit(11000, "story: notes"),
      bash(12000, "sed -i 's/x/y/' scripts/x.ts"),
      commit(14000, "story: later"),
      commit(20000, "story C1: c"),
    ];
    const { spans, edges } = sessionGrowth(owner(calls), textAt, ROOT);
    assert.deepEqual(edges?.start, { calls: 6, from: 8000, to: 11000 });
    assert.deepEqual(spans, [{ story: "story", phase: "s1", clusters: ["C1"], calls: 3, read: 0, growth: 9000 }]);
    // A redirect into a repo file counts, and so does a write whose file the command does not name.
    const redirect = sessionGrowth(owner([commit(9000, "story: preflight handoff"), bash(10000, "echo x > scripts/a.ts"), commit(11000, "story: late"), commit(20000, "story C1: c")]), textAt, ROOT);
    assert.deepEqual([redirect.edges?.start.calls, redirect.spans[0]!.read], [1, 1000]);
    const quoted = sessionGrowth(owner([commit(9000, "story: preflight handoff"), bash(10000, "grep 'x > scripts/a.ts' f > tmp/out"), commit(11000, "story: late"), commit(20000, "story C1: c")]), textAt, ROOT);
    assert.deepEqual([quoted.edges?.start.calls, quoted.spans[0]!.read], [3, 0], "a `>` in quotes writes nothing");
    const unnamed = sessionGrowth(owner([commit(9000, "story: preflight handoff"), bash(10000, `python3 - <<'EOF'\nopen(name, "w")\nEOF`), commit(11000, "story: late"), commit(20000, "story C1: c")]), textAt, ROOT);
    assert.equal(unnamed.edges?.start.calls, 1);
  });

  it("passes over a command that names another story's cluster in a session whose story is known, and reads its own commit past one", () => {
    const test = `cat > a.test.ts <<'EOF'\ngit commit -m "story C1: a"\nEOF`;
    const calls = [bash(9000, "ls"), commit(12000, "own C1: a"), bash(13000, test), commit(15000, "own C2: b")];
    const spans = (all: ToolCallRow[]) => sessionGrowth({ ...owner(all), story: "own" }, textAt, ROOT).spans.map((s) => [s.clusters, s.calls]);
    assert.deepEqual(spans(calls), [[["C1"], 2], [["C2"], 2]]);
    assert.deepEqual(spans([...calls.slice(0, 3), bash(15000, `${test}\ngit commit -m "own C2: b"`)]), [[["C1"], 2], [["C2"], 2]]);
  });

  it("finds a commit a script made by its time, and leaves another story's commit alone", () => {
    const at = (second: number): number => Date.parse("2026-12-10T10:00:00Z") + second * 1000;
    const ran = (row: ToolCallRow, from: number, to: number): ToolCallRow => ({ ...row, ran: { from: at(from), to: at(to) } });
    const calls = [
      ran(bash(9000, "bash tmp/scratch/ci.sh handoff"), 10, 12),
      call(10000, "Edit", { file_path: `${ROOT}/scripts/a.ts` }),
      ran(bash(12000, "bash tmp/scratch/ci.sh 'C1: a' scripts/a.ts"), 30.4, 32),
      ran(bash(13000, "npm test"), 40, 60),
    ];
    const made = (second: number, subject: string) => ({ hash: subject, at: new Date(at(second)).toISOString(), subject, lines: 0 });
    const commits = [made(11, "story: preflight"), made(30, "story C1: a"), made(50, "other C2: b")];
    const { spans, edges } = sessionGrowth({ ...owner(calls), story: "story" }, textAt, ROOT, commits);
    assert.deepEqual(spans.map((s) => [s.clusters, s.calls, s.growth]), [[["C1"], 2, 3000]]);
    assert.equal(edges?.start.calls, 1, "the preflight's commit ends the start");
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
      "  story · P1 · C2: read 1k · growth 20k · ratio 16.7 · 3 calls",
      "  story · P1: start 2 calls, context 8k → 12k · end 2 calls, context 50k → 55k",
      `  mean ratio 17.33 over 2 spans in 1 phase · CLUSTER_FACTOR ${CLUSTER_FACTOR}`,
    ]);
  });

  it("prints a span that read under 1k tokens as unmeasured, and keeps it out of the mean", () => {
    const calls = [call(9000, "Edit", { file_path: "scripts/a.ts" }), commit(20000, "story C1: a"), call(21000, "Edit", { file_path: "scripts/b.ts" }), commit(29000, "story C2: b")];
    const lines = clusterGrowthLines([owner(calls)], textAt, ROOT);
    assert.equal(lines[2], "  story · s1 · C2: read 0k · growth 9k · ratio unmeasured (under 1k read) · 2 calls");
    assert.equal(lines.at(-1), `  mean ratio 12.00 over 1 span in 1 phase · CLUSTER_FACTOR ${CLUSTER_FACTOR}`);
  });

  it("sums a span's growth on both sides of a compaction, whether it ends lower or higher than it began", () => {
    const work = [call(9000, "Edit", { file_path: "scripts/a.ts" }), commit(49000, "story C1: a"), call(367000, "Edit", { file_path: "scripts/c.ts" })];
    for (const [low, end] of [[37000, 80000], [5000, 6000]] as const) {
      const { spans } = sessionGrowth(owner([...work, bash(low, "ls"), commit(end, "story C2: c")]), textAt, ROOT);
      assert.equal(spans[1]!.growth, 367000 - 49000 + end - low);
    }
  });

  it("keeps a span that read no file out of the mean", () => {
    const calls = [call(9000, "Edit", { file_path: "scripts/a.ts" }), commit(20000, "story C1: a"), bash(21000, "ls"), commit(5000, "story C2: compacted"), bash(6000, "ls"), commit(9000, "story C3: nothing read")];
    const lines = clusterGrowthLines([owner(calls)], textAt, ROOT);
    assert.deepEqual(lines.slice(2, 4), [
      "  story · s1 · C2: read 0k · growth 1k · ratio none (no file read) · 2 calls",
      "  story · s1 · C3: read 0k · growth 4k · ratio none (no file read) · 2 calls",
    ]);
    assert.equal(lines.at(-1), `  mean ratio 12.00 over 1 span in 1 phase · CLUSTER_FACTOR ${CLUSTER_FACTOR}`);
  });
});

describe("gitTextAt", () => {
  it("reads a file as it stood at the commit a call made, else as it is now (a deleted file or a folder as no text), asking git once per file and commit, and throws on any other git failure", () => {
    const { result: { b, ...rest }, root } = replay(SCENES, "commits");
    assert.deepEqual(rest, { a: ["a at C1", "a at C1"], gone: null, c: "c now\n", folder: null });
    assert.match(String(b), new RegExp(`^git show \\w{10}:scripts/b\\.ts in ${root}: fatal: bad object \\w{10}:scripts/b\\.ts$`));
  });

  it("throws on a git failure rather than reading it as no commits", () => {
    const { result, root } = replay(SCENES, "noRepo");
    assert.equal(result, `git log --all --abbrev=10 --format=%h%x00%aI%x00%s in ${root}: fatal: not a git repository (or any of the parent directories): .git`);
  });
});
