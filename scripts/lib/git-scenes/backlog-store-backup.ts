/**
 * The git scenes of `backlog-store-backup.ts` (`git-scene.ts`): a store backed up from a clone to its bare origin,
 * pushed, refused, unrecorded and counted behind, and databases restored from the clone's snapshot or origin's. The
 * stores live here, so the scene's hash covers them; the test imports them from here.
 */
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { backlogRules, type Command } from "../backlog-commands.ts";
import type { EpicRecord, StoryRecord, Who } from "../backlog-record.ts";
import { SNAPSHOT_REF } from "../backlog-snapshot.ts";
import { backupBehind, backupStore, restoreStore, SNAPSHOT_ORIGIN_REF } from "../backlog-store-backup.ts";
import { memoryStore, openStore, type Store, type StoreDump } from "../backlog-store.ts";
import { SEED_VERSION } from "../backlog-store-seed.ts";
import { defineScenes, type Ignore, must, type SceneContext } from "../git-scene.ts";
import { phaseName } from "../plan-paths.ts";
import { snapshotGit } from "./backlog-snapshot.ts";

type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

const DAY = 24 * 60 * 60 * 1000;

/** A clock that starts at `start` and gives a day more at each call, so the events fall in more than one month. */
function daily(start: string): () => Date {
  let calls = 0;
  return () => new Date(Date.parse(start) + DAY * calls++);
}

function land(store: BacklogStore, command: Command, by: Who = "runner"): void {
  const result = store.apply(command, by);
  if (!result.ok) throw new Error(`the scene's store refused ${command.kind}: ${result.refusal}`);
}

/** An in-memory store with a few commands by several writers, on stories, an epic and the runner's settings, over more than one month. */
export function filled(): BacklogStore {
  const store: BacklogStore = memoryStore(backlogRules, null, { now: daily("2026-11-27T09:00:00.000Z"), version: SEED_VERSION });
  land(store, { kind: "planned", id: "walk", phases: [phaseName("1"), phaseName("2")], small: false, carryover: "walk-rest" });
  land(store, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 1.5 }, "ui");
  land(store, { kind: "taken-up", id: "walk", at: "2026-11-28T09:00:00.000Z" });
  land(store, { kind: "run-started", id: "walk" });
  land(store, { kind: "moved", id: "walk", event: "phase-launched" });
  land(store, { kind: "phase-started", id: "walk", session: "sess-1" });
  land(store, { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 }, "agent");
  land(store, { kind: "skip-retro-set", id: "tidy-up", on: true }, "user");
  land(store, { kind: "stopped", id: "held-up", reason: "naïve — a decision is open" }, "watcher");
  land(store, { kind: "settings-launch", flags: { ceiling: 90, parallel: 2 }, reloaded: false, resumed: false, now: "2026-12-01T09:00:00.000Z", standings: {}, stopAt: null, runCeiling: null }, "user");
  return store;
}

/** `filled()` with one more command. */
export function grown(): BacklogStore {
  const store = filled();
  land(store, { kind: "priority-set", subject: { kind: "story", id: "walk" }, value: 3 }, "user");
  return store;
}

/** A store another clone backed up: one command. */
function other(): BacklogStore {
  const store: BacklogStore = memoryStore(backlogRules, null, { now: daily("2026-12-05T09:00:00.000Z"), version: SEED_VERSION });
  land(store, { kind: "priority-set", subject: { kind: "story", id: "elsewhere" }, value: 1 }, "user");
  return store;
}

/** The repo every scene but `noRepo` clones. */
const REPO = { files: { "a.md": "a\n" } };

/** The restored databases are under `tmp/`. */
const IGNORE: Ignore[] = [{ path: "tmp", why: "the restored SQLite databases, whose bytes differ from run to run" }];

/** Where a scene restores the database `name`. */
const dbFile = (c: SceneContext, name: string): string => join(c.root, "tmp", name, "store.db");

/** What the database at `file` holds. */
function dumpOf(file: string): StoreDump {
  const store = openStore(file, backlogRules, { version: SEED_VERSION });
  try {
    return store.dump();
  } finally {
    store.close();
  }
}

/** Writes the lock file of `ref` in the clone, as another git process holding it does. */
function lockRef(c: SceneContext, ref: string): () => void {
  const lock = join(c.root, ".git", `${ref}.lock`);
  mkdirSync(dirname(lock), { recursive: true });
  writeFileSync(lock, "");
  return () => rmSync(lock);
}

