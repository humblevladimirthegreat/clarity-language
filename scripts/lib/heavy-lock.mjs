// One heavy run at a time per orchestrator: `build.mjs` and a full `npm test` call holdHeavyLock()
// before their first job. A scoped check (`verify --changed` or `--since`) takes the same lock
// shared: any number of scoped checks run together, but a heavy run waits for them to finish, and
// they wait for it, so a full run's four test shards never share the machine's memory with a check.
// The lock is `heavy.lock` in the orchestrator checkout's own git directory: `.git/` for the main
// checkout, `.git/worktrees/<name>/` for a run checkout. So a proposal run in its own checkout
// never waits on another run's build; several runs at once happen only on a machine with the
// memory for them. A unit worktree shares the lock of the checkout that made it: `unit-worktree add`
// writes UNIT_OWNER_FILE into the unit's git directory (recordUnitOwner).
// It re-runs the calling script under `flock` on that file. The first try is `flock -n -E 75`;
// when another holder has the lock it prints one waiting line and runs under a blocking `flock`.
// The re-run script, and every job it spawns, inherits the lock's file descriptor, so the lock
// lasts as long as the process that owns the jobs. The re-run gets HEAVY_LOCK_HELD=1, and a process
// that sees it takes no lock (the build's own `npm test`, a scoped check's lints and tests).
// Without `flock` (macOS) or outside git, the script runs unlocked. HEAVY_LOCK_PATH names another
// lock file (tests use a temp file, so they never contend with a real build).
// A second lock, `recall.lock` beside `heavy.lock` (holdRecallLock), keeps the English-helper recall
// check apart from what changes its inputs: `english-helper-recall --check` and `--write-baseline`
// take it exclusive, `unit-worktree merge` and `english-helper-recall --wait` take it shared. A heavy
// run never waits on it. Its re-run gets RECALL_LOCK_HELD=1; RECALL_LOCK_PATH names another file.
import { spawn, spawnSync } from "node:child_process";
import { closeSync, existsSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/** flock's exit code when `-n` finds the lock taken; explicit, since plain `flock -n` exits 1, like a failed build. */
const BUSY = 75;
const SIGNALS = { SIGINT: 2, SIGTERM: 15, SIGHUP: 1 };
const LOCK_FILE = "heavy.lock";
const RECALL_LOCK_FILE = "recall.lock";
/** In a unit worktree's git directory: `{ owner, lock }`, the checkout that made the unit and the lock it shares. */
export const UNIT_OWNER_FILE = "unit-owner.json";

/** `git rev-parse <args>` in `root`, or null. Drops the variables that would point git at another repository. */
function gitPath(root, args) {
  if (!existsSync(root)) return null;
  const env = { ...process.env };
  for (const name of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR"]) delete env[name];
  const git = spawnSync("git", ["rev-parse", ...args], { cwd: root, encoding: "utf8", env });
  return git.status === 0 && git.stdout.trim() ? git.stdout.trim() : null;
}

/** The record `unit-worktree add` left in the unit worktree at `root`, or null (not a unit worktree, or unreadable). */
export function unitOwner(root) {
  const gitDir = gitPath(root, ["--absolute-git-dir"]);
  const file = gitDir && join(gitDir, UNIT_OWNER_FILE);
  if (!file || !existsSync(file)) return null;
  try {
    const record = JSON.parse(readFileSync(file, "utf8"));
    return typeof record.owner === "string" && typeof record.lock === "string" ? record : null;
  } catch {
    return null;
  }
}

/**
 * Record in the new unit worktree at `unit` that it belongs to the checkout at `from`: the checkout
 * `from` belongs to (itself, or its own owner when it is a unit), and that checkout's lock.
 */
export function recordUnitOwner(unit, from) {
  const gitDir = gitPath(unit, ["--absolute-git-dir"]);
  if (!gitDir) throw new Error(`${unit} is not a git checkout`);
  const record = unitOwner(from) ?? { owner: resolve(from), lock: heavyLockPath(from, {}) };
  if (!record.lock) throw new Error(`${from} is not a git checkout`);
  writeFileSync(join(gitDir, UNIT_OWNER_FILE), `${JSON.stringify(record, null, 2)}\n`);
}

/** The lock file for the checkout at `root`, or null outside git. HEAVY_LOCK_PATH overrides it. */
export function heavyLockPath(root, env = process.env) {
  if (env.HEAVY_LOCK_PATH) return env.HEAVY_LOCK_PATH;
  const owner = unitOwner(root);
  if (owner) return owner.lock;
  const gitDir = gitPath(root, ["--absolute-git-dir"]);
  return gitDir && join(gitDir, LOCK_FILE);
}

/** The recall lock for the checkout at `root`: `recall.lock` beside its heavy lock, or null outside git. RECALL_LOCK_PATH overrides it. */
export function recallLockPath(root, env = process.env) {
  if (env.RECALL_LOCK_PATH) return env.RECALL_LOCK_PATH;
  const heavy = heavyLockPath(root, {});
  return heavy && join(dirname(heavy), RECALL_LOCK_FILE);
}

function hasFlock() {
  return !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;
}

/**
 * Runs `flock <flags> <lock> <command…>` in its own process group, so a SIGINT or SIGTERM sent to
 * this process reaches the script under the lock and its jobs, not only flock. Resolves to the exit code.
 */
function runFlock(flags, lock, command, env) {
  return new Promise((resolve) => {
    const child = spawn("flock", [...flags, lock, ...command], { stdio: "inherit", env, detached: true });
    const forward = (signal) => {
      try {
        process.kill(-child.pid, signal);
      } catch {
        // the group is gone already
      }
    };
    for (const signal of Object.keys(SIGNALS)) process.on(signal, forward);
    child.on("close", (code, signal) => {
      for (const name of Object.keys(SIGNALS)) process.off(name, forward);
      resolve(code ?? 128 + (SIGNALS[signal] ?? 1));
    });
  });
}

/**
 * Takes the heavy lock for the calling script. Returns when the caller should go on itself: the
 * lock is held by a parent (HEAVY_LOCK_HELD=1), or there is no lock to take (no flock, no git).
 * Otherwise it re-runs the script under the lock and exits with the re-run's exit code. `shared`
 * takes the lock beside other shared holders and excludes only a heavy run.
 */
export async function holdHeavyLock(root, { shared = false } = {}) {
  if (process.env.HEAVY_LOCK_HELD) return;
  await holdLock(heavyLockPath(root), "HEAVY_LOCK_HELD", shared, shared ? "a build" : "a build or checks");
}

/**
 * Takes the recall lock for the calling script, the way holdHeavyLock takes the heavy one: returns
 * when RECALL_LOCK_HELD=1 or there is no lock to take, else re-runs the script under the lock and
 * exits with its code. `shared` waits only for an exclusive holder (a running recall check).
 */
export async function holdRecallLock(root, { shared = false } = {}) {
  if (process.env.RECALL_LOCK_HELD) return;
  await holdLock(recallLockPath(root), "RECALL_LOCK_HELD", shared, shared ? "a recall check" : "a recall check or a merge");
}

/** Re-runs the calling script under `flock` on `lock` with `held`=1 set, and exits with its code; returns when there is no lock to take. */
async function holdLock(lock, held, shared, waitingFor) {
  if (!lock || !hasFlock()) return;
  closeSync(openSync(lock, "a"));
  const command = [process.execPath, ...process.execArgv, ...process.argv.slice(1)];
  const env = { ...process.env, [held]: "1" };
  const mode = shared ? ["-s"] : [];
  let code = await runFlock([...mode, "-n", "-E", String(BUSY)], lock, command, env);
  if (code === BUSY) {
    console.error(`waiting for ${waitingFor} on this lock to finish (${lock})`);
    code = await runFlock(mode, lock, command, env);
  }
  process.exit(code);
}
