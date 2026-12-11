import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { recordStart, sessionField } from "../conduct.ts";
import { countDiff, gitHead, lineKinds, pathKind, sessionLineStats, type LineKind } from "./git-line-stats.ts";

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
    const dir = mkdtempSync(join(tmpdir(), "git-line-stats-"));
    const git = (...args: string[]) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd: dir, encoding: "utf8" });
    git("init", "-q");
    writeFileSync(join(dir, "a.txt"), "one\ntwo\nthree\n");
    git("add", ".");
    git("commit", "-qm", "start");
    const start = gitHead(dir);
    assert.match(start ?? "", /^[0-9a-f]{40}$/);
    writeFileSync(join(dir, "a.txt"), "one\nTWO\nthree\nfour\n");
    git("commit", "-qam", "work");
    writeFileSync(join(dir, "a.txt"), "uncommitted\n");
    const stats = sessionLineStats(dir, start);
    assert.equal(stats["head_end"], gitHead(dir));
    assert.deepEqual({ ...stats, head_end: undefined }, { head_end: undefined, files_changed: 1, lines_added: 2, lines_removed: 1, lines_modified: 1 });
    assert.deepEqual(sessionLineStats(dir, null), { head_end: gitHead(dir) });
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

  it("counts lines by kind, with a moved block as moved", () => {
    const dir = mkdtempSync(join(tmpdir(), "git-line-stats-"));
    const git = (...args: string[]) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd: dir, encoding: "utf8" });
    git("init", "-q");
    mkdirSync(join(dir, "src"));
    const block = Array.from({ length: 20 }, (_, i) => `  const value${i} = computeSomething(${i}, "moved block line");`);
    writeFileSync(join(dir, "src/a.ts"), ["export function a() {", ...block, "}", ""].join("\n"));
    writeFileSync(join(dir, "src/b.ts"), ["export function b() {", "}", ""].join("\n"));
    writeFileSync(join(dir, "notes.md"), "notes\n");
    git("add", ".");
    git("commit", "-qm", "start");
    const start = gitHead(dir) ?? "";
    writeFileSync(join(dir, "src/a.ts"), ["export function a() {", "}", ""].join("\n"));
    writeFileSync(join(dir, "src/b.ts"), ["export function b() {", ...block, "  return 1;", "}", "export const c = 2;", "export const d = 3;", ""].join("\n"));
    git("commit", "-qam", "move");
    const kinds = lineKinds(dir, start, gitHead(dir) ?? "");
    assert.deepEqual(kinds?.code, { added: 23, removed: 20, moved: 20 });
    assert.deepEqual(kinds?.meta, { added: 0, removed: 0, moved: 0 });
    assert.deepEqual(Object.keys(kinds ?? {}).sort(), ["backlog", "code", "data", "generated", "grammar", "meta", "other", "test"]);
    assert.equal(lineKinds(dir, start, "0".repeat(40)), null);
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
