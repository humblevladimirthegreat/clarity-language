// Runs on a mocked git over a temp folder, and on a temp git repo with a unit worktree made the way
// `unit-worktree add` makes one (git worktree add, recordUnitOwner, unit-fork.json), never on this checkout. The wait test points
// HEAVY_LOCK_PATH and HEAVY_SLOTS_DIR at a temp folder, so it never holds a real heavy lock; every
// child it starts has a time limit, so a wait that never ends fails the test instead of hanging it.
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, afterEach, before, describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git as realGit } from "./git-run.ts";
import { recordUnitOwner } from "./heavy-lock.mjs";
import { forkCommit, readUnitBaseline, unitBaselinePath } from "./unit-baseline.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const HEAVY_LOCK = pathToFileURL(join(HERE, "heavy-lock.mjs")).href;
const UNIT_BASELINE = pathToFileURL(join(HERE, "unit-baseline.ts")).href;
const HAS_FLOCK = !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;
const BASELINE = join("tmp", "state", "verify-baseline.json");
const UNIT_FORK = join("tmp", "state", "unit-fork.json");

// Takes the heavy lock exclusive (as a running baseline does), prints `held`, and when its stdin
// closes writes argv[3] to the file argv[2] before it lets the lock go.
const HOLDER = `import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { holdHeavyLock } from ${JSON.stringify(HEAVY_LOCK)};
await holdHeavyLock(process.cwd());
console.log("held");
await new Promise((r) => process.stdin.on("end", r).resume());
mkdirSync(dirname(process.argv[2]), { recursive: true });
writeFileSync(process.argv[2], process.argv[3]);
`;

// What verify.ts does in a scoped run: the heavy lock shared, then the baseline.
const PROBE = `import { holdHeavyLock } from ${JSON.stringify(HEAVY_LOCK)};
import { readUnitBaseline } from ${JSON.stringify(UNIT_BASELINE)};
await holdHeavyLock(process.cwd(), { shared: true });
console.log(readUnitBaseline(process.cwd()).text ?? "no baseline");
`;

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

  describe("while the parent's baseline runs", { skip: HAS_FLOCK ? false : "no flock on this system" }, () => {
    let dir = "";
    const started: ChildProcess[] = [];
    /** Runs `node <args>` in `cwd` on the temp lock and slots, killed after 60 s. */
    const run = (args: string[], cwd: string) => {
      const child = spawn(process.execPath, args, {
        cwd,
        stdio: ["pipe", "pipe", "pipe"],
        timeout: 60_000,
        env: {
          ...process.env,
          HEAVY_LOCK_HELD: "",
          HEAVY_CHECKOUT_HELD: "",
          HEAVY_LOCK_PATH: join(dir, "heavy.lock"),
          HEAVY_SLOTS: "",
          HEAVY_SLOTS_DIR: join(dir, "slots"),
          HEAVY_RUN_LOG: "",
          HEAVY_SLOT_POLL_MS: "50",
        },
      });
      started.push(child);
      let out = "";
      let err = "";
      let finished = false;
      child.stdout?.on("data", (d) => (out += d));
      child.stderr?.on("data", (d) => (err += d));
      child.stdin?.on("error", () => {}); // a killed child's pipe
      const done = new Promise<number | null>((resolve) =>
        child.on("close", (code) => {
          finished = true;
          resolve(code);
        }),
      );
      return { out: () => out, err: () => err, finished: () => finished, release: () => child.stdin?.end(), done };
    };
    const until = async (test: () => boolean, what: string): Promise<void> => {
      const end = Date.now() + 30_000;
      while (!test()) {
        if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
        await new Promise((r) => setTimeout(r, 25));
      }
    };

    before(() => {
      dir = mkdtempSync(join(tmpdir(), "unit-baseline-lock-"));
      writeFileSync(join(dir, "holder.mjs"), HOLDER);
      writeFileSync(join(dir, "probe.mjs"), PROBE);
    });
    afterEach(async () => {
      const left = started.splice(0);
      for (const child of left) {
        child.stdin?.end();
        if (child.exitCode === null && child.signalCode === null) child.kill("SIGTERM");
      }
    });
    after(() => rmSync(dir, { recursive: true, force: true }));

    it("a scoped read in the unit waits for the parent's baseline and reads the finished file", async () => {
      const text = baselineText(fork, "finished");
      const holder = run([join(dir, "holder.mjs"), join(repo, BASELINE), text], repo);
      await until(() => holder.out().includes("held") || holder.finished(), "the holder");
      assert.match(holder.out(), /held/, holder.err());
      const probe = run(["--import", import.meta.resolve("tsx"), join(dir, "probe.mjs")], unit);
      await until(() => /waiting/.test(probe.err()) || probe.finished(), "the probe to wait");
      assert.equal(probe.out(), "", "the probe read before the baseline ended");
      assert.equal(probe.finished(), false);
      holder.release();
      assert.equal(await holder.done, 0);
      assert.equal(await probe.done, 0, probe.err());
      assert.equal(probe.out(), text + "\n");
    });
  });
});
