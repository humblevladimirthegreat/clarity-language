import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { SNAPSHOT_REF } from "./backlog-snapshot.ts";
import { retryLocked } from "./backlog-store-clone.ts";
import { memoryStore, type Store, STORE_VERSION } from "./backlog-store.ts";
import { replay } from "./git-replay.ts";
import { dbOf, type Refusal, SCENES, SET } from "./git-scenes/backlog-store-clone.ts";
import { storyId } from "./plan-paths.ts";

// Opening a clone's store on recorded git, its database a real file in the replay's git folder: each line a clone
// with no database stops on, each line a database at another version stops on (with the database left byte for
// byte), and one database opened from a clone's main checkout and a worktree. Then a locked write tried again.

type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

const MIGRATE = "`npm run backlog -- migrate --write`";
const RESTORE = "`npm run backlog -- restore`";
const COMMON_DIR = ["rev-parse", "--git-common-dir"];
const LS_STATE = ["ls-files", "-z", "--", ":(glob)docs/backlog/**/*.state.json"];
const REF_LIST = ["for-each-ref", "--format=%(refname) %(objectname)", SNAPSHOT_REF];
const FETCH = ["fetch", "--no-tags", "origin", `${SNAPSHOT_REF}:${SNAPSHOT_REF}`];

/** A refusal of kind `problem` for a missing database at `file`, with `message` after the line that names it. */
const missing = (problem: string, file: string, rest: string): Refusal => ({ problem, message: `there is no backlog store at ${file}${rest}`, cause: "StoreMissingError" });
/** A refusal of kind `problem` for a database at `stored` and code at `expected`, with `rest` after the versions. */
const versions = (problem: string, stored: number, expected: number, rest: string): Refusal => ({ problem, message: `the backlog store is at version ${stored} and this code is at version ${expected}: ${rest}`, cause: "StoreVersionError" });

describe("opening a clone's store", () => {
  describe("with no database", () => {
    it("says in a cloud session's clone that its store is the record file on its branch, and otherwise names the migration a story file's status calls for, before it asks git", () => {
      const { result: r, root } = replay(SCENES, "oldStory");
      const file = dbOf(root);
      assert.deepEqual(r, {
        cloud: missing("cloud", file, ": this is a cloud session's clone, whose store is the story's record file on its run branch, which only the runner (`npm run run-story -- --in-cloud`) reads and writes"),
        unmigrated: missing("unmigrated", file, `, and the story files still hold their state: run ${MIGRATE} to make the store from them`),
        calls: [COMMON_DIR, COMMON_DIR],
        made: false,
      });
    });

    it("names the migration when git lists a tracked state file, and throws when it cannot list them", () => {
      const { result: r, root } = replay(SCENES, "stateFile");
      assert.deepEqual(r.tracked, missing("unmigrated", dbOf(root), `, and the story files still hold their state: run ${MIGRATE} to make the store from them`));
      assert.deepEqual(r.calls, [COMMON_DIR, LS_STATE]);
      assert.match("error" in r.broken! ? r.broken.error : "", new RegExp(`^git ls-files failed in ${root} \\(other\\): fatal: `));
    });

    it("names the restore when the clone has a snapshot or origin has one, and else says what makes an empty store, or that origin could not be asked", () => {
      const { result: r, root } = replay(SCENES, "snapshots");
      const file = dbOf(root);
      const origin = missing("snapshot", file, `, and origin has a snapshot at ${SNAPSHOT_REF}: run ${RESTORE} to rebuild the store from it`);
      assert.deepEqual(r, {
        none: missing("empty", file, ` and no snapshot at ${SNAPSHOT_REF} in this clone or on origin: ${MIGRATE} makes an empty store`),
        noneCalls: [COMMON_DIR, LS_STATE, REF_LIST, FETCH],
        onOrigin: origin,
        onOriginCalls: [COMMON_DIR, LS_STATE, REF_LIST, FETCH],
        here: missing("snapshot", file, `, and this clone has a snapshot at ${SNAPSHOT_REF}: run ${RESTORE} to rebuild the store from it`),
        hereCalls: [COMMON_DIR, LS_STATE, REF_LIST],
        // A fetch refused as not a fast-forward found a snapshot on origin too.
        raced: origin,
        gone: missing("empty", file, ` and no snapshot at ${SNAPSHOT_REF} in this clone, and origin could not be asked for one: ${MIGRATE} makes an empty store`),
        made: false,
      });
    });
  });

  describe("with a database at another version", () => {
    it("tells a checkout older than the store to rebase, newer code that the runner upgrades it or what to run, and writes nothing", () => {
      const { result: r, root } = replay(SCENES, "versions");
      const newer = versions("newer", STORE_VERSION + 1, STORE_VERSION, "this checkout is behind the store, rebase it onto main");
      const runner = versions("older-runner", STORE_VERSION, STORE_VERSION + 1, "the runner upgrades the store at its next reload");
      // A runner alive changes nothing for old code, which never waits for an upgrade; the runner is asked in the main checkout that holds the git folder.
      assert.deepEqual(r.newer, { refused: newer, kept: true, version: STORE_VERSION + 1 });
      assert.deepEqual(r.runner, { refused: runner, kept: true, version: STORE_VERSION });
      assert.deepEqual(r.asked, [root]);
      // No `running` is given: the main checkout has no runner's lock, which reads as no runner.
      assert.deepEqual(r.older, { refused: versions("older", STORE_VERSION, STORE_VERSION + 1, `run ${MIGRATE} to upgrade the store`), kept: true, version: STORE_VERSION });
    });

    it("opens a store one version older for reading, from an upgraded copy whose apply refuses, and leaves the file as it was", () => {
      const { result: r } = replay(SCENES, "versions");
      assert.deepEqual({ ...r.copy, refusal: "" }, { stepped: 1, upgraded: [STORE_VERSION, STORE_VERSION + 1], all: { stories: {}, epics: {}, settings: {} }, refusal: "", kept: true, version: STORE_VERSION });
      assert.match(r.copy.refusal!, /opened for reading only/);
      // A store no step upgrades, or a store newer than the code, is refused as without the option.
      assert.deepEqual([r.noStep, r.newerRead], [versions("older-runner", STORE_VERSION, STORE_VERSION + 1, "the runner upgrades the store at its next reload"), versions("newer", STORE_VERSION + 1, STORE_VERSION, "this checkout is behind the store, rebase it onto main")]);
    });
  });

  it("opens the one database of a clone from its main checkout and from a worktree, with the caller's clock", () => {
    assert.deepEqual(replay(SCENES, "worktree").result, { calls: [COMMON_DIR, COMMON_DIR], at: "2026-12-07T10:00:00.000Z", priority: 2, sameEvents: true });
  });
});

