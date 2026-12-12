// Runs a short script under scripts/lib/heavy-lock.mjs, never a build. Each test points
// HEAVY_LOCK_PATH and RECALL_LOCK_PATH at temp files, and its slots and run log into a temp folder
// (beside the lock, or HEAVY_SLOTS_DIR), so it never contends with a real build's locks or slots.
// A holder keeps its lock until the test releases it, so the order the tests check never rests on timing.
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import { git } from "./git-run.ts";
import {
  harnessLockPath,
  harnessRunLine,
  heavyLockPath,
  heavyRunLogPath,
  heavySlotCount,
  heavySlotsDir,
  heldHeavySlots,
  mainCheckoutRoot,
  recallLockPath,
  recordUnitOwner,
  TIMED_OUT,
  unitOwner,
} from "./heavy-lock.mjs";

// test-process: own

const MODULE = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "heavy-lock.mjs")).href;
const HAS_FLOCK = !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;

// Takes the heavy lock, or the recall lock when RECALL is set (shared when SHARED is set), logs `<name> start`,
// waits for its stdin to close when argv[3] is `hold` (the test's release()), logs `<name> end`, and
// exits with EXIT when it is set.
const HOLDER = `import { appendFileSync } from "node:fs";
import { holdHeavyLock, holdRecallLock } from ${JSON.stringify(MODULE)};
await (process.env.RECALL ? holdRecallLock : holdHeavyLock)(process.cwd(), { shared: Boolean(process.env.SHARED) });
const [, , name, mode] = process.argv;
appendFileSync(process.env.LOG, name + " start\\n");
if (mode === "hold") await new Promise((r) => process.stdin.on("end", r).resume());
appendFileSync(process.env.LOG, name + " end\\n");
if (process.env.EXIT) process.exit(Number(process.env.EXIT));
`;

let dir = "";
const logPath = () => join(dir, "log.txt");
const lines = () => (existsSync(logPath()) ? readFileSync(logPath(), "utf8").trim().split("\n") : []);

interface Holder {
  child: ChildProcess;
  /** What the holder has printed so far, stdout and stderr. */
  out: () => string;
  /** Whether the holder has exited. */
  finished: () => boolean;
  /** Lets a `hold` holder end: closes its stdin, which the script under the lock inherits. */
  release: () => void;
  done: Promise<{ code: number | null; out: string }>;
}

/** Every holder a test started, so a failed test leaves none running. */
const started: Holder[] = [];

/**
 * Runs HOLDER as `name`. A `hold` holder keeps its lock until release(), so no assertion depends on
 * how fast a child starts: a test waits for the log line or the waiting line it needs, never a set time.
 */
function holder(name: string, mode: "hold" | "go", env: Record<string, string> = {}, cwd = dir): Holder {
  return spawnHeld([join(dir, "holder.mjs"), name, mode], cwd, env);
}

// Spawned on purpose, once a holder: a lock is taken by re-running the process under flock and exiting with its code,
// so each holder, waiter and killed holder is a real process racing the others for the lock or a slot.
/** Runs `node <args>` in `cwd` with the test's lock env and `env` over it, as a Holder that release() lets end. */
function spawnHeld(args: string[], cwd: string, env: Record<string, string>): Holder {
  const child = spawn(process.execPath, args, {
    cwd,
    stdio: ["pipe", "pipe", "pipe"],
    env: {
      ...process.env,
      HEAVY_LOCK_HELD: "",
      HEAVY_CHECKOUT_HELD: "",
      HEAVY_LOCK_PATH: join(dir, "heavy.lock"),
      HEAVY_SLOTS: "",
      HEAVY_SLOTS_DIR: "",
      HEAVY_RUN_LOG: "",
      HEAVY_SLOT_POLL_MS: "50",
      RECALL_LOCK_HELD: "",
      RECALL_LOCK_PATH: join(dir, "recall.lock"),
      LOG: logPath(),
      ...env,
    },
  });
  let out = "";
  let finished = false;
  child.stdout?.on("data", (d) => (out += d));
  child.stderr?.on("data", (d) => (out += d));
  child.stdin?.on("error", () => {}); // a killed holder's pipe
  const done = new Promise<{ code: number | null; out: string }>((resolve) =>
    child.on("close", (code) => {
      finished = true;
      resolve({ code, out });
    }),
  );
  const held: Holder = { child, out: () => out, finished: () => finished, release: () => child.stdin?.end(), done };
  started.push(held);
  return held;
}

