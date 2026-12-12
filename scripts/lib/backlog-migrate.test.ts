import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { loadBacklog, storyText } from "./backlog.ts";
import { backlogRules } from "./backlog-commands.ts";
import { loadFiles, MIGRATION_SUBJECT, parseStoryFile } from "./backlog-files.ts";
import { type Legacy, readLegacy } from "./backlog-legacy.ts";
import { type LegacyFixture, type LegacyFixtureOptions, legacyFiles, legacyFixture, legacyGitAnswers } from "./backlog-legacy-fixture.ts";
import { type MigrateOutcome, type MigrateViews, type MigrateWriteOptions, type Migration, migrateDryRun, migrateWrite } from "./backlog-migrate.ts";
import { createStore, STORE_VERSION, type StoreUpgrade, storeVersion } from "./backlog-store.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyId, epicFile } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { MainCheckout } from "./checkouts.ts";
import { type GitAnswer, type GitMock, gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git, type GitResult } from "./git-run.ts";

// test-process: own

/** The time the migration's clock gives, which is no commit's time in either checkout. */
const NOW = "2026-02-01T00:00:00.000Z";
const now = (): Date => new Date(NOW);
const LAST_LINE = "dry run: no database was written and no file changed";

/** Every file under `dir` as `path size mtime`, sorted. */
function listing(dir: string, rel = ""): string[] {
  return readdirSync(join(dir, rel), { withFileTypes: true })
    .flatMap((entry) => {
      const path = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) return listing(dir, path);
      const stat = lstatSync(join(dir, path));
      return [`${path} ${stat.size} ${stat.mtimeMs}`];
    })
    .sort();
}

/** The first words of the git commands `run` ran, each once. */
const verbs = (run: GitMock): string[] => [...new Set(gitCalls(run).map((call) => call.split(" ")[0]!))];

describe("migrateDryRun on the fixture backlog", () => {
  let fixture: LegacyFixture;
  let result: Migration;
  let run: GitMock;
  let filesBefore: string[];
  let filesAfter: string[];

  before(() => {
    fixture = legacyFiles();
    run = mockGit(legacyGitAnswers());
    filesBefore = listing(fixture.root);
    result = migrateDryRun(fixture.root, { now, git: run });
    filesAfter = listing(fixture.root);
  });
  after(() => {
    result?.store.close();
    rmSync(fixture.root, { recursive: true, force: true });
  });

  /** The ids of the fixture's stories whose run parses. */
  const carried = (): string[] => Object.keys(fixture.stories).filter((id) => id !== fixture.misfit.id);

  it("gives every story that loads a record, and no other", () => {
    assert.deepEqual(Object.keys(result.store.all().stories).sort(), carried().sort());
    assert.deepEqual(result.store.events(), []);
    assert.equal(result.store.dump().version, STORE_VERSION);
  });

  it("holds each story's status and all its state file holds", () => {
    for (const id of carried()) {
      const want = fixture.stories[id]!;
      const file = join(fixture.root, want.folder, `${id}.state.json`);
      const state = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>) : {};
      assert.deepEqual(result.store.story(storyId(id))!.life, { ...state, status: want.status }, id);
    }
    const planned = result.store.story(storyId("planned"))!.life;
    assert.ok(planned.status === "planned");
    assert.deepEqual(planned.phases, ["1", "2"]);
    assert.equal(planned.phase, "1");
    assert.deepEqual(planned.spent, [{ step: "planning", points: 3 }]);
    const done = result.store.story(storyId("finished"))!.life;
    assert.ok(done.status === "done");
    assert.deepEqual([done.phases, done.finished, done.sessions], [["1"], ["1"], ["s1"]]);
  });

  it("holds each story's priority with who set it and when, its skipRetro and its first commit's time", () => {
    for (const id of carried()) {
      const want = fixture.stories[id]!;
      const record = result.store.story(storyId(id))!;
      assert.deepEqual(record.priority, want.priority, id);
      assert.equal(record.skipRetro, want.skipRetro, id);
      assert.equal(record.created, want.created, id);
      assert.deepEqual(record.staged, {}, id);
    }
  });

  it("gives an epic with a priority a record, and an epic with none no record", () => {
    assert.deepEqual(result.store.all().epics, { "paced.md": { priority: fixture.epics["paced.md"]!.priority, created: fixture.epics["paced.md"]!.created } });
    assert.equal(fixture.epics["open.md"]!.priority, null);
    assert.equal(result.store.epic(epicFile("open.md")), null);
  });

  it("lists the story whose state file does not fit its status, gives it no record, and exits 1", () => {
    assert.equal(result.store.story(storyId(fixture.misfit.id)), null);
    const at = result.lines.indexOf("could not carry over: 1");
    assert.ok(at >= 0, result.lines.join("\n"));
    assert.ok(result.lines[at + 1]!.startsWith(`  ${fixture.misfit.file}: `), result.lines[at + 1]);
    assert.equal(result.code, 1);
  });

  it("reports the counts, one fact a line, and what a write would refuse on", () => {
    const [refused] = result.lines.filter((line) => line.startsWith("  "));
    assert.deepEqual(result.lines, [
      "stories: 7 (todo 4, planned 1, done 1, not read 1)",
      `stories in ${DONE_STORIES_DIR}/: 1`,
      `stories in ${STORIES_DIR}/: 6`,
      "state files read: 3",
      "story priorities: 5 (user 1, ui 1, agent 1, runner-carryover 1, auditor 1); stories with none: 2",
      "epic priorities: 1 (agent 1)",
      "undated priorities, given the time of this run: 0",
      "stories with skipRetro: 1",
      "epics: 2 (with a priority 1; without 1, which get no record)",
      "created, stories: filled 7, missing 0",
      "created, epics with a priority: filled 1, missing 0",
      "records: 6 stories, 1 epics",
      "could not carry over: 1",
      refused,
      "backlog problems, not counted above: 0",
      "migrate --write would refuse on: 1 cloud record(s) (planned), 1 origin/run/* branch(es) (origin/run/planned)",
      LAST_LINE,
    ]);
  });

  it("changes no file under the root, and runs only git commands that read", () => {
    assert.deepEqual(filesAfter, filesBefore);
    assert.ok(filesBefore.some((line) => line.startsWith(`${STORIES_DIR}/`)));
    assert.deepEqual(verbs(run), ["rev-parse", "log", "branch"]);
  });
});

