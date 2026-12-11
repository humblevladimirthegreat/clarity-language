import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { backlogRules, type Command } from "./backlog-commands.ts";
import type { EpicRecord, StoryRecord, Who } from "./backlog-record.ts";
import { commitSnapshot, dumpToFiles, fetchSnapshot, filesToDump, pushSnapshot, readSnapshot, SNAPSHOT_REF } from "./backlog-snapshot.ts";
import { createStore, type Store, type StoreDump, storePath, STORE_VERSION } from "./backlog-store.ts";
import { phaseName, storyId } from "./plan-paths.ts";
import { phaseStep } from "./backlog-schemas.ts";

// The store and the snapshot together, on real files: a database in one clone's git folder is written to the
// snapshot ref and pushed, and a second clone builds an equal database from what it fetches.

type BacklogStore = Store<StoryRecord, EpicRecord, Command>;

const DAY = 24 * 60 * 60 * 1000;
const EMPTY: StoreDump = { version: STORE_VERSION, stories: {}, epics: {}, events: [] };

describe("a store's snapshot, pushed and rebuilt in a second clone", () => {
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
    must(dir, "clone", "-q", origin, root);
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) must(root, "config", k!, v!);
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

  /** A new database in `clone`'s git folder holding `dump`, closed after the test. */
  function create(clone: string, dump: StoreDump, now: () => Date): BacklogStore {
    const store: BacklogStore = createStore(storeFile(clone), backlogRules, dump, { now });
    open.push(store);
    return store;
  }

  function land(store: BacklogStore, command: Command, by: Who = "runner"): void {
    const result = store.apply(command, by);
    assert.ok(result.ok, result.ok ? "" : result.refusal);
  }

  /** Writes `store` to `clone`'s snapshot ref as one new commit, and returns the commit. */
  function snapshot(clone: string, store: BacklogStore, message: string): string {
    const r = commitSnapshot(clone, dumpToFiles(store.dump()), message);
    assert.ok(r.ok, r.ok ? "" : r.out);
    assert.equal(r.made, true, `${message} made no commit`);
    return r.commit;
  }

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "backlog-store-snapshot-test-"));
    origin = join(dir, "origin.git");
    must(dir, "init", "-q", "--bare", "-b", "main", origin);
    const seed = cloneOrigin("seed");
    must(seed, "checkout", "-q", "-B", "main");
    writeFileSync(join(seed, "a.txt"), "a\n");
    must(seed, "add", "-A");
    must(seed, "commit", "-q", "-m", "fixture");
    must(seed, "push", "-q", "origin", "main");
  });

  afterEach(() => {
    for (const store of open.splice(0)) store.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it("holds the same records and events, and a snapshot after one more command pushes as a fast-forward", () => {
    const one = cloneOrigin("one");
    const first = create(one, EMPTY, daily("2026-11-27T09:00:00.000Z"));
    const spent = { step: phaseStep(phaseName("1")), points: 1.5, usd: 2, model: "opus", exit: 0 };
    land(first, { kind: "planned", id: "walk", phases: [phaseName("1"), phaseName("2")], small: false, carryover: "walk-rest" });
    land(first, { kind: "priority-set", subject: { kind: "epic", id: "big.md" }, value: 1.5 }, "ui");
    land(first, { kind: "taken-up", id: "walk", at: "2026-11-28T09:00:00.000Z" });
    land(first, { kind: "run-started", id: "walk" });
    land(first, { kind: "phase-started", id: "walk", session: "sess-1" });
    land(first, { kind: "phase-ended", id: "walk", spent, cost: { phase: phaseName("1"), units: 3, delta: 1.5, model: "opus" }, finished: phaseName("1"), next: phaseName("2") });
    land(first, { kind: "priority-set", subject: { kind: "story", id: "tidy-up" }, value: 2 }, "agent");
    land(first, { kind: "skip-retro-set", id: "tidy-up", on: true }, "user");
    land(first, { kind: "priority-staged", id: "walk", story: "walk-rest", value: 3 }, "runner-carryover");
    land(first, { kind: "stopped", id: "held-up", reason: "naïve — a decision is open" }, "watcher");
    land(first, { kind: "held", id: "tidy-up", for: "walk", paths: ["scripts/lib/a.ts"], why: "footprint" });
    assert.deepEqual(Object.keys(first.all().stories), ["held-up", "tidy-up", "walk"]);
    assert.deepEqual(Object.keys(first.all().epics), ["big.md"]);
    assert.equal(first.events().length, 11);

    const files = dumpToFiles(first.dump());
    assert.ok(files.has("events/2026-11.json") && files.has("events/2026-12.json"), [...files.keys()].join(" "));
    const firstCommit = snapshot(one, first, "backlog snapshot 1");
    assert.deepEqual(pushSnapshot(one), { ok: true });
    assert.equal(tip(origin), firstCommit);
    assert.equal(must(one, "status", "--porcelain=v1", "--untracked-files=all"), "", "the database and the snapshot leave the checkout clean");

    // A second clone has no snapshot until it fetches; then it builds its database from the files.
    const two = cloneOrigin("two");
    assert.equal(readSnapshot(two), null);
    assert.deepEqual(fetchSnapshot(two), { ok: true, found: true });
    assert.equal(tip(two), firstCommit);
    const fetched = readSnapshot(two);
    assert.ok(fetched);
    assert.deepEqual(fetched, files);
    const second = create(two, filesToDump(fetched), daily("2026-12-20T09:00:00.000Z"));
    assert.deepEqual(second.all(), first.all());
    assert.deepEqual(second.events(), first.events());
    assert.deepEqual(second.dump(), first.dump());
    assert.deepEqual(second.events({ kind: "story", id: storyId("tidy-up") }), first.events({ kind: "story", id: storyId("tidy-up") }));

    // The rebuilt database goes on from where the first stood.
    const result = second.apply({ kind: "phase-started", id: "walk", session: "sess-2" }, "runner");
    assert.ok(result.ok, result.ok ? "" : result.refusal);
    assert.equal(result.event.seq, first.events().at(-1)!.seq + 1);
    assert.equal(result.event.at, "2026-12-20T09:00:00.000Z");
    assert.deepEqual(second.events(), [...first.events(), result.event]);
    assert.deepEqual(second.story(storyId("walk"))?.life.sessions, ["sess-1", "sess-2"]);

    const secondCommit = snapshot(two, second, "backlog snapshot 2");
    assert.equal(must(two, "rev-parse", `${SNAPSHOT_REF}^`), firstCommit, "the second snapshot is built on the first");
    assert.deepEqual(pushSnapshot(two), { ok: true });
    assert.equal(tip(origin), secondCommit);
    assert.equal(must(origin, "rev-list", "--count", SNAPSHOT_REF), "2");
    assert.equal(must(two, "status", "--porcelain=v1", "--untracked-files=all"), "");

    // The first clone takes the second snapshot as a fast-forward of its own ref.
    assert.deepEqual(fetchSnapshot(one), { ok: true, found: true });
    assert.equal(tip(one), secondCommit);
    assert.deepEqual(filesToDump(readSnapshot(one)!), second.dump());
  });
});
