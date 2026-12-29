// The lock and slot logic of runner/src/lib/heavy-lock.mjs runs in this process on a fake flock (fakeFlock), under
// mocked timers and an injected clock, so a wait, a poll or a timeout takes no real time. One test runs real
// processes under real flock locks, for the wiring: scripts/npm-ci.mjs as a heavy run, and a holder waiting on it.
// Each test points the locks at temp files and its slots and run log into a temp folder, so it never contends
// with a real build's locks or slots.
import assert from "node:assert/strict";
import { type ChildProcess, spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it, type TestContext } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { replay } from "./git-replay.ts";
import type { GitRun } from "./git-run.ts";
import { SCENES } from "./git-scenes/heavy-lock.ts";
import {
  type HarnessRunProcess,
  harnessRunLine,
  hasFlock,
  heavySlotCount,
  heldHeavySlots,
  holdHeavyLock,
  holdReadLock,
  holdTestSlot,
  type HeavyLockSys,
  logParentWait,
  LOCK_WAITED_FROM,
  LOW_MEMORY,
  memGuardLogPath,
  memoryCheck,
  parentWaitLogPath,
  recordHarnessRun,
  testSlotCount,
  testSlotsDir,
  TIMED_OUT,
  waitForMemory,
} from "./heavy-lock.mjs";
import { type FakeProcess, fakeMachine, machineAt } from "./live-process-fake.ts";
import { holderOf } from "./live-process.mjs";

// test-process: own

const MODULE = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "heavy-lock.mjs")).href;
/** The mocked clock's start. */
const NOW = Date.parse("2026-12-12T10:00:00.000Z");
/** The source's defaults: the poll between slot rounds, the report interval, the run cap. */
const POLL_MS = 3000;
const REPORT_MS = 5 * 60_000;
/** `/proc/meminfo` text of a 32 GB machine with `availableGb` available. */
const meminfo = (availableGb: number) => `MemTotal: ${32 * 1024 * 1024} kB\nMemFree: 1024 kB\nMemAvailable: ${availableGb * 1024 * 1024} kB\n`;
const CAP_MS = 15 * 60_000;

/** One `flock` the code under test started, or a holder a test placed: its lock, its mode, and whether it runs. */
interface FakeRun {
  pid: number;
  lock: string;
  shared: boolean;
  /** Blocking (no `-n`): waits in line while the lock is taken. */
  wait: boolean;
  args: readonly string[];
  env: NodeJS.ProcessEnv | undefined;
  started: boolean;
  ended: boolean;
  /** Survives a SIGTERM, as a script that ignores it does; only SIGKILL ends it. */
  ignoreTerm: boolean;
  child: ChildProcess;
  /** Ends the run with `code` (or `signal`), frees its lock, and starts each waiting run the lock now admits. */
  end: (code: number | null, signal?: NodeJS.Signals | null) => void;
}

/**
 * flock over a table of held files. A run starts (writing to its fd 3, as STARTED_WRAPPER does) when its lock is free,
 * or held only shared and it is shared; a `-n` run on a taken lock ends 75 without starting; any other waits in line
 * until the lock frees. `flock -n … true` (a slot check) exits 75 when any run holds the file. A SIGTERM to a run's
 * group ends it (unless `ignoreTerm`), a SIGKILL always; `exit` records the code a hold function exits with. The
 * machine has this process and waiters 4242 and 4243, and its steady clock runs with the mocked one.
 */
function fakeFlock() {
  const runs: FakeRun[] = [];
  const kills: [number, NodeJS.Signals | number][] = [];
  const machine = machineAt(() => Date.now(), { [process.pid]: { start: 100 }, 4242: { start: 200 }, 4243: { start: 300 } });
  const exits: number[] = [];
  let nextPid = 90_000;
  const holding = (lock: string) => runs.filter((r) => r.lock === lock && r.started && !r.ended);
  const free = (lock: string, shared: boolean) => holding(lock).every((r) => shared && r.shared);
  const start = (run: FakeRun) => {
    run.started = true;
    (run.child.stdio[3] as unknown as EventEmitter).emit("data", Buffer.from("x"));
  };
  const drain = () => {
    for (const r of runs) if (r.wait && !r.started && !r.ended && free(r.lock, r.shared)) start(r);
  };
  const make = (lock: string, shared: boolean, wait: boolean, args: readonly string[], env?: NodeJS.ProcessEnv): FakeRun => {
    const pid = nextPid++;
    const child = Object.assign(new EventEmitter(), { pid, stdio: [null, null, null, new EventEmitter()] }) as unknown as ChildProcess;
    const run: FakeRun = {
      pid,
      lock,
      shared,
      wait,
      args,
      env,
      started: false,
      ended: false,
      ignoreTerm: false,
      child,
      end: (code, signal = null) => {
        if (run.ended) return;
        run.ended = true;
        child.emit("close", code, signal);
        drain();
      },
    };
    runs.push(run);
    return run;
  };
  const spawnFake = (command: string, args: readonly string[], options: { env?: NodeJS.ProcessEnv }) => {
    assert.equal(command, "flock");
    let i = 0;
    let shared = false;
    let wait = true;
    for (; ; i++) {
      const arg = args[i];
      if (arg === "-s") shared = true;
      else if (arg === "-n") wait = false;
      else if (arg === "-E") i++;
      else break;
    }
    const run = make(args[i]!, shared, wait, args, options.env);
    process.nextTick(() => {
      if (free(run.lock, shared)) start(run);
      else if (!wait) run.end(75);
    });
    return run.child;
  };
  const spawnSyncFake = (command: string, args: readonly string[]) => {
    assert.equal(command, "flock");
    if (args[0] === "--version") return { status: 0, error: undefined };
    return { status: holding(args.at(-2)!).length ? 75 : 0, error: undefined };
  };
  const sys: Partial<HeavyLockSys> = {
    meminfo: () => meminfo(32),
    now: () => Date.now(),
    machine,
    sleep: (ms) => new Promise<void>((r) => setTimeout(r, ms)),
    spawn: spawnFake as unknown as HeavyLockSys["spawn"],
    spawnSync: spawnSyncFake as unknown as HeavyLockSys["spawnSync"],
    kill: (pid, signal) => {
      kills.push([pid, signal]);
      const run = runs.find((r) => r.pid === -pid && !r.ended);
      if (run && (signal === "SIGKILL" || (signal === "SIGTERM" && !run.ignoreTerm))) run.end(null, signal);
    },
    exit: (code) => void exits.push(code),
  };
  /** A run of another process holding `lock` until the test ends it. */
  const hold = (lock: string, shared = false) => {
    const run = make(lock, shared, true, []);
    start(run);
    return run;
  };
  /** The runs the code under test started, in order. */
  const spawned = () => runs.filter((r) => r.args.length > 0);
  return { runs, kills, exits, machine, sys, hold, spawned };
}

/** Lets every pending callback and promise of the code under test run; setImmediate is not mocked. */
async function settle(): Promise<void> {
  for (let i = 0; i < 10; i++) await new Promise((r) => setImmediate(r));
}

/** Mocks the timers and Date from NOW, and collects what the code under test logs with console.error. */
function setup(t: TestContext): string[] {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: NOW });
  const errors: string[] = [];
  t.mock.method(console, "error", (...args: unknown[]) => void errors.push(args.join(" ")));
  return errors;
}

/** Moves the mocked clock on by `ms` in steps of `step`, settling after each, so a timer the code sets on waking fires too. */
async function advance(t: TestContext, ms: number, step = POLL_MS): Promise<void> {
  for (let done = 0; done < ms; done += step) {
    t.mock.timers.tick(Math.min(step, ms - done));
    await settle();
  }
}

