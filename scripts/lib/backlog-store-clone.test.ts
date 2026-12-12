// Opening a clone's store with git mocked, its database a real file under a temp folder: each line a clone with no
// database stops on, each line a database at another version stops on (with the database left byte for byte), and a
// locked write tried again. One test opens one database from a clone's main checkout and a worktree.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it, mock } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { SNAPSHOT_REF, type SnapshotGit } from "./backlog-snapshot.ts";
import { CloneStoreError, type CloneStoreOptions, type CloneStoreProblem, openClone, retryLocked } from "./backlog-store-clone.ts";
import { createStore, memoryStore, type Store, type StoreDump, StoreMissingError, STORE_VERSION, storeVersion, StoreVersionError } from "./backlog-store.ts";
import { type GitAnswer, gitCalls, gitFail, type GitMock, mockGit } from "./git-mock.ts";
import type { GitInputRun } from "./git-run.ts";
import { storyId } from "./plan-paths.ts";

type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

const MIGRATE = "`npm run backlog -- migrate --write`";
const RESTORE = "`npm run backlog -- restore`";
const SET: Command = { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 };
const REF_LIST = `for-each-ref --format=%(refname) %(objectname) ${SNAPSHOT_REF}`;
const LS_STATE = "ls-files -z -- :(glob)docs/backlog/**/*.state.json";
const FETCH = `fetch --no-tags origin ${SNAPSHOT_REF}:${SNAPSHOT_REF}`;

const empty = (version = STORE_VERSION): StoreDump => ({ version, stories: {}, epics: {}, events: [] });

