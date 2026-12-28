#!/usr/bin/env node
// The memory guard: a small process beside each test run, build and verify that stops the whole job, every process
// it started, before a runaway freezes the machine. On 2026-12-12 a test's child imported its test file, each child
// started the test's children again, and the machine ran out of memory three times; nothing stopped it, since the
// children were detached and no limit watched the job as a whole.
//
// guardJob() is called by `scripts/test.mjs`, `scripts/build.mjs`, `scripts/verify.ts` and `scripts/engine-diff.ts`
// before their first job. The first of them in a job starts the guard, detached, and marks the job in its environment
// (MEM_GUARD_JOB), which every process it starts inherits; a script that finds the mark is already guarded and starts
// nothing. It also raises its own `oom_score_adj`, so the kernel and earlyoom pick a job's processes before an editor
// or a session.
//
// The guard's job is its root process, every process that carries the mark, and every child of one of those (a child
// started with a bare environment), found by reading /proc four times a second. It stops the job when:
// - the job has more than MEM_GUARD_MAX_PROCS processes (default 250; a full verify has about 75);
// - the job holds more than MEM_GUARD_MAX_MB of memory (default 60% of the machine's; a full verify holds about 12 GB,
//   its test shards, which the build runs after its other jobs; 2026-12-19, cold, on a 31 GB machine);
// - the machine has less than MEM_GUARD_FLOOR_MB available (default 8% of its memory, at least 2 GB), the job holds
//   1 GB or more, so a small run beside someone else's runaway is left alone, and no other guarded job holds more, so
//   the floor stops the one job whose stop frees the most, not every job that reads the floor (on 2026-12-19 the
//   floor stopped ten verifies in 45 minutes, three of them holding under 2 GB). The guards learn each other's memory
//   from a shared folder, `mem-guard-jobs/` beside the log (readingsDir): each guard writes its job's memory there at
//   every reading (writeReading) and removes it when it ends; under the floor it reads the others' (peerReadings),
//   leaving out a reading over READING_STALE_MS old or whose guard is dead (live-process.mjs). A guard whose job is not the largest
//   leaves it running and checks again at its next reading, once the largest job's guard has stopped it. A guard with
//   no log has no folder and judges its job alone.
// To stop it, the guard sends SIGSTOP to every process of the job until no new one appears, so nothing can start
// another, then SIGKILL to them all. It prints one report on the job's stderr. It ends when the job has no process left.
//
// Its log is one file for every checkout of the clone, `mem-guard.jsonl` beside the heavy-run log (memGuardLogPath,
// runner/src/lib/heavy-lock.mjs; MEM_GUARD_LOG names another), so a stop in a worktree outlives the worktree. It holds one
// JSON line (guardRecord) per stopped job, and one per job that ended past half a limit, or every job that ended when
// its guardJob asked for peaks (a full build or verify, a scoped check) or under MEM_GUARD_PEAKS=1: the checkout, the
// command, the most processes and memory the job had and the least memory the machine had left, so the limits and the
// free memory a heavy run starts with can be checked against real runs. A job can add a `note` to its line: guardJob
// names a note file in MEM_GUARD_NOTE, a process of the job writes it with noteGuardedJob (a scoped check: how many
// test files and lint jobs it ran), and the guard reads it into the line and removes it when the job ends. `npm run machine-load`, the runner's status and
// `token-report --around` read it. MEM_GUARD=0 turns the guard off.
// Outside Linux (no /proc) there is no guard.
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { memGuardLogPath } from "./heavy-lock.mjs";
import { holderOf, realMachine, sinceStamp, steadyStamp, stillHeld } from "./live-process.mjs";

/** The environment variable that marks a guarded job's processes; its value is the job's id. */
export const JOB_ENV = "MEM_GUARD_JOB";
/** How often the guard checks that the root is alive, and how many of those checks pass between two readings of /proc. */
const TICK_MS = 50;
const SCAN_EVERY = 5;
/** The memory a job must hold before the machine's floor stops it. */
const FLOOR_SHARE_MB = 1024;
/** The folder of the guards' readings, beside the log (readingsDir). */
const READINGS_DIR = "mem-guard-jobs";
/**
 * Age past which another guard's reading counts for nothing: a guard reads every quarter second, so a reading this old
 * is a guard that has stopped reading.
 */
export const READING_STALE_MS = 5000;
/** The `oom_score_adj` of a job's processes (0 is the default; higher dies first). */
const OOM_SCORE_ADJ = "500";

