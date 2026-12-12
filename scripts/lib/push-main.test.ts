import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { SNAPSHOT_REF } from "./backlog-snapshot.ts";
import { backupBehind, type BackupOutcome } from "./backlog-store-backup.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { backupLine, pushMain } from "./push-main.ts";
import { git, type GitResult, type GitRun } from "./git-run.ts";
import { type MainCheckout, mainCheckout } from "./checkouts.ts";

const PUSHED: BackupOutcome = { ok: true, snapshot: "committed", commit: "c1", push: "pushed", out: "" };

/** A git that answers each command by its first word and records every call; `ahead` is the count `main` is ahead by. */
function fakeGit(ahead: number, fail: Partial<Record<string, string>> = {}): { git: GitRun; calls: string[] } {
  const calls: string[] = [];
  const git: GitRun = (_cwd, ...args): GitResult => {
    calls.push(args.join(" "));
    const verb = args[0]!;
    if (fail[verb] !== undefined) return { ok: false, out: fail[verb], reason: "other" };
    return { ok: true, out: verb === "rev-list" ? `${ahead}\n` : "" };
  };
  return { git, calls };
}

describe("pushMain's backup", () => {
  it("backs the store up after a push, and logs nothing when origin took the snapshot", () => {
    const { git, calls } = fakeGit(2);
    const roots: string[] = [];
    const lines: string[] = [];
    const result = pushMain("/r", git, { backup: (root) => (roots.push(root), PUSHED), log: (l) => lines.push(l) });
    assert.equal(result, null);
    assert.deepEqual(calls, ["fetch origin main", "rev-list --count origin/main..main", "push origin main"]);
    assert.deepEqual(roots, ["/r"]);
    assert.deepEqual(lines, []);
  });

  it("makes no backup when main is not ahead, or when its push fails", () => {
    let backups = 0;
    const backup = (): BackupOutcome => (backups++, PUSHED);
    assert.equal(pushMain("/r", fakeGit(0).git, { backup }), null);
    assert.equal(pushMain("/r", fakeGit(1, { push: "no route" }).git, { backup }), "git push origin main refused: no route");
    assert.equal(pushMain("/r", fakeGit(1, { fetch: "offline" }).git, { backup }), "git fetch origin main failed: offline");
    assert.equal(backups, 0);
  });

  it("logs a failed and a refused push of the snapshot, and still says main was pushed", () => {
    const lines: string[] = [];
    const log = (l: string): void => void lines.push(l);
    const failed: BackupOutcome = { ok: false, snapshot: "committed", commit: "c1", push: "failed", out: "no route to host" };
    const refused: BackupOutcome = { ok: false, snapshot: "unchanged", commit: "c1", push: "not-fast-forward", out: "! [rejected]" };
    const unmade: BackupOutcome = { ok: false, snapshot: "failed", commit: null, push: "skipped", out: "disk full" };
    for (const outcome of [failed, refused, unmade]) assert.equal(pushMain("/r", fakeGit(1).git, { backup: () => outcome, log }), null);
    assert.deepEqual(lines, [
      "backlog backup: snapshot not pushed (no route to host); the next push of main tries again",
      "backlog backup: origin refused the snapshot, which is not built on the one it holds (! [rejected]); another clone has written one",
      "backlog backup: no snapshot made (disk full); the next push of main tries again",
    ]);
  });

  it("logs a backup that throws, as one with no store to read does, and still says main was pushed", () => {
    const lines: string[] = [];
    const backup = (): BackupOutcome => {
      throw new Error("no store at /r");
    };
    assert.equal(pushMain("/r", fakeGit(1).git, { backup, log: (l) => lines.push(l) }), null);
    assert.deepEqual(lines, ["backlog backup: not made (no store at /r)"]);
  });

  it("makes no backup under a git that is not the real one, unless it is handed one", () => {
    // The real backup would commit and push from the folder named: a fake git gets none by default.
    const lines: string[] = [];
    const { git, calls } = fakeGit(1);
    assert.equal(pushMain(process.cwd(), git, { log: (l) => lines.push(l) }), null);
    assert.equal(calls.length, 3);
    assert.deepEqual(lines, []);
    assert.equal(pushMain("/r", git, { backup: null }), null);
  });

  it("words each outcome, and has no line for a snapshot origin holds", () => {
    assert.equal(backupLine(PUSHED), null);
    assert.equal(backupLine({ ...PUSHED, snapshot: "unchanged" }), null);
    assert.equal(backupLine({ ...PUSHED, out: "could not record that origin holds snapshot c1: locked" }), "backlog backup: pushed, but could not record that origin holds snapshot c1: locked");
    assert.equal(backupLine({ ok: false, snapshot: "committed", commit: "c1", push: "failed", out: "" }), "backlog backup: snapshot not pushed; the next push of main tries again");
  });
});

describe("pushMain with the real git", () => {
  let dir: string;
  let origin: string;
  let root: MainCheckout;

  const must = (cwd: string, ...args: string[]): string => {
    const r = spawnSync("git", args, { cwd, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}${r.stdout}`);
    return r.stdout.trim();
  };

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "push-main-"));
    origin = join(dir, "origin.git");
    must(dir, "init", "-q", "--bare", "-b", "main", origin);
    must(dir, "clone", "-q", origin, join(dir, "clone"));
    root = mainCheckout(join(dir, "clone"));
    for (const [k, v] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["core.hooksPath", "/dev/null"]]) must(root, "config", k!, v!);
    must(root, "checkout", "-q", "-B", "main");
    writeFileSync(join(root, "a.txt"), "one\n");
    must(root, "add", "a.txt");
    must(root, "commit", "-q", "-m", "one");
    must(root, "push", "-q", "origin", "main");
  });

  afterEach(() => {
    forgetStore(root);
    rmSync(dir, { recursive: true, force: true });
  });

  it("pushes main and then the store's snapshot, so origin is not behind", () => {
    seedRoot(root, []);
    writeFileSync(join(root, "a.txt"), "second\n");
    must(root, "commit", "-q", "-am", "two");
    const lines: string[] = [];
    assert.equal(pushMain(root, git, { log: (l) => lines.push(l) }), null);
    assert.deepEqual(lines, []);
    assert.equal(must(origin, "rev-parse", "main"), must(root, "rev-parse", "main"));
    assert.equal(must(origin, "rev-parse", "--verify", SNAPSHOT_REF), must(root, "rev-parse", "--verify", SNAPSHOT_REF));
    assert.equal(backupBehind(root), 0);
  });

  it("logs the snapshot origin refuses, and main is pushed all the same", () => {
    seedRoot(root, []);
    // Another clone's snapshot on origin: this clone's first one is not built on it.
    must(root, "push", "-q", "origin", `main:${SNAPSHOT_REF}`);
    writeFileSync(join(root, "a.txt"), "second\n");
    must(root, "commit", "-q", "-am", "two");
    const lines: string[] = [];
    assert.equal(pushMain(root, git, { log: (l) => lines.push(l) }), null);
    assert.equal(must(origin, "rev-parse", "main"), must(root, "rev-parse", "main"));
    assert.equal(lines.length, 1);
    assert.match(lines[0]!, /^backlog backup: origin refused the snapshot/);
    assert.equal(backupBehind(root), 1);
  });
});
