import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { SNAPSHOT_REF } from "./backlog-snapshot.ts";
import { STORE_VERSION } from "./backlog-store.ts";
import { replay } from "./git-replay.ts";
import { dbOf } from "./git-scenes/backlog-store-clone.ts";
import { MIGRATE_FAILED, MIGRATED, NEXT, OLD_CLOUD, SCENES } from "./git-scenes/backlog-store-startup.ts";

// Each case runs `prepareStore` on a clone of a recorded scene, whose origin holds no snapshot and which tracks no
// `.state.json` file; its database is made in the run.

describe("prepareStore", () => {
  const { result: cases, root } = replay(SCENES, "cases");
  const db = dbOf(root);
  const versions = `the backlog store is at version ${STORE_VERSION} and this code is at version ${NEXT}`;
  const inFlight = (what: string): string => `${versions}, and the store is upgraded only with no story in flight (${what})`;
  /** A case's line, log, the default migration's runs and the store's version after. */
  const seen = (p: { line: string | null; logged: string[]; migrated: number; version: number | null }) => [p.line, p.logged, p.migrated, p.version];

  it("does nothing with a store at the code's version", () => {
    assert.deepEqual(seen(cases.current.result), [null, [], 0, STORE_VERSION]);
  });

  it("upgrades an older store with the steps when nothing is in flight, and logs it", () => {
    assert.deepEqual(seen(cases.upgrades.result), [null, [`upgraded the backlog store at ${db} from version ${STORE_VERSION} to ${NEXT}`], 0, NEXT]);
  });

  it("leaves an older store alone while a story is under way", () => {
    assert.deepEqual(seen(cases.underWay.result), [inFlight("under way: a"), [], 0, STORE_VERSION]);
  });

  it("upgrades an older store past stories under way whose lifecycle has a park, lifted or not", () => {
    assert.deepEqual([cases.parked.result.line, cases.parked.result.version], [null, NEXT]);
  });

  it("leaves an older store alone while a story under way has a stop and no park", () => {
    assert.deepEqual([cases.stopped.result.line, cases.stopped.result.version], [inFlight("under way: b"), STORE_VERSION]);
  });

  it("leaves an older store alone while a cloud story's watcher is alive, by its pid file, and upgrades it past a dead one's", () => {
    assert.deepEqual([cases.watcherAlive.result.line, cases.watcherAlive.result.version], [inFlight("watched in the cloud: a"), STORE_VERSION]);
    assert.deepEqual([cases.watcherDead.result.line, cases.watcherDead.result.version], [null, NEXT]);
  });

  it("stops an upgrade from version 1 on a cloud record's file of the old format, and names it", () => {
    const { refused, after } = cases.oldCloud.result;
    const line = `the backlog store is at version 1 and this code is at version 2, and ${OLD_CLOUD} is a cloud run from before the store held one: land or cancel it with the code that wrote it, or delete the file`;
    assert.deepEqual(seen(refused), [line, [], 0, 1]);
    assert.deepEqual([after.line, after.version], [null, 2]);
  });

  it("upgrades a store that already holds the cloud records past a file of the old format", () => {
    assert.deepEqual([cases.cloudInStore.result.line, cases.cloudInStore.result.version], [null, NEXT]);
  });

  it("leaves an older store alone while a landing lock is held", () => {
    const { held, after } = cases.landing.result;
    assert.deepEqual([held.line, held.version], [inFlight("landing: a"), STORE_VERSION]);
    assert.deepEqual([after.line, after.version], [null, NEXT]);
  });

  it("runs the epics' move as the checkout step from version 4, before the store's step, and a failed move leaves the store at 4", () => {
    assert.equal(STORE_VERSION, 14, "the move is the checkout step from version 4");
    const { failed, moved, epics, status } = replay(SCENES, "epicsMove").result;
    assert.match(failed.line!, /^the backlog store is at version 4 and this code is at version 14, and the upgrade failed, the store left as it was: the epics are not moved while docs\/backlog\/epics\/ready\/alpha\.md has a change/);
    assert.deepEqual([failed.logged, failed.version], [[], 4]);

    assert.deepEqual([moved.line, moved.version, moved.logged.length], [null, STORE_VERSION, 6]);
    assert.match(moved.logged[0]!, /^moved 2 epic\(s\) into the one epic folder in commit [0-9a-f]{12}$/);
    assert.match(moved.logged[1]!, /^there is no runner settings file at .*; the runner's settings start at their defaults$/, "the settings step logs why it imported none");
    assert.match(moved.logged[2]!, /^session build names: 0 event\(s\) rewritten$/);
    assert.equal(moved.logged[3], "no retired settings to remove");
    assert.equal(moved.logged[4], "no cut marks to move into the records");
    assert.match(moved.logged[5]!, new RegExp(`from version 4 to ${STORE_VERSION}$`));
    assert.deepEqual([epics, status], [[true, true], ""]);
  });

  it("returns the version line for a store newer than the code", () => {
    assert.deepEqual(seen(cases.newer.result), [`the backlog store is at version ${NEXT} and this code is at version ${STORE_VERSION}: this checkout is behind the store, rebase it onto main`, [], 0, NEXT]);
  });

  it("migrates a clone with no store whose story files still hold their state, and logs the migration's lines", () => {
    assert.deepEqual([cases.migrates.result.line, cases.migrates.result.logged], [null, [`there is no backlog store at ${db}, and the story files still hold their state: moving it into a store`, ...MIGRATED.lines]]);
  });

  it("returns a migration's refusal as one line, and logs its lines", () => {
    const r = cases.migrateRefused.result;
    assert.deepEqual([r.line, r.migrated, r.migratedAt, r.logged.length, r.version], ["the backlog's move into a store was refused: a runner is alive in /main", 1, [root], 3, null]);
  });

  it("returns a migration's failure as one line", () => {
    assert.equal(cases.migrateFailed.result.line, `the backlog's move into a store failed: ${MIGRATE_FAILED.lines[0]}`);
  });

  it("returns the line that names `migrate --write` for a clone with no store, no old-format file and no snapshot", () => {
    const { result, calls } = cases.noStore;
    assert.match(result.line!, /^there is no backlog store at .*: `npm run backlog -- migrate --write` makes an empty store$/);
    assert.deepEqual([result.logged, result.migrated, result.version], [[], 0, null]);
    // The store's place is asked once here and once by the clone's open.
    assert.deepEqual(calls.map((a) => a.join(" ")), ["rev-parse --git-common-dir", "rev-parse --git-common-dir", "ls-files -z -- :(glob)docs/backlog/**/*.state.json", `for-each-ref --format=%(refname) %(objectname) ${SNAPSHOT_REF}`, `fetch --no-tags origin ${SNAPSHOT_REF}:${SNAPSHOT_REF}`]);
  });
});
