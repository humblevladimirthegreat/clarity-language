// Heavy runs, one per checkout and at most HEAVY_SLOTS on the machine: `build.mjs`, a full
// `npm test` and a comparison of two builds call holdHeavyLock() before their first job,
// and so does the project's install (`checks.setup`), since it rewrites the packages every check
// of that checkout reads. A scoped check (`verify --changed` or
// `--since`) takes the checkout's lock shared: any number of scoped checks run together, but a heavy
// run waits for them to finish, and they wait for it, so a full run's four test shards never share
// the machine's memory with a check in the same checkout.
// The checkout lock is `heavy.lock` in the checkout's own git directory: `.git/` for the main
// checkout, `.git/worktrees/<name>/` for a run checkout. A unit worktree shares the lock of the
// checkout that made it: `unit-worktree add` writes UNIT_OWNER_FILE into the unit's git directory
// (recordUnitOwner). A unit also reads its parent's start baseline (`verify-baseline.json`) and
// comparison record when it has none of its own, after taking the parent's lock, so it waits for
// a baseline or a save still running there. A heavy run also holds one of the machine's heavy slots (default 1), the
// files `0.lock` … in `heavy-slots/` of the machine's folder (machine-folder.ts), so the machine runs at most that many
// heavy runs at once, whatever the number of worktrees, clones and projects. The count is `heavySlots` in the folder's
// `limits.json`; HEAVY_SLOTS lowers it for the runs that see it, and never raises it, since each project has an
// environment of its own and the highest would win.
// A checkout on a version from before the machine's folder takes the slots in `heavy-slots/` and `test-slots/` of its
// clone's common git directory. Where such a folder is there, a run takes the slot of the same number in it too
// (oldSlotsDir), in one chain of two `flock -n`, so it never holds one while it waits for the other: old and new exclude
// each other within a clone. It leaves its ticket and its holder file there as well, for the older ones to read.
// Containers that mount one folder share its slots, as `flock` is the kernel's. A pid says nothing in another container,
// so a ticket of another host orders nobody, and a holder of another host is named as it stands.
// The order is fixed: the checkout lock (exclusive), then a slot. A scoped check takes no heavy slot; before its test
// step it waits for the free-memory floor below (waitForMemory), so scoped checks and a build cannot pile up past
// the machine's memory, while scoped checks still run side by side when there is room; the test step itself then
// takes a test slot, below.
// A heavy run does not count the scoped checks running when it starts: its own floor check at the start is the only
// guard. Past machine-load samples of builds beside other checks never went under the overload line (lowest 3.2 GB
// available of 31.2, with no scoped wait yet); if one does, a build counts them from holder files of their own.
// It cannot deadlock: a process waiting for a slot holds only its own checkout lock, which no slot
// holder ever waits for (a slot holder's jobs run with HEAVY_LOCK_HELD=1 and take nothing), and the
// slot wait never blocks on one file: it tries each slot with `flock -n` and sleeps between rounds,
// so it takes whichever slot frees first.
// The slot wait is first come, first served by ticket: a waiter writes `wait-<asked ms>-<pid>.json` to
// the slots folder when it asks, and takes a free slot only while fewer live tickets sort before its
// own (by asked, then pid) than there are free slots, so a run that asked later never overtakes an
// earlier one. A ticket names its waiter as live-process.mjs does (holderOf): one whose waiter is dead is dropped and
// removed by the next waiter that sees it, and one of another host orders nobody, and goes once the machine has
// restarted since (ticketsAhead);
// a waiter removes its own once its run starts, and on every other way out (a give-up, a signal, a throw).
// A waiter at the head that is short of memory holds back those behind it, as a busy slot would.
// A heavy run holds its slot for at most HEAVY_RUN_TIMEOUT_MS (default 15 minutes, about twice the longest
// build the heavy-run log had seen; `0` turns the cap off). Past it the run's process group gets SIGTERM, then
// SIGKILL after HEAVY_RUN_KILL_GRACE_MS (10 s), with any other process still holding the slot file, and the run
// exits TIMED_OUT (124, as timeout(1) does), logged with `timedOut`: a test that never ends cannot keep every
// other checkout's build waiting. The run under a slot writes `<n>.holder.json` beside the slot file (its
// project, checkout, command and start), so a run waiting for a slot names who holds each one and for how long, at
// once and again every WAIT_REPORT_MS.
// A free slot is taken only while the machine has the memory available that HEAVY_MIN_FREE_MB says, else `minFreeMb` in
// the machine's `limits.json` (default 50% of its total; `0` turns the check off); under it the run waits as for a busy slot, saying so, and after HEAVY_MEMORY_WAIT_MS
// (10 minutes) gives up with LOW_MEMORY (69), logged, without running. The memory available at the start goes in the
// holder file, which outlives a machine that froze, and in the run's log line.
// Each lock is held by re-running the calling script under `flock`. For the checkout lock the first
// try is `flock -n -E 75`; when another holder has the lock it prints one waiting line and runs
// under a blocking `flock`, with LOCK_WAITED_FROM set to the time it asked. The re-run (HEAVY_CHECKOUT_HELD=1) then re-runs the script once more
// under the first free slot, with HEAVY_LOCK_HELD=1, and when that ends appends a line to the
// heavy-run log (heavyRunLogPath). Each script under a lock, and every job it spawns, inherits the
// lock's file descriptor, so a lock lasts as long as the process that owns the jobs; each `flock`
// runs in its own process group, and each holding process listens for SIGINT, SIGTERM and SIGHUP from the hold's
// start to its exit (holdSignals), so a signal reaches the script under both locks, and a signal that comes while no
// flock runs ends the hold with 128 + its number, never a death by the signal. A process that
// sees HEAVY_LOCK_HELD takes no lock (the build's own `npm test`, a scoped check's lints and tests).
// A shared hold (a scoped check) appends a line when it ends to the shared-hold log beside the heavy-run log
// (sharedHoldLogPath), in the heavy-run line's shape marked `kind: "shared"`, with no slot fields: `waitedMs` its wait
// for an exclusive holder, `ranMs` its time holding the lock, a test-slot wait inside it included. A log of its own, so
// no reader of the heavy-run log meets a kind it does not know.
// A run of named test files (`npm test -- FILE`, and so a scoped check's test step) holds one of the machine's test
// slots (default 2; `testSlots` in `limits.json`, which TEST_SLOTS lowers), the files `0.lock` … in `test-slots/` of the
// machine's folder (holdTestSlot), so the machine runs at most that many named test runs at once, however many leaves
// are at work. The slot code is the heavy slots' (holdSlot):
// the same ticket wait, holder files, wait lines (`waiting for a test slot`) and cap, TEST_RUN_TIMEOUT_MS (default 15
// minutes; `0` turns it off), past which the run is stopped and exits TIMED_OUT, so a test that hangs cannot hold a
// slot forever. A test slot differs in two things: its wait reads no memory, so no named run gives up with LOW_MEMORY
// (a scoped check keeps its own waitForMemory before its test step), and its run is in the heavy-run log, marked
// `kind: "test"`, only when it waited for its slot (a run that took a free slot on its first round writes none). The run
// under a test slot gets TEST_SLOT_HELD=1, and so does the run under a heavy slot (a full run, a build's test job), so
// nothing under either slot asks for a test slot. TEST_SLOTS_DIR names another slots directory.
// The test slots cannot deadlock either. A run waiting for a test slot holds nothing else machine-wide: at most its
// checkout's lock, shared (a scoped check), which no test-slot holder waits for; a heavy run waiting for that lock holds
// no test slot, and one under its heavy slot asks for none. A test-slot holder never takes a real checkout lock or
// heavy slot: no test file starts the test runner, and a test that starts another script
// that locks names temp locks, as above. One cost: a scoped check now holds its checkout's
// shared lock while it waits for a test slot, so a full verify in that checkout waits longer, since `flock` lets new
// shared holders in ahead of a waiting exclusive one.
// Without `flock` (macOS) or outside git, the script runs unlocked. HEAVY_LOCK_PATH names another
// checkout lock and HEAVY_SLOTS_DIR another slots directory (tests use temp files, so they never
// contend with a real build), whose count is HEAVY_SLOTS alone, with no `limits.json` and no older slots beside it.
// A second lock, `read.lock` beside `heavy.lock` (holdReadLock), keeps a long check of the
// project's, which reads the checkout for minutes, apart from what changes its inputs: the check takes it
// exclusive, `unit-worktree merge` and the check's `--wait` take it shared. A heavy
// run never waits on it. Its re-run gets READ_LOCK_HELD=1; READ_LOCK_PATH names another file.
// A harness lock, `<name>.lock` in the checkout's own git directory (holdHarnessLock), never its
// owner's, so a unit worktree's run and its phase owner's never block each other: the comparisons
// (`compare --diff`) take theirs exclusive before the heavy lock (the order is fixed: the harness lock,
// then a shared store's compute lock, then the checkout lock, then a slot; the compute lock, which
// they hold while they compute a base, is let go before their
// own heavy lock, and never taken under one), record the run in a run file (recordHarnessRun), and their
// `--wait` takes it shared, taking no heavy lock, so it blocks until the run ends and prints the run
// file's line (waitHarnessRun). Its re-run gets HARNESS_LOCK_HELD=1; HARNESS_LOCK_DIR names another
// directory.
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { hasErrnoCode } from "./fs-required.ts";
import { cleanGit } from "./git-run.ts";
import { bootId, holderOf, holderState, realMachine, stillHeld } from "./live-process.mjs";
import { LIMITS_FILE, machineFolder, machineLimits, projectName } from "./machine-folder.ts";

