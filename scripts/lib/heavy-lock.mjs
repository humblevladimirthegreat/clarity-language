// Heavy runs, one per checkout and at most HEAVY_SLOTS on the machine: `build.mjs`, a full
// `npm test` and an `engine-diff` that runs the engines call holdHeavyLock() before their first job,
// and so does `scripts/npm-ci.mjs`, the runner's `npm ci`, since it rewrites the packages every check
// of that checkout reads. A scoped check (`verify --changed` or
// `--since`) takes the checkout's lock shared: any number of scoped checks run together, but a heavy
// run waits for them to finish, and they wait for it, so a full run's four test shards never share
// the machine's memory with a check in the same checkout.
// The checkout lock is `heavy.lock` in the checkout's own git directory: `.git/` for the main
// checkout, `.git/worktrees/<name>/` for a run checkout. A unit worktree shares the lock of the
// checkout that made it: `unit-worktree add` writes UNIT_OWNER_FILE into the unit's git directory
// (recordUnitOwner). A unit also reads its parent's start baseline (`verify-baseline.json`) and
// `engine-diff` record when it has none of its own, after taking the parent's lock, so it waits for
// a baseline or a save still running there. Across every checkout of the clone, a heavy run also holds one of HEAVY_SLOTS
// slots (default 1), the files `0.lock` … in `heavy-slots/` of the common git directory, so the
// machine runs at most that many heavy runs at once, whatever the number of run worktrees.
// The order is fixed: the checkout lock (exclusive), then a slot. A scoped check takes no slot.
// It cannot deadlock: a process waiting for a slot holds only its own checkout lock, which no slot
// holder ever waits for (a slot holder's jobs run with HEAVY_LOCK_HELD=1 and take nothing), and the
// slot wait never blocks on one file: it tries each slot with `flock -n` and sleeps between rounds,
// so it takes whichever slot frees first.
// Each lock is held by re-running the calling script under `flock`. For the checkout lock the first
// try is `flock -n -E 75`; when another holder has the lock it prints one waiting line and runs
// under a blocking `flock`. The re-run (HEAVY_CHECKOUT_HELD=1) then re-runs the script once more
// under the first free slot, with HEAVY_LOCK_HELD=1, and when that ends appends a line to the
// heavy-run log (heavyRunLogPath). Each script under a lock, and every job it spawns, inherits the
// lock's file descriptor, so a lock lasts as long as the process that owns the jobs; each `flock`
// runs in its own process group, so a signal reaches the script under both locks. A process that
// sees HEAVY_LOCK_HELD takes no lock (the build's own `npm test`, a scoped check's lints and tests).
// Without `flock` (macOS) or outside git, the script runs unlocked. HEAVY_LOCK_PATH names another
// checkout lock and HEAVY_SLOTS_DIR another slots directory (tests use temp files, so they never
// contend with a real build).
// A second lock, `recall.lock` beside `heavy.lock` (holdRecallLock), keeps the English-helper recall
// check apart from what changes its inputs: `english-helper-recall --check` and `--write-baseline`
// take it exclusive, `unit-worktree merge` and `english-helper-recall --wait` take it shared. A heavy
// run never waits on it. Its re-run gets RECALL_LOCK_HELD=1; RECALL_LOCK_PATH names another file.
// A harness lock, `<name>.lock` in the checkout's own git directory (holdHarnessLock), never its
// owner's, so a unit worktree's run and its phase owner's never block each other: `engine-diff` and
// `sweep --diff` take theirs exclusive before the heavy lock (the order is fixed: the harness lock,
// then the checkout lock, then a slot), record the run in a run file (recordHarnessRun), and their
// `--wait` takes it shared, taking no heavy lock, so it blocks until the run ends and prints the run
// file's line (waitHarnessRun). Its re-run gets HARNESS_LOCK_HELD=1; HARNESS_LOCK_DIR names another
// directory.
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