describe("opening a clone's store", () => {
  let dir: string;
  /** The checkout the tests open from, and the database file of its clone, in `dir/.git`. */
  let root: string;
  let file: string;
  const open: BacklogStore[] = [];

  /** Mocked git for the checkout at `root`: its git folder is `dir/.git`, and the clone has no snapshot and tracks no `.state.json` file unless `answers` say so. */
  function fakeGit(answers: Record<string, GitAnswer> = {}): SnapshotGit & { run: GitMock } {
    return {
      run: mockGit({ "rev-parse --git-common-dir": `${join(dir, ".git")}\n`, "ls-files": "", [REF_LIST]: "", fetch: gitFail("couldn't find remote ref", "no-such-ref"), ...answers }),
      input: mock.fn<GitInputRun>(() => assert.fail("no git with input")),
    };
  }

  function write(rel: string, text: string): void {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }

  /** Makes an empty database at `version` in the clone's git folder and closes it. */
  function makeStore(version = STORE_VERSION): void {
    createStore(file, backlogRules, empty(version), { version }).close();
  }

  /** The error `openClone` stops on: it is of kind `problem`, and its message is one line that starts by naming the missing file or the versions. */
  function refused(problem: CloneStoreProblem, opts: CloneStoreOptions = {}): CloneStoreError {
    let thrown: unknown;
    try {
      open.push(openClone(root, { git: fakeGit(), ...opts }));
    } catch (e) {
      thrown = e;
    }
    assert.ok(thrown instanceof CloneStoreError, `openClone threw ${String(thrown)}`);
    assert.equal(thrown.problem, problem, thrown.message);
    assert.ok(!thrown.message.includes("\n"), thrown.message);
    return thrown;
  }

  /** Every file beside the database, by name, with its bytes. */
  function bytes(): Record<string, string> {
    const folder = dirname(file);
    return Object.fromEntries(readdirSync(folder).sort().map((name) => [name, readFileSync(join(folder, name)).toString("base64")]));
  }

  beforeEach(() => {
    dir = realpathSync(mkdtempSync(join(tmpdir(), "backlog-store-clone-")));
    root = join(dir, "checkout");
    mkdirSync(root);
    file = join(dir, ".git", "backlog", "store.db");
  });
  afterEach(() => {
    for (const store of open.splice(0)) store.close();
    rmSync(dir, { recursive: true, force: true });
  });

  describe("with no database", () => {
    it("says in a cloud session's clone that its store is the record file on its branch, and names no migration", () => {
      // Story files with state, which elsewhere would name the migration.
      write("docs/backlog/stories/tidy-up.md", `---\n${JSON.stringify({ status: "todo", size: 1 }, null, 2)}\n---\n\nTidy up.\n`);
      const git = fakeGit();
      const e = refused("cloud", { cloud: true, git });
      assert.equal(
        e.message,
        `there is no backlog store at ${file}: this is a cloud session's clone, whose store is the story's record file on its run branch, which only the runner (\`npm run run-story -- --in-cloud\`) reads and writes`,
      );
      assert.deepEqual(gitCalls(git.run), ["rev-parse --git-common-dir"]);
      assert.equal(existsSync(file), false);
    });

    it("names the migration when a story file has a status in its frontmatter, before it asks git", () => {
      write("docs/backlog/stories/tidy-up.md", `---\n${JSON.stringify({ status: "todo", size: 1 }, null, 2)}\n---\n\nTidy up.\n`);
      const git = fakeGit({ [REF_LIST]: `${SNAPSHOT_REF} s1\n` });
      const e = refused("unmigrated", { git });
      assert.equal(e.message, `there is no backlog store at ${file}, and the story files still hold their state: run ${MIGRATE} to make the store from them`);
      assert.ok(e.cause instanceof StoreMissingError);
      assert.deepEqual(gitCalls(git.run), ["rev-parse --git-common-dir"]);
      assert.equal(existsSync(file), false);
    });

    it("names the migration when git lists a tracked state file, and throws when it cannot list them", () => {
      write("docs/backlog/stories/tidy-up.md", `---\n${JSON.stringify({ size: 1 })}\n---\n\nThe word "status": in the body is not a field.\n`);
      const tracked = fakeGit({ "ls-files": "docs/backlog/done/old-story.state.json\0" });
      assert.match(refused("unmigrated", { git: tracked }).message, /run `npm run backlog -- migrate --write` to make the store from them$/);
      assert.deepEqual(gitCalls(tracked.run), ["rev-parse --git-common-dir", LS_STATE]);
      assert.throws(() => openClone(root, { git: fakeGit({ "ls-files": gitFail("index broken") }) }), new RegExp(`git ls-files failed in ${root} \\(other\\): index broken`));
    });

    it("names the restore when the clone has a snapshot, and when origin has one", () => {
      const here = refused("snapshot", { git: fakeGit({ [REF_LIST]: `${SNAPSHOT_REF} s1\n` }) });
      assert.equal(here.message, `there is no backlog store at ${file}, and this clone has a snapshot at ${SNAPSHOT_REF}: run ${RESTORE} to rebuild the store from it`);
      const fetched = fakeGit({ fetch: "" });
      const origin = `there is no backlog store at ${file}, and origin has a snapshot at ${SNAPSHOT_REF}: run ${RESTORE} to rebuild the store from it`;
      assert.equal(refused("snapshot", { git: fetched }).message, origin);
      assert.deepEqual(gitCalls(fetched.run), ["rev-parse --git-common-dir", LS_STATE, REF_LIST, FETCH]);
      // A fetch refused as not a fast-forward found a snapshot on origin too.
      assert.equal(refused("snapshot", { git: fakeGit({ fetch: gitFail(" ! [rejected] x (non-fast-forward)") }) }).message, origin);
      assert.equal(existsSync(file), false);
    });

    it("says there is no store and no snapshot, and what makes an empty store, or that origin could not be asked", () => {
      assert.equal(refused("empty").message, `there is no backlog store at ${file} and no snapshot at ${SNAPSHOT_REF} in this clone or on origin: ${MIGRATE} makes an empty store`);
      assert.equal(
        refused("empty", { git: fakeGit({ fetch: gitFail("no such remote") }) }).message,
        `there is no backlog store at ${file} and no snapshot at ${SNAPSHOT_REF} in this clone, and origin could not be asked for one: ${MIGRATE} makes an empty store`,
      );
      assert.equal(existsSync(file), false);
    });
  });

  describe("with a database at another version", () => {
    it("tells a checkout older than the store to rebase, and writes nothing", () => {
      makeStore(STORE_VERSION + 1);
      const before = bytes();
      // A runner alive changes nothing here: old code never waits for an upgrade.
      const e = refused("newer", { running: () => true });
      assert.equal(e.message, `the backlog store is at version ${STORE_VERSION + 1} and this code is at version ${STORE_VERSION}: this checkout is behind the store, rebase it onto main`);
      assert.ok(e.cause instanceof StoreVersionError);
      assert.deepEqual(bytes(), before);
      assert.equal(storeVersion(file), STORE_VERSION + 1);
    });

    it("tells newer code that the runner upgrades the store, when one is alive in the main checkout that holds the git folder", () => {
      makeStore();
      const before = bytes();
      const asked: string[] = [];
      const running = (at: string): boolean => {
        asked.push(at);
        return true;
      };
      const e = refused("older-runner", { version: STORE_VERSION + 1, running });
      assert.equal(e.message, `the backlog store is at version ${STORE_VERSION} and this code is at version ${STORE_VERSION + 1}: the runner upgrades the store at its next reload`);
      assert.deepEqual(asked, [dir]);
      assert.deepEqual(bytes(), before);
      assert.equal(storeVersion(file), STORE_VERSION);
    });

    it("names the migration to newer code when no runner is alive", () => {
      makeStore();
      const before = bytes();
      // No `running` is given: the main checkout has no runner's lock, which reads as no runner.
      const e = refused("older", { version: STORE_VERSION + 1 });
      assert.equal(e.message, `the backlog store is at version ${STORE_VERSION} and this code is at version ${STORE_VERSION + 1}: run ${MIGRATE} to upgrade the store`);
      assert.deepEqual(bytes(), before);
      assert.equal(storeVersion(file), STORE_VERSION);
    });

    it("opens a store one version older for reading, from an upgraded copy whose apply refuses, and leaves the file as it was", () => {
      makeStore();
      const before = bytes();
      let stepped = 0;
      const opts: CloneStoreOptions = { git: fakeGit(), version: STORE_VERSION + 1, readOnly: true, running: () => true, steps: { [STORE_VERSION]: () => void stepped++ } };
      const store = openClone(root, opts);
      open.push(store);
      assert.equal(stepped, 1, "the copy was upgraded");
      assert.deepEqual(store.all(), { stories: {}, epics: {}, settings: {} });
      const applied = store.apply({ kind: "settings-merge-counted" }, "runner");
      assert.ok(!applied.ok && /opened for reading only/.test(applied.refusal), JSON.stringify(applied));
      assert.deepEqual(bytes(), before, "the store itself is only read");
      assert.equal(storeVersion(file), STORE_VERSION);
      // A store no step upgrades, or a store newer than the code, is refused as without the option.
      refused("older-runner", { version: STORE_VERSION + 1, readOnly: true, running: () => true });
      rmSync(dirname(file), { recursive: true });
      makeStore(STORE_VERSION + 1);
      refused("newer", { readOnly: true });
    });
  });

  it("opens the one database of a clone from its main checkout and from a worktree, with the caller's clock", () => {
    const main = join(dir, "main");
    const worktree = join(dir, "worktree");
    createStore(join(main, ".git", "backlog", "store.db"), backlogRules, empty()).close();
    // What `git rev-parse --git-common-dir` prints in each: the main checkout's own folder, and the worktree's absolute path to it.
    const mainGit = fakeGit({ "rev-parse --git-common-dir": ".git" });
    const fromMain = openClone(main, { git: mainGit, now: () => new Date("2026-12-07T10:00:00.000Z") });
    open.push(fromMain);
    const sideGit = fakeGit({ "rev-parse --git-common-dir": join(main, ".git") });
    const side = openClone(worktree, { git: sideGit });
    open.push(side);
    assert.deepEqual([...gitCalls(mainGit.run), ...gitCalls(sideGit.run)], ["rev-parse --git-common-dir", "rev-parse --git-common-dir"]);
    const applied = fromMain.apply(SET, "user");
    assert.ok(applied.ok);
    assert.equal(applied.event.at, "2026-12-07T10:00:00.000Z");
    assert.equal(side.story(storyId("tidy-up"))?.priority?.value, 2);
    assert.deepEqual(side.events(), [applied.event]);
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
    assert.ok(applied.ok);
    assert.equal(calls(), 2);
    assert.deepEqual(pauses, [40]);
    assert.equal(retried.story(storyId("tidy-up"))?.priority?.value, 2);
    assert.deepEqual(retried.events(), [applied.event]);
  });

  it("throws the lock's error once its tries are used up", () => {
    const { store, calls } = failing([locked(), locked(), locked(), locked()]);
    const pauses: number[] = [];
    const retried = retryLocked(store, { tries: 3, pauseMs: 40, pause: (ms) => pauses.push(ms) });
    assert.throws(() => retried.apply(SET, "user"), /database is locked/);
    assert.equal(calls(), 3);
    assert.deepEqual(pauses, [40, 40]);
    assert.deepEqual(retried.events(), []);
  });

  it("throws any other error at once, and passes a refusal on", () => {
    const { store, calls } = failing([new Error("disk I/O error")]);
    const pauses: number[] = [];
    const retried = retryLocked(store, { pause: (ms) => pauses.push(ms) });
    assert.throws(() => retried.apply(SET, "user"), /disk I\/O error/);
    assert.equal(calls(), 1);
    const refusal = retried.apply({ kind: "done", id: "tidy-up" }, "runner");
    assert.equal(refusal.ok, false);
    assert.equal(calls(), 2);
    assert.deepEqual(pauses, []);
  });
});
