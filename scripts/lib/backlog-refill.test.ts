import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, it } from "node:test";

import { loadBacklog, type Story, validate } from "./backlog.ts";
import { type StoryFile, storyFileText } from "./backlog-files.ts";
import { gitCommitRefill, writeRefill } from "./backlog-refill.ts";
import { refillFront } from "./backlog-standing.ts";
import { forgetStore, storeFor } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { DONE_STORIES_DIR, EPICS_READY_DIR } from "./plan-paths.ts";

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

  const git = (root: string, ...args: string[]): string => {
    const r = spawnSync("git", args, { cwd: root, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };

  /** A git repo with standing epic `opt.md` (no **Source:**), standing epic `fu.md` whose Source has no items, and plain epic `plain.md`, committed, and an empty store. */
  function repo(): string {
    const root = mkdtempSync(join(tmpdir(), "backlog-refill-"));
    roots.push(root);
    const ready = join(root, EPICS_READY_DIR);
    mkdirSync(ready, { recursive: true });
    mkdirSync(join(root, "docs/backlog/stories"), { recursive: true });
    writeFileSync(join(ready, "opt.md"), `# Opt\n\n**Standing:** stories 3\n\n${AUTHORITY}\n\n## Refill\n\nWrite stories.\n`);
    writeFileSync(join(ready, "fu.md"), "# Fu\n\n**Standing:** stories 5\n**Source:** `docs/backlog/fu-items.md`\n\n**Design authority:** none\n\n## Refill\n\nGroup items.\n");
    writeFileSync(join(root, "docs/backlog/fu-items.md"), "# Items\n\n## Items\n\nNone yet.\n");
    writeFileSync(join(ready, "plain.md"), "# Plain\n\n**Design authority:** none\n\n## Stories\n");
    git(root, "init", "-q", "-b", "main");
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) git(root, "config", k!, v!);
    git(root, "add", "-A");
    git(root, "commit", "-q", "-m", "fixture");
    seedRoot(root, []);
    return root;
  }

  const subject = (root: string): string => git(root, "log", "-1", "--format=%s");

  /** Story `id` as the backlog of `root` reads it. */
  const read = (root: string, id: string): Story => {
    const story = loadBacklog(root).stories.find((s) => s.id === id);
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
    assert.equal(subject(root), `refill opt-refill-${TODAY}: written for opt.md`);
    assert.equal(git(root, "show", "--name-only", "--format=", "HEAD"), `docs/backlog/stories/opt-refill-${TODAY}.md`);
    assert.equal(git(root, "status", "--porcelain"), "");
    assert.doesNotMatch(readFileSync(join(root, r.ok ? r.file : ""), "utf8"), /"(status|priority)"/, "the file holds no status and no priority");
    assert.equal(storeFor(root).story(`opt-refill-${TODAY}`), null, "the writer sends the store nothing");
    assert.deepEqual(validate(loadBacklog(root)), []);
  });

  it("copies the epic's Design authority line into the body", () => {
    const root = repo();
    writeRefill(root, "opt.md", { today: TODAY });
    const body = read(root, `opt-refill-${TODAY}`).body;
    assert.match(body, /standing epic `opt\.md`.*`## Refill`/);
    assert.ok(body.split("\n").includes(AUTHORITY), body);
  });

  it("refuses a second refill while the first is open", () => {
    const root = repo();
    assert.equal(writeRefill(root, "opt", { today: TODAY }).ok, true);
    assert.deepEqual(writeRefill(root, "opt", { today: TODAY }), { ok: false, reason: `open refill opt-refill-${TODAY}` });
  });

  it("refuses an epic whose Source has no items, and a plain epic", () => {
    const root = repo();
    assert.deepEqual(writeRefill(root, "fu", { today: TODAY }), { ok: false, reason: "no follow-up items" });
    assert.deepEqual(writeRefill(root, "plain", { today: TODAY }), { ok: false, reason: "not a standing epic" });
    assert.deepEqual(writeRefill(root, "missing", { today: TODAY }), { ok: false, reason: "not a standing epic" });
    assert.equal(subject(root), "fixture");
  });

  it("gives today's id `-2` when a done refill already has it", () => {
    const root = repo();
    const done = `opt-refill-${TODAY}`;
    const story: Story = { ...refillFront("opt.md"), status: "done", priority: 1, id: done, body: `${AUTHORITY}\n` };
    const { status: _status, priority: _priority, parked: _parked, ...file } = story;
    mkdirSync(join(root, DONE_STORIES_DIR), { recursive: true });
    writeFileSync(join(root, DONE_STORIES_DIR, `${done}.md`), storyFileText({ ...file, done: true } as StoryFile));
    seedRoot(root, [story]);
    const r = writeRefill(root, "opt", { today: TODAY });
    assert.deepEqual(r, { ok: true, id: `${done}-2`, file: `docs/backlog/stories/${done}-2.md` });
  });

  it("names who asked in the commit subject", () => {
    const root = repo();
    writeRefill(root, "opt", { today: TODAY, via: "runner UI" });
    assert.equal(subject(root), `refill opt-refill-${TODAY}: written for opt.md (runner UI)`);
  });

  it("passes the commit its file and message, and deletes the file when the commit throws", () => {
    const root = repo();
    const calls: string[][] = [];
    const r = writeRefill(root, "opt", {
      today: TODAY,
      commit: (at, rel, message) => {
        calls.push([at, rel, message]);
        throw new Error("git refused");
      },
    });
    assert.deepEqual(calls, [[root, `docs/backlog/stories/opt-refill-${TODAY}.md`, `refill opt-refill-${TODAY}: written for opt.md`]]);
    assert.equal(r.ok, false);
    assert.match((r as { reason: string }).reason, /git refused/);
    assert.equal(existsSync(join(root, `docs/backlog/stories/opt-refill-${TODAY}.md`)), false);
  });

  /** Makes every commit in `root` fail, with a pre-commit hook that exits 1. */
  const refuseCommits = (root: string): void => {
    const hooks = join(root, ".git", "refusing-hooks");
    mkdirSync(hooks, { recursive: true });
    writeFileSync(join(hooks, "pre-commit"), "#!/bin/sh\necho refused >&2\nexit 1\n", { mode: 0o755 });
    git(root, "config", "core.hooksPath", hooks);
  };

  it("leaves no file and no staged path when git refuses the commit", () => {
    const root = repo();
    refuseCommits(root);
    const r = writeRefill(root, "opt", { today: TODAY });
    assert.equal(r.ok, false);
    assert.match((r as { reason: string }).reason, /^the commit of docs\/backlog\/stories\/opt-refill-2026-12-08\.md failed: git commit failed/);
    assert.equal(existsSync(join(root, `docs/backlog/stories/opt-refill-${TODAY}.md`)), false);
    assert.equal(git(root, "status", "--porcelain"), "");
    assert.equal(subject(root), "fixture");
  });

  it("gitCommitRefill passed as the commit leaves no file and no staged path when git refuses", () => {
    const root = repo();
    refuseCommits(root);
    const r = writeRefill(root, "opt", { today: TODAY, commit: gitCommitRefill });
    assert.equal(r.ok, false);
    assert.match((r as { reason: string }).reason, /git commit failed/);
    assert.equal(existsSync(join(root, `docs/backlog/stories/opt-refill-${TODAY}.md`)), false);
    assert.equal(git(root, "status", "--porcelain"), "");
    assert.equal(subject(root), "fixture");
  });
});
