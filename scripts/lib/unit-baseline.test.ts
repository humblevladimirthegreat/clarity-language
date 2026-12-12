// Runs on a mocked git over a temp folder, and on a temp git repo with a unit worktree made the way
// `unit-worktree add` makes one (git worktree add, recordUnitOwner, unit-fork.json), never on this checkout. The wait test takes
// the heavy lock on a fake flock (heavy-lock-fake.ts), in process: it starts no process and holds no real lock. The
// module's real processes are the real repository's git; the wait on a real flock is heavy-lock.test.ts's.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, before, describe, it } from "node:test";

import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git as realGit } from "./git-run.ts";
import { busyFlock, flockFlags } from "./heavy-lock-fake.ts";
import { holdHeavyLock, recordUnitOwner } from "./heavy-lock.mjs";
import { forkCommit, readUnitBaseline, unitBaselinePath } from "./unit-baseline.ts";

const BASELINE = join("tmp", "state", "verify-baseline.json");
const UNIT_FORK = join("tmp", "state", "unit-fork.json");

const baselineText = (head: string, key: string): string => `${JSON.stringify({ saved: "2026-01-01", fast: false, keys: [key], head })}\n`;
const writeBaseline = (root: string, text: string): void => {
  mkdirSync(join(root, "tmp", "state"), { recursive: true });
  writeFileSync(join(root, BASELINE), text);
};

// A mocked git over a temp folder: a parent checkout and a unit, each git directory a real folder (the unit's holds
// its owner record), and `rev-parse` answering from the table.
describe("unit baseline", () => {
  let base = "";
  let repo = "";
  let unit = "";
  const fork = "1111111111111111111111111111111111111111";
  const head = "2222222222222222222222222222222222222222";
  const gitDirs: Record<string, string> = {};
  const mockRun = () =>
    mockGit({
      "rev-parse --absolute-git-dir": (_args, cwd) => gitDirs[cwd] ?? gitFail("fatal: not a git repository"),
      "rev-parse HEAD": (_args, cwd) => (gitDirs[cwd] ? head : gitFail("fatal: not a git repository")),
    });

  before(() => {
    base = realpathSync(mkdtempSync(join(tmpdir(), "unit-baseline-")));
    repo = join(base, "repo");
    unit = join(repo, "tmp", "worktrees", "U1");
    gitDirs[repo] = join(repo, ".git");
    const unitGitDir = join(repo, ".git", "worktrees", "U1");
    gitDirs[unit] = unitGitDir;
    for (const dir of [unit, unitGitDir]) mkdirSync(dir, { recursive: true });
    recordUnitOwner(unit, repo, mockRun());
    mkdirSync(join(unit, "tmp", "state"), { recursive: true });
    writeFileSync(join(unit, UNIT_FORK), `${JSON.stringify({ head: fork })}\n`);
  });
  afterEach(() => {
    for (const root of [repo, unit]) rmSync(join(root, BASELINE), { force: true });
  });
  after(() => rmSync(base, { recursive: true, force: true }));

  it("a unit with no baseline of its own reads its parent's", () => {
    const run = mockRun();
    const text = baselineText(fork, "parent");
    writeBaseline(repo, text);
    assert.equal(unitBaselinePath(unit, run), join(repo, BASELINE));
    const read = readUnitBaseline(unit, run);
    assert.equal(read.path, join(repo, BASELINE));
    assert.equal(read.text, text);
    assert.equal(read.warning, null);
    // The fork comes from unit-fork.json, so HEAD is never read.
    assert.ok(!gitCalls(run).includes("rev-parse HEAD"), gitCalls(run).join("\n"));
  });

  it("the unit's own baseline wins over its parent's", () => {
    const run = mockRun();
    writeBaseline(repo, baselineText(fork, "parent"));
    const own = baselineText(fork, "own");
    writeBaseline(unit, own);
    assert.equal(unitBaselinePath(unit, run), join(unit, BASELINE));
    assert.equal(readUnitBaseline(unit, run).text, own);
  });

  it("a checkout that is not a unit reads its own path, even with no file there", () => {
    const run = mockRun();
    assert.equal(unitBaselinePath(repo, run), join(repo, BASELINE));
    assert.deepEqual(readUnitBaseline(repo, run), { path: join(repo, BASELINE), text: null, warning: null });
  });

  it("warns that the parent checkout reruns a baseline with no head", () => {
    writeBaseline(repo, JSON.stringify({ result: "parent" }));
    assert.equal(readUnitBaseline(unit, mockRun()).warning, "baseline has no head: the parent checkout runs verify -- --baseline --reuse");
  });

  it("takes the fork from unit-fork.json, else from HEAD, else none outside git", () => {
    const run = mockRun();
    assert.equal(forkCommit(unit, run), fork);
    assert.deepEqual(gitCalls(run), []);
    assert.equal(forkCommit(repo, run), head);
    assert.equal(forkCommit(base, run), "");
    assert.deepEqual(gitCalls(run), ["rev-parse HEAD", "rev-parse HEAD"]);
  });
});

