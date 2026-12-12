import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord, Who } from "./backlog-record.ts";
import { commitSnapshot, dumpToFiles, SNAPSHOT_REF } from "./backlog-snapshot.ts";
import { backupBehind, backupStore, restoreStore, SNAPSHOT_ORIGIN_REF } from "./backlog-store-backup.ts";
import { createStore, openStore, type Store, type StoreDump, storePath, STORE_VERSION } from "./backlog-store.ts";
import { phaseName } from "./plan-paths.ts";

// test-process: own

// Backup and restore on real files: clones of one bare origin under a temp folder, each with its database in its own
// git folder.

type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

const DAY = 24 * 60 * 60 * 1000;
const EMPTY: StoreDump = { version: STORE_VERSION, stories: {}, epics: {}, events: [] };

describe("a store's backup and restore", () => {
  /** A folder holding a bare origin with one commit on `main`, built once and copied into each test's `dir`. */
  let template: string;
  let dir: string;
  let origin: string;
  const open: BacklogStore[] = [];

  const must = (cwd: string, ...args: string[]): string => {
    const r = spawnSync("git", args, { cwd, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
    return r.stdout.trim();
  };

  /** A clone of `origin` under the test's folder, with a local identity and no hooks. */
  function cloneOrigin(name: string): string {
    const root = join(dir, name);
    // `--config` writes each setting into the new clone's own config, as `git config` there would; no sample hooks to copy.
    const config = [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]].flatMap(([k, v]) => ["--config", `${k}=${v}`]);
    must(dir, "clone", "-q", "--template=", ...config, origin, root);
    return root;
  }

  /** The commit the snapshot ref names in `repo` (a clone or the bare origin). */
  const tip = (repo: string): string => must(repo, "rev-parse", "--verify", SNAPSHOT_REF);

  /** The database file of `clone`, which must lie in that clone's own git folder under the test's folder. */
  function storeFile(clone: string): string {
    const file = storePath(clone);
    assert.equal(file, join(realpathSync(clone), ".git", "backlog", "store.db"));
    return file;
  }

  /** A clock that starts at `start` and gives a day more at each call, so the events fall in more than one month. */
  function daily(start: string): () => Date {
    let calls = 0;
    return () => new Date(Date.parse(start) + DAY * calls++);
  }

  /** A new, empty database in `clone`'s git folder, closed after the test. */
  function create(clone: string, start = "2026-11-27T09:00:00.000Z"): BacklogStore {
    const store: BacklogStore = createStore(storeFile(clone), backlogRules, EMPTY, { now: daily(start) });
    open.push(store);
    return store;
  }

  /** The database of `clone`, opened and closed after the test. */
  function reopen(clone: string, start = "2026-12-20T09:00:00.000Z"): BacklogStore {
    const store: BacklogStore = openStore(storeFile(clone), backlogRules, { now: daily(start) });
    open.push(store);
    return store;
  }

  function land(store: BacklogStore, command: Command, by: Who = "runner"): void {
    const result = store.apply(command, by);
    assert.ok(result.ok, result.ok ? "" : result.refusal);
  }

  /** A few commands by several writers, on stories and an epic, over more than one month. */
  function fill(store: BacklogStore): void {
    land(store, { kind: "planned", id: "walk", phases: [phaseName("1"), phaseName("2")], small: false, carryover: "walk-rest" });
    land(store, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 1.5 }, "ui");
    land(store, { kind: "taken-up", id: "walk", at: "2026-11-28T09:00:00.000Z" });
    land(store, { kind: "run-started", id: "walk" });
    land(store, { kind: "phase-started", id: "walk", session: "sess-1" });
    land(store, { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 }, "agent");
    land(store, { kind: "skip-retro-set", id: "tidy-up", on: true }, "user");
    land(store, { kind: "stopped", id: "held-up", reason: "naïve — a decision is open" }, "watcher");
  }

  /** Closes `store` and removes its clone's database, with the files SQLite keeps beside it. */
  function deleteDatabase(clone: string, store: BacklogStore): void {
    store.close();
    open.splice(open.indexOf(store), 1);
    const file = storeFile(clone);
    for (const suffix of ["", "-wal", "-shm"]) rmSync(file + suffix, { force: true });
    assert.equal(existsSync(file), false);
  }

  const clean = (clone: string): string => must(clone, "status", "--porcelain=v1", "--untracked-files=all");

  before(() => {
    dir = template = mkdtempSync(join(tmpdir(), "backlog-store-backup-template-"));
    origin = join(dir, "origin.git");
    must(dir, "init", "-q", "--bare", "-b", "main", "--template=", origin);
    const seed = cloneOrigin("seed");
    must(seed, "checkout", "-q", "-B", "main");
    writeFileSync(join(seed, "a.txt"), "a\n");
    must(seed, "add", "-A");
    must(seed, "commit", "-q", "-m", "fixture");
    must(seed, "push", "-q", "origin", "main");
    // No test uses the seed: the copies need only the origin.
    rmSync(seed, { recursive: true, force: true });
  });

  after(() => rmSync(template, { recursive: true, force: true }));

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "backlog-store-backup-test-"));
    cpSync(template, dir, { recursive: true });
    origin = join(dir, "origin.git");
  });

  afterEach(() => {
    for (const store of open.splice(0)) store.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it("restores the same records and events after the database is deleted", () => {
    const one = cloneOrigin("one");
    const store = create(one);
    fill(store);
    assert.equal(backupBehind(one), null, "no snapshot yet");

    const backup = backupStore(one, store);
    assert.deepEqual(backup, { ok: true, snapshot: "committed", commit: tip(one), push: "pushed", out: "" });
    assert.equal(tip(origin), backup.commit);
    assert.equal(backupBehind(one), 0);
    assert.equal(clean(one), "", "the database and the snapshot leave the checkout clean");

    const records = store.all();
    const events = store.events();
    const dump = store.dump();
    assert.equal(events.length, 8);
    deleteDatabase(one, store);

    // The clone still has the snapshot, so nothing is fetched.
    assert.deepEqual(restoreStore(one, storeFile(one)), { ok: true, fetched: false, stories: 3, epics: 1, events: 8 });
    const restored = reopen(one);
    assert.deepEqual(restored.all(), records);
    assert.deepEqual(restored.events(), events);
    assert.deepEqual(restored.dump(), dump);
    assert.equal(clean(one), "");

    // The restored database goes on from where the first stood.
    const next = restored.apply({ kind: "phase-started", id: "walk", session: "sess-2" }, "runner");
    assert.ok(next.ok, next.ok ? "" : next.refusal);
    assert.equal(next.event.seq, events.at(-1)!.seq + 1);
  });

  it("carries the runner's settings and their events through a backup and a restore", () => {
    const one = cloneOrigin("one");
    const store = create(one);
    fill(store);
    land(store, { kind: "settings-launch", flags: { ceiling: 90, parallel: 2 }, reloaded: false, resumed: false, now: "2026-12-01T09:00:00.000Z", standings: {}, stopAt: null, runCeiling: null }, "user");
    land(store, { kind: "settings-reload", on: true, reason: "story flag: walk" }, "watcher");
    const settings = store.settings();
    assert.equal(settings["parallel"], 2);
    assert.equal(settings["reload"], true);
    const events = store.events();
    assert.ok(backupStore(one, store).ok);
    deleteDatabase(one, store);

    assert.ok(restoreStore(one, storeFile(one)).ok);
    const restored = reopen(one);
    assert.deepEqual(restored.settings(), settings, "every setting comes back");
    assert.deepEqual(restored.events(), events, "and the settings' events, with their writers and reasons");
    assert.deepEqual(restored.events({ kind: "settings", id: "runner" }).map((e) => e.by), ["user", "watcher"]);
  });

  it("pushes a second backup as a fast-forward, and makes no commit when nothing changed", () => {
    const one = cloneOrigin("one");
    const store = create(one);
    fill(store);
    const first = backupStore(one, store);
    assert.equal(first.ok, true, first.out);

    const same = backupStore(one, store);
    assert.deepEqual(same, { ok: true, snapshot: "unchanged", commit: first.commit, push: "pushed", out: "" });
    assert.equal(must(origin, "rev-list", "--count", SNAPSHOT_REF), "1");

    land(store, { kind: "phase-started", id: "walk", session: "sess-2" });
    const second = backupStore(one, store);
    assert.deepEqual(second, { ok: true, snapshot: "committed", commit: tip(one), push: "pushed", out: "" });
    assert.notEqual(second.commit, first.commit);
    assert.equal(must(one, "rev-parse", `${SNAPSHOT_REF}^`), first.commit, "the second snapshot is built on the first");
    assert.equal(tip(origin), second.commit);
    assert.equal(must(origin, "rev-list", "--count", SNAPSHOT_REF), "2");
    assert.equal(backupBehind(one), 0);
    assert.equal(must(origin, "for-each-ref", "--format=%(refname)", "refs/backlog/"), SNAPSHOT_REF, "origin gets the snapshot ref and no other");
  });

  it("restores in a second clone from origin, and refuses the backup of a copy that has diverged", () => {
    const one = cloneOrigin("one");
    const first = create(one);
    fill(first);
    const base = backupStore(one, first);
    assert.equal(base.ok, true, base.out);

    // A second clone has no snapshot, so the restore fetches it.
    const two = cloneOrigin("two");
    assert.equal(backupBehind(two), null);
    assert.deepEqual(restoreStore(two, storeFile(two)), { ok: true, fetched: true, stories: 3, epics: 1, events: 8 });
    assert.equal(tip(two), base.commit);
    assert.equal(backupBehind(two), 0, "a fetched snapshot is one origin holds");
    const second = reopen(two);
    assert.deepEqual(second.dump(), first.dump());

    // Both clones write on; the second backs up first.
    land(second, { kind: "phase-started", id: "walk", session: "sess-two" });
    const ahead = backupStore(two, second);
    assert.deepEqual(ahead, { ok: true, snapshot: "committed", commit: tip(two), push: "pushed", out: "" });
    land(first, { kind: "phase-started", id: "walk", session: "sess-one" });
    land(first, { kind: "skip-retro-set", id: "tidy-up", on: false }, "user");

    const refused = backupStore(one, first);
    assert.equal(refused.ok, false);
    assert.equal(refused.snapshot, "committed");
    assert.equal(refused.commit, tip(one));
    assert.equal(refused.push, "not-fast-forward");
    assert.match(refused.out, /rejected/);
    assert.equal(tip(origin), ahead.commit, "origin keeps the other clone's snapshot");
    assert.equal(backupBehind(one), 1);

    // A later backup of the diverged copy is refused again, and each new snapshot counts.
    land(first, { kind: "skip-retro-set", id: "tidy-up", on: true }, "user");
    assert.equal(backupStore(one, first).push, "not-fast-forward");
    assert.equal(tip(origin), ahead.commit);
    assert.equal(backupBehind(one), 2);
  });

  it("reports a failed push, counts what origin lacks, and catches up at the next backup", () => {
    const one = cloneOrigin("one");
    const store = create(one);
    fill(store);
    must(one, "remote", "set-url", "origin", join(dir, "nowhere.git"));

    const failed = backupStore(one, store);
    assert.equal(failed.ok, false);
    assert.equal(failed.snapshot, "committed");
    assert.equal(failed.commit, tip(one));
    assert.equal(failed.push, "failed");
    assert.notEqual(failed.out, "");
    assert.equal(backupBehind(one), 1);

    land(store, { kind: "phase-started", id: "walk", session: "sess-2" });
    assert.equal(backupStore(one, store).push, "failed");
    assert.equal(backupBehind(one), 2);
    assert.equal(must(origin, "for-each-ref", "refs/backlog/"), "", "nothing reached origin");

    // With origin back, a backup with nothing new to commit still pushes what is waiting.
    must(one, "remote", "set-url", "origin", origin);
    const caught = backupStore(one, store);
    assert.deepEqual(caught, { ok: true, snapshot: "unchanged", commit: tip(one), push: "pushed", out: "" });
    assert.equal(must(origin, "rev-list", "--count", SNAPSHOT_REF), "2");
    assert.equal(backupBehind(one), 0);
    assert.equal(must(one, "rev-parse", "--verify", SNAPSHOT_ORIGIN_REF), tip(one));
  });

  it("refuses a restore over a database, with no snapshot, and of a snapshot at another version", () => {
    const one = cloneOrigin("one");
    const file = storeFile(one);

    const none = restoreStore(one, file);
    assert.equal(none.ok, false);
    assert.equal(!none.ok && none.reason, "no-snapshot");
    assert.equal(existsSync(file), false);

    const store = create(one);
    fill(store);
    assert.equal(backupStore(one, store).ok, true);
    const over = restoreStore(one, file);
    assert.equal(!over.ok && over.reason, "exists");
    assert.match(over.ok ? "" : over.message, /already a store/);
    assert.deepEqual(reopen(one).dump(), store.dump(), "the database is left as it was");

    // A clone whose origin cannot be reached and that has no snapshot of its own.
    const cut = cloneOrigin("cut");
    must(cut, "remote", "set-url", "origin", join(dir, "nowhere.git"));
    const unreachable = restoreStore(cut, storeFile(cut));
    assert.equal(!unreachable.ok && unreachable.reason, "failed");
    assert.match(unreachable.ok ? "" : unreachable.message, /could not fetch the snapshot from origin/);
    assert.equal(existsSync(storeFile(cut)), false);

    // A snapshot written by code at a later version builds nothing.
    const later = cloneOrigin("later");
    const made = commitSnapshot(later, dumpToFiles({ ...store.dump(), version: STORE_VERSION + 1 }), "a later version");
    assert.ok(made.ok, made.ok ? "" : made.out);
    const version = restoreStore(later, storeFile(later));
    assert.equal(!version.ok && version.reason, "failed");
    assert.match(version.ok ? "" : version.message, new RegExp(`the dump is at version ${STORE_VERSION + 1} and this code is at version ${STORE_VERSION}`));
    assert.equal(existsSync(storeFile(later)), false);
    assert.equal(readdirSync(dirname(dirname(storeFile(later)))).includes("backlog"), false,"no folder is made for a database that is not built");
  });

  it("returns a failure and throws nothing when the dump or git fails", () => {
    const one = cloneOrigin("one");
    const store = create(one);
    fill(store);

    const broken = backupStore(one, { dump: () => { throw new Error("the database is gone"); } });
    assert.deepEqual(broken, { ok: false, snapshot: "failed", commit: null, push: "skipped", out: "the database is gone" });
    assert.equal(backupBehind(one), null);

    const plain = join(dir, "plain");
    mkdirSync(plain);
    const outside = backupStore(plain, store);
    assert.equal(outside.snapshot, "failed");
    assert.equal(outside.push, "skipped");
    assert.notEqual(outside.out, "");
    assert.equal(backupBehind(plain), null);
    const restore = restoreStore(plain, join(plain, "store.db"));
    assert.equal(!restore.ok && restore.reason, "failed");
    assert.equal(existsSync(join(plain, "store.db")), false);
  });
});
