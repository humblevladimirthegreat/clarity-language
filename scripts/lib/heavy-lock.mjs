// One heavy run at a time across the main checkout and every git worktree: `build.mjs` and a full
// `npm test` call holdHeavyLock() before their first job. A scoped check (`verify --changed` or
// `--since`) takes the same lock shared: any number of scoped checks run together, but a heavy run
// waits for them to finish, and they wait for it, so a full run's four test shards never share the
// machine's memory with a check. It re-runs the calling script under
// `flock` on `heavy.lock` in the git common directory, which every checkout of the repo shares.
// The first try is `flock -n -E 75`; when another checkout holds the lock it prints one waiting
// line and runs under a blocking `flock`. The re-run script, and every job it spawns, inherits the
// lock's file descriptor, so the lock lasts as long as the process that owns the jobs. The re-run
// gets HEAVY_LOCK_HELD=1, and a process that sees it takes no lock (the build's own `npm test`, a
// scoped check's lints and tests).
// Without `flock` (macOS) or outside git, the script runs unlocked. HEAVY_LOCK_PATH names another
// lock file (tests use a temp file, so they never contend with a real build).
import { spawn, spawnSync } from "node:child_process";
import { closeSync, openSync } from "node:fs";
import { join } from "node:path";

/** flock's exit code when `-n` finds the lock taken; explicit, since plain `flock -n` exits 1, like a failed build. */
const BUSY = 75;
const SIGNALS = { SIGINT: 2, SIGTERM: 15, SIGHUP: 1 };

/** The shared lock file for the checkout at `root`, or null outside git. HEAVY_LOCK_PATH overrides it. */
export function heavyLockPath(root, env = process.env) {
  if (env.HEAVY_LOCK_PATH) return env.HEAVY_LOCK_PATH;
  const git = spawnSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: root, encoding: "utf8" });
  if (git.status !== 0 || !git.stdout.trim()) return null;
  return join(git.stdout.trim(), "heavy.lock");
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
  const lock = heavyLockPath(root);
  if (!lock || !hasFlock()) return;
  closeSync(openSync(lock, "a"));
  const command = [process.execPath, ...process.execArgv, ...process.argv.slice(1)];
  const env = { ...process.env, HEAVY_LOCK_HELD: "1" };
  const mode = shared ? ["-s"] : [];
  let code = await runFlock([...mode, "-n", "-E", String(BUSY)], lock, command, env);
  if (code === BUSY) {
    console.error(`waiting for another checkout's ${shared ? "build" : "build or checks"} to finish (${lock})`);
    code = await runFlock(mode, lock, command, env);
  }
  process.exit(code);
}