/** flock's exit code when `-n` finds the lock taken; explicit, since plain `flock -n` exits 1, like a failed build. */
const BUSY = 75;
const SIGNALS = { SIGINT: 2, SIGTERM: 15, SIGHUP: 1 };
const LOCK_FILE = "heavy.lock";
const RECALL_LOCK_FILE = "recall.lock";
const HARNESS_LOCK_HELD = "HARNESS_LOCK_HELD";
const SLOTS_DIR = "heavy-slots";
const RUN_LOG_FILE = "heavy-runs.jsonl";
/** Slots when HEAVY_SLOTS is unset or not a whole number ≥ 1: two full verifies beside four phases overran 31 GB. */
const DEFAULT_SLOTS = 1;
/** Milliseconds between rounds of tries while every slot is taken; HEAVY_SLOT_POLL_MS overrides it (tests). */
const DEFAULT_POLL_MS = 3000;
/** Set in the re-run under the checkout lock, which still has a slot to take; dropped from the run under the slot. */
const CHECKOUT_HELD = "HEAVY_CHECKOUT_HELD";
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

/**
 * The harness lock `name` for the checkout at `root`: `<name>.lock` in the checkout's own git
 * directory (a unit worktree's, not its owner's), or null outside git. HARNESS_LOCK_DIR overrides the directory.
 */
export function harnessLockPath(root, name, env = process.env) {
  const dir = env.HARNESS_LOCK_DIR || gitPath(root, ["--absolute-git-dir"]);
  return dir && join(dir, `${name}.lock`);
}

/** The main checkout of the clone `root` belongs to: the parent of its common git directory, or null outside git. */
export function mainCheckoutRoot(root) {
  const common = gitPath(root, ["--path-format=absolute", "--git-common-dir"]);
  return common && dirname(common);
}

/** How many heavy runs the machine holds at once: HEAVY_SLOTS when it is a whole number ≥ 1, else 1. */
export function heavySlotCount(env = process.env) {
  const value = String(env.HEAVY_SLOTS ?? "").trim();
  return /^\d+$/.test(value) && Number(value) >= 1 ? Number(value) : DEFAULT_SLOTS;
}

/**
 * The folder of slot files for the clone `root` belongs to: HEAVY_SLOTS_DIR; else, when
 * HEAVY_LOCK_PATH is set, `heavy-slots/` beside it; else `heavy-slots/` in the common git
 * directory, shared by every checkout of the clone. Null outside git.
 */
export function heavySlotsDir(root, env = process.env) {
  if (env.HEAVY_SLOTS_DIR) return env.HEAVY_SLOTS_DIR;
  if (env.HEAVY_LOCK_PATH) return join(dirname(env.HEAVY_LOCK_PATH), SLOTS_DIR);
  const common = gitPath(root, ["--path-format=absolute", "--git-common-dir"]);
  return common && join(common, SLOTS_DIR);
}

/** Counts the slot files a `flock -n` finds taken: the heavy runs under way on the machine. Null with no flock or outside git. */
export function heldHeavySlots(root, env = process.env) {
  const dir = heavySlotsDir(root, env);
  if (!dir || !hasFlock()) return null;
  return slotFiles(dir, heavySlotCount(env)).filter(slotTaken).length;
}

/**
 * The heavy-run log, one JSON line per heavy run: HEAVY_RUN_LOG; else, when HEAVY_SLOTS_DIR or
 * HEAVY_LOCK_PATH is set, `heavy-runs.jsonl` in the slots directory; else
 * `tmp/state/heavy-runs.jsonl` in the main checkout. Null outside git.
 */
export function heavyRunLogPath(root, env = process.env) {
  if (env.HEAVY_RUN_LOG) return env.HEAVY_RUN_LOG;
  if (env.HEAVY_SLOTS_DIR || env.HEAVY_LOCK_PATH) return join(heavySlotsDir(root, env), RUN_LOG_FILE);
  const main = mainCheckoutRoot(root);
  return main && join(main, "tmp", "state", RUN_LOG_FILE);
}

/** The slot files `0.lock` … `<count-1>.lock` in `dir`. */
function slotFiles(dir, count) {
  return Array.from({ length: count }, (_, i) => join(dir, `${i}.lock`));
}