/** The environment variable that names the job's note file (noteGuardedJob). */
export const NOTE_ENV = "MEM_GUARD_NOTE";
/** The folder of note files, beside the guard's log. */
const NOTES_DIR = "mem-guard-notes";

const GUARD = fileURLToPath(import.meta.url);

/** The limits for a machine with `totalMb` of memory; a variable holding a positive number replaces its default. */
export function limitsFrom(env, totalMb) {
  const number = (name, standard) => (Number(env[name]) > 0 ? Number(env[name]) : standard);
  return {
    maxProcs: number("MEM_GUARD_MAX_PROCS", 250),
    maxMb: number("MEM_GUARD_MAX_MB", Math.round(totalMb * 0.6)),
    floorMb: number("MEM_GUARD_FLOOR_MB", Math.max(2048, Math.round(totalMb * 0.08))),
  };
}

/** A process's state letter, parent and start time, from its /proc `stat` line (the name may hold spaces and parentheses). */
export function parseStat(text) {
  const fields = text.slice(text.lastIndexOf(")") + 2).split(" ");
  return { state: fields[0], ppid: Number(fields[1]), start: fields[19] };
}

/** The machine's total and available memory in MB, from /proc/meminfo. */
export function parseMeminfo(text) {
  const mb = (name) => Math.round(Number(new RegExp(`^${name}:\\s+(\\d+) kB`, "m").exec(text)?.[1]) / 1024);
  return { totalMb: mb("MemTotal"), availableMb: mb("MemAvailable") };
}

/** A new job: its root's pid, its mark, and the guard's own pid, which is never part of it. */
export const newJob = (root, mark, self) => ({ root, mark, self, rootSeen: false, members: new Map(), foreign: new Map() });

/**
 * Reads /proc once and brings the job's members up to date: a process leaves when it is gone, a zombie, or its pid
 * belongs to a newer process; one joins when it is the root, a member's child, or carries the mark. A process seen
 * without the mark is remembered as foreign, so its environment is read once; it still joins when its parent does.
 */
export function scan(job, proc) {
  const seen = new Map();
  for (const pid of proc.pids()) {
    if (pid === job.self) continue;
    const stat = proc.read(pid, "stat");
    if (stat === null) continue;
    const { state, ppid, start } = parseStat(stat);
    if (state !== "Z" && state !== "X") seen.set(pid, { ppid, start });
  }
  for (const known of [job.members, job.foreign]) for (const [pid, start] of known) if (seen.get(pid)?.start !== start) known.delete(pid);
  const marked = `${JOB_ENV}=${job.mark}`;
  for (let grew = true; grew; ) {
    grew = false;
    for (const [pid, { ppid, start }] of seen) {
      if (job.members.has(pid)) continue;
      let joins = (pid === job.root && !job.rootSeen) || job.members.has(ppid);
      if (!joins && !job.foreign.has(pid)) {
        const environ = proc.read(pid, "environ");
        if (environ === null) continue;
        joins = environ.split("\0").includes(marked);
        if (!joins) job.foreign.set(pid, start);
      }
      if (!joins) continue;
      job.members.set(pid, start);
      job.foreign.delete(pid);
      grew = true;
    }
  }
  if (seen.has(job.root)) job.rootSeen = true;
  return job.members;
}

/** The memory the job's processes hold that no other process shares, in MB: the sum of their `RssAnon`. */
export function jobMb(job, proc) {
  let kb = 0;
  for (const pid of job.members.keys()) kb += Number(/^RssAnon:\s+(\d+) kB/m.exec(proc.read(pid, "status") ?? "")?.[1] ?? 0);
  return Math.round(kb / 1024);
}

/**
 * Whether the job waits on a lock: some member is a `flock` (its command line's first word) that has not yet started
 * its command, so no member has it as its parent. Such a job frees nothing by its stop (realizer-follow-ups-2026-12-17:
 * the floor stopped two verifies whose `flock -s …/heavy.lock` waited for another run).
 */
export function waitingOnLock(job, proc) {
  const parents = new Set();
  const locks = [];
  for (const pid of job.members.keys()) {
    const stat = proc.read(pid, "stat");
    if (stat !== null) parents.add(parseStat(stat).ppid);
    const first = (proc.read(pid, "cmdline") ?? "").split("\0")[0];
    if (first.split("/").pop() === "flock") locks.push(pid);
  }
  return locks.some((pid) => !parents.has(pid));
}