describe("heavy lock on a fake flock", () => {
  let dir = "";
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "heavy-lock-"));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));
  const heavy = () => join(dir, "heavy.lock");
  const readLock = () => join(dir, "read.lock");
  const env = (more: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv => ({ HEAVY_LOCK_PATH: heavy(), READ_LOCK_PATH: readLock(), ...more });

  it("re-runs the script under flock -n on the checkout lock, with HEAVY_CHECKOUT_HELD=1, and exits with its code", async (t) => {
    const errors = setup(t);
    const f = fakeFlock();
    const done = holdHeavyLock(dir, { env: env(), sys: f.sys });
    await settle();
    const [run, ...more] = f.spawned();
    assert.ok(run && more.length === 0);
    assert.deepEqual(run.args.slice(0, 4), ["-n", "-E", "75", heavy()]);
    assert.deepEqual(run.args.slice(8), [process.execPath, ...process.execArgv, ...process.argv.slice(1)]);
    assert.equal(run.env?.["HEAVY_CHECKOUT_HELD"], "1");
    run.end(3);
    await done;
    assert.deepEqual(f.exits, [3]);
    assert.deepEqual(errors, []);
  });

  it("waits only when the lock is held in a mode its own excludes, naming what it waits for", async (t) => {
    const cases: { held: "heavy" | "read"; heldShared: boolean; take: "heavy" | "read"; shared: boolean; waits: string | null }[] = [
      { held: "heavy", heldShared: false, take: "heavy", shared: false, waits: "a build or checks" },
      { held: "heavy", heldShared: true, take: "heavy", shared: true, waits: null },
      { held: "heavy", heldShared: true, take: "heavy", shared: false, waits: "a build or checks" },
      { held: "heavy", heldShared: false, take: "heavy", shared: true, waits: "a build" },
      { held: "read", heldShared: false, take: "read", shared: true, waits: "a reading check" },
      { held: "read", heldShared: true, take: "read", shared: false, waits: "a reading check or a merge" },
      { held: "heavy", heldShared: false, take: "read", shared: false, waits: null },
    ];
    for (const c of cases) {
      const errors = setup(t);
      const f = fakeFlock();
      const lock = c.take === "heavy" ? heavy() : readLock();
      const holder = f.hold(c.held === "heavy" ? heavy() : readLock(), c.heldShared);
      const hold = c.take === "heavy" ? holdHeavyLock : holdReadLock;
      const done = hold(dir, { shared: c.shared, env: env(), sys: f.sys });
      await settle();
      const label = JSON.stringify(c);
      const runs = f.spawned();
      if (c.waits) {
        assert.deepEqual(errors, [`waiting for ${c.waits} on this lock to finish (${lock})`], label);
        assert.deepEqual(runs.map((r) => [r.wait, r.started, r.ended]), [[false, false, true], [true, false, false]], label);
        assert.equal(runs[1]!.args.includes("-s"), c.shared, label);
        holder.end(0);
        await settle();
      } else {
        assert.deepEqual(errors, [], label);
        assert.equal(runs.length, 1, label);
      }
      const last = runs.at(-1)!;
      assert.ok(last.started, label);
      last.end(0);
      await done;
      assert.deepEqual(f.exits, [0], label);
      t.mock.timers.reset();
      t.mock.restoreAll();
    }
  });

  it("a script that exits 75 under a free lock runs once, and its caller exits 75", async (t) => {
    const errors = setup(t);
    const f = fakeFlock();
    const done = holdReadLock(dir, { env: env(), sys: f.sys });
    await settle();
    f.spawned()[0]!.end(75);
    await done;
    assert.equal(f.spawned().length, 1);
    assert.deepEqual(f.exits, [75]);
    assert.deepEqual(errors, []);
  });

  it("takes no lock when a parent holds it (HEAVY_LOCK_HELD=1, READ_LOCK_HELD=1) or flock is missing", async (t) => {
    setup(t);
    const f = fakeFlock();
    await holdHeavyLock(dir, { env: env({ HEAVY_LOCK_HELD: "1" }), sys: f.sys });
    await holdHeavyLock(dir, { shared: true, env: env({ HEAVY_LOCK_HELD: "1" }), sys: f.sys });
    await holdReadLock(dir, { env: env({ READ_LOCK_HELD: "1" }), sys: f.sys });
    const noFlock = { ...f.sys, spawnSync: (() => ({ status: null, error: new Error("spawnSync flock ENOENT") })) as unknown as HeavyLockSys["spawnSync"] };
    await holdHeavyLock(dir, { env: env(), sys: noFlock });
    assert.deepEqual(f.runs, []);
    assert.deepEqual(f.exits, []);
  });

  it("forwards a SIGTERM to the group under the lock, and exits with the signal's code", async (t) => {
    setup(t);
    const f = fakeFlock();
    const before = new Set(process.listeners("SIGTERM"));
    const done = holdHeavyLock(dir, { env: env(), sys: f.sys });
    await settle();
    const forward = process.listeners("SIGTERM").find((l) => !before.has(l));
    assert.ok(forward, "a SIGTERM listener while the run holds the lock");
    (forward as (signal: string) => void)("SIGTERM");
    await done;
    assert.deepEqual(f.kills, [[-f.spawned()[0]!.pid, "SIGTERM"]]);
    assert.deepEqual(f.exits, [128 + 15]);
    assert.deepEqual(new Set(process.listeners("SIGTERM")), before, "the listener goes with the run");
  });

  it("listens from the hold's start: a SIGTERM before any flock starts exits 143 and starts nothing", async (t) => {
    setup(t);
    const f = fakeFlock();
    const before = new Set(process.listeners("SIGTERM"));
    let listening = false;
    // The signal lands while the hold looks for flock, before its first run: without a listener it would kill the process.
    const spawnSync = ((command: string, args: readonly string[]) => {
      const listener = process.listeners("SIGTERM").find((l) => !before.has(l));
      if (args[0] === "--version" && listener) {
        listening = true;
        (listener as (signal: string) => void)("SIGTERM");
      }
      return (f.sys.spawnSync as unknown as (command: string, args: readonly string[]) => unknown)(command, args);
    }) as unknown as HeavyLockSys["spawnSync"];
    const done = holdHeavyLock(dir, { env: env(), sys: { ...f.sys, spawnSync } });
    await settle();
    assert.ok(listening, "a SIGTERM listener while the hold looks for flock");
    await done;
    assert.deepEqual(f.exits, [128 + 15]);
    assert.deepEqual(f.spawned(), []);
    assert.deepEqual(f.kills, []);
    assert.deepEqual(new Set(process.listeners("SIGTERM")), before, "the listener goes with the hold");
  });

  // The run under the checkout lock (HEAVY_CHECKOUT_HELD=1) takes a slot: these call it directly.
  describe("machine slots", () => {
    let slotsDir = "";
    /** The env of a heavy run under its checkout lock, sharing slotsDir with `slots` slots. */
    const slotEnv = (slots = 2, more: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv =>
      env({ HEAVY_CHECKOUT_HELD: "1", HEAVY_SLOTS_DIR: slotsDir, HEAVY_SLOTS: String(slots), ...more });
    const slot = (i: number) => join(slotsDir, `${i}.lock`);
    const holderFile = (i: number) => join(slotsDir, `${i}.holder.json`);
    const runLog = (): Record<string, unknown>[] => {
      const file = join(slotsDir, "heavy-runs.jsonl");
      return existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").map((line) => JSON.parse(line) as Record<string, unknown>) : [];
    };
    /** The log line's fields a test pins: the checkout and command are this test process's. */
    const logged = () => runLog().map(({ waitedMs, ranMs, exit, slotsHeld, slots, timedOut }) => ({ waitedMs, ranMs, exit, slotsHeld, slots, timedOut }));
    const fresh = () => {
      slotsDir = mkdtempSync(join(dir, "slots-"));
    };
    /** The waiters' tickets in the slots folder. */
    const tickets = () => readdirSync(slotsDir).filter((name) => name.startsWith("wait-"));
    /** Writes another waiter's ticket, asked `agoMs` before NOW: its file name. */
    const ticketOf = (pid: number, agoMs: number, checkout = "/co/a", command = "build.mjs") => {
      const name = `wait-${NOW - agoMs}-${pid}.json`;
      writeFileSync(join(slotsDir, name), JSON.stringify({ pid, asked: NOW - agoMs, checkout, command }));
      return name;
    };

    it("takes the first free slot with HEAVY_LOCK_HELD=1, names itself in the holder file while it runs, and logs the run", async (t) => {
      fresh();
      const errors = setup(t);
      const f = fakeFlock();
      const done = holdHeavyLock(dir, { env: slotEnv(), sys: f.sys });
      await settle();
      const [run] = f.spawned();
      assert.deepEqual(run!.args.slice(0, 4), ["-n", "-E", "75", slot(0)]);
      assert.equal(run!.env?.["HEAVY_LOCK_HELD"], "1");
      assert.equal(run!.env?.["TEST_SLOT_HELD"], "1", "a run under a heavy slot asks for no test slot");
      assert.equal(run!.env?.["HEAVY_CHECKOUT_HELD"], undefined);
      assert.deepEqual(JSON.parse(readFileSync(holderFile(0), "utf8")).pid, process.pid);
      await advance(t, 4000);
      run!.end(0);
      await done;
      assert.deepEqual(f.exits, [0]);
      assert.ok(!existsSync(holderFile(0)), "the holder file goes with its run");
      assert.deepEqual(tickets(), [], "the ticket goes once the run starts");
      assert.deepEqual(logged(), [{ waitedMs: 0, ranMs: 4000, exit: 0, slotsHeld: 1, slots: 2, timedOut: undefined }]);
      assert.equal("kind" in runLog()[0]!, false, "a heavy run's line keeps no kind");
      assert.deepEqual(errors, []);
    });

    it("while every slot is held, names each holder, reports again every five minutes, and takes the slot that frees first", async (t) => {
      fresh();
      const errors = setup(t);
      const f = fakeFlock();
      const held = [f.hold(slot(0)), f.hold(slot(1))];
      writeFileSync(holderFile(0), JSON.stringify({ pid: process.pid, checkout: "/co/a", command: "build.mjs", started: new Date(NOW - 10_000).toISOString() }));
      writeFileSync(holderFile(1), JSON.stringify({ pid: process.pid, checkout: "/co/b", command: "scripts/test.mjs", started: new Date(NOW - 120_000).toISOString() }));
      const done = holdHeavyLock(dir, { env: slotEnv(), sys: f.sys });
      await settle();
      assert.deepEqual(errors, [
        `waiting for a heavy-build slot (2 of 2 in use, ${slotsDir}): slot 0 held by /co/a (build.mjs), running 10s; slot 1 held by /co/b (scripts/test.mjs), running 2 min`,
      ]);
      assert.deepEqual(f.spawned(), [], "no try while every slot is taken");
      assert.deepEqual(tickets(), [`wait-${NOW}-${process.pid}.json`], "a ticket while it waits");
      await advance(t, REPORT_MS);
      assert.equal(errors.length, 2);
      assert.match(errors[1]!, /^still waiting after 5 min for a heavy-build slot \(2 of 2 in use, .*\): slot 0 held by \/co\/a \(build\.mjs\), running 5 min; /);
      held[1]!.end(0);
      await advance(t, POLL_MS);
      const [run] = f.spawned();
      assert.equal(run!.lock, slot(1));
      run!.end(0);
      await done;
      assert.deepEqual(logged(), [{ waitedMs: REPORT_MS + POLL_MS, ranMs: 0, exit: 0, slotsHeld: 2, slots: 2, timedOut: undefined }]);
      held[0]!.end(0);
    });

    it("a SIGTERM between slot rounds, with no run to forward it to, exits 143 and tries no slot again", async (t) => {
      fresh();
      setup(t);
      const f = fakeFlock();
      const held = f.hold(slot(0));
      const before = new Set(process.listeners("SIGTERM"));
      const done = holdHeavyLock(dir, { env: slotEnv(1), sys: f.sys });
      await settle();
      const listener = process.listeners("SIGTERM").find((l) => !before.has(l));
      assert.ok(listener, "a SIGTERM listener while the hold sleeps between rounds");
      (listener as (signal: string) => void)("SIGTERM");
      assert.deepEqual(f.exits, [128 + 15]);
      held.end(0);
      await advance(t, POLL_MS);
      await done;
      assert.deepEqual(f.exits, [128 + 15]);
      assert.deepEqual(f.spawned(), [], "no try after the signal");
      assert.deepEqual(f.kills, []);
      assert.deepEqual(runLog(), [], "no run to log");
      assert.deepEqual(tickets(), [], "the ticket goes with the signal");
      assert.deepEqual(new Set(process.listeners("SIGTERM")), before, "the listener goes with the hold");
    });

    it("with a free slot but memory under the floor, waits saying so, and takes the slot once memory frees, logging what was available", async (t) => {
      fresh();
      const errors = setup(t);
      const f = fakeFlock();
      let available = 4;
      const done = holdHeavyLock(dir, { env: slotEnv(1), sys: { ...f.sys, meminfo: () => meminfo(available) } });
      await settle();
      assert.deepEqual(f.spawned(), [], "no try while memory is short");
      assert.deepEqual(errors, ["waiting for memory before a heavy run: 4.0 GB available, under the 16.0 GB a heavy run needs (HEAVY_MIN_FREE_MB)"]);
      available = 20;
      await advance(t, POLL_MS);
      const [run] = f.spawned();
      assert.deepEqual(JSON.parse(readFileSync(holderFile(0), "utf8")).availableMb, 20 * 1024);
      run!.end(0);
      await done;
      assert.deepEqual(f.exits, [0]);
      assert.deepEqual(runLog().map(({ waitedMs, exit, availableMb }) => ({ waitedMs, exit, availableMb })), [{ waitedMs: POLL_MS, exit: 0, availableMb: 20 * 1024 }]);
    });

    it("gives up with LOW_MEMORY after HEAVY_MEMORY_WAIT_MS of short memory, logged, without running", async (t) => {
      fresh();
      const errors = setup(t);
      const f = fakeFlock();
      const done = holdHeavyLock(dir, { env: slotEnv(1, { HEAVY_MIN_FREE_MB: "8192", HEAVY_MEMORY_WAIT_MS: String(2 * POLL_MS) }), sys: { ...f.sys, meminfo: () => meminfo(4) } });
      await advance(t, 2 * POLL_MS);
      await done;
      assert.deepEqual(f.spawned(), []);
      assert.deepEqual(f.exits, [LOW_MEMORY]);
      assert.match(errors.at(-1)!, /^gave up after 6s waiting for memory \(HEAVY_MEMORY_WAIT_MS\): 4\.0 GB available, under the 8\.0 GB a heavy run needs \(HEAVY_MIN_FREE_MB\); .* did not run\./);
      assert.deepEqual(logged(), [{ waitedMs: 2 * POLL_MS, ranMs: 0, exit: LOW_MEMORY, slotsHeld: 0, slots: 1, timedOut: undefined }]);
      assert.deepEqual(tickets(), [], "the ticket goes with the give-up");
    });

    it("a later waiter takes no freed slot while an earlier live ticket waits, and names it; it takes the slot once that ticket goes", async (t) => {
      fresh();
      const errors = setup(t);
      const f = fakeFlock();
      const held = f.hold(slot(0));
      const earlier = ticketOf(4242, 1000);
      const done = holdHeavyLock(dir, { env: slotEnv(1), sys: f.sys });
      await settle();
      assert.deepEqual(errors, [`waiting for a heavy-build slot (1 of 1 in use, ${slotsDir}): slot 0 held by an unknown run; behind /co/a (build.mjs), waiting 1s`]);
      held.end(0);
      await advance(t, 2 * POLL_MS);
      assert.deepEqual(f.spawned(), [], "the freed slot is the earlier waiter's");
      assert.deepEqual(f.kills, [], "a liveness probe is no signal");
      rmSync(join(slotsDir, earlier)); // the earlier waiter's run started
      await advance(t, POLL_MS);
      const [run] = f.spawned();
      assert.equal(run!.lock, slot(0));
      run!.end(0);
      await done;
      assert.deepEqual(f.exits, [0]);
      assert.deepEqual(tickets(), []);
    });

    it("drops and removes a dead waiter's ticket, and with more free slots than tickets ahead takes one at once", async (t) => {
      for (const [slots, ahead] of [[1, "dead"], [2, "live"]] as const) {
        fresh();
        setup(t);
        const f = fakeFlock();
        const earlier = ticketOf(4242, 1000);
        if (ahead === "dead") delete f.machine.procs[4242];
        const done = holdHeavyLock(dir, { env: slotEnv(slots), sys: f.sys });
        await settle();
        const [run] = f.spawned();
        assert.ok(run?.started, `${slots} slots, ${ahead} ticket ahead`);
        assert.deepEqual(tickets(), ahead === "dead" ? [] : [earlier]);
        run!.end(0);
        await done;
        assert.deepEqual(f.exits, [0]);
        t.mock.timers.reset();
        t.mock.restoreAll();
      }
    });

    it("judges an earlier ticket's waiter as live-process does: a zombie, a reused pid and a restart free the turn, and another host's ticket stays but orders nobody", async (t) => {
      const waiter: FakeProcess = { start: 200 };
      const cases: { name: string; change: (f: ReturnType<typeof fakeFlock>) => void; waits: boolean; left: boolean }[] = [
        { name: "alive", change: () => {}, waits: true, left: true },
        { name: "zombie", change: (f) => (f.machine.procs[4242] = { ...waiter, state: "Z" }), waits: false, left: false },
        { name: "reused pid", change: (f) => (f.machine.procs[4242] = { start: 999 }), waits: false, left: false },
        { name: "restart", change: (f) => (f.machine.now.boot = "boot-2"), waits: false, left: false },
        { name: "another host", change: (f) => (f.machine.now.host = "there"), waits: false, left: true },
      ];
      for (const c of cases) {
        fresh();
        setup(t);
        const f = fakeFlock();
        const name = `wait-${NOW - 1000}-4242.json`;
        writeFileSync(join(slotsDir, name), JSON.stringify({ ...holderOf(4242, f.machine), asked: NOW - 1000, checkout: "/co/a", command: "build.mjs" }));
        c.change(f);
        const done = holdHeavyLock(dir, { env: slotEnv(1), sys: f.sys });
        await settle();
        assert.equal(f.spawned().length, c.waits ? 0 : 1, c.name);
        assert.equal(tickets().includes(name), c.left, c.name);
        rmSync(join(slotsDir, name), { force: true });
        await advance(t, POLL_MS);
        f.spawned()[0]!.end(0);
        await done;
        t.mock.timers.reset();
        t.mock.restoreAll();
      }
    });

    it("names a taken slot's holder while it is alive or on another host, and as unknown once a zombie, a reused pid or a restart shows its file is stale", async (t) => {
      const cases: [string, (f: ReturnType<typeof fakeFlock>) => void, boolean][] = [
        ["alive", () => {}, true],
        ["another host", (f) => (f.machine.now.host = "there"), true],
        ["zombie", (f) => (f.machine.procs[4242] = { start: 200, state: "Z" }), false],
        ["reused pid", (f) => (f.machine.procs[4242] = { start: 999 }), false],
        ["restart", (f) => (f.machine.now.boot = "boot-2"), false],
      ];
      for (const [name, change, named] of cases) {
        fresh();
        const errors = setup(t);
        const f = fakeFlock();
        const held = f.hold(slot(0));
        writeFileSync(holderFile(0), JSON.stringify({ ...holderOf(4242, f.machine), checkout: "/co/a", command: "build.mjs", started: new Date(NOW - 10_000).toISOString() }));
        change(f);
        const done = holdHeavyLock(dir, { env: slotEnv(1), sys: f.sys });
        await settle();
        assert.match(errors[0]!, named ? /slot 0 held by \/co\/a \(build\.mjs\), running 10s$/ : /slot 0 held by an unknown run$/, name);
        held.end(0);
        await advance(t, POLL_MS);
        f.spawned()[0]!.end(0);
        await done;
        t.mock.timers.reset();
        t.mock.restoreAll();
      }
    });

    it("records its holder's start, boot and host in its ticket and its holder file", async (t) => {
      fresh();
      setup(t);
      const f = fakeFlock();
      const held = f.hold(slot(0));
      const done = holdHeavyLock(dir, { env: slotEnv(1), sys: f.sys });
      await settle();
      const holder = { pid: process.pid, start: 100, boot: "boot-1", host: "here" };
      const recorded = (file: string) => {
        const { pid, start, boot, host } = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
        return { pid, start, boot, host };
      };
      assert.deepEqual(recorded(join(slotsDir, tickets()[0]!)), holder);
      held.end(0);
      await advance(t, POLL_MS);
      assert.deepEqual(recorded(holderFile(0)), holder);
      f.spawned()[0]!.end(0);
      await done;
    });

    it("measures its waits and its run on the steady clock, whichever way the date jumps", async (t) => {
      for (const jump of [6 * 3600_000, -6 * 3600_000]) {
        fresh();
        const errors = setup(t);
        const f = fakeFlock();
        let shift = 0;
        const held = f.hold(slot(0));
        const done = holdHeavyLock(dir, { env: slotEnv(1, { HEAVY_MEMORY_WAIT_MS: String(REPORT_MS) }), sys: { ...f.sys, now: () => Date.now() + shift } });
        await settle();
        shift = jump;
        await advance(t, POLL_MS);
        assert.equal(errors.length, 1, "no report before its time");
        await advance(t, REPORT_MS - POLL_MS);
        assert.match(errors[1]!, /^still waiting after 5 min for a heavy-build slot/);
        held.end(0);
        await advance(t, POLL_MS);
        shift = 0;
        await advance(t, 4000);
        f.spawned()[0]!.end(0);
        await done;
        assert.deepEqual(logged(), [{ waitedMs: REPORT_MS + POLL_MS, ranMs: 4000, exit: 0, slotsHeld: 1, slots: 1, timedOut: undefined }]);
        t.mock.timers.reset();
        t.mock.restoreAll();
      }
    });

    it("memoryCheck: the floor is 50% of the total or HEAVY_MIN_FREE_MB; 0 or no /proc/meminfo means no check", () => {
      const check = (env: NodeJS.ProcessEnv, text: string | null) => memoryCheck(env, { meminfo: () => text });
      assert.deepEqual(
        [check({}, meminfo(5)), check({ HEAVY_MIN_FREE_MB: "1000" }, meminfo(5)), check({ HEAVY_MIN_FREE_MB: "0" }, meminfo(5)), check({}, null)],
        [{ availableMb: 5120, floorMb: 16384 }, { availableMb: 5120, floorMb: 1000 }, null, null],
      );
      assert.throws(() => check({}, "MemTotal: 1 kB\n"), /no MemAvailable line/);
      const machine = mkdtempSync(join(dir, "machine-"));
      const floorOf = (env: NodeJS.ProcessEnv) => memoryCheck(env, { meminfo: () => meminfo(5) }, machine)?.floorMb;
      assert.equal(floorOf({}), 16384, "a machine with no limits.json");
      writeFileSync(join(machine, "limits.json"), JSON.stringify({ minFreeMb: 9000 }));
      assert.deepEqual([floorOf({}), floorOf({ HEAVY_MIN_FREE_MB: "1000" })], [9000, 1000]);
      writeFileSync(join(machine, "limits.json"), JSON.stringify({ minFreeMb: 0 }));
      assert.equal(floorOf({}), undefined, "0 turns the check off");
    });

    // A clone whose checkouts on a version from before the machine's folder take their slots in its own git directory.
    describe("beside an older version", () => {
      let machine = "";
      let common = "";
      const git = ((_root: string, ...args: string[]) => ({ ok: true, out: args.includes("--git-common-dir") ? common : join(common, "worktrees", "run-a") })) as unknown as GitRun;
      const inMachine = (name: string) => join(machine, "heavy-slots", name);
      const inOld = (name: string) => join(common, "heavy-slots", name);
      const machineEnv = (more: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv => ({ HEAVY_CHECKOUT_HELD: "1", STORY_RUNNER_MACHINE: machine, HEAVY_RUN_LOG: join(machine, "runs.jsonl"), ...more });
      const make = (old: boolean) => {
        const home = mkdtempSync(join(dir, "beside-"));
        machine = join(home, "machine");
        common = join(home, "clone", ".git");
        mkdirSync(old ? join(common, "heavy-slots") : common, { recursive: true });
        mkdirSync(join(home, "clone", ".runner"));
        writeFileSync(join(home, "clone", ".runner", "project.json"), JSON.stringify({ name: "acme" }));
        return join(home, "clone");
      };

      it("takes the machine's slot and the clone's older one together, names itself in both folders, and clears both", async (t) => {
        const clone = make(true);
        setup(t);
        const f = fakeFlock();
        const done = holdHeavyLock(clone, { env: machineEnv(), sys: f.sys, run: git });
        await settle();
        const [run] = f.spawned();
        assert.deepEqual(run!.args.slice(0, 9), ["-n", "-E", "75", inMachine("0.lock"), "flock", "-n", "-E", "75", inOld("0.lock")]);
        for (const file of [inMachine("0.holder.json"), inOld("0.holder.json")]) assert.equal(JSON.parse(readFileSync(file, "utf8")).project, "acme");
        run!.end(0);
        await done;
        for (const folder of [inMachine(""), inOld("")]) assert.deepEqual(readdirSync(folder), ["0.lock"]);
      });

      it("waits for a run of the older version, naming it, behind a waiter of that version that asked first", async (t) => {
        const clone = make(true);
        const errors = setup(t);
        const f = fakeFlock();
        const held = f.hold(inOld("0.lock"));
        writeFileSync(inOld("0.holder.json"), JSON.stringify({ pid: 4242, checkout: "/co/old", command: "build.mjs", started: new Date(NOW - 10_000).toISOString() }));
        const theirs = inOld(`wait-${NOW - 5000}-4243.json`);
        writeFileSync(theirs, JSON.stringify({ pid: 4243, asked: NOW - 5000, checkout: "/co/older", command: "verify.ts" }));
        const done = holdHeavyLock(clone, { env: machineEnv(), sys: f.sys, run: git });
        await settle();
        assert.deepEqual(errors, [
          `waiting for a heavy-build slot (1 of 1 in use, ${inMachine("")}): slot 0 held by /co/old (build.mjs), running 10s; behind /co/older (verify.ts), waiting 5s`,
        ]);
        assert.ok(existsSync(inOld(`wait-${NOW}-${process.pid}.json`)), "a ticket that the older version reads");
        held.end(0);
        await advance(t, POLL_MS);
        assert.deepEqual(f.spawned(), [], "the older waiter goes first");
        rmSync(theirs);
        await advance(t, POLL_MS);
        f.spawned()[0]!.end(0);
        await done;
        assert.deepEqual(f.exits, [0]);
      });

      it("makes no older folder in a clone that has none", async (t) => {
        const clone = make(false);
        setup(t);
        const f = fakeFlock();
        const done = holdHeavyLock(clone, { env: machineEnv(), sys: f.sys, run: git });
        await settle();
        assert.equal(f.spawned()[0]!.args[4], "sh");
        f.spawned()[0]!.end(0);
        await done;
        assert.ok(!existsSync(inOld("")));
      });

      it("takes no more slots than the machine allows, whatever HEAVY_SLOTS says, and says so", async (t) => {
        const clone = make(false);
        const errors = setup(t);
        const f = fakeFlock();
        const held = f.hold(inMachine("0.lock"));
        const done = holdHeavyLock(clone, { env: machineEnv({ HEAVY_SLOTS: "3" }), sys: f.sys, run: git });
        await settle();
        assert.equal(errors[0], `HEAVY_SLOTS 3 is above the 1 this machine allows (${join(machine, "limits.json")}): it can only lower the count`);
        assert.match(errors[1]!, /^waiting for a heavy-build slot \(1 of 1 in use/);
        held.end(0);
        await advance(t, POLL_MS);
        f.spawned()[0]!.end(0);
        await done;
      });

      it("a waiter of another container orders nobody, and its ticket goes once the machine has restarted", async (t) => {
        const clone = make(false);
        setup(t);
        const f = fakeFlock();
        const { boot } = holderOf(process.pid, f.sys.machine!);
        mkdirSync(inMachine(""), { recursive: true });
        const ticket = (pid: number, was: string | undefined) => {
          const file = inMachine(`wait-${NOW - 5000}-${pid}.json`);
          writeFileSync(file, JSON.stringify({ pid, host: "beside", boot: was, asked: NOW - 5000, checkout: "/co/b", command: "build.mjs" }));
          return file;
        };
        const [now, before] = [ticket(7, boot), ticket(8, "an earlier boot")];
        const done = holdHeavyLock(clone, { env: machineEnv(), sys: f.sys, run: git });
        await settle();
        assert.equal(f.spawned().length, 1, "it runs at once");
        assert.deepEqual([existsSync(now), existsSync(before)], [true, false]);
        // A run in another container that took the slot since, with a process of the same pid.
        writeFileSync(inMachine("0.holder.json"), JSON.stringify({ ...holderOf(process.pid, f.sys.machine!), host: "beside" }));
        f.spawned()[0]!.end(0);
        await done;
        assert.ok(existsSync(inMachine("0.holder.json")), "another container's holder file stays");
      });
    });

    it("skips a slot taken between its check and its try, and takes the next", async (t) => {
      fresh();
      setup(t);
      const f = fakeFlock();
      f.hold(slot(0));
      const looksFree = { ...f.sys, spawnSync: (() => ({ status: 0, error: undefined })) as unknown as HeavyLockSys["spawnSync"] };
      const done = holdHeavyLock(dir, { env: slotEnv(), sys: looksFree });
      await settle();
      const runs = f.spawned();
      assert.deepEqual(runs.map((r) => [r.lock, r.started, r.ended]), [[slot(0), false, true], [slot(1), true, false]]);
      runs[1]!.end(0);
      await done;
      assert.deepEqual(f.exits, [0]);
    });

    it("a script that exits 75 under a free slot runs once, and its caller exits 75", async (t) => {
      fresh();
      setup(t);
      const f = fakeFlock();
      const done = holdHeavyLock(dir, { env: slotEnv(1), sys: f.sys });
      await settle();
      f.spawned()[0]!.end(75);
      await done;
      assert.equal(f.spawned().length, 1);
      assert.deepEqual(f.exits, [75]);
      assert.equal(logged()[0]!["exit"], 75);
    });

    it("stops a run past its cap with SIGTERM, then SIGKILL after the grace, and exits 124 with timedOut logged", async (t) => {
      fresh();
      const errors = setup(t);
      const f = fakeFlock();
      const done = holdHeavyLock(dir, { env: slotEnv(1, { HEAVY_RUN_TIMEOUT_MS: "500", HEAVY_RUN_KILL_GRACE_MS: "200" }), sys: f.sys });
      await settle();
      const [run] = f.spawned();
      run!.ignoreTerm = true;
      await advance(t, 499, 499);
      assert.equal(f.kills.length, 0);
      await advance(t, 1, 1);
      assert.deepEqual(f.kills, [[-run!.pid, "SIGTERM"]]);
      assert.match(errors[0]!, /^heavy run passed its 1s cap \(HEAVY_RUN_TIMEOUT_MS\): stopping .* to free slot 0$/);
      await advance(t, 200, 200);
      await done;
      assert.deepEqual(f.kills.map(([, signal]) => signal), ["SIGTERM", "SIGKILL", "SIGKILL"]);
      assert.deepEqual(f.exits, [TIMED_OUT]);
      assert.deepEqual(logged(), [{ waitedMs: 0, ranMs: 700, exit: TIMED_OUT, slotsHeld: 1, slots: 1, timedOut: true }]);
      assert.ok(!existsSync(holderFile(0)), "the holder file goes with its run");
    });

    it("caps a run at 15 minutes by default, and HEAVY_RUN_TIMEOUT_MS=0 sets no cap", async (t) => {
      for (const [cap, stopped] of [[undefined, true], ["0", false]] as const) {
        fresh();
        setup(t);
        const f = fakeFlock();
        const done = holdHeavyLock(dir, { env: slotEnv(1, cap === undefined ? {} : { HEAVY_RUN_TIMEOUT_MS: cap }), sys: f.sys });
        await settle();
        await advance(t, CAP_MS, CAP_MS);
        assert.equal(f.kills.length > 0, stopped, String(cap));
        f.spawned()[0]!.end(0);
        await done;
        t.mock.timers.reset();
        t.mock.restoreAll();
      }
    });

    it("a scoped check takes the checkout lock shared and no slot, while every slot is held", async (t) => {
      fresh();
      const errors = setup(t);
      const f = fakeFlock();
      f.hold(slot(0));
      const done = holdHeavyLock(dir, { shared: true, env: env({ HEAVY_SLOTS_DIR: slotsDir, HEAVY_SLOTS: "1", [LOCK_WAITED_FROM]: "1" }), sys: f.sys });
      await settle();
      const [run, ...more] = f.spawned();
      assert.ok(run && more.length === 0);
      assert.deepEqual(run.args.slice(0, 5), ["-s", "-n", "-E", "75", heavy()]);
      assert.equal(run.env?.["HEAVY_LOCK_HELD"], "1");
      assert.equal(run.env?.[LOCK_WAITED_FROM], undefined, "a lock that was free was not waited for, whatever an outer lock's wait");
      run.end(0);
      await done;
      assert.deepEqual(errors, []);
    });
  });

  it("logs a scoped check's shared hold once it ends: its wait for an exclusive holder and its time held, with no slot fields", async (t) => {
    const errors = setup(t);
    const slotsDir = mkdtempSync(join(dir, "slots-"));
    const f = fakeFlock();
    const holder = f.hold(heavy(), false);
    const asked = Date.now();
    const done = holdHeavyLock(dir, { shared: true, env: env({ HEAVY_SLOTS_DIR: slotsDir }), sys: f.sys });
    await settle();
    await advance(t, 3000);
    holder.end(0);
    await settle();
    assert.equal(f.spawned().at(-1)!.env?.[LOCK_WAITED_FROM], String(asked), "the script under the lock is told since when it waited");
    await advance(t, 5000);
    f.spawned().at(-1)!.end(0);
    await done;
    assert.ok(!existsSync(join(slotsDir, "heavy-runs.jsonl")), "a shared hold writes no heavy-run line");
    const lines = readFileSync(join(slotsDir, "shared-holds.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, unknown>);
    assert.deepEqual(lines.map(({ kind, waitedMs, ranMs, exit, slotsHeld, slots }) => ({ kind, waitedMs, ranMs, exit, slotsHeld, slots })), [{ kind: "shared", waitedMs: 3000, ranMs: 5000, exit: 0, slotsHeld: undefined, slots: undefined }]);
    assert.deepEqual(errors, [`waiting for a build on this lock to finish (${heavy()})`]);
  });

  // A run of named test files takes a test slot and no checkout lock: the heavy slots' code, on its own folder.
  describe("test slots", () => {
    let slotsDir = "";
    /** A memory reading fails the test: the test-slot wait takes none. */
    const noMemory = (): string => assert.fail("the test-slot wait read the memory");
    const testEnv = (slots = 2, more: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv => ({ TEST_SLOTS_DIR: slotsDir, TEST_SLOTS: String(slots), ...more });
    const slot = (i: number) => join(slotsDir, `${i}.lock`);
    const fresh = () => {
      slotsDir = mkdtempSync(join(dir, "test-slots-"));
    };
    const tickets = () => readdirSync(slotsDir).filter((name) => name.startsWith("wait-"));

    it("a third run waits, saying so, until one of two slots frees; it runs with TEST_SLOT_HELD=1, reads no memory and logs its run marked as a test run", async (t) => {
      fresh();
      const errors = setup(t);
      const f = fakeFlock();
      const held = [f.hold(slot(0)), f.hold(slot(1))];
      writeFileSync(join(slotsDir, "1.holder.json"), JSON.stringify({ pid: process.pid, checkout: "/co/b", command: "scripts/test.mjs a.test.ts", started: new Date(NOW - 10_000).toISOString() }));
      const log = join(slotsDir, "runs", "heavy-runs.jsonl");
      const done = holdTestSlot(dir, { env: testEnv(2, { HEAVY_RUN_LOG: log }), sys: { ...f.sys, meminfo: noMemory } });
      await settle();
      assert.deepEqual(errors, [`waiting for a test slot (2 of 2 in use, ${slotsDir}): slot 0 held by an unknown run; slot 1 held by /co/b (scripts/test.mjs a.test.ts), running 10s`]);
      assert.deepEqual(f.spawned(), [], "no try while both slots are taken");
      assert.deepEqual(tickets(), [`wait-${NOW}-${process.pid}.json`]);
      await advance(t, REPORT_MS);
      assert.match(errors[1]!, /^still waiting after 5 min for a test slot \(2 of 2 in use, /);
      held[0]!.end(0);
      await advance(t, POLL_MS);
      const [run] = f.spawned();
      assert.deepEqual(run!.args.slice(0, 4), ["-n", "-E", "75", slot(0)]);
      assert.equal(run!.env?.["TEST_SLOT_HELD"], "1");
      assert.equal(run!.env?.["HEAVY_LOCK_HELD"], undefined, "a test slot is no heavy lock");
      assert.equal(JSON.parse(readFileSync(join(slotsDir, "0.holder.json"), "utf8")).pid, process.pid);
      assert.deepEqual(tickets(), [], "the ticket goes once the run starts");
      run!.end(1);
      await done;
      assert.deepEqual(f.exits, [1], "the run's own code");
      assert.deepEqual(readdirSync(slotsDir).sort(), ["0.lock", "1.holder.json", "1.lock", "runs"], "its holder file goes");
      const lines = readFileSync(log, "utf8").trim().split("\n").map((line) => JSON.parse(line) as Record<string, unknown>);
      assert.deepEqual(lines.map(({ kind, asked, waitedMs, exit, slotsHeld, slots }) => ({ kind, asked, waitedMs, exit, slotsHeld, slots })), [
        { kind: "test", asked: new Date(NOW).toISOString(), waitedMs: REPORT_MS + POLL_MS, exit: 1, slotsHeld: 2, slots: 2 },
      ], "one line, marked as a test run, with its wait");
      held[1]!.end(0);
    });

    it("keeps its turn behind a live ticket, and drops a dead waiter's", async (t) => {
      fresh();
      const errors = setup(t);
      const f = fakeFlock();
      const ticket = (pid: number) => {
        const name = `wait-${NOW - 1000}-${pid}.json`;
        writeFileSync(join(slotsDir, name), JSON.stringify({ pid, asked: NOW - 1000, checkout: "/co/a", command: "scripts/test.mjs b.test.ts" }));
        return name;
      };
      const live = ticket(4242);
      ticket(4243);
      delete f.machine.procs[4243];
      const done = holdTestSlot(dir, { env: testEnv(1), sys: f.sys });
      await settle();
      assert.deepEqual(errors, [`waiting for a test slot (0 of 1 in use, ${slotsDir}): behind /co/a (scripts/test.mjs b.test.ts), waiting 1s`]);
      assert.deepEqual(tickets().sort(), [live, `wait-${NOW}-${process.pid}.json`].sort(), "the dead waiter's ticket is removed");
      assert.deepEqual(f.spawned(), [], "the free slot is the earlier waiter's");
      rmSync(join(slotsDir, live)); // the earlier waiter's run started and ended
      await advance(t, POLL_MS);
      f.spawned()[0]!.end(0);
      await done;
      assert.deepEqual(f.exits, [0]);
    });

    it("stops a run past TEST_RUN_TIMEOUT_MS and exits 124; the cap is 15 minutes by default, and 0 sets none; a run that did not wait logs nothing", async (t) => {
      for (const [cap, stoppedAt] of [["500", 500], [undefined, CAP_MS], ["0", null]] as const) {
        fresh();
        const errors = setup(t);
        const f = fakeFlock();
        // The heavy runs' cap is not the test runs': a HEAVY_RUN_TIMEOUT_MS of 1 ms stops nothing here.
        const log = join(slotsDir, "heavy-runs.jsonl");
        const done = holdTestSlot(dir, { env: testEnv(1, { HEAVY_RUN_LOG: log, HEAVY_RUN_TIMEOUT_MS: "1", HEAVY_RUN_KILL_GRACE_MS: "200", ...(cap === undefined ? {} : { TEST_RUN_TIMEOUT_MS: cap }) }), sys: f.sys });
        await settle();
        const [run] = f.spawned();
        run!.ignoreTerm = true;
        await advance(t, (stoppedAt ?? CAP_MS) - 1, (stoppedAt ?? CAP_MS) - 1);
        assert.deepEqual(f.kills, [], String(cap));
        await advance(t, 1, 1);
        if (stoppedAt === null) {
          assert.deepEqual(f.kills, [], "no cap");
          run!.end(0);
        } else {
          assert.deepEqual(f.kills, [[-run!.pid, "SIGTERM"]], String(cap));
          assert.match(errors[0]!, /^test run passed its (1s|15 min) cap \(TEST_RUN_TIMEOUT_MS\): stopping .* to free slot 0$/);
          await advance(t, 200, 200);
        }
        await done;
        assert.deepEqual(f.exits, [stoppedAt === null ? 0 : TIMED_OUT], String(cap));
        assert.deepEqual(readdirSync(slotsDir), ["0.lock"], "neither a holder file nor a log line: a run that took a free slot at once is not logged");
        t.mock.timers.reset();
        t.mock.restoreAll();
      }
    });

    it("takes no slot under one (TEST_SLOT_HELD=1) or without flock, and the caller goes on", async () => {
      fresh();
      const f = fakeFlock();
      await holdTestSlot(dir, { env: testEnv(2, { TEST_SLOT_HELD: "1" }), sys: f.sys });
      const noFlock = { ...f.sys, spawnSync: (() => ({ error: new Error("ENOENT") })) as unknown as HeavyLockSys["spawnSync"] };
      await holdTestSlot(dir, { env: testEnv(), sys: noFlock });
      assert.deepEqual([f.spawned(), f.exits, readdirSync(slotsDir)], [[], [], []]);
    });

    it("reads TEST_SLOTS as HEAVY_SLOTS is read, with 2 for 1, and TEST_SLOTS_DIR as the slots folder", () => {
      assert.equal(testSlotCount({}), 2);
      assert.equal(testSlotCount({ TEST_SLOTS: "3", HEAVY_SLOTS: "5" }), 3);
      for (const bad of ["0", "-1", "1.5", "two", ""]) assert.equal(testSlotCount({ TEST_SLOTS: bad }), 2, bad);
      assert.equal(testSlotsDir(dir, { TEST_SLOTS_DIR: "/tmp/elsewhere", HEAVY_SLOTS_DIR: "/tmp/heavy" }), "/tmp/elsewhere");
    });
  });
});

// The memory wait of a scoped check's test step runs on a fake machine's steady clock, which its sleep moves on, and an injected
// `/proc/meminfo`: no timer, no process.
describe("memory wait before a scoped check's tests", () => {
  const STEP = "a scoped check's tests";
  /** A wait on a steady clock that each sleep moves on; `availableGb(ms)` is the memory available after `ms` of waiting. */
  function waitOn(t: TestContext, availableGb: (ms: number) => number, env: NodeJS.ProcessEnv = {}) {
    const errors: string[] = [];
    t.mock.method(console, "error", (...args: unknown[]) => void errors.push(args.join(" ")));
    const machine = fakeMachine();
    const from = machine.now.ms;
    const sleeps: number[] = [];
    const sys = { machine, sleep: async (ms: number) => void (sleeps.push(ms), (machine.now.ms += ms)), meminfo: () => meminfo(availableGb(machine.now.ms - from)) };
    return { errors, sleeps, done: waitForMemory(STEP, { env, sys }) };
  }

  it("goes on at once, saying nothing, with the floor free or the check off (HEAVY_MIN_FREE_MB=0)", async (t) => {
    for (const [gb, env] of [[20, {}], [1, { HEAVY_MIN_FREE_MB: "0" }]] as const) {
      const w = waitOn(t, () => gb, env);
      assert.equal(await w.done, true);
      assert.deepEqual([w.errors, w.sleeps], [[], []]);
    }
  });

  it("under the floor, waits saying so as a heavy run does, reports again every five minutes, and goes on once memory frees", async (t) => {
    const w = waitOn(t, (ms) => (ms < REPORT_MS + 2 * POLL_MS ? 4 : 20));
    assert.equal(await w.done, true);
    assert.deepEqual(w.errors, [
      `waiting for memory before ${STEP}: 4.0 GB available, under the 16.0 GB a heavy run needs (HEAVY_MIN_FREE_MB)`,
      `still waiting after 5 min for memory before ${STEP}: 4.0 GB available, under the 16.0 GB a heavy run needs (HEAVY_MIN_FREE_MB)`,
      `memory freed after 5 min: starting ${STEP}`,
    ]);
    assert.ok(w.sleeps.every((ms) => ms === POLL_MS));
  });

  it("gives up after HEAVY_MEMORY_WAIT_MS of short memory, saying the tests did not run", async (t) => {
    const w = waitOn(t, () => 4, { HEAVY_MIN_FREE_MB: "8192", HEAVY_MEMORY_WAIT_MS: String(2 * POLL_MS) });
    assert.equal(await w.done, false);
    assert.equal(w.sleeps.length, 2);
    assert.match(w.errors.at(-1)!, /^gave up after 6s waiting for memory \(HEAVY_MEMORY_WAIT_MS\): 4\.0 GB available, under the 8\.0 GB a heavy run needs \(HEAVY_MIN_FREE_MB\); a scoped check's tests did not run\./);
  });
});

// Spawned on purpose: a lock is taken by re-running the process under flock and exiting with its code, so only real
// processes show the wiring: run-heavy.mjs, copied with what it imports to a temp git-less checkout that has no
// node_modules, as while a setup rewrites them, with a fake `npm` first on PATH, takes the checkout's lock and a slot, and
// a second heavy run in that checkout waits for it.
describe("heavy lock with real processes", () => {
  const SCRIPTS = join(dirname(fileURLToPath(import.meta.url)), "..");
  // Prints `npm start`, records its args, holds until its stdin closes, exits 3.
  const FAKE_NPM = `#!/bin/sh
echo "npm start"
printf '%s\\n' "$*" > "$NPM_RECORD"
cat > /dev/null
exit 3
`;
  // Takes the heavy lock and prints `second ran`.
  const SECOND = `import { holdHeavyLock } from ${JSON.stringify(MODULE)};
await holdHeavyLock(process.cwd());
console.log("second ran");
`;
  let dir = "";
  after(() => dir && rmSync(dir, { recursive: true, force: true }));

  /** Runs `node <args>` in `cwd` with `env` over this process's, its output gathered, `seen` resolving once it prints a match. */
  function run(args: string[], cwd: string, env: Record<string, string>) {
    const child = spawn(process.execPath, args, { cwd, stdio: ["pipe", "pipe", "pipe"], env: { ...process.env, HEAVY_LOCK_HELD: "", HEAVY_CHECKOUT_HELD: "", HEAVY_RUN_LOG: "", ...env } });
    let out = "";
    const events = new EventEmitter();
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => ((out += d), events.emit("data")));
    const done = new Promise<{ code: number | null; out: string }>((resolve) => child.on("close", (code) => resolve({ code, out })));
    const seen = (pattern: RegExp) =>
      new Promise<void>((resolve, reject) => {
        const check = () => pattern.test(out) && (events.off("data", check), resolve());
        events.on("data", check);
        void done.then(() => (pattern.test(out) ? resolve() : reject(new Error(`exited before ${pattern}: ${out}`))));
        check();
      });
    return { child, done, seen, out: () => out };
  }

  /** Process `pid` and all below it, from /proc, the parent before its children. */
  function processTree(pid: number): number[] {
    const children = readFileSync(`/proc/${pid}/task/${pid}/children`, "utf8").trim();
    return [pid, ...(children === "" ? [] : children.split(/\s+/).flatMap((child) => processTree(Number(child))))];
  }

  it("a heavy command holds the checkout's lock and a slot, its exit code is the run's, and the run is logged, while a second run waits", async (t) => {
    if (!hasFlock()) return t.skip("no flock on this system");
    dir = mkdtempSync(join(tmpdir(), "heavy-lock-real-"));
    const repo = join(dir, "ci-checkout");
    mkdirSync(join(repo, "tools", "lib"), { recursive: true });
    copyFileSync(join(SCRIPTS, "run-heavy.mjs"), join(repo, "tools", "run-heavy.mjs"));
    for (const lib of ["heavy-lock.mjs", "live-process.mjs", "git-run.ts", "fs-required.ts", "machine-folder.ts", "checkout-root.ts"]) copyFileSync(join(SCRIPTS, "lib", lib), join(repo, "tools", "lib", lib));
    const bin = join(dir, "fake-bin");
    mkdirSync(bin);
    writeFileSync(join(bin, "npm"), FAKE_NPM);
    chmodSync(join(bin, "npm"), 0o755);
    writeFileSync(join(dir, "second.mjs"), SECOND);
    const slotsDir = join(dir, "slots");
    const record = join(dir, "npm.txt");
    const env = { HEAVY_LOCK_PATH: join(repo, "heavy.lock"), HEAVY_SLOTS_DIR: slotsDir, HEAVY_SLOTS: "2", HEAVY_MIN_FREE_MB: "0", PATH: `${bin}:${process.env["PATH"]}`, NPM_RECORD: record };
    // HEAVY_SLOTS 1 here: a slot above the caller's own count is still counted.
    const held = () => heldHeavySlots(dir, { HEAVY_SLOTS_DIR: slotsDir, HEAVY_SLOTS: "1" });

    const ci = run([join(repo, "tools", "run-heavy.mjs"), "npm", "ci"], repo, env);
    await ci.seen(/npm start/);
    assert.equal(held(), 1);
    const other = spawn("flock", [join(slotsDir, "1.lock"), "sh", "-c", "echo held; read x"], { stdio: ["pipe", "pipe", "ignore"] });
    await new Promise((resolve) => other.stdout.once("data", resolve));
    assert.equal(held(), 2);
    other.stdin.end();
    await new Promise((resolve) => other.once("close", resolve));
    const second = run([join(dir, "second.mjs")], repo, env);
    await second.seen(/^waiting for a build or checks on this lock to finish \(.*ci-checkout\/heavy\.lock\)$/m);
    ci.child.stdin.end();
    const [rc, rs] = await Promise.all([ci.done, second.done]);
    assert.equal(rc.code, 3, rc.out);
    assert.equal(rs.code, 0, rs.out);
    assert.match(rs.out, /second ran/);
    assert.deepEqual(readFileSync(record, "utf8").trim().split("\n"), ["ci"]);
    const log = readFileSync(join(slotsDir, "heavy-runs.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as { command: string; exit: number; slots: number });
    assert.deepEqual(log.map((r) => [r.command, r.exit, r.slots]), [["tools/run-heavy.mjs npm ci", 3, 2], ["../second.mjs", 0, 2]]);
  });

  // Takes the heavy lock, prints `<NAME> ran`, and holds until its stdin closes.
  const WAITER = `import { holdHeavyLock } from ${JSON.stringify(MODULE)};
await holdHeavyLock(process.cwd());
console.log(process.env.NAME + " ran");
process.stdin.resume();
await new Promise((resolve) => process.stdin.on("end", resolve));
`;

  it("two clones of different projects share the machine's one slot: the waiter names the holder's project and command, and gets the slot when the holder is killed", async (t) => {
    if (!hasFlock()) return t.skip("no flock on this system");
    const home = mkdtempSync(join(tmpdir(), "heavy-lock-machine-"));
    t.after(() => rmSync(home, { recursive: true, force: true }));
    const started: ReturnType<typeof run>[] = [];
    t.after(() => {
      for (const w of started) w.child.stdin.end(); // a failed test leaves no waiter holding its slot
    });
    const start = (project: string) => {
      const clone = join(home, project);
      // A repository is no more than this to `git rev-parse`.
      for (const folder of [".runner", ".git/objects", ".git/refs"]) mkdirSync(join(clone, folder), { recursive: true });
      writeFileSync(join(clone, ".git", "HEAD"), "ref: refs/heads/main\n");
      writeFileSync(join(clone, ".runner", "project.json"), JSON.stringify({ name: project }));
      writeFileSync(join(clone, "waiter.mjs"), WAITER);
      // Each asks for two slots, and the machine allows one.
      const waiter = run([join(clone, "waiter.mjs")], clone, { NAME: project, STORY_RUNNER_MACHINE: join(home, "machine"), HEAVY_SLOTS: "2", HEAVY_MIN_FREE_MB: "0", HEAVY_SLOT_POLL_MS: "100" });
      started.push(waiter);
      return waiter;
    };
    const first = start("acme");
    await first.seen(/acme ran/);
    const second = start("search");
    await second.seen(/waiting for a heavy-build slot \(1 of 1 in use, .*machine\/heavy-slots\): slot 0 held by acme: .*\/acme \(waiter\.mjs\), running/);
    assert.doesNotMatch(second.out(), /search ran/);
    // The whole of the first run dies at once, with no chance to clean up after itself.
    const holder = JSON.parse(readFileSync(join(home, "machine", "heavy-slots", "0.holder.json"), "utf8")) as { pid: number };
    for (const pid of processTree(holder.pid)) process.kill(pid, "SIGKILL");
    await second.seen(/search ran/);
    second.child.stdin.end();
    assert.equal((await second.done).code, 0);
    await first.done;
  });

  it("with one slot held, waiter A, which asked first and polls slowly, starts before waiter B, which polls fast", async (t) => {
    if (!hasFlock()) return t.skip("no flock on this system");
    const home = mkdtempSync(join(tmpdir(), "heavy-lock-order-"));
    t.after(() => rmSync(home, { recursive: true, force: true }));
    writeFileSync(join(home, "waiter.mjs"), WAITER);
    const slotsDir = join(home, "slots");
    // Each waiter has a checkout lock of its own, so only the slot orders them.
    const start = (name: string, pollMs: number) =>
      run([join(home, "waiter.mjs")], home, { NAME: name, HEAVY_LOCK_PATH: join(home, `${name}.lock`), HEAVY_SLOTS_DIR: slotsDir, HEAVY_SLOTS: "1", HEAVY_MIN_FREE_MB: "0", HEAVY_SLOT_POLL_MS: String(pollMs) });
    const started: ReturnType<typeof start>[] = [];
    t.after(() => {
      for (const w of started) w.child.stdin.end(); // a failed test leaves no waiter holding its slot
    });
    const holder = start("H", 50);
    started.push(holder);
    await holder.seen(/H ran/);
    const a = start("A", 1000);
    started.push(a);
    await a.seen(/waiting for a heavy-build slot/);
    // B polls four times as often as A: often enough to overtake A if the tickets did not order them, and seldom
    // enough that its slot probes (a flock each) stay a few, as test-processes.tsv counts them.
    const b = start("B", 250);
    started.push(b);
    await b.seen(/waiting for a heavy-build slot .*; behind .* \(waiter\.mjs\), waiting/);
    holder.child.stdin.end();
    const first = await Promise.race([a.seen(/A ran/).then(() => "A"), b.seen(/B ran/).then(() => "B")]);
    assert.equal(first, "A", "B, polling four times as often, did not overtake A");
    a.child.stdin.end();
    await b.seen(/B ran/);
    b.child.stdin.end();
    const codes = (await Promise.all([holder.done, a.done, b.done])).map((r) => r.code);
    assert.deepEqual(codes, [0, 0, 0]);
    assert.deepEqual(readdirSync(slotsDir).filter((name) => name.startsWith("wait-")), [], "no ticket left");
  });
});

// On recorded git (git-scenes/heavy-lock.ts): a main checkout and its linked worktrees under `wt/`, and a folder that
// is no repo. A unit's owner record is written and read in the replay's `.git`.
describe("heavy lock path", () => {
  it("gives the main checkout and a run checkout each a lock of its own, and both the machine's slots and the main checkout's run log", () => {
    const { result, root } = replay(SCENES, "paths");
    const run = join(root, ".git", "worktrees", "run-a");
    const shared = { main: root, slots: "/machine/heavy-slots", log: join(root, "tmp", "state", "heavy-runs.jsonl") };
    assert.deepEqual(result.wiring, {
      mainLock: join(root, ".git", "heavy.lock"),
      runLock: join(run, "heavy.lock"),
      runRead: join(run, "read.lock"),
      runHarness: join(run, "sweep.lock"),
      runOwner: null,
      shared: [shared, shared],
    });
  });

  it("a unit worktree shares the lock of the checkout that made it, through a unit made from a unit", () => {
    const { result, root } = replay(SCENES, "paths");
    const common = join(root, ".git");
    const runLock = join(common, "worktrees", "run-c", "heavy.lock");
    assert.deepEqual(result.units, {
      runLock,
      runOwner: null,
      u2Owner: { owner: join(root, "wt", "run-c"), lock: runLock },
      u1Lock: runLock,
      u2Lock: runLock,
      mainUnitLock: join(common, "heavy.lock"),
      u2Read: join(common, "worktrees", "run-c", "read.lock"),
      mainRead: join(common, "read.lock"),
      // The harness lock is the checkout's own, never its owner's.
      u2Harness: join(common, "worktrees", "run-c.U2", "compare.lock"),
      mainHarness: join(common, "compare.lock"),
      envHarness: "/x/sweep.lock",
      calls: result.units.calls,
    });
    assert.ok(result.units.calls.every((c) => c === "rev-parse --absolute-git-dir"), result.units.calls.join("\n"));
  });

  it("throws on a unit owner record it cannot read, rather than giving the unit a lock of its own", () => {
    const { result } = replay(SCENES, "paths");
    assert.match(result.cutOff, /unit owner record .* cannot be read/);
    assert.match(result.noLock, /has no string owner and lock/);
  });

  it("gives a unit the main checkout, the machine's slots and the run log, unless the env names them", () => {
    const { result, root } = replay(SCENES, "paths");
    const common = Array(3).fill("rev-parse --path-format=absolute --git-common-dir");
    assert.deepEqual(result.fromGit, { main: root, slots: "/machine/heavy-slots", log: join(root, "tmp", "state", "heavy-runs.jsonl"), calls: common });
    assert.deepEqual(result.fromEnv, { slots: "/x/heavy-slots", lockLog: "/x/heavy-slots/heavy-runs.jsonl", slotsLog: "/y/heavy-runs.jsonl", log: "/z.jsonl", calls: [] });
  });

  it("puts the memory guard's log beside the heavy-run log, unless MEM_GUARD_LOG names it", () => {
    const git = () => {
      throw new Error("no git: the env names every path");
    };
    assert.equal(memGuardLogPath("/repo", { HEAVY_RUN_LOG: "/z/heavy-runs.jsonl" }, git), "/z/mem-guard.jsonl");
    assert.equal(memGuardLogPath("/repo", { HEAVY_SLOTS_DIR: "/x/heavy-slots" }, git), "/x/heavy-slots/mem-guard.jsonl");
    assert.equal(memGuardLogPath("/repo", { MEM_GUARD_LOG: "/y/guard.jsonl", HEAVY_RUN_LOG: "/z/heavy-runs.jsonl" }, git), "/y/guard.jsonl");
  });

  it("puts the parent-wait log beside the heavy-run log, and logs a wait there as a kind parent row with no exit", (t) => {
    const git = () => {
      throw new Error("no git: the env names every path");
    };
    assert.equal(parentWaitLogPath("/repo", { HEAVY_RUN_LOG: "/z/heavy-runs.jsonl" }, git), "/z/parent-waits.jsonl");
    assert.equal(parentWaitLogPath("/repo", { HEAVY_SLOTS_DIR: "/x/heavy-slots" }, git), "/x/heavy-slots/parent-waits.jsonl");
    const dir = mkdtempSync(join(tmpdir(), "parent-wait-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const env = { HEAVY_RUN_LOG: join(dir, "heavy-runs.jsonl") };
    logParentWait(dir, { asked: NOW, started: NOW + 90_000 }, env, git);
    assert.equal(existsSync(env.HEAVY_RUN_LOG), false);
    const rows = readFileSync(join(dir, "parent-waits.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
    assert.equal(rows.length, 1);
    const { command, ...row } = rows[0];
    assert.equal(typeof command, "string");
    assert.deepEqual(row, { kind: "parent", checkout: dir, asked: new Date(NOW).toISOString(), waitedMs: 90_000, ranMs: 0 });
  });

  it("gives no lock, main checkout, slots folder or run log outside git, and records no unit there or from there", () => {
    const { result, root } = replay(SCENES, "noRepo");
    assert.deepEqual(result, { lock: null, read: null, harness: null, main: null, slots: null, log: null, unitHere: `${root} is not a git checkout` });
    const paths = replay(SCENES, "paths");
    assert.deepEqual(paths.result.missing, { lock: null, unitFrom: `${join(paths.root, "missing")} is not a git checkout` });
  });

  it("reads HEAVY_SLOTS as a whole number of at least 1, else 1", () => {
    assert.equal(heavySlotCount({}), 1);
    assert.equal(heavySlotCount({ HEAVY_SLOTS: "3" }), 3);
    for (const bad of ["0", "-1", "1.5", "two", ""]) assert.equal(heavySlotCount({ HEAVY_SLOTS: bad }), 1, bad);
  });

  it("on a machine's folder, the count is its limits.json's, which HEAVY_SLOTS and TEST_SLOTS only lower", (t) => {
    const machine = mkdtempSync(join(tmpdir(), "machine-limits-"));
    t.after(() => rmSync(machine, { recursive: true, force: true }));
    assert.deepEqual([heavySlotCount({}, machine), testSlotCount({}, machine), heavySlotCount({ HEAVY_SLOTS: "4" }, machine)], [1, 2, 1]);
    writeFileSync(join(machine, "limits.json"), JSON.stringify({ heavySlots: 3, testSlots: 5 }));
    assert.deepEqual([heavySlotCount({}, machine), testSlotCount({}, machine)], [3, 5]);
    assert.deepEqual([heavySlotCount({ HEAVY_SLOTS: "2" }, machine), testSlotCount({ TEST_SLOTS: "9" }, machine)], [2, 5]);
  });
});

describe("harness run file", () => {
  let dir = "";
  before(() => {
    dir = mkdtempSync(join(tmpdir(), "harness-run-"));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  // In process, on a fake process: its stdout's write records what reached it, and `exits` gives its exit event. That
  // a real `process.exit` or a thrown error gives the event its code is Node's.
  it("records the start, then on exit the code and the last line printed, and leaves stdout as it was; a missing file is no run", (t) => {
    t.mock.timers.enable({ apis: ["Date"], now: NOW });
    const file = join(dir, "run.json");
    const written: unknown[][] = [];
    const exits = new EventEmitter();
    const proc: HarnessRunProcess = { stdout: { write: (...chunk) => (written.push(chunk), true) }, on: (event, listener) => exits.on(event, listener) };
    const record = () => JSON.parse(readFileSync(file, "utf8")) as unknown;
    const started = "2026-12-12T10:00:00.000Z";
    recordHarnessRun(file, ["--diff"], proc);
    assert.deepEqual(record(), { args: ["--diff"], started });
    t.mock.timers.setTime(NOW + 60_000);
    assert.equal(proc.stdout.write("first\n"), true);
    proc.stdout.write("second\n\n", "utf8");
    exits.emit("exit", 3);
    assert.deepEqual(written, [["first\n"], ["second\n\n", "utf8"]]);
    assert.deepEqual(record(), { args: ["--diff"], started, ended: "2026-12-12T10:01:00.000Z", code: 3, last: "second" });
    assert.equal(harnessRunLine("compare", file), "compare exit 3 (--diff, ended 2026-12-12T10:01:00.000Z): second");
    // A line with no end yet is the last line, and bytes are read as text.
    proc.stdout.write(Buffer.from("third"));
    exits.emit("exit", 1);
    assert.deepEqual(record(), { args: ["--diff"], started, ended: "2026-12-12T10:01:00.000Z", code: 1, last: "third" });
    assert.equal(harnessRunLine("sweep", join(dir, "none.json")), "sweep: no run recorded");
  });
});
