import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { recordStart, sessionField } from "../conduct.ts";
import { countDiff, gitHead, lineKinds, pathKind, sessionLineStats, type LineKind } from "./git-line-stats.ts";
import { git, gitRaw } from "./git-run.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";

const HEAD = "a".repeat(40);
const START = "b".repeat(40);

describe("git line stats", () => {
  it("counts hunks by their headers, modified as the smaller side of each hunk", () => {
    const diff = [
      "diff --git a/x.md b/x.md",
      "--- a/x.md",
      "+++ b/x.md",
      "@@ -3,3 +3,5 @@ heading",
      "-a",
      "-b",
      "-c",
      "+--- a removed-looking added line",
      "+b",
      "+c",
      "+d",
      "+e",
      "@@ -10 +11,0 @@",
      "-gone",
      "@@ -0,0 +12 @@",
      "+new",
      "diff --git a/pic.png b/pic.png",
      "Binary files a/pic.png and b/pic.png differ",
    ].join("\n");
    assert.deepEqual(countDiff(diff), { files_changed: 2, lines_added: 6, lines_removed: 4, lines_modified: 3 });
    assert.deepEqual(countDiff(""), { files_changed: 0, lines_added: 0, lines_removed: 0, lines_modified: 0 });
  });

  it("counts only what was committed since the start head", () => {
    const run = mockGit({
      "rev-parse HEAD": HEAD,
      diff: "diff --git a/a.txt b/a.txt\n--- a/a.txt\n+++ b/a.txt\n@@ -2 +2 @@\n-two\n+TWO\n@@ -3,0 +4 @@\n+four\n",
    });
    assert.deepEqual(sessionLineStats("/repo", START, run), { head_end: HEAD, files_changed: 1, lines_added: 2, lines_removed: 1, lines_modified: 1 });
    assert.deepEqual(gitCalls(run), ["rev-parse HEAD", `diff -U0 -M --no-color --no-ext-diff ${START} ${HEAD}`]);
  });

  it("gives only the head when there is no start head or the diff fails, and nothing when HEAD is unreadable", () => {
    const run = mockGit({ "rev-parse HEAD": HEAD, diff: gitFail("bad object") });
    assert.deepEqual(sessionLineStats("/repo", null, run), { head_end: HEAD });
    assert.deepEqual(sessionLineStats("/repo", START, run), { head_end: HEAD });
    assert.deepEqual(gitCalls(run), ["rev-parse HEAD", "rev-parse HEAD", `diff -U0 -M --no-color --no-ext-diff ${START} ${HEAD}`]);
    assert.equal(gitHead("/repo", mockGit({ "rev-parse HEAD": gitFail("not a repo") })), null);
    assert.equal(gitHead("/repo", mockGit({ "rev-parse HEAD": "" })), null);
  });

  it("classifies a path by the first rule that matches", () => {
    const cases: [string, LineKind][] = [
      ["src/parse/lexer.ts", "code"],
      ["scripts/run-queue.ts", "code"],
      ["docs/grammar/.vitepress/theme/custom.css", "code"],
      ["docs/grammar/.vitepress/config.mts", "code"],
      ["src/parse/lexer.test.ts", "test"],
      ["scripts/find.test.mjs", "test"],
      ["src/fixtures/a.json", "test"],
      ["src/realize/leaves.generated.ts", "generated"],
      ["docs/grammar/cheat-sheets/verbs.md", "generated"],
      ["docs/grammar/verbs.md", "grammar"],
      ["docs/meta/interpreter.md", "meta"],
      [".claude/agents/worker.md", "meta"],
      ["AGENTS.md", "meta"],
      ["docs/backlog/stories/x.md", "backlog"],
      ["docs/plans/ready/x.md", "backlog"],
      ["data/lexicon.json", "data"],
      ["package.json", "other"],
      ["scripts/lib/test-times.tsv", "other"],
    ];
    for (const [path, kind] of cases) assert.equal(pathKind(path), kind, path);
  });

  it("counts lines by kind from the plain diff, and moved ones from the colored diff", () => {
    const plain = [
      "diff --git a/src/a.ts b/src/a.ts", "--- a/src/a.ts", "+++ b/src/a.ts", "@@ -2,3 +1,0 @@", "-x", "-y", "-z",
      "diff --git a/notes.md b/notes.md", "--- a/notes.md", "+++ b/notes.md", "@@ -1 +1,2 @@", "-n", "+n", "+m", "",
    ].join("\n");
    const colored = [
      "diff --git a/src/a.ts b/src/a.ts", "--- a/src/a.ts", "+++ b/src/a.ts", "@@ -2,3 +1,0 @@", "\x1b[38;2;1;2;1m-x\x1b[m",
      "diff --git a/notes.md b/notes.md", "--- a/notes.md", "+++ b/notes.md", "@@ -1 +1,2 @@", "\x1b[38;2;1;2;3m+n\x1b[m", "\x1b[38;2;1;2;4m+m\x1b[m", "",
    ].join("\n");
    const run = mockGit({ "-c": (args) => (args.includes("--color=always") ? colored : plain) });
    const kinds = lineKinds("/repo", START, HEAD, run);
    assert.deepEqual(kinds?.code, { added: 0, removed: 3, moved: 0 });
    assert.deepEqual(kinds?.meta, { added: 2, removed: 1, moved: 2 });
    assert.deepEqual(Object.keys(kinds ?? {}).sort(), ["backlog", "code", "data", "generated", "grammar", "meta", "other", "test"]);
    const [first, second] = gitCalls(run);
    assert.match(first!, /^-c core\.quotePath=false diff -U0 -M --no-ext-diff --no-color [b]+ [a]+$/);
    assert.match(second!, /^-c core\.quotePath=false -c color\.diff\.oldMoved=#010201 .* diff -U0 -M --no-ext-diff --color=always --color-moved=zebra /);
  });

  it("gives null when either diff fails", () => {
    assert.equal(lineKinds("/repo", START, HEAD, mockGit({ "-c": gitFail("bad revision") })), null);
    const second = mockGit({ "-c": (args) => (args.includes("--color=always") ? gitFail("boom") : "") });
    assert.equal(lineKinds("/repo", START, HEAD, second), null);
    assert.equal(second.mock.callCount(), 2);
  });

  it("reads a real repo: head, commits since the start head, and a moved block", () => {
    const dir = mkdtempSync(join(tmpdir(), "git-line-stats-"));
    const run = (...args: string[]) => {
      const r = git(dir, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args);
      assert.ok(r.ok, r.out);
    };
    run("init", "-q");
    mkdirSync(join(dir, "src"));
    const block = Array.from({ length: 20 }, (_, i) => `  const value${i} = computeSomething(${i}, "moved block line");`);
    writeFileSync(join(dir, "src/a.ts"), ["export function a() {", ...block, "}", ""].join("\n"));
    writeFileSync(join(dir, "src/b.ts"), ["export function b() {", "}", ""].join("\n"));
    run("add", ".");
    run("commit", "-qm", "start");
    const start = gitHead(dir) ?? "";
    assert.match(start, /^[0-9a-f]{40}$/);
    writeFileSync(join(dir, "src/a.ts"), ["export function a() {", "}", ""].join("\n"));
    writeFileSync(join(dir, "src/b.ts"), ["export function b() {", ...block, "  return 1;", "}", "export const c = 2;", "export const d = 3;", ""].join("\n"));
    run("commit", "-qam", "move");
    writeFileSync(join(dir, "src/b.ts"), "uncommitted\n");
    const head = gitHead(dir) ?? "";
    assert.deepEqual(lineKinds(dir, start, head, gitRaw)?.code, { added: 23, removed: 20, moved: 20 });
    assert.equal(lineKinds(dir, start, "0".repeat(40)), null);
    assert.deepEqual(sessionLineStats(dir, start), { head_end: head, files_changed: 2, lines_added: 23, lines_removed: 20, lines_modified: 0 });
    assert.deepEqual(sessionLineStats(dir, null), { head_end: head });
  });

  it("reads a session's start head back from the run log", () => {
    const f = join(mkdtempSync(join(tmpdir(), "git-line-stats-")), "full-runs.jsonl");
    recordStart(f, { proposal: "a.md", session: "s1", head_start: "abc" });
    recordStart(f, { proposal: "a.md", session: "s2", head_start: null });
    assert.equal(sessionField(f, "s1", "head_start"), "abc");
    assert.equal(sessionField(f, "s2", "head_start"), null);
    assert.equal(sessionField(f, "s3", "head_start"), null);
    assert.equal(sessionField(join(f, "missing"), "s1", "head_start"), null);
  });
});