const gb = (mb) => `${(mb / 1024).toFixed(1)} GB`;

/**
 * Why the job is stopped, or null: too many processes, too much memory, or a machine nearly out of it while no other
 * guarded job holds more and the job does not wait on a lock (`waiting`, waitingOnLock). `mark` is the job's own,
 * `peers` the other jobs' readings (peerReadings); of two jobs that hold the same, the one whose mark sorts first is
 * the largest. `reason` is the kind (`processes`, `memory`, `floor`), `text` the words of the report.
 */
export function verdict({ procs, heldMb, availableMb, mark = "", peers = [], waiting = false }, { maxProcs, maxMb, floorMb }) {
  if (procs > maxProcs) return { reason: "processes", text: `it has ${procs} processes, over the limit of ${maxProcs} (MEM_GUARD_MAX_PROCS)` };
  if (heldMb > maxMb) return { reason: "memory", text: `it holds ${gb(heldMb)} of memory, over the limit of ${gb(maxMb)} (MEM_GUARD_MAX_MB)` };
  if (availableMb >= floorMb || heldMb < FLOOR_SHARE_MB || waiting) return null;
  const larger = peers.find((p) => p.heldMb > heldMb || (p.heldMb === heldMb && p.mark < mark));
  if (larger) return null;
  const others = peers.length ? `, the most of the ${peers.length + 1} guarded jobs` : "";
  return { reason: "floor", text: `the machine has ${gb(availableMb)} of memory left, under the floor of ${gb(floorMb)} (MEM_GUARD_FLOOR_MB), and it holds ${gb(heldMb)}${others}` };
}

/** The folder of the guards' readings for log `log`: `mem-guard-jobs/` beside it. */
export function readingsDir(log) {
  return join(dirname(log), READINGS_DIR);
}

/**
 * Writes job `mark`'s reading into `dir`: its guard `pid` (holderOf), the memory the job holds, and when, by the steady
 * clock (`stamp`) and in epoch ms (`at`, which a guard of an older version, in a worktree behind, reads). A reader never
 * sees half a file.
 */
