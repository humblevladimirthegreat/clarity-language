import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it, mock } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord, Who } from "./backlog-record.ts";
import { dumpToFiles, SNAPSHOT_REF, type SnapshotGit } from "./backlog-snapshot.ts";
import { backupBehind, backupStore, restoreStore, SNAPSHOT_ORIGIN_REF } from "./backlog-store-backup.ts";
import { memoryStore, openStore, type Store, type StoreDump, STORE_VERSION } from "./backlog-store.ts";
import { type GitAnswer, gitCalls, gitFail, type GitMock, mockGit } from "./git-mock.ts";
import { git as realGit, type GitInputRun, type GitResult } from "./git-run.ts";
import { phaseName } from "./plan-paths.ts";

// test-process: own

// Backup and restore with git mocked, each restore building a real database file in a temp folder, and one round
// trip through a real clone and its bare origin.

type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

const DAY = 24 * 60 * 60 * 1000;
const REF_LIST = `for-each-ref --format=%(refname) %(objectname) ${SNAPSHOT_REF}`;
const BOTH_REFS = `${REF_LIST} ${SNAPSHOT_ORIGIN_REF}`;
const REFSPEC = `${SNAPSHOT_REF}:${SNAPSHOT_REF}`;

/** A clock that starts at `start` and gives a day more at each call, so the events fall in more than one month. */
function daily(start: string): () => Date {
  let calls = 0;
  return () => new Date(Date.parse(start) + DAY * calls++);
}

function land(store: BacklogStore, command: Command, by: Who = "runner"): void {
  const result = store.apply(command, by);
  assert.ok(result.ok, result.ok ? "" : result.refusal);
}

/** An in-memory store with a few commands by several writers, on stories, an epic and the runner's settings, over more than one month. */
function filled(): BacklogStore {
  const store: BacklogStore = memoryStore(backlogRules, null, { now: daily("2026-11-27T09:00:00.000Z") });
  land(store, { kind: "planned", id: "walk", phases: [phaseName("1"), phaseName("2")], small: false, carryover: "walk-rest" });
  land(store, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 1.5 }, "ui");
  land(store, { kind: "taken-up", id: "walk", at: "2026-11-28T09:00:00.000Z" });
  land(store, { kind: "run-started", id: "walk" });
  land(store, { kind: "phase-started", id: "walk", session: "sess-1" });
  land(store, { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 }, "agent");
  land(store, { kind: "skip-retro-set", id: "tidy-up", on: true }, "user");
  land(store, { kind: "stopped", id: "held-up", reason: "naïve — a decision is open" }, "watcher");
  land(store, { kind: "settings-launch", flags: { ceiling: 90, parallel: 2 }, reloaded: false, resumed: false, now: "2026-12-01T09:00:00.000Z", standings: {}, stopAt: null, runCeiling: null }, "user");
  return store;
}

/** A 40-digit object id for the `i`th blob. */
const blobId = (i: number): string => i.toString(16).padStart(40, "0");

/**
 * Mocked git for the backup module: `run` answers from `answers`, and `input` writes blobs and trees and reads back
 * the blobs of `snapshot`, whose files `ls-tree` lists unless `answers` says otherwise.
 */
function fakeGit(answers: Record<string, GitAnswer>, snapshot: StoreDump | null = null): SnapshotGit & { run: GitMock } {
  const files = snapshot ? [...dumpToFiles(snapshot)] : [];
  const ok = (out: string): GitResult => ({ ok: true, out });
  return {
    run: mockGit({ "ls-tree": files.map(([path], i) => `100644 blob ${blobId(i)}\t${path}\0`).join(""), "update-ref": "", ...answers }),
    input: mock.fn<GitInputRun>((cwd, input, ...args) => {
      if (args[0] === "hash-object") return ok(`${input.split("\n").filter(Boolean).map((_, i) => blobId(i)).join("\n")}\n`);
      if (args[0] === "mktree") return ok("tree-new\n");
      if (args[0] === "cat-file") return ok(files.map(([, text], i) => `${blobId(i)} blob ${Buffer.byteLength(text)}\n${text}\n`).join(""));
      throw new Error(`no answer for git ${args.join(" ")} (in ${cwd})`);
    }),
  };
}

