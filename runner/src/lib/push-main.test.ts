import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { BackupOutcome } from "./backlog-store-backup.ts";
import { replay } from "./git-replay.ts";
import { PUSHED, SCENES } from "./git-scenes/push-main.ts";
import { backupLine } from "./push-main.ts";

const FETCH = ["fetch", "origin", "main"];
const COUNT = ["rev-list", "--count", "origin/main..main"];
const PUSH = ["push", "origin", "main"];

describe("pushMain", () => {
  it("pushes main and then the store's snapshot, so origin is not behind, and logs nothing when origin took the snapshot", () => {
    const { result: r } = replay(SCENES, "pushes");
    assert.deepEqual({ result: r.result, calls: r.calls, lines: r.lines, behind: r.behind }, { result: null, calls: [FETCH, COUNT, PUSH], lines: [], behind: null });
    assert.equal(r.main[0], r.main[1], "origin's main is the clone's");
    assert.equal(r.snapshot[0], r.snapshot[1], "origin's snapshot is the clone's");
  });

  it("makes no backup when main is not ahead, or when its push or fetch fails, nor under a caller's own git unless handed one", () => {
    const { result: r, root } = replay(SCENES, "noBackup");
    assert.deepEqual([r.notAhead, r.notAheadCalls], [null, [FETCH, COUNT]]);
    // The real backup would commit and push from the folder named: a git that is not the real one gets none by default.
    assert.deepEqual([r.own, r.ownCalls], [null, [FETCH, COUNT, PUSH]]);
    assert.match(r.refused!, /^git push origin main refused: To .*\n ! \[rejected\] +main -> main \(non-fast-forward\)/);
    assert.match(r.offline!, new RegExp(`^git fetch origin main failed: fatal: '${root}/gone' does not appear to be a git repository`));
    assert.equal(r.backups, 0);
  });

  it("logs a backup that throws, as one with no store to read does, and still says main was pushed", () => {
    const { result: r } = replay(SCENES, "noBackup");
    assert.equal(r.thrown, null);
    assert.deepEqual(r.lines, ["backlog backup: not made (no store at the clone)"]);
  });

  it("words each outcome, and has no line for a snapshot origin holds", () => {
    const c1 = PUSHED.commit;
    const outcomes: BackupOutcome[] = [
      PUSHED,
      { ...PUSHED, out: `could not record that origin holds snapshot ${c1}: locked` },
      { ok: false, snapshot: "committed", commit: c1, push: "failed", out: "" },
      { ok: false, snapshot: "committed", commit: c1, push: "failed", out: "no route to host" },
      { ok: false, snapshot: "unchanged", commit: c1, push: "not-fast-forward", out: "! [rejected]" },
      { ok: false, snapshot: "failed", commit: null, push: "skipped", out: "disk full" },
    ];
    assert.deepEqual(outcomes.map(backupLine), [
      null,
      `backlog backup: pushed, but could not record that origin holds snapshot ${c1}: locked`,
      "backlog backup: snapshot not pushed; the next push of main tries again",
      "backlog backup: snapshot not pushed (no route to host); the next push of main tries again",
      "backlog backup: origin refused the snapshot, which is not built on the one it holds (! [rejected]); another clone has written one",
      "backlog backup: no snapshot made (disk full); the next push of main tries again",
    ]);
  });
});