async function until(test: () => boolean, ms = 20_000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error(`timed out; log: ${lines().join(" | ")}`);
    await new Promise((r) => setTimeout(r, 25));
  }
}

/** Until `h` has printed its waiting line, or has exited (when it never waited, so the test fails at once on its log). */
const waiting = (h: Holder) => () => /waiting/.test(h.out()) || h.finished();

describe("heavy lock", { skip: HAS_FLOCK ? false : "no flock on this system" }, () => {
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "heavy-lock-"));
    writeFileSync(join(dir, "holder.mjs"), HOLDER);
  });
  beforeEach(() => rmSync(logPath(), { force: true }));
  afterEach(async () => {
    const left = started.splice(0);
    for (const h of left) {
      h.release();
      if (!h.finished()) h.child.kill("SIGTERM");
    }
    await Promise.all(left.map((h) => h.done));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  it("a second holder waits for the first, then runs", async () => {
    const a = holder("a", "hold");
    await until(() => lines().includes("a start"));
    const b = holder("b", "go");
    await until(waiting(b));
    a.release();
    const [ra, rb] = await Promise.all([a.done, b.done]);
    assert.equal(ra.code, 0);
    assert.equal(rb.code, 0);
    assert.deepEqual(lines(), ["a start", "a end", "b start", "b end"]);
    assert.match(rb.out, /^waiting for a build or checks on this lock to finish \(.*heavy\.lock\)$/m);
    assert.doesNotMatch(ra.out, /waiting/);
  });

  it("two shared holders run side by side", async () => {
    const a = holder("a", "hold", { SHARED: "1" });
    await until(() => lines().includes("a start"));
    const b = holder("b", "go", { SHARED: "1" });
    await until(b.finished);
    const rb = await b.done;
    assert.equal(rb.code, 0);
    assert.deepEqual(lines(), ["a start", "b start", "b end"]);
    assert.doesNotMatch(rb.out, /waiting/);
    a.release();
    await a.done;
  });

  it("a heavy run waits for a shared holder, and a shared holder waits for a heavy run", async () => {
    const check = holder("check", "hold", { SHARED: "1" });
    await until(() => lines().includes("check start"));
    const build = holder("build", "hold");
    await until(waiting(build));
    check.release();
    await until(() => lines().includes("build start"));
    const late = holder("late", "go", { SHARED: "1" });
    await until(waiting(late));
    build.release();
    const [, rb, rl] = await Promise.all([check.done, build.done, late.done]);
    assert.deepEqual(lines(), ["check start", "check end", "build start", "build end", "late start", "late end"]);
    assert.match(rb.out, /^waiting for a build or checks on this lock to finish/m);
    assert.match(rl.out, /^waiting for a build on this lock to finish/m);
  });

  it("HEAVY_LOCK_HELD=1 takes no lock", async () => {
    const a = holder("a", "hold");
    await until(() => lines().includes("a start"));
    const b = holder("b", "go", { HEAVY_LOCK_HELD: "1" });
    await until(b.finished);
    const rb = await b.done;
    assert.equal(rb.code, 0);
    assert.deepEqual(lines(), ["a start", "b start", "b end"]);
    assert.doesNotMatch(rb.out, /waiting/);
    a.release();
    await a.done;
  });

  it("a killed holder frees the lock and stops the script under it", async () => {
    const a = holder("a", "hold");
    await until(() => lines().includes("a start"));
    a.child.kill("SIGTERM");
    const ra = await a.done;
    assert.notEqual(ra.code, 0);
    const start = Date.now();
    const rb = await holder("b", "go").done;
    assert.equal(rb.code, 0);
    assert.ok(Date.now() - start < 5000, "the second holder got the lock at once");
    assert.deepEqual(lines(), ["a start", "b start", "b end"]);
  });

  it("the recall lock: an exclusive holder makes a second taker wait", async () => {
    const a = holder("a", "hold", { RECALL: "1" });
    await until(() => lines().includes("a start"));
    const b = holder("b", "go", { RECALL: "1", SHARED: "1" });
    await until(waiting(b));
    a.release();
    const [ra, rb] = await Promise.all([a.done, b.done]);
    assert.equal(ra.code, 0);
    assert.equal(rb.code, 0);
    assert.deepEqual(lines(), ["a start", "a end", "b start", "b end"]);
    assert.match(rb.out, /^waiting for a recall check on this lock to finish \(.*recall\.lock\)$/m);
  });

  it("the recall lock: a heavy holder does not make a recall taker wait", async () => {
    const a = holder("a", "hold");
    await until(() => lines().includes("a start"));
    const b = holder("b", "go", { RECALL: "1" });
    await until(b.finished);
    const rb = await b.done;
    assert.equal(rb.code, 0);
    assert.deepEqual(lines(), ["a start", "b start", "b end"]);
    assert.doesNotMatch(rb.out, /waiting/);
    a.release();
    await a.done;
  });

  it("a script that exits 75 (flock's busy code) under a free lock runs once, and its caller exits 75", async () => {
    const a = holder("a", "go", { RECALL: "1", EXIT: "75" });
    await until(a.finished, 10_000);
    const ra = await a.done;
    assert.equal(ra.code, 75);
    assert.deepEqual(lines(), ["a start", "a end"]);
    assert.doesNotMatch(ra.out, /waiting/);
  });

  it("outside git, with no HEAVY_LOCK_PATH, runs unlocked", async () => {
    const a = holder("a", "hold");
    await until(() => lines().includes("a start"));
    const b = holder("b", "go", { HEAVY_LOCK_PATH: "", GIT_CEILING_DIRECTORIES: dirname(dir) });
    await until(b.finished);
    const rb = await b.done;
    assert.equal(rb.code, 0);
    assert.deepEqual(lines(), ["a start", "b start", "b end"]);
    a.release();
    await a.done;
  });

  // Machine slots: each simulated checkout has a lock file of its own, and they share one temp slots directory.
  let slotsDir = "";
  /** The env of a heavy run in checkout `name`, sharing slotsDir with `slots` slots. */
  const checkout = (name: string, slots = 2): Record<string, string> => ({
    HEAVY_LOCK_PATH: join(dir, `${name}.lock`),
    HEAVY_SLOTS_DIR: slotsDir,
    HEAVY_SLOTS: String(slots),
  });
  /** The heavy-run log's lines, in slotsDir since HEAVY_SLOTS_DIR is set. */
  const runLog = (): { command: string; waitedMs: number; slotsHeld: number; slots: number; exit: number; timedOut?: boolean }[] => {
    const file = join(slotsDir, "heavy-runs.jsonl");
    return existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").map((line) => JSON.parse(line)) : [];
  };
  const held = (slots = 2) => heldHeavySlots(dir, { HEAVY_SLOTS_DIR: slotsDir, HEAVY_SLOTS: String(slots) });

  describe("machine slots", () => {
    beforeEach(() => {
      slotsDir = mkdtempSync(join(dir, "slots-"));
    });

    it("two checkouts' heavy runs share two slots; a third takes the slot that frees first", async () => {
      assert.equal(held(), 0);
      const a = holder("a", "hold", checkout("a"));
      await until(() => lines().includes("a start"));
      assert.equal(held(), 1);
      const b = holder("b", "hold", checkout("b"));
      await until(() => lines().includes("b start"));
      assert.equal(held(), 2);
      const c = holder("c", "go", checkout("c"));
      await until(waiting(c));
      assert.match(c.out(), /^waiting for a heavy-build slot \(2 of 2 in use, .*slots-.*\): slot 0 held by .* \(holder\.mjs a hold\), running \d+s; slot 1 held by .* \(holder\.mjs b hold\), running \d+s$/m);
      b.release();
      const rc = await c.done;
      assert.equal(rc.code, 0);
      assert.deepEqual(lines(), ["a start", "b start", "b end", "c start", "c end"]);
      const run = runLog().find((r) => r.command === "holder.mjs c go");
      assert.ok(run, `no log line for c: ${JSON.stringify(runLog())}`);
      assert.ok(run.waitedMs > 0, `waitedMs ${run.waitedMs}`);
      assert.equal(run.slotsHeld, 2);
      assert.equal(run.slots, 2);
      assert.equal(run.exit, 0);
      a.release();
      await a.done;
      assert.equal(held(), 0);
    });

    it("with one slot, two checkouts' heavy runs go one at a time", async () => {
      const a = holder("a", "hold", checkout("a", 1));
      await until(() => lines().includes("a start"));
      const b = holder("b", "go", checkout("b", 1));
      await until(waiting(b));
      a.release();
      const [ra, rb] = await Promise.all([a.done, b.done]);
      assert.equal(ra.code, 0);
      assert.equal(rb.code, 0);
      assert.deepEqual(lines(), ["a start", "a end", "b start", "b end"]);
      assert.match(rb.out, /^waiting for a heavy-build slot \(1 of 1 in use, /m);
    });

    it("a script that exits 75 (flock's busy code) under a free slot runs once, and its caller exits 75", async () => {
      const a = holder("a", "go", { ...checkout("a", 1), EXIT: "75" });
      await until(a.finished, 10_000);
      const ra = await a.done;
      assert.equal(ra.code, 75);
      assert.deepEqual(lines(), ["a start", "a end"]);
      assert.doesNotMatch(ra.out, /waiting/);
      const run = runLog().find((r) => r.command === "holder.mjs a go");
      assert.equal(run?.exit, 75);
      assert.equal(held(1), 0);
    });

    it("a heavy run past HEAVY_RUN_TIMEOUT_MS is stopped, exits 124 and frees its slot for the run waiting on it", async () => {
      const cap = { HEAVY_RUN_TIMEOUT_MS: "500", HEAVY_RUN_KILL_GRACE_MS: "200" };
      const a = holder("a", "hold", { ...checkout("a", 1), ...cap });
      await until(() => lines().includes("a start"));
      const b = holder("b", "go", { ...checkout("b", 1), ...cap });
      await until(waiting(b));
      const ra = await a.done;
      assert.equal(ra.code, TIMED_OUT, ra.out);
      assert.match(ra.out, /heavy run passed its 1s cap \(HEAVY_RUN_TIMEOUT_MS\): stopping holder\.mjs a hold in .* to free slot 0/);
      const rb = await b.done;
      assert.equal(rb.code, 0, rb.out);
      assert.deepEqual(lines(), ["a start", "b start", "b end"]);
      assert.deepEqual(
        runLog().map((r) => [r.command, r.exit, r.timedOut ?? false]),
        [
          ["holder.mjs a hold", TIMED_OUT, true],
          ["holder.mjs b go", 0, false],
        ],
      );
      assert.equal(held(1), 0);
      assert.ok(!existsSync(join(slotsDir, "0.holder.json")), "the holder file goes with its run");
    });

    it("HEAVY_RUN_TIMEOUT_MS=0 sets no cap", async () => {
      const a = holder("a", "hold", { ...checkout("a", 1), HEAVY_RUN_TIMEOUT_MS: "0" });
      await until(() => lines().includes("a start"));
      await new Promise((r) => setTimeout(r, 300));
      assert.ok(!a.finished());
      a.release();
      assert.equal((await a.done).code, 0);
    });

    it("a scoped check runs while every slot is held", async () => {
      const a = holder("a", "hold", checkout("a"));
      await until(() => lines().includes("a start"));
      const b = holder("b", "hold", checkout("b"));
      await until(() => lines().includes("b start"));
      const check = holder("check", "go", { ...checkout("c"), SHARED: "1" });
      const rc = await check.done;
      assert.equal(rc.code, 0);
      assert.doesNotMatch(rc.out, /waiting/);
      assert.deepEqual(lines(), ["a start", "b start", "check start", "check end"]);
      assert.equal(held(), 2);
    });

    it("HEAVY_LOCK_HELD=1 takes no slot", async () => {
      const x = holder("x", "hold", { ...checkout("x", 1), HEAVY_LOCK_HELD: "1" });
      await until(() => lines().includes("x start"));
      assert.equal(held(1), 0);
      const y = holder("y", "go", checkout("y", 1));
      const ry = await y.done;
      assert.equal(ry.code, 0);
      assert.doesNotMatch(ry.out, /waiting/);
      assert.deepEqual(lines(), ["x start", "y start", "y end"]);
      x.release();
      await x.done;
    });
  });

  // scripts/npm-ci.mjs in a temp git checkout that holds a copy of it and of heavy-lock.mjs, the way
  // the runner runs it while node_modules is gone, with a fake `npm` first on PATH: it appends
  // `npm start` / `npm end` to the log, records its args and npm_config_allow_scripts in npm.txt,
  // holds until release() when NPM_HOLD=1, and exits with NPM_EXIT.
  describe("npm ci", () => {
    const SCRIPTS = join(dirname(fileURLToPath(import.meta.url)), "..");
    const FAKE_NPM = `#!/bin/sh
echo "npm start" >> "$LOG"
printf '%s\\n' "$*" "allow_scripts=\${npm_config_allow_scripts-unset}" > "$NPM_RECORD"
if [ "$NPM_HOLD" = 1 ]; then cat > /dev/null; fi
echo "npm end" >> "$LOG"
exit "\${NPM_EXIT:-0}"
`;
    let repo = "";
    let bin = "";
    const record = () => join(dir, "npm.txt");
    /** The env of a run in the temp checkout: its own git lock, slotsDir with two slots, the fake npm first on PATH. */
    const env = (more: Record<string, string> = {}): Record<string, string> => ({
      HEAVY_LOCK_PATH: "",
      HEAVY_SLOTS_DIR: slotsDir,
      HEAVY_SLOTS: "2",
      PATH: `${bin}:${process.env["PATH"]}`,
      NPM_RECORD: record(),
      npm_config_allow_scripts: "false",
      ...more,
    });
    const npmCi = (more: Record<string, string> = {}) => spawnHeld([join(repo, "scripts", "npm-ci.mjs")], repo, env(more));

    before(() => {
      repo = join(dir, "ci-checkout");
      mkdirSync(join(repo, "scripts", "lib"), { recursive: true });
      copyFileSync(join(SCRIPTS, "npm-ci.mjs"), join(repo, "scripts", "npm-ci.mjs"));
      for (const lib of ["heavy-lock.mjs", "git-run.ts"]) copyFileSync(join(SCRIPTS, "lib", lib), join(repo, "scripts", "lib", lib));
      const init = git(repo, "init", "--quiet", "-b", "main");
      assert.ok(init.ok, init.out);
      bin = join(dir, "fake-bin");
      mkdirSync(bin, { recursive: true });
      writeFileSync(join(bin, "npm"), FAKE_NPM);
      chmodSync(join(bin, "npm"), 0o755);
    });
    beforeEach(() => {
      slotsDir = mkdtempSync(join(dir, "slots-"));
      rmSync(record(), { force: true });
    });

    it("holds the checkout's lock and a slot, runs npm ci without npm_config_allow_scripts, and logs the run", async () => {
      const ci = npmCi({ NPM_HOLD: "1" });
      await until(() => lines().includes("npm start"));
      assert.equal(held(), 1);
      const second = holder("second", "go", { HEAVY_LOCK_PATH: "", HEAVY_SLOTS_DIR: slotsDir, HEAVY_SLOTS: "2" }, repo);
      await until(waiting(second));
      assert.match(second.out(), /^waiting for a build or checks on this lock to finish \(.*ci-checkout\/\.git\/heavy\.lock\)$/m);
      ci.release();
      const [rc, rs] = await Promise.all([ci.done, second.done]);
      assert.equal(rc.code, 0, rc.out);
      assert.equal(rs.code, 0, rs.out);
      assert.deepEqual(lines(), ["npm start", "npm end", "second start", "second end"]);
      assert.deepEqual(readFileSync(record(), "utf8").trim().split("\n"), ["ci", "allow_scripts=unset"]);
      const [run, ...more] = runLog().filter((r) => r.command === "scripts/npm-ci.mjs");
      assert.ok(run && more.length === 0, `not one npm-ci line: ${JSON.stringify(runLog())}`);
      assert.equal(run.exit, 0);
      assert.equal(run.slots, 2);
      assert.equal(held(), 0);
    });

    it("exits with npm's exit code", async () => {
      const rc = await npmCi({ NPM_EXIT: "3" }).done;
      assert.equal(rc.code, 3, rc.out);
      assert.deepEqual(lines(), ["npm start", "npm end"]);
      assert.equal(runLog().find((r) => r.command === "scripts/npm-ci.mjs")?.exit, 3);
    });
  });
});

// A real repository for the wiring: the default runner, a main checkout and one run worktree. The env `{}`
// keeps a HEAVY_LOCK_PATH set around the test out.
describe("heavy lock path in a real repository", () => {
  let repo = "";
  const run = (cwd: string, ...args: string[]): void => {
    const r = git(cwd, ...args);
    assert.ok(r.ok, `git ${args.join(" ")}: ${r.out}`);
  };

  before(() => {
    repo = realpathSync(mkdtempSync(join(tmpdir(), "heavy-lock-path-")));
    run(repo, "init", "--quiet", "-b", "main");
    run(repo, "-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", "init");
  });
  after(() => rmSync(repo, { recursive: true, force: true }));

  it("gives the main checkout and a run checkout each a lock of its own, and both the main checkout's slots and run log", () => {
    const a = join(repo, "run-a");
    run(repo, "worktree", "add", "--quiet", "-b", "run/a", a);
    assert.equal(heavyLockPath(repo, {}), join(repo, ".git", "heavy.lock"));
    assert.equal(heavyLockPath(a, {}), join(repo, ".git", "worktrees", "run-a", "heavy.lock"));
    assert.equal(recallLockPath(a, {}), join(repo, ".git", "worktrees", "run-a", "recall.lock"));
    assert.equal(harnessLockPath(a, "sweep", {}), join(repo, ".git", "worktrees", "run-a", "sweep.lock"));
    assert.equal(unitOwner(a), null);
    for (const root of [repo, a]) {
      assert.equal(mainCheckoutRoot(root), repo);
      assert.equal(heavySlotsDir(root, {}), join(repo, ".git", "heavy-slots"));
      assert.equal(heavyRunLogPath(root, {}), join(repo, "tmp", "state", "heavy-runs.jsonl"));
    }
  });
});

// A mocked git over a temp folder: each checkout's git directory is a real folder, so a unit owner record can be
// written and read, and `rev-parse` answers from the table `gitDirs`.
describe("heavy lock path", () => {
  let base = "";
  let common = "";
  const gitDirs: Record<string, string> = {};
  /** A checkout `name` in `base`, its git directory `common/worktrees/<name>` (or `common` for `main`). */
  const checkout = (name: string): string => {
    const root = join(base, name);
    const gitDir = name === "main" ? common : join(common, "worktrees", name);
    mkdirSync(root, { recursive: true });
    mkdirSync(gitDir, { recursive: true });
    gitDirs[root] = gitDir;
    return root;
  };
  const notGit = gitFail("fatal: not a git repository (or any of the parent directories): .git");
  const mockRun = () =>
    mockGit({
      "rev-parse --absolute-git-dir": (_args, cwd) => gitDirs[cwd] ?? notGit,
      "rev-parse --path-format=absolute --git-common-dir": (_args, cwd) => (gitDirs[cwd] ? common : notGit),
    });

  before(() => {
    base = mkdtempSync(join(tmpdir(), "heavy-lock-path-"));
    common = join(base, "main", ".git");
  });
  after(() => rmSync(base, { recursive: true, force: true }));

  it("a unit worktree shares the lock of the checkout that made it, through a unit made from a unit", () => {
    const run = mockRun();
    const main = checkout("main");
    const from = checkout("run-c");
    const u1 = checkout("run-c.U1");
    const u2 = checkout("run-c.U2");
    const mainUnit = checkout("U1");
    recordUnitOwner(u1, from, run);
    recordUnitOwner(u2, u1, run);
    recordUnitOwner(mainUnit, main, run);
    const runLock = heavyLockPath(from, {}, run);
    assert.equal(runLock, join(common, "worktrees", "run-c", "heavy.lock"));
    assert.equal(unitOwner(from, run), null);
    assert.deepEqual(unitOwner(u2, run), { owner: from, lock: runLock });
    assert.equal(heavyLockPath(u1, {}, run), runLock);
    assert.equal(heavyLockPath(u2, {}, run), runLock);
    assert.equal(heavyLockPath(mainUnit, {}, run), join(common, "heavy.lock"));
    assert.equal(recallLockPath(u2, {}, run), join(dirname(runLock!), "recall.lock"));
    assert.equal(recallLockPath(main, {}, run), join(common, "recall.lock"));
    // The harness lock is the checkout's own, never its owner's.
    assert.equal(harnessLockPath(u2, "engine-diff", {}, run), join(common, "worktrees", "run-c.U2", "engine-diff.lock"));
    assert.equal(harnessLockPath(main, "engine-diff", {}, run), join(common, "engine-diff.lock"));
    assert.equal(harnessLockPath(u2, "sweep", { HARNESS_LOCK_DIR: "/x" }, run), "/x/sweep.lock");
    assert.ok(gitCalls(run).every((c) => c === "rev-parse --absolute-git-dir"), gitCalls(run).join("\n"));
  });

  it("throws on a unit owner record it cannot read, rather than giving the unit a lock of its own", () => {
    const run = mockRun();
    const unit = checkout("unit-bad");
    const file = join(common, "worktrees", "unit-bad", "unit-owner.json");
    writeFileSync(file, "{ cut off");
    assert.throws(() => heavyLockPath(unit, {}, run), /unit owner record .* cannot be read/);
    writeFileSync(file, `${JSON.stringify({ owner: base })}\n`);
    assert.throws(() => unitOwner(unit, run), /has no string owner and lock/);
  });

  it("gives a unit the main checkout, its slots folder and run log, unless the env names them", () => {
    const run = mockRun();
    const unit = checkout("run-d.U1");
    const main = dirname(common);
    assert.equal(mainCheckoutRoot(unit, run), main);
    assert.equal(heavySlotsDir(unit, {}, run), join(common, "heavy-slots"));
    assert.equal(heavyRunLogPath(unit, {}, run), join(main, "tmp", "state", "heavy-runs.jsonl"));
    assert.deepEqual(gitCalls(run), Array(3).fill("rev-parse --path-format=absolute --git-common-dir"));
    assert.equal(heavySlotsDir(unit, { HEAVY_LOCK_PATH: "/x/heavy.lock" }, run), "/x/heavy-slots");
    assert.equal(heavyRunLogPath(unit, { HEAVY_LOCK_PATH: "/x/heavy.lock" }, run), "/x/heavy-slots/heavy-runs.jsonl");
    assert.equal(heavyRunLogPath(unit, { HEAVY_SLOTS_DIR: "/y", HEAVY_LOCK_PATH: "/x/heavy.lock" }, run), "/y/heavy-runs.jsonl");
    assert.equal(heavyRunLogPath(unit, { HEAVY_RUN_LOG: "/z.jsonl" }, run), "/z.jsonl");
    assert.equal(gitCalls(run).length, 3);
  });

  it("gives no lock, main checkout, slots folder or run log outside git, and records no unit there", () => {
    const run = mockRun();
    const outside = join(base, "outside");
    mkdirSync(outside, { recursive: true });
    const unit = checkout("unit-out");
    assert.equal(heavyLockPath(outside, {}, run), null);
    assert.equal(recallLockPath(outside, {}, run), null);
    assert.equal(harnessLockPath(outside, "sweep", {}, run), null);
    assert.equal(mainCheckoutRoot(outside, run), null);
    assert.equal(heavySlotsDir(outside, {}, run), null);
    assert.equal(heavyRunLogPath(outside, {}, run), null);
    assert.throws(() => recordUnitOwner(outside, unit, run), /is not a git checkout/);
    assert.throws(() => recordUnitOwner(unit, outside, run), /is not a git checkout/);
    assert.equal(heavyLockPath(join(base, "missing"), {}, run), null);
  });

  it("reads HEAVY_SLOTS as a whole number of at least 1, else 1", () => {
    assert.equal(heavySlotCount({}), 1);
    assert.equal(heavySlotCount({ HEAVY_SLOTS: "3" }), 3);
    assert.equal(heavySlotCount({ HEAVY_SLOTS: "2" }), 2);
    for (const bad of ["0", "-1", "1.5", "two", ""]) assert.equal(heavySlotCount({ HEAVY_SLOTS: bad }), 1, bad);
  });
});

describe("harness run file", () => {
  let dir = "";
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "harness-run-"));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  // Spawned on purpose, once a test: recordHarnessRun writes the run file on the process's exit, which only a process
  // of its own can show.
  /** Runs `body` after recordHarnessRun(<run file>, ["--diff"]) in a plain node process; returns its stdout and the run file. */
  const recorded = (body: string) => {
    const file = join(dir, "run.json");
    rmSync(file, { force: true });
    const script = `import { recordHarnessRun } from ${JSON.stringify(MODULE)};\nrecordHarnessRun(process.env.RUN, ["--diff"]);\n${body}\n`;
    const run = spawnSync(process.execPath, ["--input-type=module", "-e", script], { env: { ...process.env, RUN: file }, encoding: "utf8" });
    return { stdout: run.stdout, status: run.status, file, record: JSON.parse(readFileSync(file, "utf8")) };
  };

  it("records the exit code and the last line printed, and leaves stdout as it was", () => {
    const run = recorded(`console.log("first");\nprocess.stdout.write("second\\n\\n");\nprocess.exit(3);`);
    assert.equal(run.status, 3);
    assert.equal(run.stdout, "first\nsecond\n\n");
    assert.deepEqual(run.record.args, ["--diff"]);
    assert.equal(run.record.code, 3);
    assert.equal(run.record.last, "second");
    assert.match(harnessRunLine("engine-diff", run.file), /^engine-diff exit 3 \(--diff, ended \d{4}-.*Z\): second$/);
  });

  it("records a thrown error's exit, and a missing file as no run", () => {
    const run = recorded(`console.log("before");\nthrow new Error("boom");`);
    assert.equal(run.status, 1);
    assert.equal(run.record.code, 1);
    assert.equal(run.record.last, "before");
    assert.equal(harnessRunLine("sweep", join(dir, "none.json")), "sweep: no run recorded");
  });
});