export function writeReading(dir, mark, { pid, heldMb, at }, machine = realMachine) {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${mark}.json`);
  writeFileSync(`${file}.${pid}.tmp`, `${JSON.stringify({ ...holderOf(pid, machine), heldMb, at, stamp: steadyStamp(machine) })}\n`);
  renameSync(`${file}.${pid}.tmp`, file);
}

/** Removes job `mark`'s reading from `dir`, when it is there. */
export function dropReading(dir, mark) {
  rmSync(join(dir, `${mark}.json`), { force: true });
}

/**
 * The readings in `dir` of every job but `mark`, each `{ mark, heldMb }`, leaving out one over READING_STALE_MS old and
 * one whose guard is dead. The age is by the steady clock, so a reading of another boot, before a restart or of another
 * machine, whose memory is not this one's, has none and is left out. A reading an older version wrote, with no `stamp`,
 * is aged by its `at` against `now` (epoch ms).
 */
export function peerReadings(dir, mark, now, machine = realMachine) {
  if (!existsSync(dir)) return [];
  const peers = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".json") || name === `${mark}.json`) continue;
    let reading;
    try {
      reading = JSON.parse(readFileSync(join(dir, name), "utf8"));
    } catch (error) {
      if (error?.code !== "ENOENT" && !(error instanceof SyntaxError)) throw error;
      continue; // fallback: optional data: its guard removed it between the listing and the read
    }
    const age = reading.stamp ? sinceStamp(reading.stamp, machine) : now - reading.at;
    if (age === null || age > READING_STALE_MS || !stillHeld(reading, machine)) continue;
    peers.push({ mark: name.slice(0, -".json".length), heldMb: reading.heldMb });
  }
  return peers;
}

/** The job's most common command lines, most common first, each with its count. */
export function commonCommands(job, proc, most = 3) {
  const counts = new Map();
  for (const pid of job.members.keys()) {
    const line = (proc.read(pid, "cmdline") ?? "").replaceAll("\0", " ").trim().slice(0, 160);
    if (line) counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, most).map(([line, count]) => `${count} × ${line}`);
}

/**
 * Stops the job: SIGSTOP to every member, reading /proc again until a pass finds no new one (a stopped process starts
 * nothing), then SIGKILL to all, again until none is left. Returns how many it stopped and their common commands.
 */
export function stopJob(job, proc, sys) {
  const stopped = new Set();
  for (let pass = 0; pass < 50; pass++) {
    const fresh = [...scan(job, proc).keys()].filter((pid) => !stopped.has(pid));
    if (!fresh.length) break;
    for (const pid of fresh) {
      sys.kill(pid, "SIGSTOP");
      stopped.add(pid);
    }
  }
  const commands = commonCommands(job, proc);
  for (let pass = 0; pass < 50 && scan(job, proc).size; pass++) {
    for (const pid of job.members.keys()) sys.kill(pid, "SIGKILL");
    sys.pause(20);
  }
  return { count: stopped.size, commands };
}

/** The report of a stopped job, one block of lines. */
export function report(name, root, reason, { count, commands }) {
  return [
    `mem-guard: stopped ${name} (pid ${root}) and all ${count} of its processes: ${reason}.`,
    ...(commands.length ? ["mem-guard: its most common commands:", ...commands.map((line) => `mem-guard:   ${line}`)] : []),
    "mem-guard: a full verify has about 75 processes and holds about 12 GB. Look for a process that starts itself again",
    "mem-guard: (docs/meta/testing.md#lean-tests, a child process that cannot multiply). The variable named above raises a limit; MEM_GUARD=0 turns the guard off.",
  ].join("\n");
}

/** Whether a job that ended leaves a line in the log: when its processes or its memory came over half its limit, or `always`. */
export function logsEnd({ procs, heldMb }, { maxProcs, maxMb }, always = false) {
  return always || procs > maxProcs / 2 || heldMb > maxMb / 2;
}

/**
 * One line of the guard's log, for a job that was stopped (`stop` given) or that ended: when, the job's checkout and
 * command, the most processes and memory it had, the least memory the machine had left while it ran, and the limits;
 * a stop adds its reason's kind and words, how many processes it stopped and their most common commands.
 */
export function guardRecord({ at, checkout, command, most, leastAvailableMb, limits, stop, note = null }) {
  const stopped = stop ? { reason: stop.reason, why: stop.text, stopped: stop.count, commands: stop.commands } : {};
  return { at, event: stop ? "stopped" : "ended", checkout, command, ...stopped, procs: most.procs, heldMb: most.heldMb, availableMb: leastAvailableMb, limits, ...(note ? { note } : {}) };
}

/** The note file of job `job` whose guard logs to `log`: `mem-guard-notes/<job>.json` beside the log. */
export function notePath(log, job) {
  return join(dirname(log), NOTES_DIR, `${job}.json`);
}

/**
 * Writes `fields` as the note of the guarded job this process belongs to, which its guard adds to the job's line in
 * its log; a later note replaces an earlier one. Does nothing when no guard logs this job (MEM_GUARD_NOTE unset).
 */
export function noteGuardedJob(fields, env = process.env) {
  const file = env[NOTE_ENV];
  if (!file) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(fields)}\n`);
}

/** The note in `file`, removed once read, or null when the job wrote none. */
function takeNote(file) {
  if (!file || !existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) { // fallback: optional data: a note cut short (the job was stopped as it wrote it) adds nothing to the line
    if (!(error instanceof SyntaxError)) throw error;
    return null;
  } finally {
    rmSync(file, { force: true });
  }
}

/** /proc, read by pid and file; a file that is gone or not ours to read is null. */
export const realProc = {
  pids: () => readdirSync("/proc").filter((name) => /^\d+$/.test(name)).map(Number),
  read: (pid, file) => {
    try {
      return readFileSync(`/proc/${pid}/${file}`, "utf8");
    } catch (error) {
      if (!["ENOENT", "ESRCH", "EACCES", "EPERM"].includes(error?.code)) throw error;
      return null; // fallback: optional data: the process ended between the listing and the read, or belongs to another user
    }
  },
};

const realSys = {
  kill: (pid, signal) => {
    try {
      process.kill(pid, signal);
    } catch (error) {
      if (error?.code !== "ESRCH") throw error;
      // fallback: optional data: the process ended before the signal, which is the aim
    }
  },
  pause: (ms) => void Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms),
};

