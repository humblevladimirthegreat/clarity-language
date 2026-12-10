// The retro pack's File closure measure: which calls read a file, which reads come after the file was closed, and the
// section's lines; and the closed files of a handoff read from git.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { callReadPaths, closedAt, closureLines, closureRows, type ClosurePhase } from "./token-report-closure.ts";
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
    const root = mkdtempSync(join(tmpdir(), "closure-"));
    try {
      const git = (...args: string[]) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
      git("init", "-q");
      mkdirSync(join(root, "docs", "plans", "active"), { recursive: true });
      writeFileSync(join(root, "docs", "plans", "active", "demo.md"), "# Demo\n\n## Closed files\n\n- `scripts/a.ts`\n- the tests: `scripts/a.test.ts`\n\n## Open files\n\n- `scripts/c.ts`\n");
      git("add", ".");
      git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "handoff");
      assert.deepEqual(closedAt(root, "HEAD", "demo"), ["scripts/a.ts", "scripts/a.test.ts"]);
      assert.deepEqual(closedAt(root, "HEAD", "other"), []);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