export const SCENES = defineScenes("backlog-store-backup", {
  /**
   * Backups from a clone with no snapshot: the first while the origin ref is locked, the same store again, a grown
   * store while origin is gone, a store built on nothing while origin holds the first (not a fast-forward), and a
   * grown store while the snapshot ref is locked; the events origin lacks are read between them, last with the
   * origin ref naming a commit the clone lacks.
   */
  backups: {
    repo: REPO,
    origin: true,
    run: (c) => {
      const git = snapshotGit(c);
      const read = (...args: string[]) => c.git(c.root, ...args).out;
      const behindNone = backupBehind(c.root, git);
      git.calls.length = 0;
      const unlockOrigin = lockRef(c, SNAPSHOT_ORIGIN_REF);
      const first = backupStore(c.root, filled(), git);
      unlockOrigin();
      const firstCalls = git.calls.splice(0).filter((a) => a[0] !== "mktree" && a[0] !== "hash-object");
      const behindUnmarked = backupBehind(c.root, git);
      const again = backupStore(c.root, filled(), git);
      const againCalls = git.calls.splice(0).filter((a) => a[0] === "push" || a[0] === "update-ref" || a[0] === "commit-tree");
      const onOrigin = c.git(c.origin!, "rev-parse", SNAPSHOT_REF).out;
      const behindMarked = backupBehind(c.root, git);
      const status = read("status", "--porcelain=v1", "--untracked-files=all");
      read("remote", "set-url", "origin", join(c.root, "gone"));
      const ahead = backupStore(c.root, grown(), git);
      const behindAhead = backupBehind(c.root, git);
      read("remote", "set-url", "origin", c.origin!);
      read("update-ref", "-d", SNAPSHOT_REF);
      read("update-ref", "-d", SNAPSHOT_ORIGIN_REF);
      const diverged = backupStore(c.root, other(), git);
      // The origin ref names a commit gone from the object store, which rev-list cannot read.
      const lost = read("commit-tree", "HEAD^{tree}", "-m", "lost");
      read("update-ref", SNAPSHOT_ORIGIN_REF, lost);
      // force: under replay there is no object store, and git's recorded answer says the commit is missing.
      rmSync(join(c.root, ".git/objects", lost.slice(0, 2), lost.slice(2)), { force: true });
      const behindBroken = backupBehind(c.root, git);
      const unlockState = lockRef(c, SNAPSHOT_REF);
      const unmade = backupStore(c.root, grown(), git);
      unlockState();
      return { behindNone, first, firstCalls, behindUnmarked, again, againCalls, onOrigin, behindMarked, status, ahead, behindAhead, diverged, behindBroken, unmade };
    },
  },
  /**
   * A backup, restored from the clone's snapshot; then, the clone's refs gone, restored from origin's while the
   * origin ref is locked, and again unlocked; then a snapshot at a later version than the code, restored.
   */
  restores: {
    repo: REPO,
    origin: true,
    ignore: IGNORE,
    run: (c) => {
      const git = snapshotGit(c);
      const read = (...args: string[]) => c.git(c.root, ...args).out;
      backupStore(c.root, filled(), git);
      git.calls.length = 0;
      const local = restoreStore(c.root, dbFile(c, "local"), git, SEED_VERSION);
      const localCalls = git.calls.splice(0).filter((a) => a[0] !== "cat-file");
      const localDump = dumpOf(dbFile(c, "local"));
      read("update-ref", "-d", SNAPSHOT_REF);
      read("update-ref", "-d", SNAPSHOT_ORIGIN_REF);
      const unlock = lockRef(c, SNAPSHOT_ORIGIN_REF);
      const unmarked = restoreStore(c.root, dbFile(c, "unmarked"), git, SEED_VERSION);
      unlock();
      read("update-ref", "-d", SNAPSHOT_REF);
      git.calls.length = 0;
      const fetched = restoreStore(c.root, dbFile(c, "fetched"), git, SEED_VERSION);
      const fetchedCalls = git.calls.splice(0).filter((a) => a[0] !== "cat-file");
      const fetchedDump = dumpOf(dbFile(c, "fetched"));
      const behind = backupBehind(c.root, git);
      backupStore(c.root, { dump: () => ({ ...filled().dump(), version: SEED_VERSION + 1 }) }, git);
      const later = restoreStore(c.root, dbFile(c, "later"), git, SEED_VERSION);
      return { local, localCalls, localDump, unmarked, fetched, fetchedCalls, fetchedDump, behind, later, made: ["unmarked", "later"].filter((n) => existsSync(dirname(dbFile(c, n)))) };
    },
  },
  /** Restores into a clone with no snapshot while origin has none, then while origin is gone. */
  restoreNone: {
    repo: REPO,
    origin: true,
    ignore: IGNORE,
    run: (c) => {
      const git = snapshotGit(c);
      const none = restoreStore(c.root, dbFile(c, "none"), git);
      must(c.git(c.root, "remote", "set-url", "origin", join(c.root, "gone")));
      const unreachable = restoreStore(c.root, dbFile(c, "none"), git);
      return { none, unreachable, made: existsSync(join(c.root, "tmp")) };
    },
  },
  /** A folder that is no repo: nothing to count, and no restore. */
  noRepo: {
    repo: null,
    ignore: IGNORE,
    run: (c) => {
      const git = snapshotGit(c);
      return { behind: backupBehind(c.root, git), restore: restoreStore(c.root, dbFile(c, "none"), git) };
    },
  },
});
