import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it, mock } from "node:test";

import { backlogRules } from "./backlog-commands.ts";
import type { MigrateOutcome } from "./backlog-migrate.ts";
import { SNAPSHOT_REF, type SnapshotGit } from "./backlog-snapshot.ts";
import { createStore, STORE_VERSION, type StoreUpgrade, storeVersion } from "./backlog-store.ts";
import { type PrepareDeps, prepareStore } from "./backlog-store-startup.ts";
import { gitCalls, gitFail, type GitMock, mockGit } from "./git-mock.ts";
import { git, gitInput, type GitInputRun, gitRaw } from "./git-run.ts";
import { STORIES_DIR } from "./plan-paths.ts";
import { takeLandingLock, writeWatcherPid } from "./run-story-record.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { type MainCheckout, mainCheckout } from "./checkouts.ts";

// Every database here is in the `.git` folder of a temp checkout of its own, which git is mocked to name; one test
// runs the checkout step of a real repository.

const NEXT = STORE_VERSION + 1;
const TODO = { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged: {} };
const PLANNED = { ...TODO, life: { status: "planned", phases: ["1"], phase: "1" } };
const PARK = { at: "2026-01-02T03:04:05.000Z", by: "phase", phase: "1", decisions: [{ n: 1, text: "Which way?", recommendation: null, confidence: null }] };
/** Under way with a park and no stop, one with its park lifted, and one with a stop that is not a park. */
const WITH_PARK = { ...TODO, life: { status: "running", phases: ["1"], phase: "1", park: PARK } };
const LIFTED = { ...TODO, life: { status: "planned", phases: ["1"], phase: "1", park: { ...PARK, decisions: [{ ...PARK.decisions[0], answer: { text: "This way.", accepted: false, at: "2026-01-03T00:00:00.000Z" } }], lifted: "2026-01-03T00:00:00.000Z" } } };
const STOPPED = { ...TODO, life: { status: "running", phases: ["1"], phase: "1", stop: { reason: "a step failed", at: "2026-01-02T03:04:05.000Z" } } };

/** A story file's text with `front` over the keys every story file holds. */
const storyText = (front: Record<string, unknown>): string => `---\n${JSON.stringify({ epic: null, after: [], related: [], size: 1, defer_until: null, ...front }, null, 2)}\n---\nA story.\n`;