/** flock's exit code when `-n` finds the lock taken; explicit, since plain `flock -n` exits 1, like a failed build. */
const BUSY = 75;
const SIGNALS = { SIGINT: 2, SIGTERM: 15, SIGHUP: 1 };
const LOCK_FILE = "heavy.lock";
const READ_LOCK_FILE = "read.lock";
const HARNESS_LOCK_HELD = "HARNESS_LOCK_HELD";
const SLOTS_DIR = "heavy-slots";
const TEST_SLOTS_DIR = "test-slots";
const RUN_LOG_FILE = "heavy-runs.jsonl";
const SHARED_LOG_FILE = "shared-holds.jsonl";
const PARENT_LOG_FILE = "parent-waits.jsonl";
/** The memory guard's log, beside the heavy-run log (memGuardLogPath). */
const GUARD_LOG_FILE = "mem-guard.jsonl";
/** Heavy slots when nothing sets their count: two full verifies beside four phases overran 31 GB. */
const DEFAULT_SLOTS = 1;
/** Test slots when nothing sets their count: the two test-running leaves a phase ran at once before the slots. */
const DEFAULT_TEST_SLOTS = 2;
/** Set in the run under a test slot, and in the run under a heavy slot: neither asks for a test slot. */
const TEST_SLOT_HELD = "TEST_SLOT_HELD";
/** Milliseconds between rounds of tries while every slot is taken; HEAVY_SLOT_POLL_MS overrides it (tests). */
const DEFAULT_POLL_MS = 3000;
/** How long a heavy run or a test run may hold its slot when HEAVY_RUN_TIMEOUT_MS or TEST_RUN_TIMEOUT_MS is unset: 15 minutes. */
const DEFAULT_RUN_TIMEOUT_MS = 15 * 60_000;
/** Between a timed-out run's SIGTERM and its SIGKILL, when HEAVY_RUN_KILL_GRACE_MS is unset. */
const DEFAULT_KILL_GRACE_MS = 10_000;
/** The exit code of a run stopped at the cap, as timeout(1) gives. */
export const TIMED_OUT = 124;
/** A slot waiter's ticket in the slots folder: `wait-<asked ms>-<pid>.json`. */
const TICKET = /^wait-(\d+)-(\d+)\.json$/;
/** How often a run still waiting for a slot prints who holds them again. */
const WAIT_REPORT_MS = 5 * 60_000;
/**
 * The share of the machine's memory that must be available before a heavy run takes a free slot, when neither
 * HEAVY_MIN_FREE_MB nor the machine's `minFreeMb` says: 50%, 15.6 GB of 31 GB, a full verify's measured peak with the memory guard's floor above it, so a run that
 * starts at the rule cannot take the machine under the floor alone. The peak is from the guard's end records
 * (`mem-guard.jsonl`, memGuardLogPath): the 23 full verifies logged on 2026-12-19 once the build ran its tests after its
 * other jobs held at most 12.8 GB (13142 MB, one run; the next 11.6 GB), median 8.5 GB; the floor is 2.5 GB on 31 GB
 * (MEM_GUARD_FLOOR_MB, runner/src/lib/mem-guard.mjs). Each of the 36 heavy runs of those hours started with 19.2 GB or more
 * available, so the rule made none wait. A full `npm test` started at 4.8 GB available froze the machine on 2026-12-13,
 * its five shards building the parser at once.
 */
const DEFAULT_MIN_FREE_SHARE = 0.5;
/** How long a run with a free slot waits for memory to free before it gives up, when HEAVY_MEMORY_WAIT_MS is unset. */
const DEFAULT_MEMORY_WAIT_MS = 10 * 60_000;
/** The exit code of a heavy run that gave up waiting for memory (EX_UNAVAILABLE): it never started. */
export const LOW_MEMORY = 69;
/** Set in the re-run under the checkout lock, which still has a slot to take; dropped from the run under the slot. */
const CHECKOUT_HELD = "HEAVY_CHECKOUT_HELD";
/** Set for the script under a lock that it had to wait for: when it asked for the lock, in epoch ms. */
export const LOCK_WAITED_FROM = "LOCK_WAITED_FROM";
/** In a unit worktree's git directory: `{ owner, lock }`, the checkout that made the unit and the lock it shares. */
export const UNIT_OWNER_FILE = "unit-owner.json";

/**
 * `git rev-parse <args>` in `root` through `run`, or null. The default runner drops the variables
 * that would point git at another repository; each function below that reads git takes `run` last.
 * @param {string} root
 * @param {string[]} args
 * @param {import("./git-run.ts").GitRun} run
 */
function gitPath(root, args, run) {
  if (!existsSync(root)) return null;
  const r = run(root, "rev-parse", ...args);
  return r.ok && r.out ? r.out : null;
}

/**
 * The record `unit-worktree add` left in the unit worktree at `root`, or null when it is not a unit
 * worktree. A record that cannot be read or has the wrong shape throws: treating the unit as its own
 * checkout would give it a lock of its own.
 */
