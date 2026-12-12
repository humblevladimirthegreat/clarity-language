import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { explainNext, loadBacklog, next, type Story } from "./backlog.ts";
import { moveEpics, withStatus } from "./backlog-epic-move.ts";
import { EPIC_MOVE_SUBJECT, type StoryFile, writeStoryFile } from "./backlog-files.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import type { Checkout, MainCheckout } from "./checkouts.ts";
import { git } from "./git-run.ts";
import { gitCalls, type GitMock, mockGit } from "./git-mock.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { storyId } from "./plan-paths.ts";

// The fixture builds the old layout on purpose: epics in `epics/ready/` and `epics/refining/`, in a temp repository.
const READY = "docs/backlog/epics/ready";
const REFINING = "docs/backlog/epics/refining";
const ONE = "docs/backlog/epics";

const alpha = "# Alpha\n\n**Status:** READY, 2026-12-01. No decision open.\n\nThe design.\n";
const beta = "# Beta\n\n**Status:** REFINING, 2026-12-01. One decision open.\n\nThe design.\n";
const gamma = "# Gamma\n\n**Status:** READY, 2026-12-02.\n\nThe design.\n";

describe("withStatus", () => {
  it("replaces a keyword, puts one before other words, and adds a line under the title when there is none", () => {
    assert.equal(withStatus(alpha, "REFINING"), alpha.replace("READY,", "REFINING,"));
    assert.equal(withStatus(beta, "REFINING"), beta);
    assert.equal(withStatus("# A\n\n**Status:** READY\n", "REFINING"), "# A\n\n**Status:** REFINING\n");
    assert.equal(withStatus("# A\n\n**Status:** drafted 2026-12-01.\n", "READY"), "# A\n\n**Status:** READY, drafted 2026-12-01.\n");
    assert.equal(withStatus("# A\n\n**Status:**\n", "READY"), "# A\n\n**Status:** READY\n");
    assert.equal(withStatus("# A\n\nThe design.\n", "READY"), "# A\n\n**Status:** READY\n\nThe design.\n");
    assert.equal(withStatus("The design.\n", "REFINING"), "**Status:** REFINING\n\nThe design.\n");
  });
});

