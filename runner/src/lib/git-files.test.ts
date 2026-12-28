import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readIndex, trackedFiles } from "./git-files.ts";
import { replay } from "./git-replay.ts";
import type { GitRun } from "./git-run.ts";
import { SCENES } from "./git-scenes/git-files.ts";

describe("git ls-files", () => {
  const { result: r } = replay(SCENES, "names");

  it("gives each name as it is: an accent unquoted, the space at either end kept, a renamed file's new name, and one in conflict once", () => {
    assert.deepEqual(r.tracked, [" lead.md", ".gitignore", "both.md", "caf\u00e9.md", "gone.md", "new.md", "sp ace.md", "trail.md "]);
    assert.deepEqual(r.trimmed, ["trail.md "]);
    assert.deepEqual(r.untracked, ["d/ lead.md", "d/sp ace.md", "d/\u00e9t\u00e9.md"]);
    assert.deepEqual(r.checkout, [...r.untracked, ...r.tracked]);
    assert.deepEqual(r.under, [...r.untracked, "both.md"]);
  });

  it("gives an index entry a path, and for one in conflict an entry a side, which it names as no path to commit", () => {
    assert.deepEqual(r.stages, ["0  lead.md", "0 .gitignore", "1 both.md", "2 both.md", "3 both.md", "0 caf\u00e9.md", "0 gone.md", "0 new.md", "0 sp ace.md", "0 trail.md "]);
    // The hashes of `2\n`, `ours\n` and `theirs\n`.
    const sides = ["0cfbf08886fca9a91cb753ec8734c84fcbe52c9f", "b19a1e93bec1317dc6097229e12afaffbfa74dc2", "950b81b7eee953d050aa05a641f8e056c85dd1bd"];
    assert.deepEqual(r.both, sides.map((hash, i) => ({ mode: "100644", hash, stage: i + 1, path: "both.md" })));
    assert.deepEqual(r.conflicts, ["both.md is in a merge conflict: resolve it first", null]);
  });

  it("gives no path and no entry for an empty answer", () => {
    assert.deepEqual(r.none, [{ ok: true, paths: [] }, { ok: true, paths: [] }, { ok: true, entries: [] }]);
  });

  it("hands on git's failure, or throws it, never an empty answer", () => {
    const { result, root } = replay(SCENES, "noRepo");
    const out = "fatal: not a git repository (or any of the parent directories): .git";
    assert.deepEqual(result.returned, Array(3).fill({ ok: false, out, reason: "other" }));
    assert.deepEqual(result.thrown, Array(3).fill(`git ls-files failed in ${root} (other): ${out}`));
  });

  it("throws on an answer git never prints: a path cut short or empty, an entry with no stage, no path or no such mode", () => {
    const answers = (out: string): GitRun => () => ({ ok: true, out });
    for (const out of ["a.md", "a.md\0b.md", "\0", "a.md\0\0"]) assert.throws(() => trackedFiles("/r", answers(out)), /printed an entry it never prints/, JSON.stringify(out));
    for (const out of ["100644 aaa 0\ta.md", "100644 aaa\ta.md\0", "100644 aaa 0\t\0", "644 aaa 0\ta.md\0", "a.md\0"]) assert.throws(() => readIndex("/r", answers(out)), /printed an entry it never prints/, JSON.stringify(out));
  });
});