export function unitOwner(root, run = cleanGit.git) {
  const gitDir = gitPath(root, ["--absolute-git-dir"], run);
  const file = gitDir && join(gitDir, UNIT_OWNER_FILE);
  if (!file || !existsSync(file)) return null;
  let record;
  try {
    record = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`the unit owner record ${file} cannot be read: ${error.message}`, { cause: error });
  }
  if (typeof record?.owner !== "string" || typeof record.lock !== "string") throw new Error(`the unit owner record ${file} has no string owner and lock`);
  return record;
}

/**
 * Record in the new unit worktree at `unit` that it belongs to the checkout at `from`: the checkout
 * `from` belongs to (itself, or its own owner when it is a unit), and that checkout's lock.
 */
export function recordUnitOwner(unit, from, run = cleanGit.git) {
  const gitDir = gitPath(unit, ["--absolute-git-dir"], run);
  if (!gitDir) throw new Error(`${unit} is not a git checkout`);
  const record = unitOwner(from, run) ?? { owner: resolve(from), lock: heavyLockPath(from, {}, run) };
  if (!record.lock) throw new Error(`${from} is not a git checkout`);
  writeFileSync(join(gitDir, UNIT_OWNER_FILE), `${JSON.stringify(record, null, 2)}\n`);
}

/** The lock file for the checkout at `root`, or null outside git. HEAVY_LOCK_PATH overrides it. */
export function heavyLockPath(root, env = process.env, run = cleanGit.git) {
  if (env.HEAVY_LOCK_PATH) return env.HEAVY_LOCK_PATH;
  const owner = unitOwner(root, run);
  if (owner) return owner.lock;
  const gitDir = gitPath(root, ["--absolute-git-dir"], run);
  return gitDir && join(gitDir, LOCK_FILE);
}

/** The read lock for the checkout at `root`: `read.lock` beside its heavy lock, or null outside git. READ_LOCK_PATH overrides it. */
export function readLockPath(root, env = process.env, run = cleanGit.git) {
  if (env.READ_LOCK_PATH) return env.READ_LOCK_PATH;
  const heavy = heavyLockPath(root, {}, run);
  return heavy && join(dirname(heavy), READ_LOCK_FILE);
}

/**
 * The harness lock `name` for the checkout at `root`: `<name>.lock` in the checkout's own git
 * directory (a unit worktree's, not its owner's), or null outside git. HARNESS_LOCK_DIR overrides the directory.
 */
export function harnessLockPath(root, name, env = process.env, run = cleanGit.git) {
  const dir = env.HARNESS_LOCK_DIR || gitPath(root, ["--absolute-git-dir"], run);
  return dir && join(dir, `${name}.lock`);
}

/** The main checkout of the clone `root` belongs to: the parent of its common git directory, or null outside git. */
export function mainCheckoutRoot(root, run = cleanGit.git) {
  const common = gitPath(root, ["--path-format=absolute", "--git-common-dir"], run);
  return common && dirname(common);
}

/**
 * How many heavy runs may be under way at once. With the machine's folder `machine`: the `heavySlots` of its limits, else
 * 1, which HEAVY_SLOTS only lowers. With none, for a slots folder of a test's own: HEAVY_SLOTS, else 1.
 */
export function heavySlotCount(env = process.env, machine = null) {
  return slotCount(env.HEAVY_SLOTS, machine === null ? null : (machineLimits(machine).heavySlots ?? DEFAULT_SLOTS), DEFAULT_SLOTS);
}

/** How many runs of named test files may be under way at once, as heavySlotCount: `testSlots` and TEST_SLOTS, else 2. */
export function testSlotCount(env = process.env, machine = null) {
  return slotCount(env.TEST_SLOTS, machine === null ? null : (machineLimits(machine).testSlots ?? DEFAULT_TEST_SLOTS), DEFAULT_TEST_SLOTS);
}

/** `setting` when it is a whole number ≥ 1, but at most `limit` (null for none); else `limit`, or `fallback` with none. */
function slotCount(setting, limit, fallback) {
  const value = String(setting ?? "").trim();
  const asked = /^\d+$/.test(value) && Number(value) >= 1 ? Number(value) : (limit ?? fallback);
  return limit === null ? asked : Math.min(asked, limit);
}

/**
 * The machine's folder for the clone `root` belongs to when its heavy slots are there, or null: outside git, or when
 * HEAVY_SLOTS_DIR or HEAVY_LOCK_PATH names a slots folder of its own.
 */
function heavyMachine(root, env, run) {
  if (env.HEAVY_SLOTS_DIR || env.HEAVY_LOCK_PATH) return null;
  const main = mainCheckoutRoot(root, run);
  return main && machineFolder(main, env);
}

/** As heavyMachine, for the test slots, whose own folder TEST_SLOTS_DIR names. */
function testMachine(root, env, run) {
  if (env.TEST_SLOTS_DIR) return null;
  const main = mainCheckoutRoot(root, run);
  return main && machineFolder(main, env);
}

/**
 * The folder of heavy-slot files for a run in `root`: HEAVY_SLOTS_DIR; else, when HEAVY_LOCK_PATH is set,
 * `heavy-slots/` beside it; else `heavy-slots/` in the machine's folder, which every project on the machine shares.
 * Null outside git.
 */
export function heavySlotsDir(root, env = process.env, run = cleanGit.git) {
  if (env.HEAVY_SLOTS_DIR) return env.HEAVY_SLOTS_DIR;
  if (env.HEAVY_LOCK_PATH) return join(dirname(env.HEAVY_LOCK_PATH), SLOTS_DIR);
  const machine = heavyMachine(root, env, run);
  return machine && join(machine, SLOTS_DIR);
}

/** The folder of test-slot files for a run in `root`: TEST_SLOTS_DIR, else `test-slots/` in the machine's folder. Null outside git. */
export function testSlotsDir(root, env = process.env, run = cleanGit.git) {
  if (env.TEST_SLOTS_DIR) return env.TEST_SLOTS_DIR;
  const machine = testMachine(root, env, run);
  return machine && join(machine, TEST_SLOTS_DIR);
}

/**
 * The slots folder `name` in the common git directory of the clone `root` belongs to, which checkouts on a version from
 * before the machine's folder take their slots in; null when none of them ever made it.
 */
function oldSlotsDir(root, name, run) {
  const common = gitPath(root, ["--path-format=absolute", "--git-common-dir"], run);
  const dir = common && join(common, name);
  return dir && existsSync(dir) ? dir : null;
}

/**
 * Counts the heavy runs under way on the machine: the slots a `flock -n` finds taken, in the machine's folder or in the
 * clone's older one. Probes every `<n>.lock` there, not only those of the caller's own count, since another run may have
 * a higher one. Null with no flock or outside git.
 */
export function heldHeavySlots(root, env = process.env, run = cleanGit.git) {
  const dir = heavySlotsDir(root, env, run);
  if (!dir || !hasFlock()) return null;
  const old = heavyMachine(root, env, run) === null ? null : oldSlotsDir(root, SLOTS_DIR, run);
  const held = [dir, old]
    .filter((folder) => folder !== null && existsSync(folder))
    .flatMap((folder) => readdirSync(folder).filter((name) => /^\d+\.lock$/.test(name) && slotTaken(join(folder, name))));
  return new Set(held).size;
}

/**
 * The heavy-run log, one JSON line per heavy run, and per test run that waited for its slot, marked `kind: "test"`
 * (a line with no `kind` is a heavy run): HEAVY_RUN_LOG; else, when HEAVY_SLOTS_DIR or
 * HEAVY_LOCK_PATH is set, `heavy-runs.jsonl` in the slots directory; else
 * `tmp/state/heavy-runs.jsonl` in the main checkout. Null outside git.
 */
