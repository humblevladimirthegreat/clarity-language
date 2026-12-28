import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { fakeMachine } from "./live-process-fake.ts";
import { commonCommands, dropReading, guardJob, guardRecord, JOB_ENV, jobMb, limitsFrom, logsEnd, newJob, NOTE_ENV, noteGuardedJob, notePath, parseMeminfo, parseStat, peerReadings, READING_STALE_MS, readingsDir, report, scan, stopJob, verdict, waitingOnLock, writeReading, type ProcReader } from "./mem-guard.mjs";

type FakeProcess = { ppid: number; start?: string; state?: string; env?: string[]; anonKb?: number; cmd?: string; unreadable?: boolean };

/** A fake /proc over a table the test changes between scans; `reads` counts the reads of each file. */
function fakeProc(table: Record<number, FakeProcess>) {
  const reads: Record<string, number> = {};
  const proc: ProcReader = {
    pids: () => Object.keys(table).map(Number),
    read: (pid, file) => {
      const p = table[pid];
      reads[file] = (reads[file] ?? 0) + 1;
      if (!p) return null;
      if (file === "stat") return `${pid} (a (odd) name) ${p.state ?? "S"} ${p.ppid} ${Array.from({ length: 17 }, () => "0").join(" ")} ${p.start ?? "100"} 0`;
      if (file === "environ") return p.unreadable ? null : (p.env ?? ["PATH=/bin"]).join("\0");
      if (file === "status") return `Name:\tnode\nRssAnon:\t${String(p.anonKb ?? 0).padStart(8)} kB\nRssFile:\t     999 kB\n`;
      if (file === "cmdline") return (p.cmd ?? "").replaceAll(" ", "\0");
      throw new Error(`unexpected read of ${file}`);
    },
  };
  return { proc, reads };
}

const MARK = `${JOB_ENV}=job1`;

describe("the memory guard's readings", () => {
  it("reads a process's state, parent and start past a name with spaces and parentheses", () => {
    assert.deepEqual(parseStat(`42 (tmux: server (1)) R 7 ${Array.from({ length: 17 }, () => "0").join(" ")} 8812 0 0`), { state: "R", ppid: 7, start: "8812" });
  });

  it("reads the machine's total and available memory in MB", () => {
    assert.deepEqual(parseMeminfo("MemTotal:       32677896 kB\nMemFree:         1000000 kB\nMemAvailable:    9764400 kB\n"), { totalMb: 31912, availableMb: 9536 });
  });

  it("sets the limits from the machine's memory, and from each variable that holds a positive number", () => {
    assert.deepEqual(limitsFrom({}, 31912), { maxProcs: 250, maxMb: 19147, floorMb: 2553 });
    assert.deepEqual(limitsFrom({}, 8000), { maxProcs: 250, maxMb: 4800, floorMb: 2048 });
    assert.deepEqual(limitsFrom({ MEM_GUARD_MAX_PROCS: "40", MEM_GUARD_MAX_MB: "9000", MEM_GUARD_FLOOR_MB: "500" }, 31912), { maxProcs: 40, maxMb: 9000, floorMb: 500 });
    assert.deepEqual(limitsFrom({ MEM_GUARD_MAX_PROCS: "none", MEM_GUARD_MAX_MB: "0", MEM_GUARD_FLOOR_MB: "-1" }, 31912), { maxProcs: 250, maxMb: 19147, floorMb: 2553 });
  });
});

