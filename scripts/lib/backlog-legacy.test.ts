import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it, mock } from "node:test";

import { storyText } from "./backlog.ts";
import { type Legacy, readLegacy } from "./backlog-legacy.ts";
import { type LegacyFixture, legacyFiles, legacyFixture, legacyGitAnswers } from "./backlog-legacy-fixture.ts";
import { type GitMock, gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git, type GitRun } from "./git-run.ts";
import { DONE_STORIES_DIR, EPICS_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR, STORIES_DIR, storyId } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";
import type { MainCheckout } from "./checkouts.ts";

/** A story file of id `id` with `priority`, in the shape the files had before the store. */
const storyFile = (id: string, status: "todo" | "done", priority: number | null): string => storyText({ status, epic: null, priority, after: [], related: [], size: 1, defer_until: null, id: storyId(id), body: "A story.\n" });
const epicFile = (priority: number): string => `# paced.md\n\n**Priority:** ${priority}\n**Depends on:** nothing\n\n## Summary\n\nWhat the epic is for.\n`;
/** What git says in a folder that is in no repository. */
const NOT_A_REPO = gitFail("fatal: not a git repository (or any of the parent directories): .git");

// The one test against a real repository: the fixture's history, read through the real git.
describe("readLegacy on the fixture repository", () => {
  it("reads who set each priority and when from the real git, whose every answer is the mocked git's, and leaves the checkout as it was", () => {
    const fixture = legacyFixture();
    try {
      const real = mock.fn<GitRun>(git);
      const legacy = readLegacy(fixture.root, real);
      assert.deepEqual(
        [legacy.stories.map((s) => [s.id, s.priority, s.created]), legacy.epics.map((e) => [e.file, e.priority, e.created]).sort(), legacy.blocking],
        [Object.keys(fixture.stories).sort().map((id) => [id, fixture.stories[id]!.priority, fixture.stories[id]!.created]), Object.keys(fixture.epics).sort().map((file) => [file, fixture.epics[file]!.priority, fixture.epics[file]!.created]), fixture.blocking],
      );
      // Each answer the other tests give in git's place is the one git gave here; the id of HEAD is the repository's own.
      const mocked = mockGit(legacyGitAnswers());
      const asked = real.mock.calls.filter((call) => call.arguments.slice(1, 3).join(" ") !== "rev-parse --verify");
      assert.deepEqual(asked.map((call) => [call.arguments.slice(1).join(" "), mocked(...call.arguments)]), asked.map((call) => [call.arguments.slice(1).join(" "), call.result]));
      assert.equal(asked.length, 14);
      assert.deepEqual(git(fixture.root, "status", "--porcelain"), { ok: true, out: "" });
    } finally {
      rmSync(fixture.root, { recursive: true, force: true });
    }
  });
});

describe("readLegacy on the fixture backlog", () => {
  let fixture: LegacyFixture;
  let legacy: Legacy;
  let run: GitMock;

  before(() => {
    fixture = legacyFiles();
    run = mockGit(legacyGitAnswers());
    legacy = readLegacy(fixture.root, run);
  });
  after(() => {
    rmSync(fixture.root, { recursive: true, force: true });
  });

  it("gives every story and epic its folder, its priority with who set it and when, and its first commit", () => {
    assert.deepEqual(
      legacy.stories.map((s) => ({ id: s.id, folder: s.folder, priority: s.priority, skipRetro: s.skipRetro, created: s.created })),
      Object.keys(fixture.stories)
        .sort()
        .map((id) => {
          const { folder, priority, skipRetro, created } = fixture.stories[id]!;
          return { id, folder, priority, skipRetro, created };
        }),
    );
    assert.deepEqual(
      legacy.epics.map((e) => ({ file: e.file, folder: e.folder, priority: e.priority, created: e.created })).sort((a, b) => a.file.localeCompare(b.file)),
      Object.keys(fixture.epics)
        .sort()
        .map((file) => ({ file, ...fixture.epics[file]! })),
    );
    assert.deepEqual([legacy.unparsed, legacy.problems, legacy.twins, legacy.undated], [[], [], [], []]);
  });

  it("returns each story's run: the life of one that parses, the file and issues of one that does not", () => {
    for (const s of legacy.stories) {
      if (s.id === fixture.misfit.id) continue;
      assert.ok(s.run.ok, s.id);
      assert.equal(s.run.run.life.status, fixture.stories[s.id]!.status, s.id);
    }
    const planned = legacy.stories.find((s) => s.id === "planned")!.run;
    assert.ok(planned.ok && planned.run.life.status === "planned");
    assert.deepEqual(planned.run.life.phases, ["1", "2"]);
    const done = legacy.stories.find((s) => s.id === "finished")!.run;
    assert.ok(done.ok && done.run.life.status === "done");
    assert.deepEqual(done.run.life.finished, ["1"]);

    const misfit = legacy.stories.find((s) => s.id === fixture.misfit.id)!.run;
    assert.ok(!misfit.ok);
    assert.equal(misfit.problem.file, fixture.misfit.file);
    assert.ok(misfit.problem.issues.length > 0);
  });

  it("names the cloud records and the run branches on the remote, and runs only git commands that read", () => {
    assert.deepEqual(legacy.blocking, fixture.blocking);
    assert.deepEqual([...new Set(gitCalls(run).map((call) => call.split(" ")[0]))], ["rev-parse", "log", "branch"]);
  });
});