export function heavyRunLogPath(root, env = process.env, run = cleanGit.git) {
  if (env.HEAVY_RUN_LOG) return env.HEAVY_RUN_LOG;
  if (env.HEAVY_SLOTS_DIR || env.HEAVY_LOCK_PATH) return join(heavySlotsDir(root, env, run), RUN_LOG_FILE);
  const main = mainCheckoutRoot(root, run);
  return main && join(main, "tmp", "state", RUN_LOG_FILE);
}

/**
 * The shared-hold log, one JSON line per ended shared hold of a checkout's lock (a scoped check), marked
 * `kind: "shared"`: `shared-holds.jsonl` in the heavy-run log's folder, so every checkout of the clone writes the one
 * file. Null outside git.
 */
export function sharedHoldLogPath(root, env = process.env, run = cleanGit.git) {
  const runs = heavyRunLogPath(root, env, run);
  return runs && sharedLogBeside(runs);
}

/**
 * The parent-wait log, one JSON line per wait of a unit worktree on its parent checkout's lock taken with a plain
 * `flock` (by a check of the project's), marked `kind: "parent"`: `parent-waits.jsonl` in the heavy-run log's
 * folder, so every checkout of the clone writes the one file. Null outside git.
 */
export function parentWaitLogPath(root, env = process.env, run = cleanGit.git) {
  const runs = heavyRunLogPath(root, env, run);
  return runs && join(dirname(runs), PARENT_LOG_FILE);
}

/** The shared-hold log for heavy-run log `runs` (sharedHoldLogPath), for a caller that has found that log already. */
export function sharedLogBeside(runs) {
  return join(dirname(runs), SHARED_LOG_FILE);
}

/**
 * The memory guard's log, one JSON line per stopped job and per job's peak (runner/src/lib/mem-guard.mjs): MEM_GUARD_LOG;
 * else `mem-guard.jsonl` in the heavy-run log's folder, so every checkout of the clone writes the one file. Null outside git.
 */
export function memGuardLogPath(root, env = process.env, run = cleanGit.git) {
  if (env.MEM_GUARD_LOG) return env.MEM_GUARD_LOG;
  const runs = heavyRunLogPath(root, env, run);
  return runs && guardLogBeside(runs, env);
}

/** The memory guard's log for heavy-run log `runs` (memGuardLogPath), for a caller that has found that log already. */
export function guardLogBeside(runs, env = process.env) {
  return env.MEM_GUARD_LOG || join(dirname(runs), GUARD_LOG_FILE);
}

/**
 * What the lock functions reach outside their own logic: the clock (`now`, for the times written to a ticket or a
 * log), the machine (`machine`, live-process.mjs's: who is alive, and the steady clock every wait is measured on), the
 * sleep between slot rounds, flock's processes, signals and the exit. Each hold function takes `sys` to swap any of
 * them, so a test of a wait or a timeout runs flock as a fake process under mocked timers and takes no real time.
 */
const REAL_SYS = {
  now: () => Date.now(),
  machine: realMachine,
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  spawn,
  spawnSync,
  kill: (pid, signal) => process.kill(pid, signal),
  exit: (code) => process.exit(code),
  meminfo: () => {
    try {
      return readFileSync("/proc/meminfo", "utf8");
    } catch (error) {
      if (!hasErrnoCode(error, "ENOENT")) throw error;
      return null; // fallback: optional data, no /proc (macOS), so no memory check, as with no flock
    }
  },
};

/** The slot files `0.lock` … `<count-1>.lock` in `dir`. */
function slotFiles(dir, count) {
  return Array.from({ length: count }, (_, i) => join(dir, `${i}.lock`));
}

/**
 * Whether another process holds the slot file: a `flock -s -n` on it finds it taken. The probe is shared, so two
 * waiters probing a free slot at once never read each other's probe as a holder.
 */
function slotTaken(file, sys = REAL_SYS) {
  if (!existsSync(file)) return false;
  return sys.spawnSync("flock", ["-s", "-n", "-E", String(BUSY), file, "true"], { stdio: "ignore" }).status === BUSY;
}

/** Whether the system has `flock`: one `flock --version`, so a test asks inside the one test that needs a real lock, never at import. */
export function hasFlock(sys = REAL_SYS) {
  return !sys.spawnSync("flock", ["--version"], { stdio: "ignore" }).error;
}

/**
 * Starts the command under flock: writes a byte to fd 3 once flock has taken the lock, closes fd 3 so
 * the script and its jobs do not hold the pipe open, and execs the command in its place.
 */
const STARTED_WRAPPER = ["sh", "-c", 'printf x >&3; exec "$@" 3>&-', "sh"];

/**
 * Runs `flock <flags> <lock> <command…>` in its own process group, and names that group in `guard` while it
 * runs, so a SIGINT or SIGTERM sent to this process reaches the script under the lock and its jobs, not only
 * flock (holdSignals). Resolves to the exit
 * code and whether the command started (`under` is a second flock that it runs under, if any): every code is one a script may return, so a `-n` busy code
 * counts as busy only when the command never started.
 */
function runFlock(flags, lock, command, env, { under = [], timeoutMs = 0, graceMs = DEFAULT_KILL_GRACE_MS, onStart, onTimeout } = {}, sys, guard) {
  return new Promise((resolve) => {
    const child = sys.spawn("flock", [...flags, lock, ...under, ...STARTED_WRAPPER, ...command], {
      stdio: ["inherit", "inherit", "inherit", "pipe"],
      env,
      detached: true,
    });
    let started = false;
    let timedOut = false;
    const timers = [];
    guard.group = child.pid;
    const forward = (signal) => signalGroup(child.pid, signal, sys);
    child.stdio[3].on("data", () => {
      if (started) return;
      started = true;
      onStart?.();
      if (!timeoutMs) return;
      timers.push(
        setTimeout(() => {
          timedOut = true;
          onTimeout?.();
          forward("SIGTERM");
          timers.push(setTimeout(() => forward("SIGKILL"), graceMs));
        }, timeoutMs),
      );
    });
    child.on("close", (code, signal) => {
      for (const timer of timers) clearTimeout(timer);
      guard.group = null;
      if (timedOut) {
        // flock is gone; what is left of its group, and any process that kept the slot file open, goes too.
        forward("SIGKILL");
        for (const pid of lockHolders(lock)) killPid(pid, sys);
        return resolve({ code: TIMED_OUT, started, timedOut });
      }
      resolve({ code: code ?? 128 + (SIGNALS[signal] ?? 1), started, timedOut });
    });
  });
}

/** Sends `signal` to the process group `pid` leads, quietly when the group is gone already. */
function signalGroup(pid, signal, sys) {
  try {
    sys.kill(-pid, signal);
  } catch (error) {
    if (!hasErrnoCode(error, "ESRCH")) throw error; // the group is gone already
  }
}

/**
 * The signal listener of a hold, on from the hold's start to its exit, so a SIGINT, SIGTERM or SIGHUP never finds a
 * holding process without one, which would die by the signal: the sender sees exit 128 + its number (143 for
 * SIGTERM). While a flock runs (runFlock names its group in `group`), the signal goes on to that group and the hold
 * exits with the run's code. With none running (before the first, or between slot rounds) the hold runs `cleanup`,
 * exits 128 + the number at once and records `signal`, so a hold whose `sys.exit` returns (a test's) starts nothing more.
 */
