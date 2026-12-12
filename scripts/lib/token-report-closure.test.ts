// The retro pack's File closure measure: which calls read a file, which reads come after the file was closed, and the
// section's lines; and the closed files of a handoff read from git.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git } from "./git-run.ts";
import { callReadPaths, callReads, closedAt, closureLines, closureRows, type ClosurePhase, sharedReadLines, sharedReadRows } from "./token-report-closure.ts";
import type { Analysis, ToolCallRow } from "./token-report-parse.ts";

const ROOT = "/repo";
const call = (name: string, input: ToolCallRow["input"], tok = 1000, error?: true): ToolCallRow => ({ name, input, tok, ...(error ? { error } : {}) }) as ToolCallRow;
const read = (file: string, tok = 1000) => call("Read", { file_path: file }, tok);
const transcript = (...calls: ToolCallRow[]) => ({ toolCalls: calls }) as Analysis;
const phase = (label: string, closed: string[], ...calls: ToolCallRow[]): ClosurePhase => ({ label, closed, analyses: [transcript(...calls)] });

describe("file closure", () => {
  it("reads a Read's path, and the files a Bash call prints with cat, head, tail or sed -n, repo-relative", () => {
    assert.deepEqual(callReadPaths(read(`${ROOT}/.claude/worktrees/story/scripts/a.ts`), ROOT), ["scripts/a.ts"]);
    assert.deepEqual(callReadPaths(call("Bash", { command: "cat scripts/a.ts && head -n 40 scripts/b.ts | grep x; tail -20 ./scripts/c.ts" }), ROOT), [
      "scripts/a.ts",
      "scripts/b.ts",
      "scripts/c.ts",
    ]);
    assert.deepEqual(callReadPaths(call("Bash", { command: "sed -n 10,40p scripts/d.ts" }), ROOT), ["scripts/d.ts"]);
    assert.deepEqual(callReadPaths(call("Bash", { command: "sed -i s/a/b/ scripts/d.ts; grep -n x scripts/e.ts" }), ROOT), []);
    assert.deepEqual(callReadPaths(call("Read", { file_path: "scripts/a.ts" }, 10, true), ROOT), [], "a failed call reads nothing");
    assert.deepEqual(callReadPaths(call("Edit", { file_path: "scripts/a.ts" }), ROOT), []);
    assert.deepEqual(callReadPaths(call("Bash", { command: "cat > tmp/scratch/x.py <<'EOF'\ncat scripts/a.ts\nEOF\npython3 tmp/scratch/x.py" }), ROOT), [], "a heredoc's body is not a read");
  });

  it("gives each read the lines it took: a Read's offset and limit, a sed -n line script, a head; whole otherwise", () => {
    assert.deepEqual(callReads(call("Read", { file_path: "scripts/a.ts", offset: 10, limit: 5 }), ROOT), [{ path: "scripts/a.ts", lines: [[10, 14]] }]);
    assert.deepEqual(callReads(call("Read", { file_path: "scripts/a.ts" }), ROOT), [{ path: "scripts/a.ts" }]);
    assert.deepEqual(callReads(call("Bash", { command: "sed -n '10,40p;50p' scripts/d.ts; sed -n '9,$p' scripts/e.ts; head -n 40 scripts/b.ts; head scripts/c.ts" }), ROOT), [
      { path: "scripts/d.ts", lines: [[10, 40], [50, 50]] },
      { path: "scripts/e.ts", lines: [[9, Infinity]] },
      { path: "scripts/b.ts", lines: [[1, 40]] },
      { path: "scripts/c.ts", lines: [[1, 10]] },
    ]);
    assert.deepEqual(callReads(call("Bash", { command: "sed -n '/^## A/,/^## /p' scripts/d.ts; tail -20 scripts/c.ts" }), ROOT), [{ path: "scripts/d.ts" }, { path: "scripts/c.ts" }]);
  });

  it("counts a read only in a phase after the one that closed the file, splitting a call's tokens among its paths", () => {
    const rows = closureRows(
      [
        phase("P1", ["scripts/a.ts", "scripts/b.ts"], read("scripts/a.ts")),
        phase("P2", ["scripts/c.ts"], read("scripts/a.ts", 4000), read("scripts/a.ts", 2000), call("Bash", { command: "cat scripts/b.ts scripts/c.ts" }, 3000), read("scripts/c.ts")),
        phase("P3", [], read("scripts/c.ts", 500), read("scripts/new.ts")),
      ],
      ROOT,
    );
    assert.deepEqual(rows, [
      { path: "scripts/a.ts", closedIn: "P1", readIn: "P2", calls: 2, tok: 6000 },
      { path: "scripts/b.ts", closedIn: "P1", readIn: "P2", calls: 1, tok: 1500 },
      { path: "scripts/c.ts", closedIn: "P2", readIn: "P3", calls: 1, tok: 500 },
    ]);
  });

  it("prints the rows and a total, none, or why there is nothing to measure", () => {
    const head = "\n## File closure: reads by a later phase of a file an earlier phase closed (file, closed in, read in, calls, result tokens)";
    assert.deepEqual(closureLines([phase("P1", ["scripts/a.ts"])], ROOT), [head, "  one phase: nothing to measure"]);
    assert.deepEqual(closureLines([phase("P1", []), phase("P2", [], read("scripts/a.ts"))], ROOT), [head, "  no handoff lists a closed file"]);
    assert.deepEqual(closureLines([phase("P1", ["scripts/a.ts"]), phase("P2", [], read("scripts/b.ts"))], ROOT), [head, "  none"]);
    assert.deepEqual(closureLines([phase("P1", ["scripts/a.ts"]), phase("P2", [], read("scripts/a.ts", 12000)), phase("P3", [], read("scripts/a.ts", 3000))], ROOT), [
      head,
      "  scripts/a.ts: closed P1 · read P2 · 1 calls · 12k",
      "  scripts/a.ts: closed P1 · read P3 · 1 calls · 3k",
      "  total: 2 calls · 15k over 1 files",
    ]);
  });

  it("reads the closed files of a story's handoff at a commit, and none where git has no handoff", () => {
    const handoff = "# Demo\n\n## Closed files\n\n- `scripts/a.ts`\n- the tests: `scripts/a.test.ts`\n\n## Open files\n\n- `scripts/c.ts`\n";
    const run = mockGit({ "show abc:docs/plans/active/demo.md": handoff, show: gitFail("fatal: path 'docs/plans/active/other.md' does not exist in 'abc'") });
    assert.deepEqual(closedAt(ROOT, "abc", "demo", run), ["scripts/a.ts", "scripts/a.test.ts"]);
    assert.deepEqual(closedAt(ROOT, "abc", "other", run), []);
    assert.deepEqual(gitCalls(run), ["show abc:docs/plans/active/demo.md", "show abc:docs/plans/active/other.md"]);
  });

  it("reads a handoff from a real repository's commit", () => {
    const root = mkdtempSync(join(tmpdir(), "closure-"));
    try {
      const run = (...args: string[]) => assert.ok(git(root, ...args).ok, args.join(" "));
      run("init", "-q");
      mkdirSync(join(root, "docs", "plans", "active"), { recursive: true });
      writeFileSync(join(root, "docs", "plans", "active", "demo.md"), "# Demo\n\n## Closed files\n\n- `scripts/a.ts`\n");
      run("add", ".");
      run("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "handoff");
      assert.deepEqual(closedAt(root, "HEAD", "demo"), ["scripts/a.ts"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("counts a subagent's reads of a file its owner read before starting it, or an earlier subagent read", () => {
    const n = (c: ToolCallRow, i: number, carry = 0) => ({ ...c, n: i, carry }) as ToolCallRow;
    const owner = { session: "s1", sub: false, id: "", desc: "", start: "t0", toolCalls: [
      n(read("scripts/a.ts"), 1),
      n(call("Agent", { description: "first leaf" }), 2),
      n(read("scripts/late.ts"), 3),
      n(call("Agent", { description: "second leaf" }), 4),
    ] } as unknown as Analysis;
    const leaf = (id: string, desc: string, start: string, ...calls: ToolCallRow[]) => ({ session: "s1", sub: true, id, desc, start, toolCalls: calls }) as unknown as Analysis;
    const first = leaf("aaaaaaaa1", "first leaf", "t1", n(read("scripts/a.ts", 4000), 1, 8000), n(read("scripts/late.ts"), 2), n(read("scripts/b.ts"), 3), n(read("/tmp/brief.md"), 4), n(read("tmp/logs/test-last.log"), 5));
    const second = leaf("bbbbbbbb2", "second leaf", "t2", n(call("Bash", { command: "cat scripts/b.ts scripts/late.ts" }, 2000), 1, 600), n(read("/tmp/brief.md"), 2), n(read("tmp/logs/test-last.log"), 3));
    // late.ts: the first leaf started before the owner read it, so its read is not counted; the second leaf's is
    const rows = sharedReadRows([owner, second, first], ROOT);
    assert.deepEqual(rows, [
      { session: "s1", path: "scripts/a.ts", first: "owner", readers: ["aaaaaaaa1"], calls: 1, tok: 4000, carry: 8000 },
      { session: "s1", path: "scripts/b.ts", first: "aaaaaaaa1", readers: ["bbbbbbbb2"], calls: 1, tok: 1000, carry: 300 },
      { session: "s1", path: "scripts/late.ts", first: "owner", readers: ["bbbbbbbb2"], calls: 1, tok: 1000, carry: 300 },
    ]);
    const lines = sharedReadLines([owner, first, second], ROOT);
    assert.match(lines[0]!, /^\n## Shared reads: /);
    assert.equal(lines[1], "  scripts/a.ts: first owner · again aaaaaaaa · 1 calls · 4k · carry 8k");
    assert.equal(lines.at(-1), "  total: 3 calls · 6k · carry 9k over 3 files; of them first read by the owner: 2 files · carry 8k");
    assert.deepEqual(sharedReadLines([owner], ROOT), [], "no section without a subagent");
  });
});