describe("the epics' move", () => {
  let root: MainCheckout;
  /** Runs git in `root` and asserts it succeeds; its output, trimmed. */
  const sh = (...args: string[]): string => {
    const r = git(root, ...args);
    assert.equal(r.ok, true, r.out);
    return r.out;
  };
  /** A git on branch `branch` whose `status` of the moved paths answers `status`, and whose commit succeeds. */
  const mocked = (branch = "main", status = ""): GitMock =>
    mockGit({ "symbolic-ref": branch, status, "ls-files": "", add: "", commit: "", "rev-parse HEAD": "c0ffee", "update-index": "" });
  const commitsOf = (run: GitMock): string[] => gitCalls(run).filter((c) => c.startsWith("commit "));
  const write = (rel: string, text: string, at: string = root): void => {
    mkdirSync(join(at, rel, ".."), { recursive: true });
    writeFileSync(join(at, rel), text);
  };
  const explain = (at: Checkout = root): string => explainNext(next(loadBacklog(at, new Date())));
  const story = (id: string, epic: string, priority: number): Story => ({
    status: "todo",
    epic,
    priority,
    after: [],
    related: [],
    size: 1,
    defer_until: null,
    id: storyId(id),
    body: "The part.\n\n## Definition of Done\n\n- The part is done.\n",
  });

  const stories = (): Story[] => [story("a1", "alpha.md", 2), story("b1", "beta.md", 1), story("g1", "gamma.md", 3)];
  /** The fixture's stories and epics in the checkout at `at`, each epic in the folder `folder` gives it, and its store seeded. */
  const lay = (at: Checkout, folder: (status: "READY" | "REFINING") => string): void => {
    write(`${folder("READY")}/alpha.md`, alpha, at);
    write(`${folder("READY")}/gamma.md`, gamma, at);
    write(`${folder("REFINING")}/beta.md`, beta, at);
    for (const { status: _status, priority: _priority, ...front } of stories()) writeStoryFile(at, { ...front, done: false } as StoryFile);
    seedRoot(at, stories(), {}, { "alpha.md": 2, "beta.md": 1, "gamma.md": 3 });
  };
  /** The same backlog in a checkout built in the one folder, which is what the live readers read. */
  let current: MainCheckout;

  beforeEach(() => {
    root = tempCheckout("backlog-epic-move-");
    lay(root, (status) => (status === "READY" ? READY : REFINING));
    current = tempCheckout("backlog-epic-move-current-");
    lay(current, () => ONE);
  });
  afterEach(() => {
    forgetStore(root);
    forgetStore(current);
    rmSync(root, { recursive: true, force: true });
    rmSync(current, { recursive: true, force: true });
  });

  it("moves every epic in one commit, next --explain the same as a checkout built in the one folder, and a second run adds no commit", () => {
    // The live readers read the one folder alone, so the old layout's reading is taken from the same backlog built there.
    const before = explain(current);
    assert.match(before, /blocked epic refining/, "the fixture's refining epic blocks its story");
    // The one real repository of this file, for the wiring of the move's commit.
    sh("init", "-q", "-b", "main");
    for (const [key, value] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]] as const) sh("config", key, value);
    writeFileSync(join(root, ".gitignore"), "tmp/\n");
    sh("add", "-A");
    sh("commit", "-q", "-m", "the old layout");
    const commits = (): number => Number(sh("rev-list", "--count", "HEAD"));
    const count = commits();

    const moved = moveEpics(git, root);
    assert.deepEqual(moved.moved, ["alpha.md", "gamma.md", "beta.md"]);
    assert.equal(commits(), count + 1);
    assert.equal(moved.commit, sh("rev-parse", "HEAD"));
    assert.equal(sh("log", "-1", "--format=%s"), EPIC_MOVE_SUBJECT);
    assert.deepEqual(sh("diff", "--name-status", "-M", "HEAD~1", "HEAD").split("\n").sort(), [
      `R100\t${READY}/alpha.md\t${ONE}/alpha.md`,
      `R100\t${READY}/gamma.md\t${ONE}/gamma.md`,
      `R100\t${REFINING}/beta.md\t${ONE}/beta.md`,
    ]);
    assert.deepEqual([readFileSync(join(root, ONE, "alpha.md"), "utf8"), readFileSync(join(root, ONE, "beta.md"), "utf8")], [alpha, beta]);
    assert.ok(!existsSync(join(root, READY)) && !existsSync(join(root, REFINING)), "the old folders are gone");
    assert.equal(sh("status", "--porcelain"), "");
    assert.equal(explain(), before);

    assert.deepEqual(moveEpics(git, root), { moved: [], commit: null });
    assert.equal(commits(), count + 1);
  });

  it("sets each epic's keyword from the folder it was in, in the same commit", () => {
    write(`${REFINING}/beta.md`, beta.replace("REFINING", "READY"));
    const run = mocked();
    moveEpics(run, root);
    assert.equal(readFileSync(join(root, ONE, "beta.md"), "utf8"), beta);
    const paths = [...["alpha", "gamma", "beta"].map((e) => `${ONE}/${e}.md`), `${READY}/alpha.md`, `${READY}/gamma.md`, `${REFINING}/beta.md`].join(" ");
    assert.deepEqual(commitsOf(run), [`commit --only --quiet -m ${EPIC_MOVE_SUBJECT} -- ${paths}`]);
  });

  it("refuses an epic file with a change git has not committed, and moves nothing", () => {
    // git trims the first entry's leading space.
    const run = mocked("main", `M ${READY}/alpha.md\0`);
    assert.throws(() => moveEpics(run, root), /the epics are not moved while docs\/backlog\/epics\/ready\/alpha\.md has a change git has not committed/);
    assert.deepEqual(commitsOf(run), []);
    assert.ok(existsSync(join(root, READY, "gamma.md")) && !existsSync(join(root, ONE, "gamma.md")));
  });

  it("refuses off main", () => {
    assert.throws(() => moveEpics(mocked("run/x"), root), /the epics move only on main, and .* is on run\/x/);
    assert.ok(existsSync(join(root, READY, "alpha.md")));
  });
});
