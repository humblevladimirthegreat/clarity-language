import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { recordStart, sessionField } from "../conduct.ts";
import { countDiff, LINE_KINDS, lineKinds, pathKind, type LineKind } from "./git-line-stats.ts";
import { gitFail, mockGit } from "./git-mock.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/git-line-stats.ts";

/** The lines of every kind: `some`, and none of the others. */
const kindsWith = (some: object): object => ({ ...Object.fromEntries(LINE_KINDS.map((kind) => [kind, { added: 0, removed: 0, moved: 0 }])), ...some });

describe("git line stats", () => {
  it("counts hunks by their headers, modified as the smaller side of each hunk; a binary file as a file with no lines", () => {
    // x.md: lines 3-5 replaced by 5 (3 modified), line 10 deleted, one added; notes.md one added; a 20-line block moved
    // from src/a.ts to src/b.ts with 3 more lines; pic.png binary.
    const { result } = replay(SCENES, "session");
    assert.deepEqual(result.stats, { head_end: result.head, files_changed: 5, lines_added: 30, lines_removed: 24, lines_modified: 3 });
    assert.deepEqual(countDiff(""), { files_changed: 0, lines_added: 0, lines_removed: 0, lines_modified: 0 });
  });

  it("gives only the head when there is no start head or the diff fails, and nothing when HEAD is unreadable", () => {
    const { result } = replay(SCENES, "session");
    assert.deepEqual([result.noStart, result.badStart], [{ head_end: result.head }, { head_end: result.head }]);
    assert.deepEqual(replay(SCENES, "noRepo").result, { head: null, stats: {} });
  });

  it("classifies a path by the first rule that matches", () => {
    const cases: [string, LineKind][] = [
      ["src/app/lexer.ts", "code"],
      ["runner/src/run-queue.ts", "code"],
      ["docs/guide/.site/theme/custom.css", "code"],
      ["docs/guide/.site/config.mts", "code"],
      ["src/app/lexer.test.ts", "test"],
      ["scripts/find.test.mjs", "test"],
      ["src/fixtures/a.json", "test"],
      ["src/app/leaves.generated.ts", "generated"],
      ["docs/guide/sheets/keys.md", "generated"],
      ["docs/guide/keys.md", "guide"],
      ["docs/meta/engine.md", "meta"],
      [".claude/agents/worker.md", "meta"],
      ["AGENTS.md", "meta"],
      ["docs/backlog/stories/x.md", "backlog"],
      ["docs/plans/ready/x.md", "backlog"],
      ["data/words.json", "data"],
      ["package.json", "other"],
      ["scripts/lib/test-times.tsv", "other"],
    ];
    const own = { generated: ["docs/guide/sheets/*.md"], guide: ["docs/guide/"], data: ["data/"] };
    for (const [path, kind] of cases) assert.equal(pathKind(path, own), kind, path);
    assert.equal(pathKind("data/words.json", {}), "other", "a kind the project does not name");
  });

  it("counts lines by kind from the plain diff, and moved ones from the colored diff", () => {
    const { result } = replay(SCENES, "session");
    assert.deepEqual(result.kinds, kindsWith({ code: { added: 23, removed: 20, moved: 20 }, meta: { added: 7, removed: 4, moved: 0 } }));
  });

  it("gives null when either diff fails", () => {
    assert.equal(replay(SCENES, "session").result.badEnd, null);
    // Hand-written: the colored diff fails after the plain one of the same commits passed, which no repo makes git do.
    const second = mockGit({ "-c": (args) => (args.includes("--color=always") ? gitFail("boom") : "") });
    assert.equal(lineKinds("/repo", "start", "head", second), null);
    assert.equal(second.mock.callCount(), 2);
  });

  it("counts what a merge commit changed against its first parent, leaving out the lines the rebase brought in from main", () => {
    // The branch replaced a code line and added one, and added a two-line test; main's two meta lines came in by the rebase.
    const { merged, noMerge, noCommit } = replay(SCENES, "merge").result;
    const lines = kindsWith({ code: { added: 2, removed: 1, moved: 0 }, test: { added: 2, removed: 0, moved: 0 } });
    assert.deepEqual(merged, { ok: true, changes: { files_changed: 2, lines_added: 4, lines_removed: 1, lines_modified: 1, commits: 2, lines } });
    assert.match(noMerge.ok ? "" : noMerge.why, /^git rev-list --count main\^1\^1\.\.main\^1\^2 failed: /);
    assert.match(noCommit.ok ? "" : noCommit.why, /^git diff nosuch\^1 nosuch failed: /);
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
