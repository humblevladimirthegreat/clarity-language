import assert from "node:assert/strict";
import { chmodSync, cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";

import { git, gitRaw } from "./git-run.ts";
import { type BranchGit, pushBranchFiles, readBranchFile } from "./run-story-branch.ts";

// test-process: own

const RECORD = "docs/plans/run-state/s/record.json";
const LOG = "docs/plans/run-state/s/cloud.log";

/** Runs git in `cwd` and fails the test when it does. */
function must(cwd: string, ...args: string[]): string {
  const r = git(cwd, ...args);
  assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  return r.out;
}

/** Gives a temp repo the settings a test commit needs: a name, no signing, no hooks. */
function configure(cwd: string): void {
  must(cwd, "config", "user.name", "t");
  must(cwd, "config", "user.email", "t@t");
  must(cwd, "config", "commit.gpgsign", "false");
  must(cwd, "config", "core.hooksPath", "/dev/null");
}

/** Commits `file` with `text` in the checkout `cwd`. */
function commit(cwd: string, file: string, text: string): string {
  writeFileSync(join(cwd, file), text);
  must(cwd, "add", file);
  must(cwd, "commit", "-q", "-m", file);
  return must(cwd, "rev-parse", "HEAD");
}

/**
 * What a push or a read must leave alone in the checkout `cwd`: its `HEAD`, branch, index, status and worktrees. The
 * status's `# branch.oid` and `# branch.head` lines give the `HEAD` and the branch, so one git call reads all three.
 * The worktrees are the records under `.git/worktrees`, one for each worktree `git worktree list` adds to the checkout.
 */
function checkoutState(cwd: string) {
  const records = join(cwd, ".git", "worktrees");
  return {
    status: must(cwd, "status", "--porcelain=v2", "--branch"),
    index: must(cwd, "ls-files", "--stage"),
    // fallback: a checkout that never had a linked worktree has no records folder.
    worktrees: existsSync(records) ? readdirSync(records).sort() : [],
    files: readdirSync(cwd).sort(),
  };
}

/** `git`, recording the arguments of each call. */
function recording(): { run: BranchGit; calls: string[][] } {
  const calls: string[][] = [];
  return {
    calls,
    run: (cwd, ...args) => {
      calls.push(args);
      return git(cwd, ...args);
    },
  };
}

/** The folder of each throwaway worktree the recorded calls made. */
function throwaways(calls: string[][]): string[] {
  return calls.filter((c) => c[0] === "worktree" && c[1] === "add").map((c) => c[c.length - 2] ?? "");
}

describe("a story's run branch", () => {
  let dir: string;
  let origin: string;
  let seed: string;
  let clone: string;
  let mainSha: string;
  /** The folder of the two templates each test copies: `fresh` (origin has `main` only) and `pushed` (one push after it). */
  let templates: string;
  /** The push that made the `pushed` template: RECORD and a.txt as FIRST holds them, on run/s, from main, as "first". */
  let firstPush: { ok: true; commit: string };
  /** The files of the first push: a record with a line break inside it and at its end, and a.txt as the branch has it. */
  const FIRST = { record: '{\n  "a": 1\n}\n', a: "a on the branch\n" };

  /**
   * Points the fixture's paths at `root`, a copy of the template folder `copiedFrom`, and the copy's checkouts at the
   * copy's origin. It edits their config files rather than running `git remote set-url`: two git calls a test saved.
   */
  function useCopy(root: string, copiedFrom: string): void {
    dir = root;
    origin = join(dir, "origin.git");
    seed = join(dir, "seed");
    clone = join(dir, "clone");
    for (const checkout of [seed, clone]) {
      const config = join(checkout, ".git", "config");
      const text = readFileSync(config, "utf8");
      const url = `url = ${join(copiedFrom, "origin.git")}\n`;
      assert.equal(text.split(url).length, 2, `${config} names the template's origin once`);
      writeFileSync(config, text.replace(url, `url = ${origin}\n`));
    }
  }

  /** Copies the template `name` to a new folder and makes it the fixture. */
  function copyTemplate(name: "fresh" | "pushed"): void {
    const root = mkdtempSync(join(tmpdir(), "run-story-branch-"));
    cpSync(join(templates, name), root, { recursive: true });
    useCopy(root, join(templates, name));
  }

  /** Swaps the test's fresh fixture for a copy of the `pushed` one, and gives the push that made it. */
  function fromFirstPush(): { ok: true; commit: string } {
    rmSync(dir, { recursive: true, force: true });
    copyTemplate("pushed");
    return firstPush;
  }

  // Git work is the cost here, so the repos are built once and each test gets its own copy of them.
  before(() => {
    templates = mkdtempSync(join(tmpdir(), "run-story-branch-templates-"));
    const fresh = join(templates, "fresh");
    origin = join(fresh, "origin.git");
    seed = join(fresh, "seed");
    clone = join(fresh, "clone");
    must(templates, "init", "-q", "--bare", "-b", "main", origin);
    must(templates, "clone", "-q", origin, seed);
    configure(seed);
    must(seed, "checkout", "-q", "-B", "main");
    commit(seed, ".gitignore", "ignored/\n");
    mainSha = commit(seed, "a.txt", "a\n");
    must(seed, "push", "-q", "origin", "main");
    must(templates, "clone", "-q", origin, clone);
    configure(clone);
    // A checkout with work in it: a changed file, a staged new file and an untracked one.
    writeFileSync(join(clone, "a.txt"), "a, changed\n");
    writeFileSync(join(clone, "staged.txt"), "staged\n");
    must(clone, "add", "staged.txt");
    writeFileSync(join(clone, "untracked.txt"), "untracked\n");
    cpSync(fresh, join(templates, "pushed"), { recursive: true });
    useCopy(join(templates, "pushed"), fresh);
    const files = [
      { path: RECORD, text: FIRST.record },
      { path: "a.txt", text: FIRST.a },
    ];
    const pushed = pushBranchFiles(git, clone, { id: "s", base: "main", files, message: "first" });
    assert.ok(pushed.ok, JSON.stringify(pushed));
    firstPush = pushed;
  });

  after(() => rmSync(templates, { recursive: true, force: true }));

  beforeEach(() => copyTemplate("fresh"));

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  /** The tip of `run/s` on the remote, or "" when it has none. */
  const remoteTip = () => must(origin, "for-each-ref", "--format=%(objectname)", "refs/heads/run/s");

  /** The exact text of `path` at `run/s` on the remote. */
  function remoteText(path: string): string {
    const r = gitRaw(origin, "show", `run/s:${path}`);
    assert.ok(r.ok, r.out);
    return r.out;
  }

  describe("pushBranchFiles", () => {
    it("makes run/<id> on the remote from main, one commit above it, holding the file", () => {
      const before = checkoutState(clone);
      const { run, calls } = recording();
      const pushed = pushBranchFiles(run, clone, { id: "s", base: "main", files: [{ path: RECORD, text: '{\n  "a": 1\n}\n' }], message: "s: the record" });
      assert.deepEqual(pushed, { ok: true, commit: remoteTip() });
      assert.equal(must(origin, "rev-parse", "run/s^"), mainSha);
      assert.equal(must(origin, "rev-list", "--count", "main..run/s"), "1");
      assert.equal(must(origin, "log", "-1", "--format=%s", "run/s"), "s: the record");
      assert.equal(remoteText(RECORD), '{\n  "a": 1\n}\n');
      assert.equal(must(origin, "ls-tree", "-r", "--name-only", "run/s"), [".gitignore", "a.txt", RECORD].join("\n"));
      assert.equal(remoteText("a.txt"), "a\n");
      assert.equal(must(origin, "rev-parse", "main"), mainSha);
      assert.deepEqual(checkoutState(clone), before);
      assert.deepEqual(throwaways(calls).map((tree) => existsSync(tree)), [false]);
    });

    it("adds one commit from origin/run/<id> and keeps the branch's other files", () => {
      const first = fromFirstPush();
      const before = checkoutState(clone);
      const second = pushBranchFiles(git, clone, { id: "s", base: "origin/run/s", files: [{ path: LOG, text: "a line\n" }], message: "second" });
      assert.deepEqual(second, { ok: true, commit: remoteTip() });
      assert.equal(must(origin, "rev-parse", "run/s^"), first.commit);
      assert.equal(must(origin, "rev-list", "--count", "main..run/s"), "2");
      assert.equal(remoteText(RECORD), FIRST.record);
      assert.equal(remoteText("a.txt"), FIRST.a);
      assert.equal(remoteText(LOG), "a line\n");
      assert.deepEqual(checkoutState(clone), before);
    });

    it("replaces a file the branch has, takes an absolute path, and commits under an ignored folder", () => {
      fromFirstPush();
      const files = [
        { path: join(clone, RECORD), text: "two\n" },
        { path: "ignored/x.txt", text: "x\n" },
      ];
      assert.ok(pushBranchFiles(git, clone, { id: "s", base: "origin/run/s", files, message: "second" }).ok);
      assert.equal(remoteText(RECORD), "two\n");
      assert.equal(remoteText("ignored/x.txt"), "x\n");
    });

    it("gives a push the remote refuses as a failed result with git's line", () => {
      const hook = join(origin, "hooks", "pre-receive");
      writeFileSync(hook, "#!/bin/sh\necho 'no pushes today' >&2\nexit 1\n");
      chmodSync(hook, 0o755);
      const before = checkoutState(clone);
      const { run, calls } = recording();
      const pushed = pushBranchFiles(run, clone, { id: "s", base: "main", files: [{ path: RECORD, text: "one\n" }], message: "first" });
      assert.equal(pushed.ok, false);
      assert.match((pushed as { why: string }).why, /^git push origin run\/s refused: /);
      assert.match((pushed as { why: string }).why, /no pushes today/);
      assert.equal(remoteTip(), "");
      assert.deepEqual(checkoutState(clone), before);
      assert.deepEqual(throwaways(calls).map((tree) => existsSync(tree)), [false]);
    });

    it("leaves no throwaway worktree, and tidies by hand when git cannot remove it", () => {
      fromFirstPush();
      const { run, calls } = recording();
      const before = checkoutState(clone);
      const failing =
        (...kinds: string[]): BranchGit =>
        (cwd, ...args) =>
          args[0] === "worktree" && kinds.includes(args[1] ?? "") ? { ok: false, out: `no ${args[1]}`, reason: "other" } : run(cwd, ...args);
      const second = pushBranchFiles(failing("remove"), clone, { id: "s", base: "origin/run/s", files: [{ path: RECORD, text: "two\n" }], message: "second" });
      assert.deepEqual(second, { ok: true, commit: remoteTip() });
      assert.deepEqual(checkoutState(clone), before);
      const third = pushBranchFiles(failing("remove", "prune"), clone, { id: "s", base: "origin/run/s", files: [{ path: RECORD, text: "three\n" }], message: "third" });
      assert.equal(third.ok, true);
      assert.equal(remoteText(RECORD), "three\n");
      assert.match((third as { warning?: string }).warning ?? "", /^the worktree record of .* is left: no prune$/);
      assert.deepEqual(throwaways(calls).map((tree) => existsSync(tree)), [false, false]);
      must(clone, "worktree", "prune");
      assert.deepEqual(checkoutState(clone), before);
    });

    it("never forces: a branch that moved since the base refuses the push", () => {
      const first = fromFirstPush();
      const before = checkoutState(clone);
      const again = pushBranchFiles(git, clone, { id: "s", base: "main", files: [{ path: RECORD, text: "other\n" }], message: "beside" });
      assert.equal(again.ok, false);
      assert.match((again as { why: string }).why, /refused: [\s\S]*\[rejected\]/);
      assert.equal(remoteTip(), first.commit);
      assert.equal(remoteText(RECORD), FIRST.record);
      assert.deepEqual(checkoutState(clone), before);
    });

    it("names no ref but run/<id> in its git calls, beyond reading the base", () => {
      const { run, calls } = recording();
      const first = pushBranchFiles(run, clone, { id: "s", base: "main", files: [{ path: RECORD, text: "one\n" }], message: "first" });
      const second = pushBranchFiles(run, clone, { id: "s", base: "origin/run/s", files: [{ path: RECORD, text: "two\n" }], message: "second" });
      assert.ok(first.ok && second.ok);
      assert.ok(readBranchFile(run, clone, "s", RECORD).ok);
      const pushes = calls.filter((c) => c[0] === "push");
      assert.deepEqual(pushes, [
        ["push", "origin", `${first.commit}:refs/heads/run/s`],
        ["push", "origin", `${second.commit}:refs/heads/run/s`],
      ]);
      assert.deepEqual(calls.filter((c) => c[0] === "fetch"), [["fetch", "origin", "run/s"]]);
      // Every other argument that could name a ref: a base being read, or the branch's remote-tracking ref.
      const named = calls.filter((c) => c[0] !== "push" && c[0] !== "fetch").flatMap((c) => c.filter((a) => /^(main|master|HEAD|FETCH_HEAD)\b|refs\/|origin\//.test(a)));
      assert.deepEqual([...new Set(named)].sort(), ["main^{commit}", "origin/run/s^{commit}"]);
      // No push carries a flag or a forcing `+`.
      assert.equal(pushes.flat().some((a) => a.startsWith("-") || a.startsWith("+")), false);
      assert.equal(calls.some((c) => ["checkout", "switch", "reset", "commit", "merge", "rebase", "branch", "update-ref"].includes(c[0] ?? "")), false);
    });

    it("refuses a path outside the checkout, an empty list, an id that is no id and a base git does not know, pushing nothing", () => {
      const { run, calls } = recording();
      const file = { path: RECORD, text: "one\n" };
      const outside = pushBranchFiles(run, clone, { id: "s", base: "main", files: [{ path: "../x.txt", text: "x\n" }], message: "m" });
      assert.deepEqual(outside, { ok: false, why: `../x.txt is not a file inside ${clone}` });
      assert.equal(pushBranchFiles(run, clone, { id: "s", base: "main", files: [{ path: ".git/config", text: "x\n" }], message: "m" }).ok, false);
      assert.deepEqual(pushBranchFiles(run, clone, { id: "s", base: "main", files: [], message: "m" }), { ok: false, why: "no file to commit on run/s" });
      assert.deepEqual(pushBranchFiles(run, clone, { id: "../s", base: "main", files: [file], message: "m" }), { ok: false, why: '"../s" is not a story id' });
      assert.deepEqual(calls, []);
      const before = checkoutState(clone);
      const unknown = pushBranchFiles(run, clone, { id: "s", base: "origin/run/s", files: [file], message: "m" });
      assert.equal(unknown.ok, false);
      assert.match((unknown as { why: string }).why, /^origin\/run\/s is no commit here/);
      assert.equal(calls.some((c) => c[0] === "push" || c[0] === "worktree"), false);
      assert.equal(remoteTip(), "");
      assert.deepEqual(checkoutState(clone), before);
    });
  });

  describe("readBranchFile", () => {
    it("gives the branch's tip and the file's text", () => {
      const pushed = fromFirstPush();
      const before = checkoutState(clone);
      assert.deepEqual(readBranchFile(gitRaw, clone, "s", RECORD), { ok: true, tip: pushed.commit, text: FIRST.record });
      assert.deepEqual(readBranchFile(git, clone, "s", join(clone, RECORD)), { ok: true, tip: pushed.commit, text: '{\n  "a": 1\n}' });
      assert.deepEqual(checkoutState(clone), before);
    });

    it("fetches first, so it reads a commit another clone pushed", () => {
      fromFirstPush();
      must(seed, "fetch", "-q", "origin", "run/s");
      must(seed, "checkout", "-q", "-b", "run/s", "origin/run/s");
      const theirs = commit(seed, "b.txt", "b\n");
      must(seed, "push", "-q", "origin", "run/s");
      assert.deepEqual(readBranchFile(gitRaw, clone, "s", "b.txt"), { ok: true, tip: theirs, text: "b\n" });
      // That tip is a base the next push goes onto.
      const next = pushBranchFiles(git, clone, { id: "s", base: theirs, files: [{ path: RECORD, text: "two\n" }], message: "next" });
      assert.ok(next.ok);
      assert.equal(must(origin, "rev-parse", "run/s^"), theirs);
      assert.equal(remoteText("b.txt"), "b\n");
    });

    it("says the branch is missing when origin has none", () => {
      const before = checkoutState(clone);
      const read = readBranchFile(git, clone, "s", RECORD);
      assert.equal(read.ok, false);
      assert.deepEqual({ ...read, why: "" }, { ok: false, missing: "branch", tip: null, why: "" });
      assert.match((read as { why: string }).why, /^origin has no run\/s: /);
      assert.deepEqual(checkoutState(clone), before);
    });

    it("says the file is missing when the tip does not hold it, and still gives the tip", () => {
      const pushed = fromFirstPush();
      const read = readBranchFile(git, clone, "s", LOG);
      assert.deepEqual({ ...read, why: "" }, { ok: false, missing: "file", tip: pushed.commit, why: "" });
      assert.match((read as { why: string }).why, new RegExp(`^origin/run/s has no ${LOG}: `));
      // A file only the checkout has is missing from the branch too.
      assert.equal((readBranchFile(git, clone, "s", "untracked.txt") as { missing: string }).missing, "file");
    });

    it("gives a fetch that fails another way as no missing branch", () => {
      must(clone, "remote", "set-url", "origin", join(dir, "nowhere.git"));
      const read = readBranchFile(git, clone, "s", RECORD);
      assert.deepEqual({ ...read, why: "" }, { ok: false, missing: null, tip: null, why: "" });
      assert.match((read as { why: string }).why, /^git fetch origin run\/s failed: /);
    });
  });
});
