// Opening a clone's store, in git repos made under a temp folder: each line a clone with no database stops on, each
// line a database at another version stops on (with the database left byte for byte), and a locked write tried again.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord } from "./backlog-record.ts";
import { commitSnapshot, dumpToFiles, pushSnapshot, SNAPSHOT_REF } from "./backlog-snapshot.ts";
import { CloneStoreError, type CloneStoreOptions, type CloneStoreProblem, openClone, retryLocked } from "./backlog-store-clone.ts";
import { createStore, memoryStore, type Store, type StoreDump, StoreMissingError, storePath, STORE_VERSION, storeVersion, StoreVersionError } from "./backlog-store.ts";
import { storyId } from "./plan-paths.ts";

type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

const MIGRATE = "`npm run backlog -- migrate --write`";
const RESTORE = "`npm run backlog -- restore`";
const SET: Command = { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 };

const empty = (version = STORE_VERSION): StoreDump => ({ version, stories: {}, epics: {}, events: [] });

describe("opening a clone's store", () => {
  let dir: string;
  const open: BacklogStore[] = [];

  const must = (cwd: string, ...args: string[]): string => {
    const r = spawnSync("git", args, { cwd, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
    return r.stdout.trim();
  };

  /** Gives the repo at `root` a local identity and no hooks. */
  function configure(root: string): string {
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) must(root, "config", k!, v!);
    return root;
  }

  /** A new repo under the test's folder, with no remote. */
  function repo(name: string): string {
    const root = join(dir, name);
    mkdirSync(root);
    must(root, "init", "-q");
    return configure(root);
  }

  /** A bare repo under the test's folder, and a way to clone it. */
  function origin(): { path: string; clone: (name: string) => string } {
    const path = join(dir, "origin.git");
    must(dir, "init", "-q", "--bare", path);
    return {
      path,
      clone(name) {
        must(dir, "clone", "-q", path, join(dir, name));
        return configure(join(dir, name));
      },
    };
  }

  function write(root: string, rel: string, text: string): void {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }

  /** The database file of `root`'s clone, which must lie in a git folder under the test's folder. */
  function storeFile(root: string): string {
    const file = storePath(root);
    assert.ok(file.startsWith(realpathSync(dir)) && file.endsWith(join(".git", "backlog", "store.db")), file);
    return file;
  }

  /** Makes an empty database at `version` in `root`'s clone and closes it. */
  function makeStore(root: string, version = STORE_VERSION): string {
    const file = storeFile(root);
    createStore(file, backlogRules, empty(version), { version }).close();
    return file;
  }

  /** A snapshot of an empty store, committed to the snapshot ref of `root`. */
  function snapshot(root: string): void {
    const made = commitSnapshot(root, dumpToFiles(empty()), "a snapshot");
    assert.ok(made.ok && made.made, JSON.stringify(made));
  }

  /** The error `openClone` stops on in `root`: it is of kind `problem`, and its message is one line that starts by naming the missing file or the versions. */
  function refused(root: string, problem: CloneStoreProblem, opts: CloneStoreOptions = {}): CloneStoreError {
    let thrown: unknown;
    try {
      open.push(openClone(root, opts));
    } catch (e) {
      thrown = e;
    }
    assert.ok(thrown instanceof CloneStoreError, `openClone threw ${String(thrown)}`);
    assert.equal(thrown.problem, problem, thrown.message);
    assert.ok(!thrown.message.includes("\n"), thrown.message);
    return thrown;
  }

  /** Every file beside the database, by name, with its bytes. */
  function bytes(file: string): Record<string, string> {
    const folder = dirname(file);
    return Object.fromEntries(readdirSync(folder).sort().map((name) => [name, readFileSync(join(folder, name)).toString("base64")]));
  }

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "backlog-store-clone-"));
  });
  afterEach(() => {
    for (const store of open.splice(0)) store.close();
    rmSync(dir, { recursive: true, force: true });
  });

  describe("with no database", () => {
    it("says in a cloud session's clone that its store is the record file on its branch, and names no migration", () => {
      const root = repo("a");
      // Story files with state, which elsewhere would name the migration.
      write(root, "docs/backlog/stories/tidy-up.md", `---\n${JSON.stringify({ status: "todo", size: 1 }, null, 2)}\n---\n\nTidy up.\n`);
      const e = refused(root, "cloud", { cloud: true });
      assert.equal(
        e.message,
        `there is no backlog store at ${storeFile(root)}: this is a cloud session's clone, whose store is the story's record file on its run branch, which only the runner (\`npm run run-story -- --in-cloud\`) reads and writes`,
      );
      assert.ok(!e.message.includes("migrate"));
      assert.equal(existsSync(storeFile(root)), false);
    });

    it("names the migration when a story file has a status in its frontmatter", () => {
      const root = repo("a");
      // A snapshot too: the story files are looked at first.
      snapshot(root);
      write(root, "docs/backlog/stories/tidy-up.md", `---\n${JSON.stringify({ status: "todo", size: 1 }, null, 2)}\n---\n\nTidy up.\n`);
      const e = refused(root, "unmigrated");
      assert.equal(e.message, `there is no backlog store at ${storeFile(root)}, and the story files still hold their state: run ${MIGRATE} to make the store from them`);
      assert.ok(e.cause instanceof StoreMissingError);
      assert.equal(existsSync(storeFile(root)), false);
    });

    it("names the migration when a state file is tracked, and not for one that is only on disk", () => {
      const root = repo("a");
      write(root, "docs/backlog/stories/tidy-up.md", `---\n${JSON.stringify({ size: 1 })}\n---\n\nThe word "status": in the body is not a field.\n`);
      write(root, "docs/backlog/done/old-story.state.json", "{}\n");
      assert.match(refused(root, "empty").message, /no snapshot/);
      must(root, "add", "docs/backlog/done/old-story.state.json");
      assert.match(refused(root, "unmigrated").message, /run `npm run backlog -- migrate --write` to make the store from them$/);
    });

    it("names the restore when the clone has a snapshot", () => {
      const root = repo("a");
      snapshot(root);
      const e = refused(root, "snapshot");
      assert.equal(e.message, `there is no backlog store at ${storeFile(root)}, and this clone has a snapshot at ${SNAPSHOT_REF}: run ${RESTORE} to rebuild the store from it`);
      assert.equal(existsSync(storeFile(root)), false);
    });

    it("names the restore when only origin has a snapshot", () => {
      const remote = origin();
      const first = remote.clone("first");
      snapshot(first);
      assert.deepEqual(pushSnapshot(first), { ok: true });
      const second = remote.clone("second");
      const e = refused(second, "snapshot");
      assert.equal(e.message, `there is no backlog store at ${storeFile(second)}, and origin has a snapshot at ${SNAPSHOT_REF}: run ${RESTORE} to rebuild the store from it`);
      assert.equal(existsSync(storeFile(second)), false);
    });

    it("says there is no store and no snapshot, and what makes an empty store", () => {
      const remote = origin();
      const root = remote.clone("a");
      write(root, "docs/backlog/stories/tidy-up.md", `---\n${JSON.stringify({ size: 1 })}\n---\n\nTidy up.\n`);
      const e = refused(root, "empty");
      assert.equal(e.message, `there is no backlog store at ${storeFile(root)} and no snapshot at ${SNAPSHOT_REF} in this clone or on origin: ${MIGRATE} makes an empty store`);
      assert.equal(existsSync(storeFile(root)), false);
    });

    it("says so when origin could not be asked for a snapshot", () => {
      const root = repo("a");
      const e = refused(root, "empty");
      assert.equal(e.message, `there is no backlog store at ${storeFile(root)} and no snapshot at ${SNAPSHOT_REF} in this clone, and origin could not be asked for one: ${MIGRATE} makes an empty store`);
    });
  });

  describe("with a database at another version", () => {
    it("tells a checkout older than the store to rebase, and writes nothing", () => {
      const root = repo("a");
      const file = makeStore(root, STORE_VERSION + 1);
      const before = bytes(file);
      // A runner alive changes nothing here: old code never waits for an upgrade.
      const e = refused(root, "newer", { running: () => true });
      assert.equal(e.message, `the backlog store is at version ${STORE_VERSION + 1} and this code is at version ${STORE_VERSION}: this checkout is behind the store, rebase it onto main`);
      assert.ok(e.cause instanceof StoreVersionError);
      assert.deepEqual(bytes(file), before);
      assert.equal(storeVersion(file), STORE_VERSION + 1);
    });

    it("tells newer code that the runner upgrades the store, when one is alive in the main checkout", () => {
      const root = repo("a");
      const file = makeStore(root);
      must(root, "commit", "-q", "--allow-empty", "-m", "first");
      const worktree = join(dir, "worktree");
      must(root, "worktree", "add", "-q", "-b", "side", worktree);
      const before = bytes(file);
      const asked: string[] = [];
      const running = (at: string): boolean => {
        asked.push(at);
        return true;
      };
      for (const from of [root, worktree]) {
        const e = refused(from, "older-runner", { version: STORE_VERSION + 1, running });
        assert.equal(e.message, `the backlog store is at version ${STORE_VERSION} and this code is at version ${STORE_VERSION + 1}: the runner upgrades the store at its next reload`);
      }
      assert.deepEqual(asked, [realpathSync(root), realpathSync(root)]);
      assert.deepEqual(bytes(file), before);
      assert.equal(storeVersion(file), STORE_VERSION);
    });

    it("names the migration to newer code when no runner is alive", () => {
      const root = repo("a");
      const file = makeStore(root);
      const before = bytes(file);
      // No `running` is given: the repo has no runner's lock, which reads as no runner.
      const e = refused(root, "older", { version: STORE_VERSION + 1 });
      assert.equal(e.message, `the backlog store is at version ${STORE_VERSION} and this code is at version ${STORE_VERSION + 1}: run ${MIGRATE} to upgrade the store`);
      assert.deepEqual(bytes(file), before);
      assert.equal(storeVersion(file), STORE_VERSION);
    });

    it("opens a store one version older for reading, from an upgraded copy whose apply refuses, and leaves the file as it was", () => {
      const root = repo("a");
      const file = makeStore(root);
      const before = bytes(file);
      let stepped = 0;
      const opts: CloneStoreOptions = { version: STORE_VERSION + 1, readOnly: true, running: () => true, steps: { [STORE_VERSION]: () => void stepped++ } };
      const store = openClone(root, opts);
      open.push(store);
      assert.equal(stepped, 1, "the copy was upgraded");
      assert.deepEqual(store.all(), { stories: {}, epics: {}, settings: {} });
      const applied = store.apply({ kind: "settings-merge-counted" }, "runner");
      assert.ok(!applied.ok && /opened for reading only/.test(applied.refusal), JSON.stringify(applied));
      assert.deepEqual(bytes(file), before, "the store itself is only read");
      assert.equal(storeVersion(file), STORE_VERSION);
      // A store no step upgrades, or a store newer than the code, is refused as without the option.
      refused(root, "older-runner", { version: STORE_VERSION + 1, readOnly: true, running: () => true });
      makeStore(repo("b"), STORE_VERSION + 1);
      refused(join(dir, "b"), "newer", { readOnly: true });
    });
  });

  it("opens the one database of a clone from its main checkout and from a worktree, with the caller's clock", () => {
    const root = repo("a");
    makeStore(root);
    must(root, "commit", "-q", "--allow-empty", "-m", "first");
    const worktree = join(dir, "worktree");
    must(root, "worktree", "add", "-q", "-b", "side", worktree);
    const main = openClone(root, { now: () => new Date("2026-12-07T10:00:00.000Z") });
    open.push(main);
    const side = openClone(worktree);
    open.push(side);
    const applied = main.apply(SET, "user");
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