describe("the memory guard's job", () => {
  it("holds the root, every process with the mark, and every child of one, however it was started, and nothing else", () => {
    const { proc } = fakeProc({
      1: { ppid: 0 },
      10: { ppid: 1 }, // the root: its own environment has no mark, since it set the mark after it started
      11: { ppid: 10, env: ["A=1", MARK] },
      12: { ppid: 1, env: [MARK] }, // detached, its parent gone
      13: { ppid: 12, env: [] }, // a member's child started with a bare environment
      14: { ppid: 13, env: [] },
      20: { ppid: 1, env: [`${JOB_ENV}=job10`] }, // another job, whose mark only starts the same
      21: { ppid: 1, unreadable: true }, // another user's process
      30: { ppid: 1 }, // the process that started the root
      99: { ppid: 10, env: [MARK] }, // the guard itself
    });
    const job = newJob(10, "job1", 99);
    assert.deepEqual([...scan(job, proc).keys()].sort(), [10, 11, 12, 13, 14]);
  });

  it("finds a child listed before its parent in one scan", () => {
    const { proc } = fakeProc({ 5: { ppid: 6, env: [] }, 6: { ppid: 7, env: [] }, 7: { ppid: 1, env: [MARK] } });
    assert.deepEqual([...scan(newJob(7, "job1", 99), proc).keys()].sort(), [5, 6, 7]);
  });

  it("drops a member that ended, became a zombie, or whose pid a newer process took, and reads a foreign process's environment once", () => {
    const table: Record<number, FakeProcess> = {
      10: { ppid: 1 },
      11: { ppid: 10, env: [MARK] },
      12: { ppid: 10, env: [MARK] },
      13: { ppid: 10, env: [MARK], start: "200" },
      30: { ppid: 1 },
      31: { ppid: 1 },
    };
    const { proc, reads } = fakeProc(table);
    const job = newJob(10, "job1", 99);
    assert.equal(scan(job, proc).size, 4);
    assert.equal(reads["environ"], 2, "only the two foreign processes: the root and its children join without a read");
    delete table[11];
    table[12]!.state = "Z";
    table[13] = { ppid: 1, start: "900" };
    assert.deepEqual([...scan(job, proc).keys()], [10]);
    assert.equal(reads["environ"], 3, "the newer process at pid 13 is read; 30 and 31 are not read again");
  });

  it("keeps the job's other processes once the root is gone, and never takes a newer process at the root's pid", () => {
    const table: Record<number, FakeProcess> = { 10: { ppid: 1 }, 11: { ppid: 10, env: [MARK] } };
    const { proc } = fakeProc(table);
    const job = newJob(10, "job1", 99);
    scan(job, proc);
    table[10] = { ppid: 1, start: "900" };
    table[11]!.ppid = 1;
    assert.deepEqual([...scan(job, proc).keys()], [11]);
    delete table[11];
    assert.equal(scan(job, proc).size, 0);
  });

  it("sums the memory its processes hold alone, and lists their most common commands", () => {
    const { proc } = fakeProc({
      10: { ppid: 1, anonKb: 1024 * 100, cmd: "node scripts/test.mjs" },
      11: { ppid: 10, anonKb: 1024 * 50, cmd: "node probe.mjs" },
      12: { ppid: 10, anonKb: 1024 * 50, cmd: "node probe.mjs" },
      13: { ppid: 10 },
      30: { ppid: 1, anonKb: 1024 * 4000, cmd: "code" },
    });
    const job = newJob(10, "job1", 99);
    scan(job, proc);
    assert.equal(jobMb(job, proc), 200);
    assert.deepEqual(commonCommands(job, proc), ["2 × node probe.mjs", "1 × node scripts/test.mjs"]);
  });
});

