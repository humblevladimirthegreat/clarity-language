import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { SNAPSHOT_REF, type SnapshotGit } from "./backlog-snapshot.ts";
import { backupStore, restoreStore, SNAPSHOT_ORIGIN_REF } from "./backlog-store-backup.ts";
import { replay } from "./git-replay.ts";
import { filled, grown, SCENES } from "./git-scenes/backlog-store-backup.ts";

// Backup and restore on recorded git, each restore building a real database file in the replay's folder.

const REFSPEC = `${SNAPSHOT_REF}:${SNAPSHOT_REF}`;
const STATE_LIST = ["for-each-ref", "--format=%(refname) %(objectname)", SNAPSHOT_REF];
const BOTH_LIST = [...STATE_LIST, SNAPSHOT_ORIGIN_REF];
/** The git of a call that must run none. */
const NO_GIT: SnapshotGit = { run: () => assert.fail("git ran"), input: () => assert.fail("git ran") };

describe("a store's backup", () => {
  it("commits the dump on the snapshot before it, pushes the ref never forced, and records that origin holds it", () => {
    const { result: r } = replay(SCENES, "backups");
    const commit = r.onOrigin;
    // The first backup's origin ref was locked: origin holds the snapshot all the same, and the clone says it could not write that down.
    assert.deepEqual(r.first, { ok: true, snapshot: "committed", commit, push: "pushed", out: r.first.out });
    assert.match(r.first.out, new RegExp(`^could not record that origin holds snapshot ${commit}: fatal: update_ref failed for ref '${SNAPSHOT_ORIGIN_REF}'`));
    assert.deepEqual(r.firstCalls, [
      STATE_LIST,
      ["commit-tree", r.firstCalls[1]![1]!, "-m", "backlog snapshot: stories 3, epics 1, events 10"],
      ["update-ref", SNAPSHOT_REF, commit, "0".repeat(40)],
      ["push", "origin", REFSPEC],
      ["update-ref", SNAPSHOT_ORIGIN_REF, commit],
    ]);
    // A dump whose tree the ref already holds makes no commit and still pushes, since an earlier push may have failed.
    assert.deepEqual(r.again, { ok: true, snapshot: "unchanged", commit, push: "pushed", out: "" });
    assert.deepEqual(r.againCalls, [["push", "origin", REFSPEC], ["update-ref", SNAPSHOT_ORIGIN_REF, commit]]);
    assert.equal(r.status, "", "the snapshot leaves the checkout clean");
  });

  it("says why origin does not hold the snapshot, and throws nothing", () => {
    const { result: r, root } = replay(SCENES, "backups");
    const outcome = (o: { ok: boolean; snapshot: string; push: string }) => [o.ok, o.snapshot, o.push];
    assert.deepEqual(outcome(r.ahead), [false, "committed", "failed"]);
    assert.match(r.ahead.out, new RegExp(`^fatal: '${root}/gone' does not appear to be a git repository`));
    assert.deepEqual(outcome(r.diverged), [false, "committed", "not-fast-forward"]);
    assert.deepEqual({ ...r.unmade, out: "" }, { ok: false, snapshot: "failed", commit: null, push: "skipped", out: "" });
    assert.match(r.unmade.out, new RegExp(`^git update-ref failed in ${root} \\(other\\): fatal: update_ref failed for ref '${SNAPSHOT_REF}'`));
    const broken = backupStore("/repo", { dump: () => { throw new Error("the database is gone"); } }, NO_GIT);
    assert.deepEqual(broken, { ok: false, snapshot: "failed", commit: null, push: "skipped", out: "the database is gone" });
  });

  it("reads the events origin lacks from the clone's two refs, with no network", () => {
    const { result: r } = replay(SCENES, "backups");
    // No snapshot yet; every event, with no origin ref; none once it names the snapshot; the one event past it; a ref git cannot read.
    const events = filled().dump().events;
    const grownLast = grown().dump().events.at(-1)!;
    assert.deepEqual([r.behindNone, r.behindUnmarked, r.behindMarked, r.behindAhead, r.behindBroken], [null, { events: events.length, oldest: events[0]!.at }, null, { events: 1, oldest: grownLast.at }, null]);
    assert.equal(replay(SCENES, "noRepo").result.behind, null);
  });
});

describe("a store's restore", () => {
  it("builds the database from the clone's snapshot, fetching nothing", () => {
    const { result: r } = replay(SCENES, "restores");
    assert.deepEqual(r.local, { ok: true, fetched: false, stories: 3, epics: 1, events: 10 });
    assert.deepEqual(r.localCalls.map((a) => a[0]), ["for-each-ref", "ls-tree"]);
    assert.deepEqual(r.localDump, filled().dump());
  });

  it("fetches origin's snapshot into a clone that has none, and records that origin holds it", () => {
    const { result: r } = replay(SCENES, "restores");
    assert.deepEqual(r.fetched, { ok: true, fetched: true, stories: 3, epics: 1, events: 10 });
    const commit = r.fetchedCalls[3]![2]!;
    assert.deepEqual(r.fetchedCalls, [STATE_LIST, ["fetch", "--no-tags", "origin", REFSPEC], BOTH_LIST, ["update-ref", SNAPSHOT_ORIGIN_REF, commit], STATE_LIST, ["ls-tree", "-r", "-z", "--full-tree", commit]]);
    assert.deepEqual(r.fetchedDump, filled().dump());
    assert.equal(r.behind, null);
  });

  it("refuses a restore over a database, with no snapshot, or when git fails, and builds nothing", () => {
    const { result: none, root } = replay(SCENES, "restoreNone");
    assert.deepEqual(none.none, { ok: false, reason: "no-snapshot", message: `there is no snapshot at ${SNAPSHOT_REF}, in this clone or on origin` });
    assert.equal(none.unreachable.ok, false);
    assert.match(none.unreachable.ok ? "" : none.unreachable.message, new RegExp(`^could not fetch the snapshot from origin: fatal: '${root}/gone' does not appear`));
    assert.equal(none.made, false);

    const { result: r } = replay(SCENES, "restores");
    assert.match(r.unmarked.ok ? "" : `${r.unmarked.reason}: ${r.unmarked.message}`, /^failed: could not record that origin holds snapshot [0-9a-f]{40}: fatal: update_ref failed/);
    const { result: noRepo, root: folder } = replay(SCENES, "noRepo");
    assert.deepEqual(noRepo.restore, { ok: false, reason: "failed", message: `git for-each-ref failed in ${folder} (other): fatal: not a git repository (or any of the parent directories): .git` });

    const dir = mkdtempSync(join(tmpdir(), "backlog-store-restore-"));
    try {
      const file = join(dir, "store.db");
      writeFileSync(file, "");
      assert.deepEqual(restoreStore("/repo", file, NO_GIT), { ok: false, reason: "exists", message: `there is already a store at ${file}; a restore never replaces one` });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("builds nothing, and makes no folder, from a snapshot at another version", () => {
    const { result: r } = replay(SCENES, "restores");
    assert.match(r.later.ok ? "" : `${r.later.reason}: ${r.later.message}`, /^failed: the dump is at version \d+ and this code is at version \d+$/);
    assert.deepEqual(r.made, [], "neither the refused restore nor the later one made its folder");
  });
});