/** A git for a folder in no repository: it answers the one question `readLegacy` asks there. */
const noRepository = (): ReturnType<typeof mockGit> => mockGit({ "rev-parse --is-inside-work-tree": gitFail("fatal: not a git repository (or any of the parent directories): .git") });

describe("migrateDryRun in a folder that is no repository", () => {
  let root: MainCheckout;

  before(() => {
    root = tempCheckout("backlog-migrate-bare-");
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    mkdirSync(join(root, EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(root, STORIES_DIR, "lone.md"), storyText({ status: "planned", epic: "paced.md", priority: 3, after: [], related: [], size: 1, defer_until: null, id: storyId("lone"), body: "A story.\n" }));
    writeFileSync(join(root, STORIES_DIR, "lone.state.json"), `${JSON.stringify({ phases: ["1"], phase: "1" })}\n`);
    writeFileSync(join(root, EPICS_READY_DIR, "paced.md"), "# paced.md\n\n**Priority:** 2\n**Depends on:** nothing\n\n## Summary\n\nWhat the epic is for.\n");
  });
  after(() => {
    rmSync(root, { recursive: true, force: true });
  });

  // The last test adds a file to the folder, so the tests run in this order.
  it("dates each priority by its clock, still counts it as undated, and exits 0", () => {
    const run = noRepository();
    const { store, lines, code } = migrateDryRun(root, { now, git: run });
    assert.deepEqual(gitCalls(run), ["rev-parse --is-inside-work-tree"]);
    try {
      assert.deepEqual(store.story(storyId("lone")), { life: { status: "planned", phases: ["1"], phase: "1" }, priority: { value: 3, by: "user", at: NOW }, skipRetro: false, created: null, staged: {} });
      assert.deepEqual(store.epic(epicFile("paced.md")), { priority: { value: 2, by: "user", at: NOW }, created: null });
      assert.ok(lines.includes("undated priorities, given the time of this run: 2 (story lone, epic paced.md)"), lines.join("\n"));
      assert.ok(lines.includes("created, stories: filled 0, missing 1"), lines.join("\n"));
      assert.ok(lines.includes("could not carry over: 0"), lines.join("\n"));
      assert.ok(lines.includes("migrate --write would refuse on: 0 cloud record(s), 0 origin/run/* branch(es)"), lines.join("\n"));
      assert.equal(lines.at(-1), LAST_LINE);
      assert.equal(code, 0);
    } finally {
      store.close();
    }
  });

  it("lists each story and epic whose record the rules refuse by its file, gives it no record, and exits 1", () => {
    const legacy = readLegacy(root, noRepository());
    // No file gives such a priority, since the file's reader refuses it first: the read is given here.
    const bad = { value: Number.NaN, by: "user", at: NOW } as const;
    const read = (): Legacy => ({ ...legacy, stories: legacy.stories.map((s) => ({ ...s, priority: bad })), epics: legacy.epics.map((e) => ({ ...e, priority: bad })) });
    const { store, lines, errors, code } = migrateDryRun(root, { now, read });
    try {
      assert.deepEqual([store.all().stories, store.all().epics], [{}, {}]);
      assert.equal(errors.length, 2, lines.join("\n"));
      assert.match(errors[0]!, new RegExp(`^ {2}${STORIES_DIR}/lone\\.md: .*priority`));
      assert.match(errors[1]!, new RegExp(`^ {2}${EPICS_READY_DIR}/paced\\.md: .*priority`));
      const at = lines.indexOf("could not carry over: 2");
      assert.deepEqual(lines.slice(at + 1, at + 3), errors);
      assert.equal(code, 1);
    } finally {
      store.close();
    }
  });

  it("lists a story file that does not parse by its file, and exits 1", () => {
    writeFileSync(join(root, STORIES_DIR, "broken.md"), "No frontmatter here.\n");
    const { store, lines, code } = migrateDryRun(root, { now, git: noRepository() });
    try {
      assert.deepEqual(Object.keys(store.all().stories), ["lone"]);
      const at = lines.indexOf("could not carry over: 1");
      assert.ok(at >= 0, lines.join("\n"));
      assert.ok(lines[at + 1]!.startsWith(`  ${STORIES_DIR}/broken.md: `), lines[at + 1]);
      assert.ok(lines.includes("backlog problems, not counted above: 0"), lines.join("\n"));
      assert.equal(code, 1);
    } finally {
      store.close();
    }
  });
});

describe("migrateDryRun on a file found in two folders", () => {
  let root: MainCheckout;

  before(() => {
    root = tempCheckout("backlog-migrate-twin-");
    for (const dir of [STORIES_DIR, DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR]) mkdirSync(join(root, dir), { recursive: true });
    const story = (status: "todo" | "done", priority: number): string => storyText({ status, epic: null, priority, after: [], related: [], size: 1, defer_until: null, id: storyId("both"), body: "A story.\n" });
    writeFileSync(join(root, STORIES_DIR, "both.md"), story("todo", 3));
    writeFileSync(join(root, DONE_STORIES_DIR, "both.md"), story("done", 8));
    writeFileSync(join(root, DONE_STORIES_DIR, "both.state.json"), `${JSON.stringify({ phases: ["1"], finished: ["1"] })}\n`);
    const epic = (priority: number): string => `# paced.md\n\n**Priority:** ${priority}\n**Depends on:** nothing\n\n## Summary\n\nWhat the epic is for.\n`;
    writeFileSync(join(root, EPICS_READY_DIR, "paced.md"), epic(2));
    writeFileSync(join(root, EPICS_REFINING_DIR, "paced.md"), epic(7));
  });
  after(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("lists each file it did not read as a value it could not carry over, and exits 1", () => {
    const { store, lines, code } = migrateDryRun(root, { now, git: noRepository() });
    try {
      assert.deepEqual(store.story(storyId("both")), { life: { status: "todo" }, priority: { value: 3, by: "user", at: NOW }, skipRetro: false, created: null, staged: {} });
      assert.deepEqual(store.epic(epicFile("paced.md")), { priority: { value: 2, by: "user", at: NOW }, created: null });
      const at = lines.indexOf("could not carry over: 2");
      assert.ok(at >= 0, lines.join("\n"));
      assert.ok(lines[at + 1]!.startsWith(`  ${DONE_STORIES_DIR}/both.md: `), lines[at + 1]);
      assert.ok(lines[at + 1]!.includes(`${STORIES_DIR}/both.md`), lines[at + 1]);
      assert.ok(lines[at + 2]!.startsWith(`  ${EPICS_REFINING_DIR}/paced.md: `), lines[at + 2]);
      assert.equal(lines[at + 3], "backlog problems, not counted above: 0");
      assert.ok(lines.includes("records: 1 stories, 1 epics"), lines.join("\n"));
      assert.equal(code, 1);
    } finally {
      store.close();
    }
  });
});

// ---------------------------------------------------------------------------
// migrateWrite. Every database here is in the git folder of a temp repository of its own.

/** Runs git in `root` and returns its trimmed output; throws when git fails. */
const sh = (root: string, ...args: string[]): string => {
  const r = git(root, ...args);
  if (!r.ok) throw new Error(`git ${args.join(" ")} failed in ${root} (${r.reason}): ${r.out}`);
  return r.out;
};
const dbOf = (root: string): string => join(root, ".git", "backlog", "store.db");
const dbFiles = (root: string): string[] => ["", "-wal", "-shm"].map((suffix) => dbOf(root) + suffix).filter((file) => existsSync(file));

/** The backlog's working files under `root`, each path with its text. */
function backlogTexts(root: string, rel = "docs/backlog"): Record<string, string> {
  const out: Record<string, string> = {};
  for (const entry of readdirSync(join(root, rel), { withFileTypes: true })) {
    const path = `${rel}/${entry.name}`;
    if (entry.isDirectory()) Object.assign(out, backlogTexts(root, path));
    else out[path] = readFileSync(join(root, path), "utf8");
  }
  return out;
}

/** A view that reads the backlog through the root's store: each story's status, priority and `skipRetro`, and each epic's priority. */
const storyView: MigrateViews = (root) => {
  const backlog = loadBacklog(root, new Date());
  return {
    stories: backlog.stories.map((s) => `${s.id} ${s.status} ${s.priority} ${s.skipRetro === true}`),
    epics: [...backlog.epics].map(([name, epic]) => `${name} ${epic.priority}`),
  };
};

/** A story file as `new` writes it: no status, no priority and no `skipRetro`. */
const NEW_FILE = `---\n${JSON.stringify({ epic: null, after: [], related: [], size: 1, defer_until: null }, null, 2)}\n---\nA story written after the store.\n`;

/** A state file of the fixture's story `bare`, which has none in git. */
const UNTRACKED = `${STORIES_DIR}/bare.state.json`;

/** A story file written after the fixture's last commit, which git has no commit of. */
const FRESH = `${STORIES_DIR}/fresh.md`;

/** The id of `HEAD` before the move, and after the commit the mocked git takes. */
const HEAD = "dc876b13de3d884d7c3f780d43b44bb8b2d29d33";
const COMMIT = "2".repeat(40);

/** The state files of the fixture's last commit. */
const trackedStates = (opts: LegacyFixtureOptions): string[] => [`${DONE_STORIES_DIR}/finished.state.json`, ...(opts.misfit !== false ? [`${STORIES_DIR}/misfit.state.json`] : []), `${STORIES_DIR}/planned.state.json`];

/**
 * `git ls-files -s -z -- <path>` in the fixture, as git prints it: the mode, the blob's id, stage 0 and the path; nothing
 * for a file written after the last commit. The id is git's hash of the file as it is on disk, which is as committed
 * when the migration asks: before it writes.
 */
const indexLine: GitAnswer = (args, cwd) => {
  const path = args.at(-1)!;
  if (path === UNTRACKED || path === FRESH || !existsSync(join(cwd, path))) return "";
  const bytes = readFileSync(join(cwd, path));
  return `100644 ${createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex")} 0\t${path}\0`;
};

/**
 * A git for the fixture built with `opts`, by default without the misfit story, the cloud record and the run branch:
 * its history (`legacyGitAnswers`), the checkout on `main` at `HEAD`, its index, and a commit that moves HEAD to
 * `COMMIT`. `answers` replaces any of it. Each text is the real git's: the real-repository tests compare them.
 */
function fixtureGit(answers: Parameters<typeof mockGit>[0] = {}, opts: LegacyFixtureOptions = { misfit: false, blocking: false }): GitMock {
  let head = HEAD;
  const states = trackedStates(opts);
  return mockGit({
    ...legacyGitAnswers(opts),
    "rev-parse --git-common-dir": ".git",
    "rev-parse --verify -q HEAD": () => head,
    "rev-parse HEAD": () => head,
    // The state files git holds: all of them under the glob, else those of the paths given.
    "ls-files -z --": (args) => (args[3]!.startsWith(":(glob)") ? states : args.slice(3).filter((path) => states.includes(path))).map((path) => `${path}\0`).join(""),
    "ls-files -s -z --": indexLine,
    "symbolic-ref": "main",
    add: "",
    commit: () => ((head = COMMIT), ""),
    reset: "",
    "update-index": "",
    ...answers,
  });
}

/** Closes and forgets the store a migration left provided for `root`, then removes the folder. */
function drop(root: string, made: boolean): void {
  if (made) storeFor(root).close();
  forgetStore(root);
  rmSync(root, { recursive: true, force: true });
}

// The one test against a real repository: the move itself, through the real git, which is the default.
describe("migrateWrite on the fixture repository", () => {
  /** The commands of a mocked move that ask git for the git folder, the index and the branch, each with the mocked git's answer. */
  function mockedReads(): { args: string[]; answer: GitResult }[] {
    const files = legacyFiles({ misfit: false, blocking: false });
    let outcome: MigrateOutcome | undefined;
    try {
      writeFileSync(join(files.root, UNTRACKED), "{}\n");
      const run = fixtureGit();
      outcome = migrateWrite(files.root, { now, views: storyView, git: run });
      return run.mock.calls.map((call) => ({ args: call.arguments.slice(1), answer: call.result! })).filter(({ args }) => /^(rev-parse --git-common-dir|ls-files|symbolic-ref)\b/.test(args.join(" ")));
    } finally {
      drop(files.root, outcome?.did === "migrated");
    }
  }

  it("moves the backlog out of the files in one commit on main of exactly the paths it changed, git answering as the mocked git does, and a second run changes nothing", () => {
    const fixture = legacyFixture({ misfit: false, blocking: false });
    let outcome: MigrateOutcome | undefined;
    try {
      writeFileSync(join(fixture.root, UNTRACKED), "{}\n");
      const headBefore = sh(fixture.root, "rev-parse", "HEAD");
      const textsBefore = backlogTexts(fixture.root);
      // What the mocked git says of this repository's git folder, index and branch is what git says of them before the
      // move. Its answers on the history are compared in backlog-legacy.test.ts.
      const reads = mockedReads();
      assert.deepEqual(reads.map(({ args }) => [args.join(" "), git(fixture.root, ...args)]), reads.map(({ args, answer }) => [args.join(" "), answer]));
      assert.equal(reads.length, 13);

      outcome = migrateWrite(fixture.root, { now, views: storyView });
      assert.equal(outcome.did, "migrated", outcome.lines.join("\n"));

      // The history's values are in the store: each priority with who set it and when, and each first commit.
      const store = storeFor(fixture.root);
      assert.deepEqual(
        Object.keys(fixture.stories).map((id) => [id, store.story(storyId(id))!.priority, store.story(storyId(id))!.created]),
        Object.entries(fixture.stories).map(([id, want]) => [id, want.priority, want.created]),
      );
      assert.deepEqual(store.epic(epicFile("paced.md")), { priority: fixture.epics["paced.md"]!.priority, created: fixture.epics["paced.md"]!.created });

      // A second run finds the store it made in the git folder, and changes nothing.
      const textsAfter = backlogTexts(fixture.root);
      assert.equal(migrateWrite(fixture.root, { now, views: storyView }).did, "current");
      assert.deepEqual(backlogTexts(fixture.root), textsAfter);

      // One commit on main, of each path the move changed but the state file git never held, which is only deleted.
      const changed = Object.keys(textsBefore).filter((path) => path !== UNTRACKED && textsAfter[path] !== textsBefore[path]).sort();
      assert.equal(changed.length, 9);
      assert.equal(sh(fixture.root, "rev-list", "--count", `${headBefore}..HEAD`), "1");
      assert.equal(sh(fixture.root, "rev-parse", "HEAD~1"), headBefore);
      assert.equal(sh(fixture.root, "symbolic-ref", "--short", "HEAD"), "main");
      assert.deepEqual(sh(fixture.root, "diff", "--name-only", "--no-renames", headBefore, "HEAD").split("\n").sort(), changed);
      assert.equal(existsSync(join(fixture.root, UNTRACKED)), false);
      assert.equal(sh(fixture.root, "status", "--porcelain"), "");
    } finally {
      drop(fixture.root, outcome?.did === "migrated");
    }
  });
});

describe("migrateWrite on the fixture backlog", () => {
  let fixture: LegacyFixture;
  let run: GitMock;
  let outcome: MigrateOutcome;
  let textsBefore: Record<string, string>;
  let textsAfter: Record<string, string>;

  before(() => {
    fixture = legacyFiles({ misfit: false, blocking: false });
    writeFileSync(join(fixture.root, FRESH), NEW_FILE);
    writeFileSync(join(fixture.root, UNTRACKED), "{}\n");
    textsBefore = backlogTexts(fixture.root);
    run = fixtureGit();
    outcome = migrateWrite(fixture.root, { now, views: storyView, git: run });
    textsAfter = backlogTexts(fixture.root);
  });
  after(() => drop(fixture.root, outcome?.did === "migrated"));

  it("makes the database in the clone's git folder and says what it did", () => {
    assert.equal(outcome.did, "migrated", outcome.lines.join("\n"));
    assert.equal(outcome.code, 0);
    assert.ok(existsSync(dbOf(fixture.root)));
    assert.equal(storeVersion(dbOf(fixture.root)), STORE_VERSION);
    assert.ok(outcome.lines.includes("records: 7 stories, 1 epics"), outcome.lines.join("\n"));
    assert.ok(outcome.lines.includes(`made the store at ${dbOf(fixture.root)}: 7 stories, 1 epics`), outcome.lines.join("\n"));
    assert.match(outcome.lines.at(-2)!, /^cut the moved values from 6 story file\(s\) and 1 epic\(s\) and deleted 3 state file\(s\), in commit [0-9a-f]{12}$/);
    assert.equal(outcome.lines.at(-1), "`stories`, `epics` read the same before and after");
  });

  it("carries every value over: status, state file, priority with who and when, skipRetro and first commit", () => {
    const store = storeFor(fixture.root);
    assert.deepEqual(Object.keys(store.all().stories).sort(), [...Object.keys(fixture.stories), "fresh"].sort());
    for (const [id, want] of Object.entries(fixture.stories)) {
      const state = textsBefore[`${want.folder}/${id}.state.json`];
      const record = store.story(storyId(id))!;
      assert.deepEqual(record.life, { ...(state === undefined ? {} : (JSON.parse(state) as Record<string, unknown>)), status: want.status }, id);
      assert.deepEqual(record.priority, want.priority, id);
      assert.equal(record.skipRetro, want.skipRetro, id);
      assert.equal(record.created, want.created, id);
    }
    assert.deepEqual(store.epic(epicFile("paced.md")), { priority: fixture.epics["paced.md"]!.priority, created: fixture.epics["paced.md"]!.created });
    assert.equal(store.epic(epicFile("open.md")), null);
    assert.deepEqual(store.events(), []);
  });

  it("carries a file with no status over as todo, with no priority", () => {
    const fresh = storeFor(fixture.root).story(storyId("fresh"))!;
    assert.deepEqual([fresh.life, fresh.priority, fresh.skipRetro], [{ status: "todo" }, null, false]);
    assert.equal(textsAfter[`${STORIES_DIR}/fresh.md`], NEW_FILE);
  });

  it("cuts the three keys from every story file and touches no other byte but a last key's comma", () => {
    const moved = /^ {2}"(?:status|priority|skipRetro)": /;
    const bare = (text: string): string[] => text.split("\n").filter((line) => !moved.test(line)).map((line) => line.replace(/,$/, ""));
    let cut = 0;
    for (const [path, text] of Object.entries(textsBefore)) {
      if (!path.endsWith(".md") || !(path.startsWith(`${STORIES_DIR}/`) || path.startsWith(`${DONE_STORIES_DIR}/`))) continue;
      const now = textsAfter[path]!;
      const id = path.split("/").at(-1)!.slice(0, -3);
      assert.deepEqual(parseStoryFile(storyId(id), now, false).legacy, [], path);
      assert.deepEqual(bare(now), bare(text), path);
      assert.ok(!now.split("\n").some((line) => moved.test(line)), path);
      if (now !== text) cut++;
    }
    assert.equal(cut, 6);
    // One file whole: the keys' lines are gone and every other line is as it was.
    assert.equal(textsAfter[`${STORIES_DIR}/alpha.md`], textsBefore[`${STORIES_DIR}/alpha.md`]!.replace('  "status": "todo",\n', "").replace('  "priority": 2,\n', ""));
    assert.deepEqual(loadFiles(fixture.root, new Date()).legacy, []);
  });

  it("cuts the Priority line from every epic and deletes every state file", () => {
    assert.equal(textsAfter[`${EPICS_READY_DIR}/paced.md`], textsBefore[`${EPICS_READY_DIR}/paced.md`]!.replace("**Priority:** 1.5\n", ""));
    assert.equal(textsAfter[`${EPICS_REFINING_DIR}/open.md`], textsBefore[`${EPICS_REFINING_DIR}/open.md`]);
    assert.deepEqual(Object.keys(textsBefore).filter((path) => path.endsWith(".state.json")).sort(), [`${DONE_STORIES_DIR}/finished.state.json`, UNTRACKED, `${STORIES_DIR}/planned.state.json`]);
    assert.deepEqual(Object.keys(textsAfter).filter((path) => path.endsWith(".state.json")), []);
  });

  it("stages and commits exactly the paths it changed, once, and takes nothing back", () => {
    const changed = Object.keys(textsBefore).filter((path) => path !== UNTRACKED && textsAfter[path] !== textsBefore[path]).sort();
    assert.equal(changed.length, 9);
    const writes = gitCalls(run).filter((call) => !["rev-parse", "log", "branch", "ls-files", "symbolic-ref"].includes(call.split(" ")[0]!));
    assert.deepEqual(writes.map((call) => call.split(" -- ")[0]), ["add --all", `commit --only --quiet -m ${MIGRATION_SUBJECT}`]);
    assert.deepEqual(writes.map((call) => call.split(" -- ")[1]!.split(" ").sort()), [changed, changed]);
  });

  it("deletes a state file git does not track on disk, and leaves it out of the commit", () => {
    assert.equal(existsSync(join(fixture.root, UNTRACKED)), false);
    assert.deepEqual(gitCalls(run).filter((call) => /^(add|commit) /.test(call) && call.includes(UNTRACKED)), []);
    // git was asked which of the state files it holds, the untracked one among them.
    assert.ok(gitCalls(run).includes(`ls-files -z -- ${[...trackedStates({ misfit: false }), UNTRACKED].sort().join(" ")}`), gitCalls(run).join("\n"));
  });

  it("says a second run finds the store at the code's version, and asks git only where the store is", () => {
    const second = fixtureGit();
    const again = migrateWrite(fixture.root, { now, views: storyView, git: second });
    assert.deepEqual([again.did, again.code], ["current", 0]);
    assert.match(again.lines[0]!, new RegExp(`is at version ${STORE_VERSION}, as this code is: nothing to do$`));
    assert.deepEqual(gitCalls(second), ["rev-parse --git-common-dir"]);
    assert.deepEqual(backlogTexts(fixture.root), textsAfter);
  });
});

describe("migrateWrite refuses, changing nothing", () => {
  /**
   * Runs `migrateWrite` on the fixture's files built with `opts`, with the fixture's git but for `answers`, and returns
   * the outcome with whether any file under the root changed. Every git command it ran only reads.
   */
  function refusal(opts: LegacyFixtureOptions, more: Partial<MigrateWriteOptions> = {}, answers: Parameters<typeof mockGit>[0] = {}): { outcome: MigrateOutcome; same: boolean; db: string[] } {
    const fixture = legacyFiles(opts);
    try {
      const run = fixtureGit(answers, opts);
      const before = listing(fixture.root);
      const outcome = migrateWrite(fixture.root, { now, views: storyView, git: run, ...more });
      assert.deepEqual(verbs(run).filter((verb) => !["rev-parse", "log", "branch", "ls-files", "symbolic-ref"].includes(verb)), []);
      return { outcome, same: JSON.stringify(listing(fixture.root)) === JSON.stringify(before), db: dbFiles(fixture.root) };
    } finally {
      drop(fixture.root, false);
    }
  }
  const LAST = "migrate --write refused: no database was written and no file changed";

  it("with a cloud record and a run branch on the remote", () => {
    const { outcome, same, db } = refusal({ misfit: false });
    assert.deepEqual([outcome.did, outcome.code], ["refused", 1]);
    assert.deepEqual(outcome.lines, [
      "a story in the cloud would bring its old-format state back when it lands: planned",
      "a run branch on origin would bring its old-format state back when it lands: origin/run/planned",
      LAST,
    ]);
    assert.ok(same);
    assert.deepEqual(db, []);
  });

  it("when one value cannot be carried over", () => {
    const { outcome, same, db } = refusal({ blocking: false });
    assert.deepEqual([outcome.did, outcome.code], ["refused", 1]);
    assert.equal(outcome.lines[0], "could not carry over: 1");
    assert.ok(outcome.lines[1]!.startsWith(`  ${STORIES_DIR}/misfit.state.json: `), outcome.lines[1]);
    assert.equal(outcome.lines.at(-1), LAST);
    assert.ok(same);
    assert.deepEqual(db, []);
  });

  it("while another runner is alive", () => {
    const { outcome, same, db } = refusal({ misfit: false, blocking: false }, { runnerAlive: () => true });
    assert.equal(outcome.did, "refused");
    assert.match(outcome.lines[0]!, /^a runner is alive in /);
    assert.ok(same);
    assert.deepEqual(db, []);
  });

  it("on a branch that is not main", () => {
    const { outcome, same, db } = refusal({ misfit: false, blocking: false }, {}, { "symbolic-ref": "run/else" });
    assert.equal(outcome.did, "refused");
    assert.match(outcome.lines[0]!, /is on `run\/else`, and the files are committed on `main`$/);
    assert.ok(same);
    assert.deepEqual(db, []);
  });
});

describe("migrateWrite undoes a move that went wrong", () => {
  /** Runs `migrateWrite` with `views` and `run` on the fixture, checks that the database is gone and the files are as they were, and returns the outcome with the git commands that put the commit and the index back. */
  function undone(views: MigrateViews, run: GitMock, prepare: (root: string) => void = () => {}): { outcome: MigrateOutcome; resets: string[] } {
    const fixture = legacyFiles({ misfit: false, blocking: false });
    try {
      prepare(fixture.root);
      const before = backlogTexts(fixture.root);
      const outcome = migrateWrite(fixture.root, { now, views, git: run });
      assert.deepEqual([outcome.did, outcome.code], ["failed", 1], outcome.lines.join("\n"));
      assert.equal(outcome.lines.at(-1), "migrate --write failed: the database was deleted and every file put back as it was");
      assert.deepEqual(dbFiles(fixture.root), []);
      assert.deepEqual(backlogTexts(fixture.root), before);
      return { outcome, resets: gitCalls(run).filter((call) => call.startsWith("reset ")).map((call) => call.split(" -- ")[0]!) };
    } finally {
      drop(fixture.root, false);
    }
  }

  it("when a view reads differently after the move, naming the difference", () => {
    let calls = 0;
    const { outcome, resets } = undone((root) => ({ ...storyView(root, new Date(NOW)), "next --count 10": ["1. alpha", calls++ ? "2. carried" : "2. audited"] }), fixtureGit());
    assert.deepEqual(outcome.lines, [
      "`next --count 10` reads differently after the migration, at line 2: before `2. audited`, after `2. carried`",
      "migrate --write failed: the database was deleted and every file put back as it was",
    ]);
    assert.deepEqual(resets, [`reset -q --soft ${HEAD}`, `reset -q ${HEAD}`]);
  });

  it("when a step fails after the commit", () => {
    let calls = 0;
    const { outcome, resets } = undone((root) => {
      if (calls++) throw new Error("the view broke");
      return storyView(root, new Date(NOW));
    }, fixtureGit());
    assert.equal(outcome.lines[0], "reading the views after the move failed: the view broke");
    assert.deepEqual(resets, [`reset -q --soft ${HEAD}`, `reset -q ${HEAD}`]);
  });

  it("when git refuses the commit, putting the index back and taking no commit back", () => {
    const { outcome, resets } = undone(storyView, fixtureGit({ commit: gitFail("refused") }));
    assert.match(outcome.lines[0]!, /^committing the files failed: git commit failed/);
    assert.deepEqual(resets, [`reset -q ${HEAD}`]);
  });

  it("when git refuses the commit, putting back a state file git does not track", () => {
    const { outcome } = undone(storyView, fixtureGit({ commit: gitFail("refused") }), (root) => writeFileSync(join(root, UNTRACKED), "{}\n"));
    assert.match(outcome.lines[0]!, /^committing the files failed: git commit failed/);
  });
});

describe("migrateWrite on a clone with nothing to move, or with a database", () => {
  /** A clone with one new-format story, its git mocked: the store in its `.git` folder, and no state file tracked. */
  let root: MainCheckout;
  let run: GitMock;
  let made = false;

  beforeEach(() => {
    root = tempCheckout("backlog-migrate-write-");
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    writeFileSync(join(root, STORIES_DIR, "fresh.md"), NEW_FILE);
    run = mockGit({ "rev-parse --git-common-dir": ".git\n", "rev-parse --is-inside-work-tree": "true\n", "rev-parse --verify": `${"1".repeat(40)}\n`, log: "", "branch -r": "", "ls-files": "" });
    made = false;
  });
  afterEach(() => drop(root, made));

  /** A database at `version` with one story record, closed. */
  const database = (version: number): void => {
    createStore(dbOf(root), backlogRules, { version, stories: { fresh: { life: { status: "todo" }, priority: null, skipRetro: false, created: null, staged: {} } }, epics: {}, events: [] }, { version }).close();
  };

  it("makes an empty store when no file holds an old-format value, and commits nothing", () => {
    const outcome = migrateWrite(root, { now, views: storyView, git: run });
    made = outcome.did === "empty";
    assert.deepEqual([outcome.did, outcome.code], ["empty", 0], outcome.lines.join("\n"));
    assert.deepEqual(outcome.lines, [`the backlog's files hold no status, priority or state file to move: made an empty store at ${dbOf(root)}`]);
    assert.deepEqual(storeFor(root).all(), { stories: {}, epics: {}, settings: {} });
    assert.equal(storeVersion(dbOf(root)), STORE_VERSION);
    assert.deepEqual(gitCalls(run).filter((c) => /^(add|commit|reset|update-index)\b/.test(c)), []);
  });

  it("upgrades a store of an older version with the steps, when no runner is alive", () => {
    database(STORE_VERSION);
    const steps = { [STORE_VERSION]: (store: StoreUpgrade) => store.put({ kind: "story", id: "added" }, { by: "the step" }) };
    const outcome = migrateWrite(root, { now, views: storyView, git: run, version: STORE_VERSION + 1, steps, runnerAlive: () => false });
    assert.deepEqual(outcome, { did: "upgraded", lines: [`upgraded the backlog store at ${dbOf(root)} from version ${STORE_VERSION} to ${STORE_VERSION + 1}`], code: 0 });
    assert.equal(storeVersion(dbOf(root)), STORE_VERSION + 1);
  });

  it("runs the checkout steps on the main checkout before the store's, and a step that throws leaves the store as it was", () => {
    database(STORE_VERSION);
    const seen: string[] = [];
    const steps = { [STORE_VERSION]: () => void seen.push("store") };
    const failing = { [STORE_VERSION]: () => assert.fail("a file is dirty") };
    const failed = migrateWrite(root, { now, views: storyView, git: run, version: STORE_VERSION + 1, steps, checkoutSteps: failing, runnerAlive: () => false });
    assert.deepEqual([failed.did, failed.code, seen, storeVersion(dbOf(root))], ["failed", 1, [], STORE_VERSION]);
    assert.match(failed.lines[0]!, /failed, and the store is as it was: a file is dirty$/);
    const checkoutSteps = { [STORE_VERSION]: ({ root: at }: { root: string }) => (seen.push(`checkout ${at === root}`), ["moved the files"]) };
    const outcome = migrateWrite(root, { now, views: storyView, git: run, version: STORE_VERSION + 1, steps, checkoutSteps, runnerAlive: () => false });
    assert.deepEqual(outcome.lines, ["moved the files", `upgraded the backlog store at ${dbOf(root)} from version ${STORE_VERSION} to ${STORE_VERSION + 1}`]);
    assert.deepEqual(seen, ["checkout true", "store"]);
  });

  it("leaves an older store alone while a runner is alive", () => {
    database(STORE_VERSION);
    const outcome = migrateWrite(root, { now, views: storyView, git: run, version: STORE_VERSION + 1, steps: {}, runnerAlive: () => true });
    assert.deepEqual(outcome, { did: "refused", lines: [`the backlog store is at version ${STORE_VERSION} and this code is at version ${STORE_VERSION + 1}: a runner is alive, and it upgrades the store at its next reload`], code: 1 });
    assert.equal(storeVersion(dbOf(root)), STORE_VERSION);
  });

  it("reports an upgrade with no step as failed, the store as it was", () => {
    database(STORE_VERSION);
    const outcome = migrateWrite(root, { now, views: storyView, git: run, version: STORE_VERSION + 1, steps: {}, runnerAlive: () => false });
    assert.deepEqual([outcome.did, outcome.code], ["failed", 1]);
    assert.match(outcome.lines[0]!, /there is no upgrade step from store version/);
    assert.equal(storeVersion(dbOf(root)), STORE_VERSION);
  });

  it("refuses a store newer than the code", () => {
    database(STORE_VERSION + 1);
    const outcome = migrateWrite(root, { now, views: storyView, git: run });
    assert.deepEqual(outcome, { did: "refused", lines: [`the backlog store is at version ${STORE_VERSION + 1} and this code is at version ${STORE_VERSION}: this checkout is behind the store, rebase it onto main`], code: 1 });
  });
});