function holdSignals(sys) {
  const guard = { group: null, signal: null, cleanup: () => {}, release: () => {} };
  const listener = (signal) => {
    if (guard.group !== null) return signalGroup(guard.group, signal, sys);
    guard.signal ??= signal;
    guard.cleanup(); // a real exit runs no `finally`: what the hold left on disk (a slot ticket) goes first
    sys.exit(128 + SIGNALS[signal]);
  };
  for (const name of Object.keys(SIGNALS)) process.on(name, listener);
  guard.release = () => {
    for (const name of Object.keys(SIGNALS)) process.off(name, listener);
  };
  return guard;
}

/** Runs `hold(guard)` under holdSignals' listener, and takes the listener off when the hold returns: no lock to take, or a test's exit. */
async function underSignals(sys, hold) {
  const guard = holdSignals(sys);
  try {
    return await hold(guard);
  } finally {
    guard.release();
  }
}

/** SIGKILLs one process, quietly when it is gone already. */
function killPid(pid, sys) {
  try {
    sys.kill(pid, "SIGKILL");
  } catch (error) {
    if (!hasErrnoCode(error, "ESRCH")) throw error; // gone
  }
}

/** The processes other than this one with `file` open, read from /proc (Linux); none where /proc is missing. */
function lockHolders(file) {
  let target;
  let pids;
  try {
    target = realpathSync(file);
    pids = readdirSync("/proc").filter((name) => /^\d+$/.test(name) && Number(name) !== process.pid);
  } catch (error) {
    if (!hasErrnoCode(error, "ENOENT")) throw error; // the lock file is gone, or there is no /proc
    return [];
  }
  return pids
    .filter((pid) => {
      try {
        return readdirSync(`/proc/${pid}/fd`).some((fd) => {
          try {
            return readlinkSync(`/proc/${pid}/fd/${fd}`) === target;
          } catch (error) {
            if (!hasErrnoCode(error, "ENOENT")) throw error; // the fd closed, or the process exited, since the listing
            return false;
          }
        });
      } catch (error) {
        if (!hasErrnoCode(error, "ENOENT", "EACCES")) throw error; // the process exited, or is another user's
        return false;
      }
    })
    .map(Number);
}

/**
 * Takes the heavy lock for the calling script. Returns when the caller should go on itself: the
 * lock is held by a parent (HEAVY_LOCK_HELD=1), or there is no lock to take (no flock, no git).
 * Otherwise it re-runs the script under the checkout lock and then under the first free slot, and
 * exits with the re-run's exit code. `shared` takes the checkout lock beside other shared holders,
 * excludes only a heavy run, and takes no slot. `env` is the environment read and passed on; `sys` swaps
 * what REAL_SYS holds; `run` runs git, for the lock and slot paths.
 */
export async function holdHeavyLock(root, { shared = false, env = process.env, sys = {}, run = cleanGit.git } = {}) {
  const s = { ...REAL_SYS, ...sys };
  if (env.HEAVY_LOCK_HELD) return;
  await underSignals(s, async (guard) => {
    if (shared) return holdLock(heavyLockPath(root, env, run), "HEAVY_LOCK_HELD", true, "a build", env, s, guard, { root, git: run });
    if (env[CHECKOUT_HELD]) return holdHeavySlot(root, env, s, run, guard);
    const held = heavySlotsDir(root, env, run) ? CHECKOUT_HELD : "HEAVY_LOCK_HELD";
    await holdLock(heavyLockPath(root, env, run), held, false, "a build or checks", env, s, guard);
  });
}

/**
 * Takes a test slot for the calling script, a run of named test files. Returns when the caller should go on itself:
 * a parent holds a test slot or a heavy slot (TEST_SLOT_HELD=1), or there is no slot to take (no flock, no git).
 * Otherwise it re-runs the script under the first test slot that frees (holdSlot), with TEST_SLOT_HELD=1, and exits
 * with the re-run's code, or TIMED_OUT when the run passed TEST_RUN_TIMEOUT_MS. It takes no checkout lock and reads no
 * memory; a run that waited for its slot goes in the heavy-run log marked `kind: "test"`, one that took a free slot at
 * once does not. `env`, `sys` and `run` are holdHeavyLock's.
 */
export async function holdTestSlot(root, { env = process.env, sys = {}, run = cleanGit.git } = {}) {
  const s = { ...REAL_SYS, ...sys };
  if (env[TEST_SLOT_HELD]) return;
  const dir = testSlotsDir(root, env, run);
  if (!dir || !hasFlock(s)) return;
  const machine = testMachine(root, env, run);
  const old = machine === null ? null : oldSlotsDir(root, TEST_SLOTS_DIR, run);
  const kind = { dir, old, machine, count: testSlotCount(env, machine), setting: "TEST_SLOTS", env: { ...env, [TEST_SLOT_HELD]: "1" }, slot: "a test slot", run: "test run", cap: "TEST_RUN_TIMEOUT_MS", memory: false, log: "test" };
  await underSignals(s, (guard) => holdSlot(kind, root, env, s, run, guard));
}

/**
 * Takes the read lock for the calling script, the way holdHeavyLock takes the heavy one: returns
 * when READ_LOCK_HELD=1 or there is no lock to take, else re-runs the script under the lock and
 * exits with its code. `shared` waits only for an exclusive holder (a running check).
 */
export async function holdReadLock(root, { shared = false, env = process.env, sys = {} } = {}) {
  if (env.READ_LOCK_HELD) return;
  const waitingFor = shared ? "a reading check" : "a reading check or a merge";
  const s = { ...REAL_SYS, ...sys };
  await underSignals(s, (guard) => holdLock(readLockPath(root, env), "READ_LOCK_HELD", shared, waitingFor, env, s, guard));
}

/**
 * Takes the harness lock `name` for the calling script, the way holdReadLock takes the read
 * lock: returns when HARNESS_LOCK_HELD=1 or there is no lock to take, else re-runs the script under
 * the lock and exits with its code. `shared` (a `--wait`) waits only for a run.
 */
export async function holdHarnessLock(root, name, { shared = false } = {}) {
  if (process.env[HARNESS_LOCK_HELD]) return;
  const waitingFor = shared ? `a running ${name}` : `a running ${name} or its --wait`;
  await underSignals(REAL_SYS, (guard) => holdLock(harnessLockPath(root, name), HARNESS_LOCK_HELD, shared, waitingFor, process.env, REAL_SYS, guard));
}

/**
 * Records the calling script's harness run in `file`: `{ args, started }` now, and when the process
 * exits (an end, a `process.exit`, a thrown error) the same with `ended`, `code` and `last`, the
 * last line it printed on stdout. What it prints is unchanged; a file it cannot write costs a warning.
 * `proc` is the process whose stdout and exit are recorded; a test passes a fake.
 */
