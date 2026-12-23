/**
 * The backlog command line over a clone's own store file, with no store provided, on recorded git: what it prints in
 * a clone that has no database, that a database rebuilt from its backup answers as the lost one did, which commands
 * it takes on a story in the cloud, and that a database newer than the code stops every command before it writes.
 * Each scene's repository holds the backlog's files in one commit on `main`, and its database is in its git folder.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOUD_OWNED } from "./backlog-commands.ts";
import type { StoreDump } from "./backlog-store.ts";
import { SEED_VERSION } from "./backlog-store-seed.ts";
import { replay } from "./git-replay.ts";
import { SCENES } from "./git-scenes/backlog-store-cli.ts";

const MIGRATE = "`npm run backlog -- migrate --write`";
/** The commands a story's write runs: where the clone's store is, and whether `main` holds the story's file. */
const WRITE_RAN = ["rev-parse --git-common-dir", "cat-file -e main:docs/backlog/stories/a.md"];

/** A command's outcome that prints `line` as its one error, with code 2. */
const stopped = (line: string) => ({ lines: [line], errors: [line], code: 2 });

describe("the backlog command line in a clone with no database", () => {
  it("stops next with the line that names the migration where the story files still hold their state", () => {
    const { result: r } = replay(SCENES, "unmigrated");
    const unmigrated = stopped(`backlog: there is no backlog store at ${r.database}, and the story files still hold their state: run ${MIGRATE} to make the store from them`);
    assert.deepEqual([r.next, r.explain], [unmigrated, unmigrated]);
    assert.deepEqual(r.files, [], "and makes no database");
    assert.deepEqual(r.ran, ["rev-parse --git-common-dir"], "the files answer before git is asked for a state file or a snapshot");
  });

  it("returns a migrate report that exits 1 in lines, with only the values not carried over in errors", () => {
    const { result: r } = replay(SCENES, "migrate");
    const bad = "  docs/backlog/stories/bad.md: does not open with a `---` line";
    assert.deepEqual([r.migrate.code, r.migrate.errors], [1, [bad]]);
    assert.ok(r.migrate.lines.includes("could not carry over: 1") && r.migrate.lines.includes(bad), r.migrate.lines.join("\n"));
    assert.equal(r.migrate.lines.at(-1), "dry run: no database was written and no file changed");
    assert.deepEqual(r.files, [], "and makes no database");
  });
});

describe("the backlog command line after a restore", () => {
  it("prints next --explain, refine and state-log as before the database was deleted", () => {
    const { result: r } = replay(SCENES, "restore");
    assert.deepEqual(r.writes, [0, 0]);
    for (const [name, view] of Object.entries(r.before)) assert.equal(view.code, 0, `${name}: ${view.lines.join("\n")}`);
    assert.match(r.before.next.lines.join("\n"), /\ba\b/);
    assert.equal(r.before.log.lines.length, 2, "an event for each write");
    assert.equal(r.backup.code, 0);
    assert.match(r.backup.lines.join("\n"), /^snapshot committed \([0-9a-f]{12}\), pushed to origin$/);
    assert.equal(r.lost, 2);
    assert.deepEqual(r.restored, { lines: ["restored the store from the snapshot: stories 5, epics 2, events 2"], errors: [], code: 0 });
    assert.ok(r.files.includes("store.db"));
    assert.deepEqual(r.after, r.before);
  });
});

describe("the backlog command line on a story in the cloud", () => {
  it("refuses turn-down with the ownership line and changes no record, and takes priority and skip-retro with one event each", () => {
    const { result: r } = replay(SCENES, "cloud");
    const cloudOf = (d: StoreDump): unknown => (d.stories["a"] as { cloud?: unknown }).cloud;
    const kindOf = (d: StoreDump): unknown => (d.events.at(-1)!.command as { kind: unknown }).kind;
    assert.ok(cloudOf(r.dump), "the story is in the cloud");
    assert.deepEqual(r.turnDown, stopped(`backlog: story a: removed refused: ${CLOUD_OWNED}`));
    assert.deepEqual(r.afterTurnDown, r.dump, "no record changed and no event was logged");
    assert.ok(r.filesKept, "and neither the story's file nor its epic's was touched");
    assert.deepEqual([r.priority, r.ranked.events.length, kindOf(r.ranked)], [0, r.dump.events.length + 1, "priority-set"], "priority adds one event");
    assert.deepEqual([r.skipRetro, r.skipped.events.length, kindOf(r.skipped)], [0, r.dump.events.length + 2, "skip-retro-set"], "skip-retro adds one event");
    assert.deepEqual(cloudOf(r.skipped), cloudOf(r.dump), "and the story is in the cloud as before");
    assert.deepEqual(r.next, ["no story passes the slot checks beside the stories under way (`next --explain` says why)"], "next passes over it, and over b, of its epic");
    assert.deepEqual(r.ran, WRITE_RAN, "no command committed a file");
  });
});

describe("the backlog command line on a store of a newer version", () => {
  it("refuses each command with the line that says to rebase, and writes nothing", () => {
    const { result: r } = replay(SCENES, "newer");
    const refused = stopped(`backlog: the backlog store is at version ${SEED_VERSION + 1} and this code is at version ${SEED_VERSION}: this checkout is behind the store, rebase it onto main`);
    for (const [argv, outcome] of r.outcomes) assert.deepEqual(outcome, refused, argv);
    assert.equal(r.outcomes.length, 10);
    assert.ok(r.bytesKept, "the database is byte for byte as it was");
    assert.deepEqual(r.storeFiles, ["store.db"], "with no log left beside it");
    assert.ok(r.filesKept, "no story file was written or changed");
    // `priority` asks where the story's file is before it opens the store; no command got as far as a snapshot.
    assert.deepEqual(r.ran, WRITE_RAN, "and no snapshot was taken");
    assert.ok(r.heldKept, "read as code of that version would, the records and the event log are the ones it was made with");
  });
});
