/**
 * The backlog command line over a clone's own store file, with no store provided: what it prints in a clone that has
 * no database, that a database rebuilt from its backup answers as the lost one did, which commands it takes on a story
 * in the cloud, and that a database newer than the code stops every command before it writes. Each test runs in a temp
 * folder with a `.git` folder of its own, so the database is in that folder's git folder and in no other clone's. The
 * backup and restore test and the newer-version test make the folder a real git repository; the others answer git from
 * a mock (`mocked`), each answer what git printed for that command in a repository holding the same files in one
 * commit on `main`.
 */
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, sep } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { run } from "../backlog.ts";
import { type Story, type StoryState, storyText } from "./backlog.ts";
import { backlogRules, CLOUD_OWNED } from "./backlog-commands.ts";
import { type StoryFile, storyFileSchema, storyFileText } from "./backlog-files.ts";
import { createStore, openStore, STORE_VERSION, type StoreDump, storePath } from "./backlog-store.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedCloud, seedRoot } from "./backlog-store-seed.ts";
import { EPICS_DIR, STORIES_DIR, storyDir, storyId } from "./plan-paths.ts";
import { type GitAnswer, gitCalls, type GitMock, mockGit } from "./git-mock.ts";
import { git, type GitRun } from "./git-run.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { type MainCheckout, mainCheckout } from "./checkouts.ts";
import { testClone, testRepo, writeFiles as writeTexts } from "./test-repo.ts";

const DEFAULT_ENV = "BACKLOG_STORE_DEFAULT";
const MIGRATE = "`npm run backlog -- migrate --write`";

let root: MainCheckout;
let setting: string | undefined;
/** The git the command line and the test's own path lookups run: the real one, or a test's mock (`mocked`). */
let via: GitRun = git;

/** A temp folder, with the clone's own store allowed whatever the environment says; `tearDown` puts the setting back. */
const setUp = (): void => {
  root = tempCheckout("backlog-store-cli-");
  via = git;
  setting = process.env[DEFAULT_ENV];
  delete process.env[DEFAULT_ENV];
};
const tearDown = (): void => {
  forgetStore(root);
  rmSync(root, { recursive: true, force: true });
  if (setting === undefined) delete process.env[DEFAULT_ENV];
  else process.env[DEFAULT_ENV] = setting;
};

/** The command line as the user runs it in the temp checkout: no Claude Code session in the environment. */
const cli = (...argv: string[]) => run(argv, root, {}, via);

