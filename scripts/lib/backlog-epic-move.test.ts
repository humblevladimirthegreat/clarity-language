import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { explainNext, loadBacklog, next, type Story } from "./backlog.ts";
import { CHECKOUT_STEPS, upgradeCheckout } from "./backlog-checkout-steps.ts";
import { backlogRules } from "./backlog-commands.ts";
import { moveEpics, withStatus } from "./backlog-epic-move.ts";
import { EPIC_MOVE_SUBJECT, type StoryFile, writeStoryFile } from "./backlog-files.ts";
import { createStore, STORE_VERSION, storeVersion } from "./backlog-store.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { prepareStore } from "./backlog-store-startup.ts";
import { type MainCheckout, mainCheckout } from "./checkouts.ts";
import { git } from "./run-queue-procs.ts";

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
  const sh = (...args: string[]): string => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: "pipe" }).trim();
  const write = (rel: string, text: string): void => {
    mkdirSync(join(root, rel, ".."), { recursive: true });
    writeFileSync(join(root, rel), text);
  };
  const commits = (): number => Number(sh("rev-list", "--count", "HEAD"));
  const explain = (): string => explainNext(next(loadBacklog(root)));
  const story = (id: string, epic: string, priority: number): Story => ({
    status: "todo",
    epic,
    priority,
    after: [],
    related: [],
    size: 1,
    defer_until: null,
    id,
    body: "The part.\n\n## Definition of Done\n\n- The part is done.\n",
  });

  beforeEach(() => {
    root = mainCheckout(mkdtempSync(join(tmpdir(), "backlog-epic-move-")));
    sh("init", "-q", "-b", "main");
    for (const [key, value] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]] as const) sh("config", key, value);
    writeFileSync(join(root, ".gitignore"), "tmp/\n");
    write(`${READY}/alpha.md`, alpha);
    write(`${READY}/gamma.md`, gamma);
    write(`${REFINING}/beta.md`, beta);
    const stories = [story("a1", "alpha.md", 2), story("b1", "beta.md", 1), story("g1", "gamma.md", 3)];
    for (const { status: _status, priority: _priority, ...front } of stories) writeStoryFile(root, { ...front, done: false } as StoryFile);
    sh("add", "-A");
    sh("commit", "-q", "-m", "the old layout");
    seedRoot(root, stories, {}, { "alpha.md": 2, "beta.md": 1, "gamma.md": 3 });
  });
  afterEach(() => {
    forgetStore(root);
    rmSync(root, { recursive: true, force: true });
  });

  it("moves every epic in one commit, next --explain the same, and a second run adds no commit", () => {
    const before = explain();
    assert.match(before, /blocked epic refining/, "the fixture's refining epic blocks its story");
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
    sh("commit", "-q", "-am", "beta's keyword disagrees with its folder");
    moveEpics(git, root);
    assert.equal(readFileSync(join(root, ONE, "beta.md"), "utf8"), beta);
    assert.equal(sh("status", "--porcelain"), "");
  });

  it("refuses an epic file with a change git has not committed, and moves nothing", () => {
    write(`${READY}/alpha.md`, `${alpha}More.\n`);
    const count = commits();
    assert.throws(() => moveEpics(git, root), /the epics are not moved while docs\/backlog\/epics\/ready\/alpha\.md has a change git has not committed/);
    assert.equal(commits(), count);
    assert.ok(existsSync(join(root, READY, "gamma.md")) && !existsSync(join(root, ONE, "gamma.md")));
  });

  it("refuses off main", () => {
    sh("checkout", "-q", "-b", "run/x");
    assert.throws(() => moveEpics(git, root), /the epics move only on main, and .* is on run\/x/);
    assert.ok(existsSync(join(root, READY, "alpha.md")));
  });

  it("runs as the checkout step from store version 4, before the store's upgrade, and a failed step leaves the store at 4", () => {
    assert.equal(STORE_VERSION, 5);
    assert.deepEqual(upgradeCheckout({ root, git }, 5, 5), [], "no step runs from the code's version");
    const db = join(root, ".git", "backlog", "store.db");
    createStore(db, backlogRules, { version: 4, stories: {}, epics: {}, events: [] }, { version: 4 }).close();
    const deps = (logged: string[]) => ({ log: (line: string) => logged.push(line), migrate: () => assert.fail("a clone with a store is not migrated") });

    write(`${READY}/alpha.md`, `${alpha}More.\n`);
    const failed: string[] = [];
    assert.match(prepareStore(root, deps(failed))!, /^the backlog store is at version 4 and this code is at version 5, and the upgrade failed, the store left as it was: the epics are not moved while/);
    assert.deepEqual([failed, storeVersion(db)], [[], 4]);

    sh("checkout", "--", `${READY}/alpha.md`);
    const logged: string[] = [];
    assert.equal(prepareStore(root, { ...deps(logged), checkoutSteps: CHECKOUT_STEPS }), null);
    assert.equal(storeVersion(db), 5);
    assert.equal(logged.length, 2);
    assert.match(logged[0]!, /^moved 3 epic\(s\) into the one epic folder in commit [0-9a-f]{12}$/);
    assert.match(logged[1]!, /from version 4 to 5$/);
    assert.ok(existsSync(join(root, ONE, "beta.md")));
  });
});