export function recordHarnessRun(file, args = process.argv.slice(2), proc = process) {
  const run = { args, started: new Date().toISOString() };
  const save = (record) => {
    try {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
    } catch (error) { // fallback: optional data, the run file only feeds `--wait`'s line; a write that fails is reported as a warning
      console.error(`could not write the run file ${file}: ${error.message}`);
    }
  };
  save(run);
  let last = "";
  let partial = "";
  const write = proc.stdout.write.bind(proc.stdout);
  proc.stdout.write = (chunk, ...rest) => {
    const lines = (partial + (typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"))).split("\n");
    partial = lines.pop() ?? "";
    const line = lines.filter((l) => l.trim()).at(-1);
    if (line !== undefined) last = line;
    return write(chunk, ...rest);
  };
  proc.on("exit", (code) => save({ ...run, ended: new Date().toISOString(), code, last: partial.trim() ? partial : last }));
}

/** The line `--wait` prints for the run file `file` of the harness `name`. */
export function harnessRunLine(name, file) {
  if (!existsSync(file)) return `${name}: no run recorded`;
  let run;
  try {
    run = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error; // a run file caught mid-write
    return `${name}: the run file ${file} cannot be read`;
  }
  const args = Array.isArray(run.args) ? run.args.join(" ") : String(run.args ?? "");
  if (!run.ended) return `${name}: the last run (${args}) started at ${run.started} and recorded no exit`;
  return `${name} exit ${run.code} (${args}, ended ${run.ended}): ${run.last ?? ""}`;
}

/**
 * A harness script's `--wait`: takes the harness lock `name` shared, which returns at once when no
 * run holds it and otherwise blocks until the run ends, then prints the run file's line. Takes no heavy lock.
 */
export async function waitHarnessRun(root, name, file) {
  await holdHarnessLock(root, name, { shared: true });
  console.log(harnessRunLine(name, file));
}

/**
 * Re-runs the calling script under `flock` on `lock` with `held`=1 set, and exits with its code; returns when there is
 * no lock to take. `guard` is the hold's signal listener (holdSignals). Given `log` (the checkout's `root` and the `git`
 * that finds the log), a hold that ran goes in the shared-hold log (sharedHoldLogPath).
 */
async function holdLock(lock, held, shared, waitingFor, baseEnv, sys, guard, log = null) {
  if (!lock || !hasFlock(sys)) return;
  if (guard.signal) return; // a signal came first, and the hold has exited
  closeSync(openSync(lock, "a"));
  const command = [process.execPath, ...process.execArgv, ...process.argv.slice(1)];
  const { [LOCK_WAITED_FROM]: _, ...outer } = baseEnv; // an outer lock's wait is not this one's
  const env = { ...outer, [held]: "1" };
  const mode = shared ? ["-s"] : [];
  const asked = sys.now();
  const { steady } = sys.machine;
  const from = steady();
  let started = from;
  const onStart = () => {
    started = steady();
  };
  let run = await runFlock([...mode, "-n", "-E", String(BUSY)], lock, command, env, { onStart }, sys, guard);
  if (run.code === BUSY && !run.started) {
    console.error(`waiting for ${waitingFor} on this lock to finish (${lock})`);
    run = await runFlock(mode, lock, command, { ...env, [LOCK_WAITED_FROM]: String(asked) }, { onStart }, sys, guard);
  }
  if (log && run.started) logHeavyRun(log.root, baseEnv, { kind: "shared", asked, waitedMs: started - from, ranMs: steady() - started, exit: run.code }, log.git, sharedHoldLogPath(log.root, baseEnv, log.git));
  sys.exit(run.code);
}

/**
 * Under the checkout lock, re-runs the calling script under the first heavy slot that frees (holdSlot), with
 * HEAVY_LOCK_HELD=1 and TEST_SLOT_HELD=1, logs the run, and exits with its code.
 */
async function holdHeavySlot(root, baseEnv, sys, git, guard) {
  const dir = heavySlotsDir(root, baseEnv, git);
  const env = { ...baseEnv, HEAVY_LOCK_HELD: "1", [TEST_SLOT_HELD]: "1" };
  delete env[CHECKOUT_HELD];
  if (!dir) {
    Object.assign(baseEnv, { HEAVY_LOCK_HELD: "1" });
    delete baseEnv[CHECKOUT_HELD];
    return;
  }
  const machine = heavyMachine(root, baseEnv, git);
  const old = machine === null ? null : oldSlotsDir(root, SLOTS_DIR, git);
  const kind = { dir, old, machine, count: heavySlotCount(baseEnv, machine), setting: "HEAVY_SLOTS", env, slot: "a heavy-build slot", run: "heavy run", cap: "HEAVY_RUN_TIMEOUT_MS", memory: true, log: true };
  return holdSlot(kind, root, baseEnv, sys, git, guard);
}

/**
 * Re-runs the calling script under the first slot of `kind` that frees, with `kind.env`, and exits with its code. It
 * waits its turn by ticket (ticketsAhead): each round it tries every free slot with `flock -n` while fewer live tickets
 * are ahead of its own than slots are free, so it never waits on one slot while another frees and never overtakes an
 * earlier waiter; between rounds it sleeps. `kind` is the heavy slots or the test slots: `dir` and `count`, the slot
 * files; `old`, the clone's older slots folder, taken with it (oldSlotsDir), or null; `machine`, the machine's folder,
 * whose limits hold, or null; `setting`, the variable that lowers the count; `env`, the run's environment; `slot` and `run`, their names in a wait line (`a test slot`) and a stop line
 * (`test run`); `cap`, the variable of the run's time cap; `memory`, whether a free slot also waits for the memory
 * floor (memoryCheck) and gives up with LOW_MEMORY; `log`, which runs go in the heavy-run log: `true`, every run;
 * `"test"`, only a run that waited (one not taken on its first round of tries), marked `kind: "test"`. `git` runs git;
 * `guard` is the hold's signal listener (holdSignals), whose `cleanup` removes the ticket.
 */
async function holdSlot(kind, root, baseEnv, sys, git, guard) {
  const { dir, old, machine, count, env } = kind;
  mkdirSync(dir, { recursive: true });
  const slots = slotFiles(dir, count);
  const oldSlots = old === null ? [] : slotFiles(old, count);
  for (const slot of [...slots, ...oldSlots]) closeSync(openSync(slot, "a"));
  if (machine !== null && Number(baseEnv[kind.setting]) > count) {
    console.error(`${kind.setting} ${baseEnv[kind.setting]} is above the ${count} this machine allows (${join(machine, LIMITS_FILE)}): it can only lower the count`);
  }
  const command = [process.execPath, ...process.execArgv, ...process.argv.slice(1)];
  const poll = slotPollMs(baseEnv);
  const timeoutMs = envMs(baseEnv, kind.cap, DEFAULT_RUN_TIMEOUT_MS, { zero: true });
  const graceMs = envMs(baseEnv, "HEAVY_RUN_KILL_GRACE_MS", DEFAULT_KILL_GRACE_MS);
  const project = projectName(root);
  const me = { ...(project === undefined ? {} : { project }), ...runIdentity(root) };
  const self = holderOf(process.pid, sys.machine);
  const asked = sys.now();
  const { steady } = sys.machine;
  const from = steady();
  const memoryWaitMs = envMs(baseEnv, "HEAVY_MEMORY_WAIT_MS", DEFAULT_MEMORY_WAIT_MS);
  const ticketDirs = old === null ? [dir] : [dir, old];
  const ticket = `wait-${asked}-${process.pid}.json`;
  for (const folder of ticketDirs) writeFileSync(join(folder, ticket), `${JSON.stringify({ ...self, asked, ...me })}\n`);
  const dropTicket = () => {
    for (const folder of ticketDirs) rmSync(join(folder, ticket), { force: true });
  };
  guard.cleanup = dropTicket;
  let reported = 0;
  let waitedFor = "";
  let slept = false;
  const logged = () => kind.log === true || (kind.log === "test" && slept);
  const mark = kind.log === "test" ? { kind: "test" } : {};
  try {
    for (;;) {
      if (guard.signal) return; // a signal came before a run or between rounds, and the hold has exited
      const inNew = slots.map((slot) => slotTaken(slot, sys));
      const taken = inNew.map((held, i) => held || (old !== null && slotTaken(oldSlots[i], sys)));
      const ahead = ticketsAhead(ticketDirs, ticket, sys);
      const turn = ahead.length < taken.filter((t) => !t).length;
      const memory = turn && kind.memory ? memoryCheck(baseEnv, sys, machine) : null;
      const short = memory && memory.availableMb < memory.floorMb ? memory : null;
      for (const [i, slot] of slots.entries()) {
        if (taken[i] || short || !turn) continue;
        const slotsHeld = taken.filter(Boolean).length + 1;
        const started = steady();
        const locks = old === null ? [slot] : [slot, oldSlots[i]];
        const holderFiles = locks.map(slotHolderFile);
        // The second flock, when there is one, is the first one's command, so the run starts under both or neither.
        const { code, started: ran, timedOut } = await runFlock(["-n", "-E", String(BUSY)], slot, command, env, {
          under: locks.slice(1).flatMap((lock) => ["flock", "-n", "-E", String(BUSY), lock]),
          timeoutMs,
          graceMs,
          onStart: () => {
            dropTicket();
            for (const file of holderFiles) writeHolder(file, { ...self, ...me, started: new Date(sys.now()).toISOString(), ...(memory ? { availableMb: memory.availableMb } : {}) });
          },
          onTimeout: () =>
            console.error(
              `${kind.run} passed its ${duration(timeoutMs)} cap (${kind.cap}): stopping ${me.command} in ${me.checkout} to free slot ${i}`,
            ),
        }, sys, guard);
        if (code === BUSY && !ran) {
          taken[i] = true;
          continue;
        }
        for (const file of holderFiles) clearHolder(file, self);
        dropTicket();
        if (logged()) logHeavyRun(root, baseEnv, { ...mark, asked, waitedMs: started - from, ranMs: steady() - started, exit: code, slotsHeld, slots: count, timedOut, availableMb: memory?.availableMb }, git);
        return sys.exit(code);
      }
      if (short && steady() - from >= memoryWaitMs) {
        console.error(
          `gave up after ${duration(steady() - from)} waiting for memory (HEAVY_MEMORY_WAIT_MS): ${memoryText(short)}; ${me.command} did not run. Free memory (a stray test shard, probe or language server), then run it again`,
        );
        dropTicket();
        if (logged()) logHeavyRun(root, baseEnv, { ...mark, asked, waitedMs: steady() - from, ranMs: 0, exit: LOW_MEMORY, slotsHeld: taken.filter(Boolean).length, slots: count, availableMb: short.availableMb }, git);
        return sys.exit(LOW_MEMORY);
      }
      const waiting = short ? "memory" : "slot";
      if (waiting !== waitedFor || steady() - reported >= WAIT_REPORT_MS) {
        const again = waiting === waitedFor ? `still waiting after ${duration(steady() - from)} for` : "waiting for";
        if (short) console.error(`${again} memory before a heavy run: ${memoryText(short)}`);
        else {
          const who = [
            ...slots.flatMap((slot, i) => (taken[i] ? [describeHolder(inNew[i] ? slot : oldSlots[i], i, sys.now(), sys)] : [])),
            ...ahead.map((t) => describeTicket(t, sys.now())),
          ];
          console.error(`${again} ${kind.slot} (${taken.filter(Boolean).length} of ${count} in use, ${dir}): ${who.join("; ")}`);
        }
        reported = steady();
        waitedFor = waiting;
      }
      await sys.sleep(poll);
      slept = true;
    }
  } finally {
    dropTicket();
    guard.cleanup = () => {};
  }
}

/**
 * Waits until the machine has the free-memory floor a heavy run needs (memoryCheck), as a heavy run does before it takes
 * a slot, but with no slot: a scoped check's test step runs beside other checks and builds while the machine has room.
 * The wait is reported as a heavy run reports its wait for a slot, at once and again every WAIT_REPORT_MS. Returns true
 * when the memory is there, at once when there is no check; after HEAVY_MEMORY_WAIT_MS it says it gave up and returns
 * false, and the caller runs nothing. `root` is the checkout, whose machine's limits hold. `step` names what waits (`a scoped check's tests`); `sys` swaps the machine whose
 * steady clock measures the wait, the sleep and the memory reading.
 */
export async function waitForMemory(step, { root, env = process.env, sys = {}, run = cleanGit.git } = {}) {
  const s = { ...REAL_SYS, ...sys };
  const machine = root === undefined ? null : heavyMachine(root, env, run);
  const { steady } = s.machine;
  const from = steady();
  const poll = slotPollMs(env);
  const memoryWaitMs = envMs(env, "HEAVY_MEMORY_WAIT_MS", DEFAULT_MEMORY_WAIT_MS);
  let reported = null;
  for (;;) {
    const memory = memoryCheck(env, s, machine);
    if (!memory || memory.availableMb >= memory.floorMb) {
      if (reported !== null) console.error(`memory freed after ${duration(steady() - from)}: starting ${step}`);
      return true;
    }
    if (steady() - from >= memoryWaitMs) {
      console.error(
        `gave up after ${duration(steady() - from)} waiting for memory (HEAVY_MEMORY_WAIT_MS): ${memoryText(memory)}; ${step} did not run. Free memory (a stray test shard, probe or language server), then run it again`,
      );
      return false;
    }
    if (reported === null || steady() - reported >= WAIT_REPORT_MS) {
      const again = reported === null ? "waiting for" : `still waiting after ${duration(steady() - from)} for`;
      console.error(`${again} memory before ${step}: ${memoryText(memory)}`);
      reported = steady();
    }
    await s.sleep(poll);
  }
}

/**
 * The live tickets in the slots folders `dirs` that sort before the ticket `own` (by asked, then pid), oldest first, one
 * that is in both folders once. A ticket whose
 * waiter is dead (holderState) is dropped and its file removed. One of another host is left alone and orders nobody:
 * whether its waiter lives cannot be told from here, and a ticket left by a container since replaced would hold back
 * every waiter for good, while the slot itself is safe with flock whatever the order. Containers share the machine's
 * boot, so one of another boot is left over from before a restart, and is removed.
 */
function ticketsAhead(dirs, own, sys) {
  const [ownAsked, ownPid] = ticketKey(own);
  const ahead = new Map();
  for (const file of dirs.flatMap((dir) => readdirSync(dir).map((name) => join(dir, name)))) {
    const key = ticketKey(file);
    if (!key || file.endsWith(`/${own}`)) continue;
    const [asked, pid] = key;
    const record = readRecord(file);
    const state = holderState({ ...record, pid }, sys.machine);
    const leftOver = state === "elsewhere" && record.boot !== undefined && record.boot !== bootId(sys.machine);
    if (state === "dead" || leftOver) rmSync(file, { force: true }); // `force`, as another waiter may remove it first
    if (state !== "alive") continue;
    if (asked < ownAsked || (asked === ownAsked && pid < ownPid)) ahead.set(`${asked}-${pid}`, { asked, pid, record });
  }
  return [...ahead.values()].sort((a, b) => a.asked - b.asked || a.pid - b.pid);
}

/** The record in the ticket or holder file `file`, or null when it is gone, was never written, or is caught mid-write. */
function readRecord(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    if (!(error instanceof SyntaxError) && !hasErrnoCode(error, "ENOENT")) throw error;
    return null;
  }
}

/** `[asked, pid]` from a ticket's file name or path, or null when it is not a ticket. */
function ticketKey(file) {
  const match = TICKET.exec(file.slice(file.lastIndexOf("/") + 1));
  return match ? [Number(match[1]), Number(match[2])] : null;
}

/** `<project>: <checkout> (<command>)`, from a ticket or a holder file; no project in one that an older version wrote. */
function whoIn({ project, checkout, command }) {
  return `${project === undefined ? "" : `${project}: `}${checkout} (${command})`;
}

/** `behind <who> (whoIn), waiting <time>`, from a ticket ahead of this waiter, or `behind the waiter of pid <pid>`. */
function describeTicket({ record, asked, pid }, now) {
  if (!record) return `behind the waiter of pid ${pid}`;
  return `behind ${whoIn(record)}, waiting ${duration(now - asked)}`;
}

/** The checkout and command of the calling script, as the heavy-run log and a slot's holder file give them. */
function runIdentity(root) {
  const checkout = resolve(root);
  const script = process.argv[1] ? relative(checkout, process.argv[1]) : "";
  return { checkout, command: [script, ...process.argv.slice(2)].join(" ") };
}

/** The holder file of a slot file: `0.lock` → `0.holder.json`. */
function slotHolderFile(slot) {
  return slot.replace(/\.lock$/, ".holder.json");
}

/** Writes a slot's holder file; one that cannot be written costs only the waiters' report. */
function writeHolder(file, record) {
  try {
    writeFileSync(file, `${JSON.stringify(record)}\n`);
  } catch { // fallback: optional data, the holder file only names the holder to waiters, who then report it as unknown
  }
}

/** Removes a slot's holder file when this process, `self` (holderOf), wrote it: another container may have a process of its pid. */
function clearHolder(file, self) {
  try {
    const { pid, start, host } = JSON.parse(readFileSync(file, "utf8"));
    if (pid === self.pid && start === self.start && host === self.host) rmSync(file, { force: true });
  } catch (error) {
    if (!(error instanceof SyntaxError) && !hasErrnoCode(error, "ENOENT")) throw error; // gone, or another run's caught mid-write
  }
}

/** `slot <i> held by <who> (whoIn), running <time>`, from the slot's holder file, or `slot <i> held by an unknown run`. */
function describeHolder(slot, i, now, sys) {
  const record = readRecord(slotHolderFile(slot));
  if (!record || !stillHeld(record, sys.machine)) return `slot ${i} held by an unknown run`; // no file, or one a dead run left
  return `slot ${i} held by ${whoIn(record)}, running ${duration(now - Date.parse(record.started))}`;
}

/** `42s` under a minute, else `7 min`. */
function duration(ms) {
  return ms < 60_000 ? `${Math.max(0, Math.round(ms / 1000))}s` : `${Math.round(ms / 60_000)} min`;
}

/**
 * The machine's available memory and the floor a heavy run needs, in MB, or null when there is no check: HEAVY_MIN_FREE_MB
 * is 0, or there is no `/proc/meminfo` to read. The floor is HEAVY_MIN_FREE_MB, else `minFreeMb` of the limits in the
 * machine's folder `machine` (null for none), else DEFAULT_MIN_FREE_SHARE of the total.
 */
export function memoryCheck(env = process.env, sys = REAL_SYS, machine = null) {
  const own = String(env.HEAVY_MIN_FREE_MB ?? "").trim();
  const setting = own || String((machine === null ? undefined : machineLimits(machine).minFreeMb) ?? "");
  if (setting === "0") return null;
  const text = sys.meminfo();
  if (text === null) return null;
  const mb = (name) => {
    const kb = new RegExp(`^${name}:\\s+(\\d+) kB`, "m").exec(text)?.[1];
    if (kb === undefined) throw new Error(`/proc/meminfo has no ${name} line`);
    return Math.round(Number(kb) / 1024);
  };
  const floorMb = /^\d+$/.test(setting) ? Number(setting) : Math.round(mb("MemTotal") * DEFAULT_MIN_FREE_SHARE);
  return { availableMb: mb("MemAvailable"), floorMb };
}

/** `4.8 GB available, under the 12.4 GB a heavy run needs (HEAVY_MIN_FREE_MB)`. */
function memoryText({ availableMb, floorMb }) {
  const gb = (mb) => `${(mb / 1024).toFixed(1)} GB`;
  return `${gb(availableMb)} available, under the ${gb(floorMb)} a heavy run needs (HEAVY_MIN_FREE_MB)`;
}

/** `name` from the environment when it is a whole number ≥ 1 (or 0, with `zero`, meaning none), else `fallback`. */
function envMs(env, name, fallback, { zero = false } = {}) {
  const value = String(env[name] ?? "").trim();
  if (!/^\d+$/.test(value)) return fallback;
  return Number(value) >= 1 || zero ? Number(value) : fallback;
}

/** Milliseconds between rounds of slot tries: HEAVY_SLOT_POLL_MS when it is a whole number ≥ 1, else 3000. */
function slotPollMs(env) {
  const value = String(env.HEAVY_SLOT_POLL_MS ?? "").trim();
  return /^\d+$/.test(value) && Number(value) >= 1 ? Number(value) : DEFAULT_POLL_MS;
}

/**
 * Appends a wait on the parent checkout's lock that ended at `started` (asked at `asked`, both epoch ms) to the
 * parent-wait log (parentWaitLogPath), as a `kind: "parent"` line with no exit; a log that cannot be written costs only
 * a warning.
 */
export function logParentWait(root, { asked, started }, env = process.env, git = cleanGit.git) {
  logHeavyRun(root, env, { kind: "parent", asked, waitedMs: started - asked, ranMs: 0 }, git, parentWaitLogPath(root, env, git));
}

/**
 * Appends the ended run's line to `file`, by default the heavy-run log found through `git`: when it asked (`run.asked`,
 * epoch ms), and its wait and its run in ms, each measured on the steady clock; with `run.kind` (`"test"`,
 * `"shared"`, `"parent"`) when it is a test run, a shared hold or a wait on the parent's lock and none when it is a
 * heavy run; a log that cannot be written costs only a warning.
 */
function logHeavyRun(root, env, run, git, file = heavyRunLogPath(root, env, git)) {
  if (!file) return;
  const record = {
    ...(run.kind ? { kind: run.kind } : {}),
    ...runIdentity(root),
    asked: new Date(run.asked).toISOString(),
    waitedMs: run.waitedMs,
    ranMs: run.ranMs,
    exit: run.exit,
    slotsHeld: run.slotsHeld,
    slots: run.slots,
    ...(run.timedOut ? { timedOut: true } : {}),
    ...(run.availableMb === undefined ? {} : { availableMb: run.availableMb }),
  };
  try {
    mkdirSync(dirname(file), { recursive: true });
    appendFileSync(file, `${JSON.stringify(record)}\n`);
  } catch (error) { // fallback: optional data, the heavy-run log is a record of past runs; a write that fails is reported as a warning
    console.error(`could not log the heavy run to ${file}: ${error.message}`);
  }
}