// A real temp git repo with a unit worktree made the way `unit-worktree add` makes one: the wiring, and the wait.
describe("unit baseline in a real repository", () => {
  let repo = "";
  let unit = "";
  let fork = "";
  const git = (cwd: string, ...args: string[]): string => {
    const r = realGit(cwd, "-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", ...args);
    assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
    return r.out;
  };

  before(() => {
    repo = realpathSync(mkdtempSync(join(tmpdir(), "unit-baseline-")));
    git(repo, "init", "--quiet", "-b", "main");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "init");
    fork = git(repo, "rev-parse", "HEAD");
    unit = join(repo, "tmp", "worktrees", "U1");
    git(repo, "worktree", "add", "--quiet", "-b", "unit/U1", unit);
    recordUnitOwner(unit, repo);
    mkdirSync(join(unit, "tmp", "state"), { recursive: true });
    writeFileSync(join(unit, UNIT_FORK), `${JSON.stringify({ head: fork })}\n`);
    // The worker's commit: the unit's HEAD is no longer the fork.
    git(unit, "commit", "--quiet", "--allow-empty", "-m", "work");
  });
  afterEach(() => {
    for (const root of [repo, unit]) rmSync(join(root, BASELINE), { force: true });
  });
  after(() => rmSync(repo, { recursive: true, force: true }));

  it("warns when the parent's baseline is not from the fork, and not when it is", () => {
    const other = "0123456789abcdef0123456789abcdef01234567";
    writeBaseline(repo, baselineText(other, "parent"));
    assert.equal(readUnitBaseline(unit).warning, `baseline from ${other.slice(0, 12)}, the unit forked from ${fork.slice(0, 12)}`);
    // Outside a unit nothing changes: no warning.
    assert.equal(readUnitBaseline(repo).warning, null);
    writeBaseline(repo, baselineText(fork, "parent"));
    assert.equal(readUnitBaseline(unit).warning, null);
  });

  // What verify.ts does in a scoped run, in process: the heavy lock shared, then the baseline. The lock is the
  // parent's, busy at the first try as while its baseline runs; the baseline is written before the lock comes free.
  it("a scoped read in the unit waits for the parent's baseline and reads the finished file", async (t) => {
    const text = baselineText(fork, "finished");
    const lock = join(git(repo, "rev-parse", "--absolute-git-dir"), "heavy.lock");
    const errors = t.mock.method(console, "error", () => {});
    const flock = busyFlock(() => writeBaseline(repo, text));
    assert.equal(readUnitBaseline(unit).text, null, "no baseline while the parent's runs");
    await holdHeavyLock(unit, { shared: true, env: {}, sys: flock.sys });
    assert.deepEqual(
      flock.runs.map((run) => flockFlags(run, lock)),
      [["-s", "-n", "-E", "75", lock], ["-s", lock]],
      "the unit takes its parent's lock shared: a try, then a blocking wait",
    );
    assert.deepEqual(errors.mock.calls.map((call) => call.arguments[0]), [`waiting for a build on this lock to finish (${lock})`]);
    assert.deepEqual(flock.exits, [0]);
    assert.equal(readUnitBaseline(unit).text, text);
  });
});