describe("the memory guard's verdict", () => {
  const limits = { maxProcs: 250, maxMb: 19000, floorMb: 2500 };

  it("lets a full verify's numbers pass", () => {
    assert.equal(verdict({ procs: 90, heldMb: 12500, availableMb: 9000 }, limits), null);
  });

  it("stops a job over the process limit, over the memory limit, or holding 1 GB or more on a machine under its floor", () => {
    assert.deepEqual(verdict({ procs: 251, heldMb: 900, availableMb: 20000 }, limits), { reason: "processes", text: "it has 251 processes, over the limit of 250 (MEM_GUARD_MAX_PROCS)" });
    assert.deepEqual(verdict({ procs: 40, heldMb: 19001, availableMb: 9000 }, limits), { reason: "memory", text: "it holds 18.6 GB of memory, over the limit of 18.6 GB (MEM_GUARD_MAX_MB)" });
    assert.deepEqual(verdict({ procs: 40, heldMb: 1024, availableMb: 2499 }, limits), { reason: "floor", text: "the machine has 2.4 GB of memory left, under the floor of 2.4 GB (MEM_GUARD_FLOOR_MB), and it holds 1.0 GB" });
  });

  it("leaves a small job alone on a machine under its floor: the runaway is someone else's", () => {
    assert.equal(verdict({ procs: 7, heldMb: 1023, availableMb: 100 }, limits), null);
  });

  it("under the floor, leaves a job that waits on a lock alone, but still stops it over the memory limit", () => {
    // The verify stopped in realizer-follow-ups-2026-12-17: five processes holding 1.1 GB, one a `flock` on the heavy lock.
    assert.equal(verdict({ procs: 5, heldMb: 1126, availableMb: 2000, waiting: false }, limits)?.reason, "floor");
    assert.equal(verdict({ procs: 5, heldMb: 1126, availableMb: 2000, waiting: true }, limits), null);
    assert.equal(verdict({ procs: 5, heldMb: 19001, availableMb: 2000, waiting: true }, limits)?.reason, "memory");
  });

  it("finds a job waiting on a lock while its `flock` has no child, and not once it has one", () => {
    const table: Record<number, FakeProcess> = {
      10: { ppid: 1, cmd: "npm run verify -- --changed" },
      11: { ppid: 10, env: [MARK], cmd: "node scripts/verify.ts --changed" },
      12: { ppid: 11, env: [MARK], cmd: "flock -s /repo/tmp/heavy.lock node scripts/build.mjs" },
    };
    const { proc } = fakeProc(table);
    const job = newJob(10, "job1", 99);
    scan(job, proc);
    assert.equal(waitingOnLock(job, proc), true);
    table[13] = { ppid: 12, env: [MARK], cmd: "node scripts/build.mjs" };
    scan(job, proc);
    assert.equal(waitingOnLock(job, proc), false);
  });

  it("under the floor, stops only the larger of two guarded jobs, and the smaller once the larger's reading is gone", () => {
    const dir = mkdtempSync(join(tmpdir(), "mem-guard-readings-"));
    try {
      const readings = readingsDir(join(dir, "mem-guard.jsonl"));
      const now = 1_000_000;
      const machine = fakeMachine({ 11: { start: 1 }, 12: { start: 2 } });
      writeReading(readings, "small", { pid: 11, heldMb: 2000, at: now }, machine);
      writeReading(readings, "large", { pid: 12, heldMb: 5000, at: now }, machine);
      const judge = (mark: string, heldMb: number) => verdict({ procs: 40, heldMb, availableMb: 2000, mark, peers: peerReadings(readings, mark, now, machine) }, limits);
      assert.equal(judge("small", 2000), null);
      assert.deepEqual(judge("large", 5000), { reason: "floor", text: "the machine has 2.0 GB of memory left, under the floor of 2.4 GB (MEM_GUARD_FLOOR_MB), and it holds 4.9 GB, the most of the 2 guarded jobs" });
      dropReading(readings, "large");
      assert.equal(judge("small", 2000)?.reason, "floor");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("weighs no reading that is stale or whose guard is dead, whichever way the date jumps, and breaks a tie by mark", () => {
    const dir = mkdtempSync(join(tmpdir(), "mem-guard-readings-"));
    try {
      const now = 1_000_000;
      const machine = fakeMachine({ 21: { start: 1 }, 22: { start: 2 }, 23: { start: 3 }, 24: { start: 4 }, 25: { start: 5 } });
      writeReading(dir, "stale", { pid: 21, heldMb: 9000, at: now }, machine);
      machine.now.ms += READING_STALE_MS + 1;
      for (const [mark, pid] of [["gone", 22], ["b", 23], ["zombie", 24], ["reused", 25]] as const) writeReading(dir, mark, { pid, heldMb: mark === "b" ? 3000 : 9000, at: now }, machine);
      machine.procs = { 21: { start: 1 }, 23: { start: 3 }, 24: { start: 4, state: "Z" }, 25: { start: 99 } };
      for (const jump of [0, 3600_000, -3600_000]) assert.deepEqual(peerReadings(dir, "a", now + jump, machine), [{ mark: "b", heldMb: 3000 }]);
      const peers = [{ mark: "b", heldMb: 3000 }];
      assert.equal(verdict({ procs: 9, heldMb: 3000, availableMb: 100, mark: "a", peers }, limits)?.reason, "floor");
      assert.equal(verdict({ procs: 9, heldMb: 3000, availableMb: 100, mark: "c", peers }, limits), null);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("a guard's reading from elsewhere", () => {
  /** The marks weighed in a folder where `change` has moved the machine on since guard 23's reading. */
  const weighed = (change: (m: ReturnType<typeof fakeMachine>) => void, now = 1_000_000) => {
    const dir = mkdtempSync(join(tmpdir(), "mem-guard-readings-"));
    try {
      const machine = fakeMachine({ 23: { start: 3 } });
      writeReading(dir, "b", { pid: 23, heldMb: 3000, at: 1_000_000 }, machine);
      writeFileSync(join(dir, "old.json"), JSON.stringify({ pid: 23, heldMb: 2000, at: 1_000_000 }));
      change(machine);
      return peerReadings(dir, "a", now, machine).map((p) => p.mark);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  };

  it("counts from a container of this machine, and not from before a restart or from another machine", () => {
    assert.deepEqual(weighed((m) => Object.assign(m.now, { host: "container" })), ["b", "old"]);
    assert.deepEqual(weighed((m) => Object.assign(m.now, { boot: "boot-2" })), ["old"]);
    assert.deepEqual(weighed((m) => Object.assign(m.now, { host: "there", boot: "boot-2" })), ["old"]);
  });

  it("of an older version, with no stamp, is aged by the date", () => assert.deepEqual(weighed(() => {}, 1_000_000 + READING_STALE_MS + 1), ["b"]));
});

describe("a job that ended", () => {
  const limits = { maxProcs: 250, maxMb: 19000, floorMb: 2500 };

  it("leaves a line when its processes or its memory came over half its limit, or when asked for always", () => {
    assert.equal(logsEnd({ procs: 125, heldMb: 9500 }, limits), false);
    assert.equal(logsEnd({ procs: 90, heldMb: 12800 }, limits), true);
    assert.equal(logsEnd({ procs: 126, heldMb: 100 }, limits), true);
    assert.equal(logsEnd({ procs: 6, heldMb: 150 }, limits, true), true);
  });

  it("records its checkout, command, most processes and memory, and the least memory the machine had left", () => {
    const at = "2026-12-19T17:00:00.000Z";
    const base = { at, checkout: "/repo", command: "npm run verify", most: { procs: 120, heldMb: 17600 }, leastAvailableMb: 5800, limits };
    assert.deepEqual(guardRecord({ ...base, stop: null }), { at, event: "ended", checkout: "/repo", command: "npm run verify", procs: 120, heldMb: 17600, availableMb: 5800, limits });
    const stop = { reason: "floor" as const, text: "the machine has 2.4 GB of memory left", count: 41, commands: ["8 × node --test"] };
    assert.deepEqual(guardRecord({ ...base, stop }), {
      at, event: "stopped", checkout: "/repo", command: "npm run verify",
      reason: "floor", why: "the machine has 2.4 GB of memory left", stopped: 41, commands: ["8 × node --test"],
      procs: 120, heldMb: 17600, availableMb: 5800, limits,
    });
    assert.deepEqual(guardRecord({ ...base, stop: null, note: { testFiles: 3, corpus: false } }).note, { testFiles: 3, corpus: false });
  });

  it("takes a note only from the file MEM_GUARD_NOTE names", () => {
    const dir = mkdtempSync(join(tmpdir(), "mem-guard-note-"));
    try {
      const file = notePath(join(dir, "mem-guard.jsonl"), "9-a");
      noteGuardedJob({ testFiles: 2 }, {});
      assert.equal(existsSync(file), false);
      noteGuardedJob({ testFiles: 2 }, { [NOTE_ENV]: file });
      assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), { testFiles: 2 });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("stopping a job", () => {
  it("stops every process before it kills any, takes in the ones that appeared meanwhile, and kills until none is left", () => {
    const table: Record<number, FakeProcess> = { 10: { ppid: 1, cmd: "sh" }, 11: { ppid: 10, cmd: "node probe.mjs" }, 30: { ppid: 1 } };
    const { proc } = fakeProc(table);
    const job = newJob(10, "job1", 99);
    scan(job, proc);
    const signals: string[] = [];
    const sys = {
      kill: (pid: number, signal: "SIGSTOP" | "SIGKILL") => {
        signals.push(`${signal} ${pid}`);
        // 11 started one more process just before it was stopped; a killed process is gone at the next scan.
        if (signal === "SIGSTOP" && pid === 11) table[12] = { ppid: 11, env: [], cmd: "node probe.mjs" };
        if (signal === "SIGKILL") delete table[pid];
      },
      pause: () => {},
    };
    assert.deepEqual(stopJob(job, proc, sys), { count: 3, commands: ["2 × node probe.mjs", "1 × sh"] });
    assert.deepEqual(signals, ["SIGSTOP 10", "SIGSTOP 11", "SIGSTOP 12", "SIGKILL 10", "SIGKILL 11", "SIGKILL 12"]);
    assert.ok(table[30], "a process outside the job is never signalled");
  });

  it("reports the job, the reason, the common commands and where to look", () => {
    const text = report("npm test -- a.test.ts", 10, "it has 251 processes, over the limit of 250 (MEM_GUARD_MAX_PROCS)", { count: 251, commands: ["240 × node probe.mjs"] });
    assert.deepEqual(text.split("\n").slice(0, 3), [
      "mem-guard: stopped npm test -- a.test.ts (pid 10) and all 251 of its processes: it has 251 processes, over the limit of 250 (MEM_GUARD_MAX_PROCS).",
      "mem-guard: its most common commands:",
      "mem-guard:   240 × node probe.mjs",
    ]);
    assert.match(text, /docs\/meta\/testing\.md#lean-tests.*MEM_GUARD=0 turns the guard off\.$/);
  });
});

describe("guardJob", () => {
  const fake = (hasProc = true) => {
    const started: { args: string[]; detached: boolean; marked: boolean }[] = [];
    const order: string[] = [];
    const env: NodeJS.ProcessEnv = {};
    const sys = {
      start: (_command: string, args: string[], options: { detached: true; env: NodeJS.ProcessEnv }) => {
        started.push({ args, detached: options.detached, marked: JOB_ENV in options.env });
        order.push("start");
        return { unref: () => void order.push("unref") };
      },
      hasProc: () => hasProc,
      prefer: () => void order.push("prefer"),
    };
    return { started, order, env, sys };
  };

  it("starts one detached guard on this process, before it marks the job and raises its own kill preference", () => {
    const { started, order, env, sys } = fake();
    const job = guardJob("npm test", { env, sys, checkout: "/repo", log: "/logs/mem-guard.jsonl", peaks: true });
    assert.match(job ?? "", new RegExp(`^${process.pid}-`));
    assert.equal(env[JOB_ENV], job);
    assert.equal(env[NOTE_ENV], notePath("/logs/mem-guard.jsonl", job!));
    assert.deepEqual(order, ["start", "unref", "prefer"]);
    assert.deepEqual(started[0]!.args.slice(1), [String(process.pid), job, "npm test", "/logs/mem-guard.jsonl", "/repo", "1"]);
    assert.match(started[0]!.args[0]!, /runner\/src\/lib\/mem-guard\.mjs$/);
    assert.deepEqual([started[0]!.detached, started[0]!.marked], [true, false]);
  });

  it("starts nothing under a guarded job, with MEM_GUARD=0, or without /proc", () => {
    for (const [env, hasProc] of [[{ [JOB_ENV]: "1-a" }, true], [{ MEM_GUARD: "0" }, true], [{}, false]] as const) {
      const { started, order, sys } = fake(hasProc);
      const given = { ...env };
      assert.equal(guardJob("npm test", { env: given, sys, log: "/logs/mem-guard.jsonl" }), null);
      assert.deepEqual([started.length, order, given], [0, [], env]);
    }
  });
});

// Spawned on purpose, the guard's one real-process test: a real guard reads the real /proc and stops a real job, a
// shell and three sleeps, one of them detached and one started with a bare environment. Nothing here can multiply.
describe("the memory guard as a process", { skip: process.platform === "linux" ? false : "no /proc on this system" }, () => {
  it("stops a job over its process limit, every process of it, and says why on stderr and in a record of its log", async () => {
    const dir = mkdtempSync(join(tmpdir(), "mem-guard-"));
    try {
      const log = join(dir, "state", "mem-guard.jsonl");
      const mark = `test-${process.pid}`;
      const root = spawn("sh", ["-c", "sleep 60 & setsid sleep 60 & env -i sleep 60 & echo started; wait"], { stdio: ["ignore", "pipe", "ignore"], env: { PATH: process.env["PATH"], [JOB_ENV]: mark } });
      // All three are started before the guard is, so its first reading already finds the job over its limit.
      await once(root.stdout, "data");
      const note = notePath(log, mark);
      noteGuardedJob({ testFiles: 4 }, { [NOTE_ENV]: note });
      const guard = spawn(process.execPath, [join(import.meta.dirname, "mem-guard.mjs"), String(root.pid), mark, "the test job", log, "/repo", "0"], {
        stdio: ["ignore", "ignore", "pipe"],
        env: { PATH: process.env["PATH"], MEM_GUARD_MAX_PROCS: "3", MEM_GUARD_TICK_MS: "5" },
      });
      let stderr = "";
      guard.stderr.on("data", (chunk) => (stderr += chunk));
      const [[code], [, signal]] = await Promise.all([once(guard, "close"), once(root, "exit")]);
      assert.deepEqual([code, signal], [0, "SIGKILL"]);
      assert.match(stderr, /^mem-guard: stopped the test job \(pid \d+\) and all 4 of its processes: it has 4 processes, over the limit of 3 \(MEM_GUARD_MAX_PROCS\)\.\nmem-guard: its most common commands:\n/);
      const records = readFileSync(log, "utf8").trim().split("\n").map((line) => JSON.parse(line) as Record<string, unknown>);
      assert.equal(records.length, 1);
      assert.deepEqual([records[0]!["event"], records[0]!["checkout"], records[0]!["command"], records[0]!["reason"], records[0]!["stopped"], records[0]!["procs"]], ["stopped", "/repo", "the test job", "processes", 4, 4]);
      assert.deepEqual([records[0]!["note"], existsSync(note)], [{ testFiles: 4 }, false]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