/** Runs git in the temp checkout and returns what it printed; fails the test when git does. */
function must(...args: string[]): string {
  const r = git(root, ...args);
  assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

type StorySpec = Partial<Omit<Story, "id" | "body">>;

/** A story in epic `e.md` unless `epic: null`; ready by default (todo, priority 1). */
function story(id: string, spec: StorySpec = {}): Story {
  return { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, ...spec, id: storyId(id), body: "The part.\n\n## Definition of Done\n\n- The part is done.\n" };
}

/** What of `s` its file holds: every field but the record's. */
function fileOf(s: Story): StoryFile {
  const { status, priority: _priority, skipRetro: _skipRetro, created: _created, id, body, ...front } = s;
  const set = Object.fromEntries(Object.entries(front).filter(([, value]) => value !== undefined));
  return { ...storyFileSchema.parse(set), id, body, done: status === "done" };
}

const EPICS: Record<string, number | null> = { "e.md": 1, "f.md": 2 };

/** The backlog's files by path: epics `e.md` and `f.md`, READY, and each story's file in the folder for its status, holding no state. */
function backlogTexts(stories: Story[]): Record<string, string> {
  const texts: Record<string, string> = {};
  for (const name of Object.keys(EPICS)) texts[join(EPICS_DIR, name)] = `# ${name}\n\n**Status:** READY\n\n## Problem\n`;
  for (const s of stories) texts[join(storyDir(s.status === "done"), `${s.id}.md`)] = storyFileText(fileOf(s));
  return texts;
}

/** Writes the backlog's files (`backlogTexts`) in the temp folder, with both story folders made. */
function writeFiles(stories: Story[]): void {
  for (const done of [false, true]) mkdirSync(join(root, storyDir(done)), { recursive: true });
  writeTexts(root, backlogTexts(stories));
}

/**
 * Makes the temp checkout a git repository of its own in place of the plain folder, the backlog's files
 * (`backlogTexts`) all committed on `main`, with both story folders made; with `origin`, a bare `origin` it tracks,
 * holding its `main`, whose path it returns. No database.
 */
function checkout(stories: Story[], origin = false): string | null {
  rmSync(root, { recursive: true, force: true });
  const opts = { files: backlogTexts(stories), message: "fixture" };
  const clone = origin ? testClone(opts) : { root: testRepo(opts), origin: null };
  root = mainCheckout(clone.root);
  for (const done of [false, true]) mkdirSync(join(root, storyDir(done)), { recursive: true });
  return clone.origin;
}

/**
 * The backlog's files (`writeFiles`) with no repository: git is a mock that answers as `checkout`'s repository does,
 * `rev-parse --git-common-dir` with `.git` and each command of `answers` with its text. Any other command throws.
 */
function mocked(stories: Story[], answers: Record<string, GitAnswer> = {}): GitMock {
  writeFiles(stories);
  const fake = mockGit({ "rev-parse --git-common-dir": ".git", ...answers });
  via = fake;
  return fake;
}

/** Each git command `fake` ran, once. */
const ran = (fake: GitMock): string[] => [...new Set(gitCalls(fake))];

/** Every file of the backlog in the temp folder with its text, by its path. */
const backlogFiles = (): Record<string, string> =>
  Object.fromEntries((readdirSync(join(root, "docs", "backlog"), { recursive: true, withFileTypes: true })).filter((e) => e.isFile()).map((e) => [join(e.parentPath, e.name), readFileSync(join(e.parentPath, e.name), "utf8")]));

/** Each temp checkout's database, by the checkout, so git is asked for a checkout's git folder once. */
const databases = new Map<string, string>();

/** Where the temp checkout's database belongs: in its own git folder. Fails the test should that ever be elsewhere. */
function database(): string {
  const known = databases.get(root);
  if (known !== undefined) return known;
  const file = storePath(root, via);
  assert.ok(file.startsWith(join(root, ".git") + sep), `${file} is not in the temp checkout's git folder`);
  databases.set(root, file);
  return file;
}

/**
 * Makes the temp checkout's database at `version`, with a record for each of `stories` (its status, priority and
 * state in `states`) and each epic's priority, each story of `cloud` in the cloud with its launch fired, and leaves it
 * closed: the command line opens it as any process would. Returns what it holds.
 */
function makeStore(stories: Story[], states: Record<string, StoryState> = {}, version = STORE_VERSION, cloud: string[] = []): StoreDump {
  const seeded = seedRoot(root, stories, states, EPICS);
  for (const id of cloud) seedCloud(root, id);
  const dump = { ...seeded.dump(), version };
  seeded.close();
  forgetStore(root);
  createStore(database(), backlogRules, dump, { version }).close();
  return dump;
}

/** Loses the temp checkout's database: closes this process's connection, then deletes the file and its logs. */
function deleteDatabase(): void {
  forgetStore(root);
  const file = database();
  for (const suffix of ["", "-wal", "-shm"]) rmSync(file + suffix, { force: true });
}

/** The files beside the database, none where its folder was never made. */
const storeFiles = (): string[] => (existsSync(dirname(database())) ? readdirSync(dirname(database())).sort() : []);

/** The one line `next` stops with in a clone that has no database, after `backlog: there is no backlog store at <file>`. */
function stopped(rest: string): { lines: string[]; errors: string[]; code: number } {
  const lines = [`backlog: there is no backlog store at ${database()}${rest}`];
  return { lines, errors: lines, code: 2 };
}

describe("the backlog command line in a clone with no database", () => {
  beforeEach(setUp);
  afterEach(tearDown);

  it("stops next with the line that names the migration where the story files still hold their state", () => {
    const fake = mocked([story("a")]);
    // A story file with its status in its frontmatter, as a clone that was never migrated holds it.
    writeFileSync(join(root, STORIES_DIR, "b.md"), storyText(story("b", { priority: 2 })));
    const unmigrated = stopped(`, and the story files still hold their state: run ${MIGRATE} to make the store from them`);
    assert.deepEqual(cli("next"), unmigrated);
    assert.deepEqual(cli("next", "--explain"), unmigrated);
    assert.deepEqual(storeFiles(), [], "and makes no database");
    assert.deepEqual(ran(fake), ["rev-parse --git-common-dir"], "the files answer before git is asked for a state file or a snapshot");
  });

  it("returns a migrate report that exits 1 in lines, with only the values not carried over in errors", () => {
    // A repository with commits, none of which changed a priority, and no branch on origin; each file first committed at one time.
    mocked([story("a")], {
      "rev-parse --is-inside-work-tree": "true",
      "rev-parse --verify HEAD": "4b9304fd2754a65fcb09e9772d698586dc95cb75",
      "log --relative": "",
      "log --format=%ct": "1797106578",
      "log --follow --format=%ct": "1797106578",
      "branch -r": "",
    });
    writeFileSync(join(root, STORIES_DIR, "bad.md"), "no frontmatter here\n");
    const r = cli("migrate");
    assert.equal(r.code, 1);
    assert.ok(r.lines.includes("could not carry over: 1"), r.lines.join("\n"));
    assert.equal(r.errors.length, 1);
    assert.match(r.errors[0]!, /^ {2}docs\/backlog\/stories\/bad\.md: /);
    assert.ok(r.lines.includes(r.errors[0]!), "an error line is a line of the report");
    assert.equal(r.lines.at(-1), "dry run: no database was written and no file changed");
    assert.deepEqual(storeFiles(), [], "and makes no database");
  });
});

describe("the backlog command line after a restore", () => {
  beforeEach(setUp);
  afterEach(tearDown);

  /** A backlog with a pick, a story that waits on it, one under way, one done and one nobody has sized or ranked. */
  const STORIES = [
    story("a"),
    story("b", { priority: 2, after: ["a"] }),
    story("c", { epic: "f.md", status: "running" }),
    story("d", { status: "done" }),
    story("u", { epic: null, priority: null, size: null }),
  ];

  /** What the restored store must answer as the lost one did: the pick with its reasons, the report, and the log. */
  const views = () => ({ next: cli("next", "--explain"), refine: cli("refine"), log: cli("state-log") });

  it("prints next --explain and refine as before the database was deleted", () => {
    checkout(STORIES, true);
    makeStore(STORIES, { c: { phases: ["P1", "P2"], phase: "P2", rest: true, finished: ["P1"] } });
    // Two writes through the command line, so the store holds events and a state its seed did not.
    assert.equal(cli("priority", "u", "3").code, 0);
    assert.equal(cli("skip-retro", "b", "on").code, 0);
    const before = views();
    for (const [name, view] of Object.entries(before)) {
      assert.equal(view.code, 0, `${name}: ${view.lines.join("\n")}`);
      assert.ok(view.lines.length > 0, `${name} prints something`);
    }
    assert.match(before.next.lines.join("\n"), /\ba\b/);
    assert.equal(before.log.lines.length, 2, "an event for each write");
    const backup = cli("backup");
    assert.match(backup.lines.join("\n"), /^snapshot committed \([0-9a-f]{12}\), pushed to origin$/);
    assert.equal(backup.code, 0);

    deleteDatabase();
    assert.equal(cli("next", "--explain").code, 2);
    assert.deepEqual(cli("restore"), { lines: ["restored the store from the snapshot: stories 5, epics 2, events 2"], errors: [], code: 0 });
    assert.deepEqual(storeFiles().includes("store.db"), true);
    assert.deepEqual(views(), before);
  });
});

describe("the backlog command line on a story in the cloud", () => {
  beforeEach(setUp);
  afterEach(tearDown);

  /** What the temp checkout's database holds, read through a connection of its own. */
  function held(): StoreDump {
    const store = openStore(database(), backlogRules);
    try {
      return store.dump();
    } finally {
      store.close();
    }
  }

  it("refuses turn-down with the ownership line and changes no record, and takes priority and skip-retro with one event each", () => {
    const stories = [story("a"), story("b", { priority: 2 })];
    // `main` holds the story's file, so `cat-file -e` prints nothing and exits 0.
    const fake = mocked(stories, { "cat-file -e": "" });
    const files = backlogFiles();
    const dump = makeStore(stories, {}, STORE_VERSION, ["a"]);
    // This process's store for the folder, found with the mock as `next` finds it: `turn-down` would find it with the real git.
    storeFor(root, { git: fake });
    const cloudOf = (d: StoreDump): unknown => (d.stories["a"] as { cloud?: unknown }).cloud;
    const kindOf = (d: StoreDump): unknown => (d.events.at(-1)!.command as { kind: unknown }).kind;
    assert.ok(cloudOf(dump), "the story is in the cloud");

    const owned = [`backlog: story a: removed refused: ${CLOUD_OWNED}`];
    assert.deepEqual(cli("turn-down", "a", "not worth it"), { lines: owned, errors: owned, code: 2 });
    assert.deepEqual(held(), dump, "no record changed and no event was logged");
    assert.deepEqual(backlogFiles(), files, "and neither the story's file nor its epic's was touched");

    assert.equal(cli("priority", "a", "3").code, 0);
    const ranked = held();
    assert.equal(ranked.events.length, dump.events.length + 1, "priority adds one event");
    assert.equal(kindOf(ranked), "priority-set");

    assert.equal(cli("skip-retro", "a", "on").code, 0);
    const skipped = held();
    assert.equal(skipped.events.length, dump.events.length + 2, "skip-retro adds one event");
    assert.equal(kindOf(skipped), "skip-retro-set");
    assert.deepEqual(cloudOf(skipped), cloudOf(dump), "and the story is in the cloud as before");
    assert.deepEqual(cli("next").lines, ["no story passes the slot checks beside the stories under way (`next --explain` says why)"], "next passes over it, and over b, of its epic");
    assert.deepEqual(ran(fake), ["rev-parse --git-common-dir", "cat-file -e main:docs/backlog/stories/a.md"], "no command committed a file");
  });
});

describe("the backlog command line on a store of a newer version", () => {
  beforeEach(setUp);
  afterEach(tearDown);

  it("refuses each command with the line that says to rebase, and writes nothing", () => {
    const stories = [story("a"), story("b", { priority: 2 })];
    // A real repository: `refine`, `priority`, `skip-retro` and `new` open the store with no git but the real one, and a
    // store that refuses to open is opened again by each command.
    checkout(stories);
    const newer = STORE_VERSION + 1;
    const dump = makeStore(stories, {}, newer);
    const file = database();
    const bytes = readFileSync(file);
    const lines = [`backlog: the backlog store is at version ${newer} and this code is at version ${STORE_VERSION}: this checkout is behind the store, rebase it onto main`];
    const refused = { lines, errors: lines, code: 2 };
    const commands = [
      ["next"],
      ["next", "--explain"],
      ["ready"],
      ["show", "a"],
      ["refine"],
      ["state-log"],
      ["priority", "a", "3"],
      ["skip-retro", "a", "on"],
      ["new", "n", "--part", "The whole spec."],
      ["backup"],
    ];
    for (const argv of commands) assert.deepEqual(cli(...argv), refused, argv.join(" "));

    assert.deepEqual(readFileSync(file), bytes, "the database is byte for byte as it was");
    assert.deepEqual(storeFiles(), ["store.db"], "with no log left beside it");
    assert.equal(must("status", "--porcelain"), "", "no story file was written or changed");
    assert.equal(must("for-each-ref", "refs/backlog/"), "", "and no snapshot was taken");
    // Read as code of that version would: the records and the event log are the ones it was made with.
    const store = openStore(file, backlogRules, { version: newer });
    try {
      assert.deepEqual(store.dump(), dump);
    } finally {
      store.close();
    }
  });
});
