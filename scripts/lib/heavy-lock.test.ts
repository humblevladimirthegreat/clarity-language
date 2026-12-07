// Runs a short script under scripts/lib/heavy-lock.mjs, never a build. Each test points
// HEAVY_LOCK_PATH and RECALL_LOCK_PATH at temp files, so it never contends with a real build's locks.
// A holder keeps its lock until the test releases it, so the order the tests check never rests on timing.
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, afterEach, before, beforeEach, describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { heavyLockPath, recallLockPath, recordUnitOwner, unitOwner } from "./heavy-lock.mjs";

const MODULE = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "heavy-lock.mjs")).href;
const HAS_FLOCK = !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;

// Takes the heavy lock, or the recall lock when RECALL is set (shared when SHARED is set), logs `<name> start`,
// waits for its stdin to close when argv[3] is `hold` (the test's release()), logs `<name> end`.
const HOLDER = `import { appendFileSync } from "node:fs";
import { holdHeavyLock, holdRecallLock } from ${JSON.stringify(MODULE)};
await (process.env.RECALL ? holdRecallLock : holdHeavyLock)(process.cwd(), { shared: Boolean(process.env.SHARED) });
const [, , name, mode] = process.argv;
appendFileSync(process.env.LOG, name + " start\\n");
if (mode === "hold") await new Promise((r) => process.stdin.on("end", r).resume());
appendFileSync(process.env.LOG, name + " end\\n");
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
function holder(name: string, mode: "hold" | "go", env: Record<string, string> = {}): Holder {
  const child = spawn(process.execPath, [join(dir, "holder.mjs"), name, mode], {
    cwd: dir,
    stdio: ["pipe", "pipe", "pipe"],
    env: {
      ...process.env,
      HEAVY_LOCK_HELD: "",
      HEAVY_LOCK_PATH: join(dir, "heavy.lock"),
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
});

// A throwaway repository in the OS temp directory; the env `{}` keeps a HEAVY_LOCK_PATH set around the test out.
describe("heavy lock path", () => {
  let repo = "";
  const git = (cwd: string, ...args: string[]): string => {
    const run = spawnSync("git", args, { cwd, encoding: "utf8" });
    assert.equal(run.status, 0, `git ${args.join(" ")}: ${run.stderr}`);
    return run.stdout.trim();
  };
  const worktree = (from: string, branch: string, path: string): string => {
    git(from, "worktree", "add", "--quiet", "-b", branch, path);
    return path;
  };

  before(() => {
    repo = realpathSync(mkdtempSync(join(tmpdir(), "heavy-lock-path-")));
    git(repo, "init", "--quiet", "-b", "main");
    git(repo, "-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", "init");
  });
  after(() => rmSync(repo, { recursive: true, force: true }));

  it("gives the main checkout and each run checkout a lock of its own", () => {
    const a = worktree(repo, "run/a", join(repo, "run-a"));
    const b = worktree(repo, "run/b", join(repo, "run-b"));
    assert.equal(heavyLockPath(repo, {}), join(repo, ".git", "heavy.lock"));
    assert.equal(heavyLockPath(a, {}), join(repo, ".git", "worktrees", "run-a", "heavy.lock"));
    assert.equal(heavyLockPath(b, {}), join(repo, ".git", "worktrees", "run-b", "heavy.lock"));
    assert.equal(recallLockPath(repo, {}), join(repo, ".git", "recall.lock"));
    assert.equal(recallLockPath(a, {}), join(repo, ".git", "worktrees", "run-a", "recall.lock"));
  });

  it("a unit worktree shares the lock of the checkout that made it, through a unit made from a unit", () => {
    const run = worktree(repo, "run/c", join(repo, "run-c"));
    const u1 = worktree(run, "unit/run-c.U1", join(repo, "tmp", "worktrees", "run-c.U1"));
    const u2 = worktree(u1, "unit/run-c.U2", join(repo, "tmp", "worktrees", "run-c.U2"));
    const main = worktree(repo, "unit/U1", join(repo, "tmp", "worktrees", "U1"));
    recordUnitOwner(u1, run);
    recordUnitOwner(u2, u1);
    recordUnitOwner(main, repo);
    const runLock = heavyLockPath(run, {});
    assert.equal(unitOwner(run), null);
    assert.deepEqual(unitOwner(u2), { owner: run, lock: runLock });
    assert.equal(heavyLockPath(u1, {}), runLock);
    assert.equal(heavyLockPath(u2, {}), runLock);
    assert.equal(heavyLockPath(main, {}), join(repo, ".git", "heavy.lock"));
    assert.equal(recallLockPath(u2, {}), join(dirname(runLock!), "recall.lock"));
  });
});
