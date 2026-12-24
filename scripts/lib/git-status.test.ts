import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { GitRun } from "./git-run.ts";
import { changedPaths, parseStatus, readStatus, statusEntries, statusLines, treeIsClean } from "./git-status.ts";

describe("git status", () => {
  it("reads each entry's code and path, and a rename's old path from either column", () => {
    const entries = parseStatus(" M src/a.ts\0A  docs/b.md\0?? new file.ts\0R  to.ts\0from.ts\0 R c.md\0a.md\0DU  lead.md\0");
    assert.deepEqual(entries, [
      { code: " M", path: "src/a.ts" },
      { code: "A ", path: "docs/b.md" },
      { code: "??", path: "new file.ts" },
      { code: "R ", path: "to.ts", from: "from.ts" },
      { code: " R", path: "c.md", from: "a.md" },
      { code: "DU", path: " lead.md" },
    ]);
    assert.deepEqual(changedPaths(entries), ["src/a.ts", "docs/b.md", "new file.ts", "to.ts", "from.ts", "c.md", "a.md", " lead.md"]);
    assert.deepEqual(parseStatus(""), []);
  });

  it("throws on an entry git never prints: one with its first space cut, with no NUL, no code or no path, or a rename with no old path", () => {
    for (const out of ["M src/a.ts\0", " M src/a.ts", "   a.ts\0", "X  a.ts\0", " M \0", "\0", "R  to.ts\0"])
      assert.throws(() => parseStatus(out), /printed an entry it never prints/, JSON.stringify(out));
  });

  it("asks git with the arguments given, and throws git's message when it fails", () => {
    const asked: string[] = [];
    const run: GitRun = (cwd, ...args) => (asked.push(`${cwd}: ${args.join(" ")}`), { ok: true, out: " M a.md\0" });
    assert.deepEqual(statusEntries("/r", run, "--", "a.md"), [{ code: " M", path: "a.md" }]);
    assert.deepEqual(asked, ["/r: status --porcelain=v1 -z -- a.md"]);
    const failing: GitRun = () => ({ ok: false, out: "fatal: no", reason: "other" });
    assert.throws(() => statusEntries("/r", failing), /^Error: git status --porcelain=v1 -z failed in \/r \(other\): fatal: no$/);
    assert.throws(() => treeIsClean("/r", failing), /fatal: no$/);
    assert.deepEqual(readStatus("/r", failing), { ok: false, out: "fatal: no", reason: "other" });
  });

  it("says whether anything changed, and lists the changes as git's short form does, a rename with both paths", () => {
    const answers = (out: string): GitRun => () => ({ ok: true, out });
    assert.deepEqual([treeIsClean("/r", answers("")), treeIsClean("/r", answers("?? new file.ts\0"))], [true, false]);
    assert.equal(statusLines(parseStatus(" M a.ts\0R  to.ts\0from.ts\0")), " M a.ts\nR  from.ts -> to.ts");
  });
});