describe("a store's backup", () => {
  /** Answers for a commit on parent `p1`, whose tree is `tree-old`, and a push that `push` answers. */
  const committing = (push: GitAnswer, parentTree = "tree-old"): Record<string, GitAnswer> => ({ [REF_LIST]: `${SNAPSHOT_REF} p1\n`, "rev-parse --verify": `${parentTree}\n`, "commit-tree": "c1\n", push });

  it("commits the dump on the snapshot before it, pushes the ref never forced, and records that origin holds it", () => {
    const git = fakeGit(committing(""));
    assert.deepEqual(backupStore("/repo", filled(), git), { ok: true, snapshot: "committed", commit: "c1", push: "pushed", out: "" });
    assert.deepEqual(gitCalls(git.run), [
      REF_LIST,
      "rev-parse --verify p1^{tree}",
      "commit-tree tree-new -p p1 -m backlog snapshot: stories 3, epics 1, events 9",
      `update-ref ${SNAPSHOT_REF} c1 p1`,
      `push origin ${REFSPEC}`,
      `update-ref ${SNAPSHOT_ORIGIN_REF} c1`,
    ]);
    // A dump whose tree the ref already holds makes no commit and still pushes, since an earlier push may have failed.
    const same = fakeGit(committing("", "tree-new"));
    assert.deepEqual(backupStore("/repo", filled(), same), { ok: true, snapshot: "unchanged", commit: "p1", push: "pushed", out: "" });
    assert.deepEqual(gitCalls(same.run).slice(2), [`push origin ${REFSPEC}`, `update-ref ${SNAPSHOT_ORIGIN_REF} p1`]);
  });

  it("says why origin does not hold the snapshot, and throws nothing", () => {
    const rejected = gitFail(` ! [rejected]        ${REFSPEC} (fetch first)`);
    assert.deepEqual(backupStore("/repo", filled(), fakeGit(committing(rejected))), { ok: false, snapshot: "committed", commit: "c1", push: "not-fast-forward", out: rejected.out });
    assert.deepEqual(backupStore("/repo", filled(), fakeGit(committing(gitFail("fatal: no origin")))), { ok: false, snapshot: "committed", commit: "c1", push: "failed", out: "fatal: no origin" });
    const unmarked = fakeGit({ ...committing(""), [`update-ref ${SNAPSHOT_ORIGIN_REF}`]: gitFail("locked") });
    assert.deepEqual(backupStore("/repo", filled(), unmarked), { ok: true, snapshot: "committed", commit: "c1", push: "pushed", out: "could not record that origin holds snapshot c1: locked" });
    const noCommit = fakeGit({ ...committing(""), "commit-tree": gitFail("no identity") });
    assert.deepEqual(backupStore("/repo", filled(), noCommit), { ok: false, snapshot: "failed", commit: null, push: "skipped", out: "git commit-tree failed in /repo (other): no identity" });
    const broken = backupStore("/repo", { dump: () => { throw new Error("the database is gone"); } }, fakeGit({}));
    assert.deepEqual(broken, { ok: false, snapshot: "failed", commit: null, push: "skipped", out: "the database is gone" });
  });

  it("counts the snapshots origin lacks from the clone's two refs, with no network", () => {
    const behind = (refs: string | GitResult, count: GitAnswer = "2\n") => {
      const git = fakeGit({ [BOTH_REFS]: refs, "rev-list": count });
      return [backupBehind("/repo", git), gitCalls(git.run).slice(1)];
    };
    assert.deepEqual(behind(""), [null, []]);
    assert.deepEqual(behind(`${SNAPSHOT_REF} s1\n`), [2, ["rev-list --count s1"]]);
    assert.deepEqual(behind(`${SNAPSHOT_ORIGIN_REF} o1\n${SNAPSHOT_REF} s1\n`), [2, ["rev-list --count s1 --not o1"]]);
    assert.deepEqual(behind(gitFail("broken")), [null, []]);
    assert.deepEqual(behind(`${SNAPSHOT_REF} s1\n`, gitFail("bad object")), [null, ["rev-list --count s1"]]);
  });
});