describe("a write that finds the database locked", () => {
  const open: BacklogStore[] = [];
  const locked = (): Error => new Error("database is locked");

  /** A memory store whose `apply` throws what `failures` holds, one for each call, before it starts to apply. */
  function failing(failures: Error[]): { store: BacklogStore; calls: () => number } {
    const inner: BacklogStore = memoryStore(backlogRules, null);
    open.push(inner);
    let calls = 0;
    const store: BacklogStore = {
      story: (id) => inner.story(id),
      epic: (file) => inner.epic(file),
      all: () => inner.all(),
      settings: () => inner.settings(),
      apply(command, by) {
        calls++;
        const failure = failures.shift();
        if (failure) throw failure;
        return inner.apply(command, by);
      },
      events: (of) => inner.events(of),
      dump: () => inner.dump(),
      close: () => inner.close(),
    };
    return { store, calls: () => calls };
  }

  afterEach(() => {
    for (const store of open.splice(0)) store.close();
  });

  it("succeeds on the second try, after one pause", () => {
    const { store, calls } = failing([locked()]);
    const pauses: number[] = [];
    const retried = retryLocked(store, { pauseMs: 40, pause: (ms) => pauses.push(ms) });
    const applied = retried.apply(SET, "user");
    assert.deepEqual([calls(), pauses], [2, [40]]);
    assert.equal(retried.story(storyId("tidy-up"))?.priority?.value, 2);
    assert.deepEqual(retried.events(), [applied.ok && applied.event]);
  });

  it("throws the lock's error once its tries are used up", () => {
    const used = failing([locked(), locked(), locked(), locked()]);
    const paused: number[] = [];
    const gaveUp = retryLocked(used.store, { tries: 3, pauseMs: 40, pause: (ms) => paused.push(ms) });
    assert.throws(() => gaveUp.apply(SET, "user"), /database is locked/);
    assert.deepEqual([used.calls(), paused, gaveUp.events()], [3, [40, 40], []]);
  });

  it("throws any other error at once, and passes a refusal on", () => {
    const { store, calls } = failing([new Error("disk I/O error")]);
    const pauses: number[] = [];
    const retried = retryLocked(store, { pause: (ms) => pauses.push(ms) });
    assert.throws(() => retried.apply(SET, "user"), /disk I\/O error/);
    assert.equal(calls(), 1);
    assert.equal(retried.apply({ kind: "done", id: "tidy-up" }, "runner").ok, false);
    assert.deepEqual([calls(), pauses], [2, []]);
  });
});