/** Whether another process holds the slot file: a `flock -n` on it finds it taken. */
function slotTaken(file) {
  if (!existsSync(file)) return false;
  return spawnSync("flock", ["-n", "-E", String(BUSY), file, "true"], { stdio: "ignore" }).status === BUSY;
}

function hasFlock() {
  return !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;
}

/**
 * Starts the command under flock: writes a byte to fd 3 once flock has taken the lock, closes fd 3 so
 * the script and its jobs do not hold the pipe open, and execs the command in its place.
 */
const STARTED_WRAPPER = ["sh", "-c", 'printf x >&3; exec "$@" 3>&-', "sh"];

/**
 * Runs `flock <flags> <lock> <command…>` in its own process group, so a SIGINT or SIGTERM sent to
 * this process reaches the script under the lock and its jobs, not only flock. Resolves to the exit
 * code and whether the command started: every code is one a script may return, so a `-n` busy code
 * counts as busy only when the command never started.
 */
function runFlock(flags, lock, command, env) {
  return new Promise((resolve) => {
    const child = spawn("flock", [...flags, lock, ...STARTED_WRAPPER, ...command], {
      stdio: ["inherit", "inherit", "inherit", "pipe"],
      env,
      detached: true,
    });
    let started = false;
    child.stdio[3].on("data", () => {
      started = true;
    });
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
      resolve({ code: code ?? 128 + (SIGNALS[signal] ?? 1), started });
    });
  });
}

/**
 * Takes the heavy lock for the calling script. Returns when the caller should go on itself: the
 * lock is held by a parent (HEAVY_LOCK_HELD=1), or there is no lock to take (no flock, no git).
 * Otherwise it re-runs the script under the checkout lock and then under the first free slot, and
 * exits with the re-run's exit code. `shared` takes the checkout lock beside other shared holders,
 * excludes only a heavy run, and takes no slot.
 */