describe("prepareStore", () => {
  let root: MainCheckout;
  let logged: string[];
  let migrated: number;
  let fake: SnapshotGit & { run: GitMock };

  const db = (): string => join(root, ".git", "backlog", "store.db");
  /** Writes story `id`'s file. */
  const story = (id: string, front: Record<string, unknown> = {}): void => {
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    writeFileSync(join(root, STORIES_DIR, `${id}.md`), storyText(front));
  };
  /** A database at `version` holding `stories`, closed. */
  const database = (version: number, stories: Record<string, unknown> = { a: TODO }): void => {
    createStore(db(), backlogRules, { version, stories, epics: {}, events: [] }, { version }).close();
  };
  /** The runner's side: a log, and a migration that must not run unless a test hands one in. */
  const deps = (more: Partial<PrepareDeps> = {}): PrepareDeps => ({
    log: (line) => logged.push(line),
    migrate: () => {
      migrated++;
      return { did: "refused", lines: ["a runner is alive in /main", "migrate --write refused: no database was written and no file changed"], code: 1 };
    },
    git: fake,
    ...more,
  });
  /** A step that marks the store it upgraded, and the code's version one above the store's. */
  const upgrade = (): Partial<PrepareDeps> => ({ version: NEXT, steps: { [STORE_VERSION]: (store: StoreUpgrade) => store.put({ kind: "epic", id: "marked.md" }, { by: "the step" }) } });

  beforeEach(() => {
    root = tempCheckout("backlog-startup-");
    logged = [];
    migrated = 0;
    // The clone has no snapshot here or on origin, and tracks no `.state.json` file.
    fake = {
      run: mockGit({ "rev-parse --git-common-dir": `${join(root, ".git")}\n`, "ls-files": "", [`for-each-ref --format=%(refname) %(objectname) ${SNAPSHOT_REF}`]: "", fetch: gitFail("couldn't find remote ref", "no-such-ref") }),
      input: mock.fn<GitInputRun>(() => assert.fail("no git with input")),
    };
    story("a");
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("does nothing with a store at the code's version", () => {
    database(STORE_VERSION, { a: PLANNED });
    assert.equal(prepareStore(root, deps()), null);
    assert.deepEqual([logged, migrated, storeVersion(db())], [[], 0, STORE_VERSION]);
  });

  it("upgrades an older store with the steps when nothing is in flight, and logs it", () => {
    database(STORE_VERSION, { a: TODO, b: WITH_PARK });
    assert.equal(prepareStore(root, deps(upgrade())), null);
    assert.equal(storeVersion(db()), NEXT);
    assert.deepEqual(logged, [`upgraded the backlog store at ${db()} from version ${STORE_VERSION} to ${NEXT}`]);
    assert.equal(migrated, 0);
  });

  const versions = `the backlog store is at version ${STORE_VERSION} and this code is at version ${NEXT}`;
  const inFlight = (what: string): string => `${versions}, and the store is upgraded only with no story in flight (${what})`;

  it("leaves an older store alone while a story is under way", () => {
    database(STORE_VERSION, { a: PLANNED, b: TODO });
    assert.equal(prepareStore(root, deps(upgrade())), inFlight("under way: a"));
    assert.deepEqual([logged, storeVersion(db())], [[], STORE_VERSION]);
  });

  it("upgrades an older store past stories under way whose lifecycle has a park, lifted or not", () => {
    database(STORE_VERSION, { a: WITH_PARK, b: LIFTED, c: TODO });
    assert.equal(prepareStore(root, deps(upgrade())), null);
    assert.equal(storeVersion(db()), NEXT);
  });

  it("leaves an older store alone while a story under way has a stop and no park", () => {
    database(STORE_VERSION, { a: WITH_PARK, b: STOPPED });
    assert.equal(prepareStore(root, deps(upgrade())), inFlight("under way: b"));
    assert.equal(storeVersion(db()), STORE_VERSION);
  });

  it("leaves an older store alone while a cloud story's watcher is alive, by its pid file", () => {
    database(STORE_VERSION);
    writeWatcherPid(root, "a", 4242);
    assert.equal(prepareStore(root, deps({ ...upgrade(), alive: (pid) => pid === 4242 })), inFlight("watched in the cloud: a"));
    assert.equal(storeVersion(db()), STORE_VERSION);
  });

  it("upgrades an older store past the pid file of a watcher that is dead", () => {
    database(STORE_VERSION);
    writeWatcherPid(root, "a", 4242);
    assert.equal(prepareStore(root, deps({ ...upgrade(), alive: () => false })), null);
    assert.equal(storeVersion(db()), NEXT);
  });

  it("stops an upgrade from version 1 on a cloud record's file of the old format, and names it", () => {
    database(1);
    const rel = join("tmp", "state", "queues", "cloud", "a.json");
    mkdirSync(join(root, "tmp", "state", "queues", "cloud"), { recursive: true });
    writeFileSync(join(root, rel), `${JSON.stringify({ session: null, url: null, fired: null, watcher: null })}\n`);
    const line = `the backlog store is at version 1 and this code is at version 2, and ${rel} is a cloud run from before the store held one: land or cancel it with the code that wrote it, or delete the file`;
    assert.equal(prepareStore(root, deps({ version: 2 })), line);
    assert.deepEqual([logged, storeVersion(db())], [[], 1]);
    rmSync(join(root, rel));
    assert.equal(prepareStore(root, deps({ version: 2 })), null);
    assert.equal(storeVersion(db()), 2);
  });

  it("upgrades a store that already holds the cloud records past a file of the old format", () => {
    database(STORE_VERSION);
    mkdirSync(join(root, "tmp", "state", "queues", "cloud"), { recursive: true });
    writeFileSync(join(root, "tmp", "state", "queues", "cloud", "a.json"), "{}\n");
    assert.equal(prepareStore(root, deps(upgrade())), null);
    assert.equal(storeVersion(db()), NEXT);
  });

  it("leaves an older store alone while a landing lock is held", () => {
    database(STORE_VERSION);
    const lock = takeLandingLock(root, "a", process.pid, new Date().toISOString());
    assert.ok(lock.ok);
    try {
      assert.equal(prepareStore(root, deps(upgrade())), inFlight("landing: a"));
      assert.equal(storeVersion(db()), STORE_VERSION);
    } finally {
      lock.release();
    }
    assert.equal(prepareStore(root, deps(upgrade())), null);
    assert.equal(storeVersion(db()), NEXT);
  });

  it("runs the epics' move as the checkout step from version 4, before the store's step, and a failed move leaves the store at 4", () => {
    rmSync(root, { recursive: true, force: true });
    const repo = mkdtempSync(join(tmpdir(), "backlog-startup-"));
    const sh = (...args: string[]): string => {
      const r = git(repo, ...args);
      assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
      return r.out;
    };
    sh("init", "-q", "-b", "main", "--template=");
    root = mainCheckout(repo);
    for (const [key, value] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"]] as const) sh("config", key, value);
    writeFileSync(join(root, ".gitignore"), "tmp/\n");
    story("a");
    // The old layout, built on purpose: an epic in each old folder.
    const READY = "docs/backlog/epics/ready";
    const write = (rel: string, text: string): void => {
      mkdirSync(join(root, rel, ".."), { recursive: true });
      writeFileSync(join(root, rel), text);
    };
    write(`${READY}/alpha.md`, "# Alpha\n\n**Status:** READY\n");
    write("docs/backlog/epics/refining/beta.md", "# Beta\n\n**Status:** REFINING\n");
    sh("add", "-A");
    sh("commit", "-q", "-m", "the old layout");
    assert.equal(STORE_VERSION, 9, "the move is the checkout step from version 4");
    database(4);

    write(`${READY}/alpha.md`, "# Alpha\n\n**Status:** READY\n\nMore.\n");
    const real = { git: { run: gitRaw, input: gitInput } };
    const failed = prepareStore(root, deps(real));
    assert.match(failed!, /^the backlog store is at version 4 and this code is at version 9, and the upgrade failed, the store left as it was: the epics are not moved while docs\/backlog\/epics\/ready\/alpha\.md has a change/);
    assert.deepEqual([logged, storeVersion(db())], [[], 4]);

    sh("checkout", "--", `${READY}/alpha.md`);
    assert.equal(prepareStore(root, deps(real)), null);
    assert.equal(storeVersion(db()), 9);
    assert.equal(logged.length, 4);
    assert.match(logged[0]!, /^moved 2 epic\(s\) into the one epic folder in commit [0-9a-f]{12}$/);
    assert.match(logged[1]!, /^there is no runner settings file at .*; the runner's settings start at their defaults$/, "the settings step logs why it imported none");
    assert.match(logged[2]!, /^session build names: 0 event\(s\) rewritten$/);
    assert.match(logged[3]!, /from version 4 to 9$/);
    assert.ok(existsSync(join(root, "docs/backlog/epics/alpha.md")) && existsSync(join(root, "docs/backlog/epics/beta.md")));
    assert.equal(sh("status", "--porcelain"), "");
  });

  it("returns a line when the upgrade has no step, the store as it was", () => {
    database(STORE_VERSION);
    assert.match(prepareStore(root, deps({ version: NEXT, steps: {} }))!, /, and the upgrade failed, the store left as it was: there is no upgrade step from store version/);
    assert.equal(storeVersion(db()), STORE_VERSION);
  });

  it("returns the version line for a store newer than the code", () => {
    database(NEXT);
    assert.equal(prepareStore(root, deps()), `the backlog store is at version ${NEXT} and this code is at version ${STORE_VERSION}: this checkout is behind the store, rebase it onto main`);
    assert.deepEqual([logged, storeVersion(db())], [[], NEXT]);
  });

  it("migrates a clone with no store whose story files still hold their state, and logs the migration's lines", () => {
    story("old", { status: "todo", priority: 3 });
    const done: MigrateOutcome = { did: "migrated", lines: ["moved 2 stories into the store", "every command read the same before and after"], code: 0 };
    assert.equal(prepareStore(root, deps({ migrate: (at) => (assert.equal(at, root), done) })), null);
    assert.deepEqual(logged, [`there is no backlog store at ${db()}, and the story files still hold their state: moving it into a store`, ...done.lines]);
  });

  it("returns a migration's refusal as one line, and logs its lines", () => {
    story("old", { status: "todo", priority: 3 });
    assert.equal(prepareStore(root, deps()), "the backlog's move into a store was refused: a runner is alive in /main");
    assert.equal(migrated, 1);
    assert.equal(logged.length, 3);
    assert.ok(!existsSync(db()));
  });

  it("returns a migration's failure as one line", () => {
    story("old", { status: "todo", priority: 3 });
    const failed: MigrateOutcome = { did: "failed", lines: ["`refine` reads differently after the migration, at line 1: before `a`, after `b`", "migrate --write failed: the database was deleted and every file put back as it was"], code: 1 };
    assert.equal(prepareStore(root, deps({ migrate: () => failed })), "the backlog's move into a store failed: `refine` reads differently after the migration, at line 1: before `a`, after `b`");
  });

  it("returns the line that names `restore` for a clone with no store and a snapshot", () => {
    fake.run = mockGit({ "rev-parse --git-common-dir": `${join(root, ".git")}\n`, "ls-files": "", "for-each-ref": `${SNAPSHOT_REF} s1\n` });
    assert.equal(prepareStore(root, deps()), `there is no backlog store at ${db()}, and this clone has a snapshot at ${SNAPSHOT_REF}: run \`npm run backlog -- restore\` to rebuild the store from it`);
    assert.deepEqual([logged, migrated, existsSync(db())], [[], 0, false]);
  });

  it("returns the line that names `migrate --write` for a clone with no store, no old-format file and no snapshot", () => {
    assert.match(prepareStore(root, deps())!, /^there is no backlog store at .*: `npm run backlog -- migrate --write` makes an empty store$/);
    assert.deepEqual([logged, migrated, existsSync(db())], [[], 0, false]);
    // The store's place is asked once here and once by the clone's open.
    assert.deepEqual(gitCalls(fake.run), ["rev-parse --git-common-dir", "rev-parse --git-common-dir", "ls-files -z -- :(glob)docs/backlog/**/*.state.json", `for-each-ref --format=%(refname) %(objectname) ${SNAPSHOT_REF}`, `fetch --no-tags origin ${SNAPSHOT_REF}:${SNAPSHOT_REF}`]);
  });
});