/**
 * Starts the guard for this process and everything it starts, unless an ancestor's guard already covers it
 * (MEM_GUARD_JOB is set), MEM_GUARD is `0`, or there is no /proc. `log` is the file the guard appends its records to
 * (memGuardLogPath, null for none), `checkout` the job's checkout, and `peaks` asks for a record at the job's end
 * whatever its peak (a full build or verify, a scoped check). With a log, it names the job's note file in
 * MEM_GUARD_NOTE (noteGuardedJob). Returns the job's id, or null when it started nothing.
 */
export function guardJob(name, { env = process.env, sys = {}, checkout = process.cwd(), log, peaks = false } = {}) {
  const { start = spawn, hasProc = () => existsSync("/proc/meminfo"), prefer = () => writeFileSync("/proc/self/oom_score_adj", OOM_SCORE_ADJ) } = sys;
  if (env[JOB_ENV] || env["MEM_GUARD"] === "0" || !hasProc()) return null;
  const job = `${process.pid}-${Date.now().toString(36)}`;
  // Found only here, past the checks: a guarded job's scripts start no git.
  const file = log === undefined ? memGuardLogPath(checkout, env) : log;
  // Started before the mark is set and before this process is preferred, so the guard is neither marked nor preferred.
  start(process.execPath, [GUARD, String(process.pid), job, name, file ?? "", checkout, peaks ? "1" : "0"], { detached: true, stdio: ["ignore", "ignore", "inherit"], env }).unref();
  env[JOB_ENV] = job;
  if (file) env[NOTE_ENV] = notePath(file, job);
  prefer();
  return job;
}

if (process.argv[1] === GUARD) {
  const [rootArg, mark, name, log, checkout, peaks] = process.argv.slice(2);
  const root = Number(rootArg);
  const job = newJob(root, mark, process.pid);
  const limits = limitsFrom(process.env, parseMeminfo(readFileSync("/proc/meminfo", "utf8")).totalMb);
  const every = Number(process.env["MEM_GUARD_TICK_MS"]) > 0 ? Number(process.env["MEM_GUARD_TICK_MS"]) : TICK_MS;
  const always = peaks === "1" || process.env["MEM_GUARD_PEAKS"] === "1";
  let tick = 0;
  let rootGone = false;
  const most = { procs: 0, heldMb: 0 };
  let leastAvailableMb = Infinity;
  const note = log ? notePath(log, mark) : null;
  const readings = log ? readingsDir(log) : null;
  const end = () => {
    if (readings) dropReading(readings, mark);
    process.exit(0);
  };
  const logged = (stop) => {
    if (!log) return;
    const record = guardRecord({ at: new Date().toISOString(), checkout, command: name, most, leastAvailableMb, limits, stop, note: takeNote(note) });
    mkdirSync(dirname(log), { recursive: true });
    appendFileSync(log, `${JSON.stringify(record)}\n`);
  };
  const check = () => {
    const stat = rootGone ? null : realProc.read(root, "stat");
    const gone = !rootGone && (stat === null || parseStat(stat).state === "Z");
    if (gone) rootGone = true;
    // Between two readings only the root is watched, so a job that ends is noticed at once.
    if (tick++ % SCAN_EVERY && !gone) return;
    if (!scan(job, realProc).size) {
      if (most.procs && logsEnd(most, limits, always)) logged(null);
      else takeNote(note);
      end();
    }
    const heldMb = jobMb(job, realProc);
    const { availableMb } = parseMeminfo(readFileSync("/proc/meminfo", "utf8"));
    most.procs = Math.max(most.procs, job.members.size);
    most.heldMb = Math.max(most.heldMb, heldMb);
    leastAvailableMb = Math.min(leastAvailableMb, availableMb);
    if (readings) writeReading(readings, mark, { pid: process.pid, heldMb, at: Date.now() });
    // The others' readings are read only under the floor, the one verdict that weighs them.
    const peers = readings && availableMb < limits.floorMb ? peerReadings(readings, mark, Date.now()) : [];
    const waiting = availableMb < limits.floorMb && waitingOnLock(job, realProc);
    const found = verdict({ procs: job.members.size, heldMb, availableMb, mark, peers, waiting }, limits);
    if (!found) return;
    const stopped = stopJob(job, realProc, realSys);
    const text = report(name, root, found.text, stopped);
    logged({ ...found, ...stopped });
    try {
      process.stderr.write(`${text}\n`);
    } catch (error) {
      if (error?.code !== "EPIPE") throw error;
      // fallback: optional data: nobody reads the job's stderr any more; the log holds the record
    }
    end();
  };
  check();
  setInterval(check, every);
}
