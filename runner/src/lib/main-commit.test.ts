import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/main-commit.ts";
import { COMMIT_BUSY_PAUSE_MS } from "./main-commit.ts";

describe("commitFiles", () => {
  it("commits only its paths while another file is dirty and another staged", () => {
    const { result } = replay(SCENES, "onlyItsPaths");
    assert.deepEqual(result, {
      result: { ok: true, commit: result.head },
      head: result.head,
      committed: "M\ta.md\nA\tdir/new.md",
      a: "a new",
      staged: "c.md",
      dirty: "b.md",
    });
  });

  it("commits a deleted path", () => {
    const { result } = replay(SCENES, "deletes");
    assert.equal(result.result.ok, true);
    assert.deepEqual({ committed: result.committed, files: result.files }, { committed: "M\ta.md\nD\tgone.md", files: { "a.md": "a new\n", "gone.md": null } });
  });

  it("retries a busy index and commits once", () => {
    const { result } = replay(SCENES, "busy");
    assert.equal(result.result.ok, true);
    assert.deepEqual(result.pauses, [COMMIT_BUSY_PAUSE_MS, COMMIT_BUSY_PAUSE_MS]);
  });

  it("refuses a path in a merge conflict before it writes, with the conflict and the other paths left as they were", () => {
    const { result } = replay(SCENES, "conflict");
    assert.deepEqual(result.result, { ok: false, reason: "a.md is in a merge conflict: resolve it first" });
    assert.deepEqual(result.after, result.before);
    assert.equal(result.before.index.split("\n").length, 4, "a side each of a.md, and gone.md");
  });

  it("puts every path back, its text and its index entry, when the commit is refused", () => {
    const { result } = replay(SCENES, "refused");
    assert.deepEqual(result.result, { ok: false, reason: "git commit failed (other): hook refused" });
    assert.deepEqual(result.after, result.before);
    assert.deepEqual(result.before.files, { "a.md": "a dirty\n", "c.md": "c staged\n", "gone.md": "gone.md old\n", "new.md": null });
  });
});