export async function holdHeavyLock(root, { shared = false } = {}) {
  if (process.env.HEAVY_LOCK_HELD) return;
  if (shared) return holdLock(heavyLockPath(root), "HEAVY_LOCK_HELD", true, "a build");
  if (process.env[CHECKOUT_HELD]) return holdHeavySlot(root);
  const held = heavySlotsDir(root) ? CHECKOUT_HELD : "HEAVY_LOCK_HELD";
  await holdLock(heavyLockPath(root), held, false, "a build or checks");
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

/**
 * Takes the harness lock `name` for the calling script, the way holdRecallLock takes the recall
 * lock: returns when HARNESS_LOCK_HELD=1 or there is no lock to take, else re-runs the script under
 * the lock and exits with its code. `shared` (a `--wait`) waits only for a run.
 */
export async function holdHarnessLock(root, name, { shared = false } = {}) {
  if (process.env[HARNESS_LOCK_HELD]) return;
  const waitingFor = shared ? `a running ${name}` : `a running ${name} or its --wait`;
  await holdLock(harnessLockPath(root, name), HARNESS_LOCK_HELD, shared, waitingFor);
}

/**
 * Records the calling script's harness run in `file`: `{ args, started }` now, and when the process
 * exits (an end, a `process.exit`, a thrown error) the same with `ended`, `code` and `last`, the
 * last line it printed on stdout. What it prints is unchanged; a file it cannot write costs a warning.
 */
export function recordHarnessRun(file, args = process.argv.slice(2)) {
  const run = { args, started: new Date().toISOString() };
  const save = (record) => {
    try {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
    } catch (error) {
      console.error(`could not write the run file ${file}: ${error.message}`);
    }
  };
  save(run);
  let last = "";
  let partial = "";
  const write = process.stdout.write.bind(process.stdout);
  process.stdout.write = (chunk, ...rest) => {
    const lines = (partial + (typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"))).split("\n");
    partial = lines.pop() ?? "";
    const line = lines.filter((l) => l.trim()).at(-1);
    if (line !== undefined) last = line;
    return write(chunk, ...rest);
  };
  process.on("exit", (code) => save({ ...run, ended: new Date().toISOString(), code, last: partial.trim() ? partial : last }));
}

/** The line `--wait` prints for the run file `file` of the harness `name`. */
export function harnessRunLine(name, file) {
  if (!existsSync(file)) return `${name}: no run recorded`;
  let run;
  try {
    run = JSON.parse(readFileSync(file, "utf8"));
  } catch {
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

/** Re-runs the calling script under `flock` on `lock` with `held`=1 set, and exits with its code; returns when there is no lock to take. */
async function holdLock(lock, held, shared, waitingFor) {
  if (!lock || !hasFlock()) return;
  closeSync(openSync(lock, "a"));
  const command = [process.execPath, ...process.execArgv, ...process.argv.slice(1)];
  const env = { ...process.env, [held]: "1" };
  const mode = shared ? ["-s"] : [];
  let run = await runFlock([...mode, "-n", "-E", String(BUSY)], lock, command, env);
  if (run.code === BUSY && !run.started) {
    console.error(`waiting for ${waitingFor} on this lock to finish (${lock})`);
    run = await runFlock(mode, lock, command, env);
  }
  process.exit(run.code);
}

/**
 * Under the checkout lock, re-runs the calling script under the first slot that frees, with
 * HEAVY_LOCK_HELD=1, logs the run, and exits with its code. Each round tries every free slot with
 * `flock -n`, so it never waits on one slot while another frees; between rounds it sleeps.
 */
async function holdHeavySlot(root) {
  const dir = heavySlotsDir(root);
  const env = { ...process.env, HEAVY_LOCK_HELD: "1" };
  delete env[CHECKOUT_HELD];
  if (!dir) {
    Object.assign(process.env, { HEAVY_LOCK_HELD: "1" });
    delete process.env[CHECKOUT_HELD];
    return;
  }
  const count = heavySlotCount();
  mkdirSync(dir, { recursive: true });
  const slots = slotFiles(dir, count);
  for (const slot of slots) closeSync(openSync(slot, "a"));
  const command = [process.execPath, ...process.execArgv, ...process.argv.slice(1)];
  const poll = slotPollMs();
  const asked = Date.now();
  let warned = false;
  for (;;) {
    const taken = slots.map(slotTaken);
    for (const [i, slot] of slots.entries()) {
      if (taken[i]) continue;
      const slotsHeld = taken.filter(Boolean).length + 1;
      const started = Date.now();
      const { code, started: ran } = await runFlock(["-n", "-E", String(BUSY)], slot, command, env);
      if (code === BUSY && !ran) {
        taken[i] = true;
        continue;
      }
      logHeavyRun(root, { asked, started, ended: Date.now(), exit: code, slotsHeld, slots: count });
      process.exit(code);
    }
    if (!warned) console.error(`waiting for a heavy-build slot (${taken.filter(Boolean).length} of ${count} in use, ${dir})`);
    warned = true;
    await new Promise((r) => setTimeout(r, poll));
  }
}

/** Milliseconds between rounds of slot tries: HEAVY_SLOT_POLL_MS when it is a whole number ≥ 1, else 3000. */
function slotPollMs(env = process.env) {
  const value = String(env.HEAVY_SLOT_POLL_MS ?? "").trim();
  return /^\d+$/.test(value) && Number(value) >= 1 ? Number(value) : DEFAULT_POLL_MS;
}

/** Appends the ended heavy run's line to the heavy-run log; a log that cannot be written costs only a warning. */
function logHeavyRun(root, run) {
  const file = heavyRunLogPath(root);
  if (!file) return;
  const checkout = resolve(root);
  const script = process.argv[1] ? relative(checkout, process.argv[1]) : "";
  const record = {
    checkout,
    command: [script, ...process.argv.slice(2)].join(" "),
    asked: new Date(run.asked).toISOString(),
    waitedMs: run.started - run.asked,
    ranMs: run.ended - run.started,
    exit: run.exit,
    slotsHeld: run.slotsHeld,
    slots: run.slots,
  };
  try {
    mkdirSync(dirname(file), { recursive: true });
    appendFileSync(file, `${JSON.stringify(record)}\n`);
  } catch (error) {
    console.error(`could not log the heavy run to ${file}: ${error.message}`);
  }
}