describe("readLegacy with a mocked git", () => {
  let root: MainCheckout;
  const FORMAT = "--format=%x00%ct%x01%(trailers:key=Co-Authored-By,valueonly,separator=%x20)%x01%s";
  const STORY = `${STORIES_DIR}/lone.md`;
  const EPIC_PATHS = [EPICS_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR].map((dir) => `${dir}/paced.md`);
  const STORY_LOG = `log --relative -G"priority": ${FORMAT} --name-only -- ${STORY}`;
  const EPIC_LOG = `log --relative -M -G^\\*\\*Priority:\\*\\* ${FORMAT} --name-only -- ${EPIC_PATHS.join(" ")}`;
  /** The `git log` of each file's first commit (`firstCommit`): the epic's follows its moves between folders. */
  const STORY_FIRST = `log --format=%ct -- ${STORY}`;
  const EPIC_FIRST = `log --follow --format=%ct -- ${EPICS_READY_DIR}/paced.md`;
  /** A commit of `git log`'s format above: its time in seconds, its co-authors, its subject and its files. */
  const logged = (time: number, coAuthors: string, subject: string, ...files: string[]): string => `\0${time}\x01${coAuthors}\x01${subject}\n\n${files.join("\n")}\n`;

  // A folder for each test: a first commit, once found, is kept for the process by its root and file.
  beforeEach(() => {
    root = tempCheckout("backlog-legacy-mocked-");
    mkdirSync(join(root, STORIES_DIR), { recursive: true });
    mkdirSync(join(root, EPICS_READY_DIR), { recursive: true });
    writeFileSync(join(root, STORY), storyFile("lone", "todo", 3));
    writeFileSync(join(root, EPICS_READY_DIR, "paced.md"), epicFile(2));
  });
  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  /** The story's and the epic's priority and first commit, and the rest of what is read beside them. */
  const read = (legacy: Legacy): unknown => ({
    stories: legacy.stories.map((s) => [s.id, s.priority, s.created]),
    epics: legacy.epics.map((e) => [e.file, e.priority, e.created]),
    undated: legacy.undated,
    blocking: legacy.blocking,
    problems: legacy.problems,
  });

  it("takes each priority from the last commit that changed its line and each first commit from the file's oldest, and lists the run branches on the remote", () => {
    const run = mockGit({
      "rev-parse --is-inside-work-tree": "true",
      "rev-parse --verify HEAD": "b4a1be5b180c9dcd873afccf667582d1da0149ac",
      [STORY_LOG]: logged(1767261600, "", "lone.md: priority 3 (runner UI)", STORY),
      [STORY_FIRST]: "1767261600\n1767175200",
      // The newest commit first: the agent's is the epic's, the user's older one is not.
      [EPIC_LOG]: logged(1767348000, "Claude <noreply@anthropic.com>", "refine the backlog", `${EPICS_READY_DIR}/paced.md`) + logged(1767261600, "", "backlog: an epic", `${EPICS_REFINING_DIR}/paced.md`),
      [EPIC_FIRST]: "1767348000\n1767261600",
      "branch -r": "  origin/HEAD -> origin/main\n  origin/run/b\n  origin/main\n  origin/run/a",
    });
    assert.deepEqual(read(readLegacy(root, run)), {
      stories: [["lone", { value: 3, by: "ui", at: "2026-01-01T10:00:00.000Z" }, "2025-12-31T10:00:00.000Z"]],
      epics: [["paced.md", { value: 2, by: "agent", at: "2026-01-02T10:00:00.000Z" }, "2026-01-01T10:00:00.000Z"]],
      undated: [],
      blocking: { cloud: [], branches: ["origin/run/a", "origin/run/b"] },
      problems: [],
    });
    assert.deepEqual(gitCalls(run), ["rev-parse --is-inside-work-tree", "rev-parse --verify HEAD", STORY_LOG, STORY_FIRST, EPIC_LOG, EPIC_FIRST, "branch -r"]);
  });

  /** Every priority the user's and undated, and no first commit. */
  const unhistoried = (branches: string[]): unknown => ({
    stories: [["lone", { value: 3, by: "user", at: null }, null]],
    epics: [["paced.md", { value: 2, by: "user", at: null }, null]],
    undated: [
      { kind: "story", id: "lone" },
      { kind: "epic", id: "paced.md" },
    ],
    blocking: { cloud: [], branches },
    problems: [],
  });

  it("reads a priority no commit set as the user's, undated", () => {
    const run = mockGit({ "rev-parse": "true", log: "", "branch -r": "" });
    assert.deepEqual(read(readLegacy(root, run)), unhistoried([]));
  });

  it("reads a folder that is no repository without asking for its history or its branches", () => {
    const run = mockGit({ "rev-parse --is-inside-work-tree": NOT_A_REPO });
    assert.deepEqual(read(readLegacy(root, run)), unhistoried([]));
    assert.deepEqual(gitCalls(run), ["rev-parse --is-inside-work-tree"]);
  });

  it("reads a repository with no commit yet without asking for its history, but for its branches", () => {
    const run = mockGit({ "rev-parse --is-inside-work-tree": "true", "rev-parse --verify HEAD": gitFail("fatal: Needed a single revision", "no-such-ref"), "branch -r": "  origin/run/x" });
    assert.deepEqual(read(readLegacy(root, run)), unhistoried(["origin/run/x"]));
    assert.deepEqual(gitCalls(run), ["rev-parse --is-inside-work-tree", "rev-parse --verify HEAD", "branch -r"]);
  });

  it("throws when a git command fails for any other reason", () => {
    const ok = { "rev-parse": "true", log: "", "branch -r": "" };
    const fails = (answers: Parameters<typeof mockGit>[0], message: RegExp): void => assert.throws(() => readLegacy(root, mockGit({ ...ok, ...answers })), message);
    fails({ "rev-parse --is-inside-work-tree": gitFail("git did not start", "spawn") }, /^Error: git rev-parse --is-inside-work-tree failed in .* \(spawn\): git did not start$/);
    fails({ "rev-parse --verify HEAD": gitFail("fatal: bad object", "other") }, /^Error: git rev-parse --verify HEAD failed in .* \(other\): fatal: bad object$/);
    fails({ log: gitFail("fatal: bad pattern") }, /^Error: git log -G"priority": failed in .* \(other\): fatal: bad pattern$/);
    fails({ "branch -r": gitFail("fatal: broken ref") }, /^Error: git branch -r failed in .* \(other\): fatal: broken ref$/);
  });
});