describe("a store's restore", () => {
  let dir: string;
  let file: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "backlog-store-restore-"));
    file = join(dir, "backlog", "store.db");
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  const dumpOf = (path: string): StoreDump => {
    const store = openStore(path, backlogRules);
    try {
      return store.dump();
    } finally {
      store.close();
    }
  };

  it("builds the database from the clone's snapshot, fetching nothing", () => {
    const dump = filled().dump();
    const git = fakeGit({ [REF_LIST]: `${SNAPSHOT_REF} s1\n` }, dump);
    assert.deepEqual(restoreStore("/repo", file, git), { ok: true, fetched: false, stories: 3, epics: 1, events: 9 });
    assert.deepEqual(gitCalls(git.run), [REF_LIST, "ls-tree -r -z --full-tree s1"]);
    assert.deepEqual(dumpOf(file), dump);
  });

  it("fetches origin's snapshot into a clone that has none, and records that origin holds it", () => {
    let fetched = false;
    const git = fakeGit(
      {
        [REF_LIST]: () => (fetched ? `${SNAPSHOT_REF} s1\n` : ""),
        [BOTH_REFS]: `${SNAPSHOT_REF} s1\n`,
        fetch: () => ((fetched = true), ""),
      },
      filled().dump(),
    );
    assert.deepEqual(restoreStore("/repo", file, git), { ok: true, fetched: true, stories: 3, epics: 1, events: 9 });
    assert.deepEqual(gitCalls(git.run), [REF_LIST, `fetch --no-tags origin ${REFSPEC}`, BOTH_REFS, `update-ref ${SNAPSHOT_ORIGIN_REF} s1`, REF_LIST, "ls-tree -r -z --full-tree s1"]);
  });

  it("refuses a restore over a database, with no snapshot, or when git fails, and builds nothing", () => {
    const none = { [REF_LIST]: "", [BOTH_REFS]: "" };
    const refused = (answers: Record<string, GitAnswer>) => {
      const r = restoreStore("/repo", file, fakeGit({ ...none, ...answers }));
      assert.equal(existsSync(file), false);
      return r;
    };
    assert.deepEqual(refused({ fetch: gitFail("couldn't find remote ref", "no-such-ref") }), { ok: false, reason: "no-snapshot", message: `there is no snapshot at ${SNAPSHOT_REF}, in this clone or on origin` });
    assert.deepEqual(refused({ fetch: gitFail("unreachable") }), { ok: false, reason: "failed", message: "could not fetch the snapshot from origin: unreachable" });
    assert.deepEqual(refused({ fetch: "", [BOTH_REFS]: gitFail("broken refs") }), { ok: false, reason: "failed", message: "broken refs" });
    assert.deepEqual(refused({ fetch: "", [BOTH_REFS]: `${SNAPSHOT_REF} s1\n`, "update-ref": gitFail("locked") }), { ok: false, reason: "failed", message: "could not record that origin holds snapshot s1: locked" });
    assert.deepEqual(refused({ [REF_LIST]: gitFail("not a git repository") }), { ok: false, reason: "failed", message: "git for-each-ref failed in /repo (other): not a git repository" });

    writeFileSync(join(dir, "store.db"), "");
    assert.deepEqual(restoreStore("/repo", join(dir, "store.db"), fakeGit({})), { ok: false, reason: "exists", message: `there is already a store at ${join(dir, "store.db")}; a restore never replaces one` });
  });

  it("builds nothing, and makes no folder, from a snapshot at another version", () => {
    const later = { ...filled().dump(), version: STORE_VERSION + 1 };
    const r = restoreStore("/repo", file, fakeGit({ [REF_LIST]: `${SNAPSHOT_REF} s1\n` }, later));
    assert.equal(!r.ok && r.reason, "failed");
    assert.match(r.ok ? "" : r.message, new RegExp(`the dump is at version ${STORE_VERSION + 1} and this code is at version ${STORE_VERSION}`));
    assert.deepEqual(readdirSync(dir), []);
  });
});

describe("a store's backup and restore in a real clone", () => {
  let dir: string;
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "backlog-store-backup-"));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  const must = (cwd: string, ...args: string[]): string => {
    const r = realGit(cwd, ...args);
    assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
    return r.out;
  };

  it("pushes the backup to origin, counts nothing behind, and restores the same records and events", () => {
    const origin = join(dir, "origin.git");
    const clone = join(dir, "clone");
    must(dir, "init", "-q", "--bare", "--template=", origin);
    must(dir, "init", "-q", "--template=", clone);
    must(clone, "remote", "add", "origin", origin);
    const store = filled();
    assert.equal(backupBehind(clone), null, "no snapshot yet");
    const backup = backupStore(clone, store);
    assert.deepEqual(backup, { ok: true, snapshot: "committed", commit: must(clone, "rev-parse", SNAPSHOT_REF), push: "pushed", out: "" });
    assert.equal(must(origin, "rev-parse", SNAPSHOT_REF), backup.commit);
    assert.equal(backupBehind(clone), 0);
    assert.equal(must(clone, "status", "--porcelain=v1", "--untracked-files=all"), "", "the snapshot leaves the checkout clean");

    const file = join(dir, "store.db");
    assert.deepEqual(restoreStore(clone, file), { ok: true, fetched: false, stories: 3, epics: 1, events: 9 });
    const restored = openStore(file, backlogRules);
    try {
      assert.deepEqual(restored.dump(), store.dump());
    } finally {
      restored.close();
    }
  });
});
