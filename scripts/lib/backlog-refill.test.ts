import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { loadBacklog, type Story, validate } from "./backlog.ts";
import { type StoryFile, storyFileText } from "./backlog-files.ts";
import { writeRefill } from "./backlog-refill.ts";
import { refillFileFront } from "./backlog-standing.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { DONE_STORIES_DIR, EPICS_DIR, storyId } from "./plan-paths.ts";
import { tempCheckout } from "./temp-checkout.ts";
import { git } from "./git-run.ts";
import { gitCalls, gitFail, type GitMock, mockGit } from "./git-mock.ts";
import type { Checkout, MainCheckout } from "./checkouts.ts";

const TODAY = "2026-12-08";
const AUTHORITY = "**Design authority:** `docs/meta/procedures/backlog.md`";

describe("backlog-refill: writeRefill", () => {
  const roots: string[] = [];
  afterEach(() => {
    for (const root of roots.splice(0)) {
      forgetStore(root);
      rmSync(root, { recursive: true, force: true });
    }
  });

  /** Runs git in `root` and asserts it succeeds; its output, trimmed. */
  const must = (root: string, ...args: string[]): string => {
    const r = git(root, ...args);
    assert.equal(r.ok, true, r.out);
    return r.out;
  };

  /** A checkout with standing epic `opt.md` (no **Source:**), standing epic `fu.md` whose Source has no items, and plain epic `plain.md`, and an empty store; no repository. */
  function checkout(): MainCheckout {
    const root = tempCheckout("backlog-refill-");
    roots.push(root);
    const epics = join(root, EPICS_DIR);
    mkdirSync(epics, { recursive: true });
    mkdirSync(join(root, "docs/backlog/stories"), { recursive: true });
    writeFileSync(join(epics, "opt.md"), `# Opt\n\n**Status:** READY\n**Standing:** stories 3\n\n${AUTHORITY}\n\n## Refill\n\nWrite stories.\n`);
    writeFileSync(join(epics, "fu.md"), "# Fu\n\n**Status:** READY\n**Standing:** stories 5\n**Source:** `docs/backlog/fu-items.md`\n\n**Design authority:** none\n\n## Refill\n\nGroup items.\n");
    writeFileSync(join(root, "docs/backlog/fu-items.md"), "# Items\n\n## Items\n\nNone yet.\n");
    writeFileSync(join(epics, "plain.md"), "# Plain\n\n**Status:** READY\n\n**Design authority:** none\n\n## Stories\n");
    seedRoot(root, []);
    return root;
  }

  /** `checkout()` as a git repo with the files committed: the one real repository of this file, for `writeRefill`'s wiring. */
  function repo(): MainCheckout {
    const root = checkout();
    rmSync(join(root, ".git"), { recursive: true });
    must(root, "init", "-q", "-b", "main");
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) must(root, "config", k!, v!);
    must(root, "add", "-A");
    must(root, "commit", "-q", "-m", "fixture");
    return root;
  }

  /** A git whose commit of a new file succeeds, or fails with `commit` when given. */
  const committing = (commit: string | ReturnType<typeof gitFail> = ""): GitMock => mockGit({ "ls-files": "", add: "", commit, "rev-parse HEAD": "abc", "update-index": "" });

  /** The `git commit` `writeRefill` runs for story `id` with `message`. */
  const commitOf = (id: string, message: string): string => `commit --only --quiet -m ${message} -- docs/backlog/stories/${id}.md`;

  /** Story `id` as the backlog of `root` reads it. */
  const read = (root: Checkout, id: string): Story => {
    const story = loadBacklog(root, new Date()).stories.find((s) => s.id === id);
    assert.ok(story, `no story ${id}`);
    return story;
  };

  it("writes a lone refill story with no priority and commits it alone", () => {
    const root = repo();
    const r = writeRefill(root, "opt", { today: TODAY });
    assert.deepEqual(r, { ok: true, id: `opt-refill-${TODAY}`, file: `docs/backlog/stories/opt-refill-${TODAY}.md` });
    const s = read(root, `opt-refill-${TODAY}`);
    assert.equal(s.status, "todo");
    assert.equal(s.priority, null);
    assert.equal(s.epic, null);
    assert.equal(s.standing, "opt.md");
    assert.equal(s.kind, "refill");
    assert.equal(s.cloud, undefined);
    assert.equal(must(root, "log", "-1", "--format=%s"), `refill opt-refill-${TODAY}: written for opt.md`);
    assert.equal(must(root, "show", "--name-only", "--format=", "HEAD"), `docs/backlog/stories/opt-refill-${TODAY}.md`);
    assert.equal(must(root, "status", "--porcelain"), "");
    assert.doesNotMatch(readFileSync(join(root, r.ok ? r.file : ""), "utf8"), /"(status|priority)"/, "the file holds no status and no priority");
    assert.equal(storeFor(root).story(storyId(`opt-refill-${TODAY}`)), null, "the writer sends the store nothing");
    assert.deepEqual(validate(loadBacklog(root, new Date())), []);
  });

  it("copies the epic's Design authority line into the body", () => {
    const root = checkout();
    writeRefill(root, "opt.md", { today: TODAY, git: committing() });
    const body = read(root, `opt-refill-${TODAY}`).body;
    assert.match(body, /standing epic `opt\.md`.*`## Refill`/);
    assert.ok(body.split("\n").includes(AUTHORITY), body);
  });

  it("refuses a second refill while the first is open", () => {
    const root = checkout();
    const run = committing();
    assert.equal(writeRefill(root, "opt", { today: TODAY, git: run }).ok, true);
    run.mock.resetCalls();
    assert.deepEqual(writeRefill(root, "opt", { today: TODAY, git: run }), { ok: false, reason: `open refill opt-refill-${TODAY}` });
    assert.deepEqual(gitCalls(run), []);
  });

  it("refuses an epic whose Source has no items, and a plain epic", () => {
    const root = checkout();
    const run = committing();
    assert.deepEqual(writeRefill(root, "fu", { today: TODAY, git: run }), { ok: false, reason: "no follow-up items" });
    assert.deepEqual(writeRefill(root, "plain", { today: TODAY, git: run }), { ok: false, reason: "not a standing epic" });
    assert.deepEqual(writeRefill(root, "missing", { today: TODAY, git: run }), { ok: false, reason: "not a standing epic" });
    assert.deepEqual(gitCalls(run), []);
  });

  it("gives today's id `-2` when a done refill already has it", () => {
    const root = checkout();
    const done = `opt-refill-${TODAY}`;
    const story: Story = { ...refillFileFront("opt.md"), status: "done", priority: 1, id: storyId(done), body: `${AUTHORITY}\n` };
    const { status: _status, priority: _priority, ...file } = story;
    mkdirSync(join(root, DONE_STORIES_DIR), { recursive: true });
    writeFileSync(join(root, DONE_STORIES_DIR, `${done}.md`), storyFileText({ ...file, done: true } as StoryFile));
    seedRoot(root, [story]);
    const r = writeRefill(root, "opt", { today: TODAY, git: committing() });
    assert.deepEqual(r, { ok: true, id: `${done}-2`, file: `docs/backlog/stories/${done}-2.md` });
  });

  it("names who asked in the commit subject", () => {
    const root = checkout();
    const run = committing();
    writeRefill(root, "opt", { today: TODAY, via: "runner UI", git: run });
    const id = `opt-refill-${TODAY}`;
    assert.deepEqual(gitCalls(run), [`ls-files -s -z -- docs/backlog/stories/${id}.md`, `add --all -- docs/backlog/stories/${id}.md`, commitOf(id, `refill ${id}: written for opt.md (runner UI)`), "rev-parse HEAD"]);
  });

  it("leaves no file and no staged path when git refuses the commit", () => {
    const root = checkout();
    const run = committing(gitFail("refused\n"));
    const r = writeRefill(root, "opt", { today: TODAY, git: run });
    const path = `docs/backlog/stories/opt-refill-${TODAY}.md`;
    assert.deepEqual(r, { ok: false, reason: `the commit of ${path} failed: git commit failed (other): refused` });
    assert.equal(existsSync(join(root, path)), false);
    // The new path's index entry is removed again.
    assert.equal(gitCalls(run).at(-1), `update-index --force-remove -- ${path}`);
  });
});