describe("readLegacy on a file found in two folders", () => {
  let root: MainCheckout;
  let legacy: Legacy;

  before(() => {
    root = tempCheckout("backlog-legacy-twin-");
    for (const dir of [STORIES_DIR, DONE_STORIES_DIR, EPICS_READY_DIR, EPICS_REFINING_DIR]) mkdirSync(join(root, dir), { recursive: true });
    writeFileSync(join(root, STORIES_DIR, "both.md"), storyFile("both", "todo", 3));
    writeFileSync(join(root, DONE_STORIES_DIR, "both.md"), storyFile("both", "done", 8));
    writeFileSync(join(root, STORIES_DIR, "single.md"), storyFile("single", "todo", null));
    writeFileSync(join(root, EPICS_READY_DIR, "paced.md"), epicFile(2));
    writeFileSync(join(root, EPICS_REFINING_DIR, "paced.md"), epicFile(7));
    legacy = readLegacy(root, mockGit({ "rev-parse --is-inside-work-tree": NOT_A_REPO }));
  });
  after(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("reads a story from the open folder and names the done folder's file as its twin", () => {
    assert.deepEqual(legacy.stories.map((s) => [s.id, s.folder, s.priority?.value ?? null]), [
      ["both", STORIES_DIR, 3],
      ["single", STORIES_DIR, null],
    ]);
    const both = legacy.stories[0]!.run;
    assert.ok(both.ok && both.run.life.status === "todo");
  });

  it("reads an epic from the ready folder, and names each twin apart from the problems", () => {
    assert.deepEqual(legacy.epics.map((e) => [e.file, e.folder, e.priority?.value ?? null]), [["paced.md", EPICS_READY_DIR, 2]]);
    assert.deepEqual(legacy.twins, [
      { kind: "story", id: "both", file: `${DONE_STORIES_DIR}/both.md`, kept: `${STORIES_DIR}/both.md` },
      { kind: "epic", id: "paced.md", file: `${EPICS_REFINING_DIR}/paced.md`, kept: `${EPICS_READY_DIR}/paced.md` },
    ]);
    assert.deepEqual(legacy.problems, []);
  });
});
