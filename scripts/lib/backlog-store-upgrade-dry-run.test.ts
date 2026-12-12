import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { run } from "../backlog.ts";
import { backlogRules } from "./backlog-commands.ts";
import { createStore, openStore, STORE_VERSION, type StoreUpgrade, storeVersion } from "./backlog-store.ts";
import { upgradeDryRun } from "./backlog-store-upgrade-dry-run.ts";
import { type MainCheckout, mainCheckout } from "./checkouts.ts";
import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git, type GitRun } from "./git-run.ts";
import { storyId } from "./plan-paths.ts";
import { processStartTicks, writeLock } from "./runner-lock.ts";

// test-process: own

const RECORD = { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged: {} };
const AT = "2026-02-01T00:00:00.000Z";
const V = STORE_VERSION;
const HEADER = `dry run of the store upgrade from version ${V} to ${V + 1}; nothing is written`;

describe("upgradeDryRun", () => {
  /** A folder with a `.git` folder, the store where `storePath` finds it: `.git/backlog/store.db`. */
  let root: MainCheckout;
  let file: string;
  /** Git as it answers in a main checkout: `rev-parse --git-common-dir` prints `.git`. Any other command throws. */
  const inRepo = () => mockGit({ "rev-parse --git-common-dir": ".git\n" });
  /** A folder that `mainCheckout` takes: with `init`, a real repository, else only its `.git` folder. */
  const checkout = (init?: GitRun): MainCheckout => {
    const dir = mkdtempSync(join(tmpdir(), "backlog-store-upgrade-dry-run-"));
    if (init) assert.deepEqual(init(dir, "init", "-q", "-b", "main"), { ok: true, out: "" });
    else mkdirSync(join(dir, ".git"));
    return mainCheckout(dir);
  };
  /** Makes `at` the checkout the helpers below seed and read. */
  const use = (at: MainCheckout): void => {
    root = at;
    file = join(root, ".git", "backlog", "store.db");
  };
  let mocked: MainCheckout;
  before(() => {
    mocked = checkout();
  });
  beforeEach(() => use(mocked));
  after(() => rmSync(mocked, { recursive: true, force: true }));
  afterEach(() => rmSync(join(root, ".git", "backlog"), { recursive: true, force: true }));

  /** A closed store at `version` with story `a` and one event about it. */
  const seed = (version: number): void => {
    const event = { seq: 1, at: AT, by: "user", subject: { kind: "story" as const, id: "a" }, command: { kind: "priority", value: 1 } };
    createStore(file, backlogRules, { version, stories: { a: RECORD }, epics: {}, events: [event] }, { version }).close();
  };
  /** The store's data: `store.db` and its WAL file. `-shm` is SQLite's index of the WAL, where every reader marks its place. */
  const bytes = (): Buffer[] => ["", "-wal"].map((end) => readFileSync(`${file}${end}`));

  it("upgrades a copy that holds a commit still in the WAL file, prints what would change, and leaves the store's files as they were", () => {
    seed(V);
    // A writer left open: its small commit stays in store.db-wal, short of SQLite's automatic checkpoint, and is not in
    // store.db, as a live runner's may be. The store's module alone opens SQLite, so the commit goes through it.
    const writer = openStore(file, backlogRules);
    try {
      const marked = writer.apply({ kind: "marked-done", id: storyId("late"), reason: "a commit still in the WAL file" }, "user");
      assert.equal(marked.ok, true, JSON.stringify(marked));
      const was = bytes();
      const steps = {
        [V]: (store: StoreUpgrade) => {
          store.put({ kind: "story", id: "a" }, { ...RECORD, skipRetro: true });
          store.putEvent(1, "runner", { kind: "priority", value: 1 });
          store.log("rewrote story a and event 1");
        },
      };
      const checkoutSteps = { [V]: function moveTheFiles(): string[] { throw new Error("a checkout step ran in a dry run"); } };
      const run = inRepo();
      assert.deepEqual(upgradeDryRun(root, { version: V + 1, steps, checkoutSteps, settingsFile: null, git: run }), {
        lines: [
          HEADER,
          "  rewrote story a and event 1",
          "checkout steps `migrate --write` runs first, not run here:",
          `  from version ${V}: moveTheFiles`,
          "before → after: stories 2 → 2, epics 0 → 0, settings rows 0 → 0, events 2 → 2",
          "records rewritten: story 1, epic 0, settings 0",
          "events rewritten: story 1, epic 0, settings 0",
          "every record of the upgraded copy reads",
        ],
        errors: [],
        code: 0,
      });
      assert.deepEqual([bytes(), storeVersion(file)], [was, V]);
      assert.deepEqual(gitCalls(run), ["rev-parse --git-common-dir", "rev-parse --git-common-dir"], "the clone is asked for, then the store's folder");
    } finally {
      writer.close();
    }
  });

  it("exits 1 naming a record the upgrade leaves unreadable, or the message of a step that throws", () => {
    seed(V);
    const broken = upgradeDryRun(root, { version: V + 1, steps: { [V]: (store: StoreUpgrade) => store.put({ kind: "story", id: "a" }, { bad: true }) }, settingsFile: null, git: inRepo() });
    assert.deepEqual([broken?.code, broken?.lines.slice(0, 2)], [1, [HEADER, "1 record(s) of the upgraded copy do not read:"]]);
    assert.match(broken?.lines[2] ?? "", /^ {2}the stored story a is not valid: /);
    const thrown = upgradeDryRun(root, { version: V + 1, steps: { [V]: () => assert.fail("the step broke") }, settingsFile: null, git: inRepo() });
    const why = "an upgrade step failed, so `migrate --write` would leave the store as it is: the step broke";
    assert.deepEqual(thrown, { lines: [HEADER, why], errors: [why], code: 1 });
  });

  it("gives one line for a store at the code's version or newer, and none for a clone with no store or a folder in no repository", () => {
    assert.equal(upgradeDryRun(root, { git: inRepo() }), null);
    const none = mockGit({ "rev-parse": gitFail("fatal: not a git repository") });
    assert.equal(upgradeDryRun(root, { git: none }), null);
    assert.deepEqual(gitCalls(none), ["rev-parse --git-common-dir"]);
    seed(V);
    assert.deepEqual(upgradeDryRun(root, { git: inRepo() }), { lines: [`the backlog store is at version ${V}, the code's; nothing to upgrade`], errors: [], code: 0 });
    rmSync(join(root, ".git", "backlog"), { recursive: true, force: true });
    seed(V + 1);
    const newer = `the store is at version ${V + 1} and this code is at version ${V}`;
    assert.deepEqual(upgradeDryRun(root, { git: inRepo() }), { lines: [newer], errors: [newer], code: 1 });
  });

  it("runs from `migrate` in a real repository with a runner alive, with the code's own steps, while `migrate --write` is refused", () => {
    use(checkout(git));
    seed(V - 1);
    const pidStart = processStartTicks(process.ppid);
    writeLock(root, { pid: process.ppid, ...(pidStart === null ? {} : { pidStart }), started: AT, merged: [], stories: [] });
    try {
      const dry = run(["migrate"], root, {});
      assert.deepEqual([dry.code, dry.lines[0], dry.lines.at(-1)], [0, `dry run of the store upgrade from version ${V - 1} to ${V}; nothing is written`, "every record of the upgraded copy reads"]);
      const write = run(["migrate", "--write"], root, {});
      assert.deepEqual([write.code, write.lines], [1, [`the backlog store is at version ${V - 1} and this code is at version ${V}: a runner is alive, and it upgrades the store at its next reload`]]);
      assert.equal(storeVersion(file), V - 1);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
