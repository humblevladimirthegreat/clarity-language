// The lock and slot logic of scripts/lib/heavy-lock.mjs runs in this process on a fake flock (fakeFlock), under
// mocked timers and an injected clock, so a wait, a poll or a timeout takes no real time. One test runs real
// processes under real flock locks, for the wiring: scripts/npm-ci.mjs as a heavy run, and a holder waiting on it.
// Each test points the locks at temp files and its slots and run log into a temp folder, so it never contends
// with a real build's locks or slots.
import assert from "node:assert/strict";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { EventEmitter } from "node:events";
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it, type TestContext } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { gitCalls, gitFail, mockGit } from "./git-mock.ts";
import {
  harnessLockPath,
  harnessRunLine,
  heavyLockPath,
  heavyRunLogPath,
  heavySlotCount,
  heavySlotsDir,
  heldHeavySlots,
  holdHeavyLock,
  holdRecallLock,
  type HeavyLockSys,
  mainCheckoutRoot,
  recallLockPath,
  recordUnitOwner,
  TIMED_OUT,
  unitOwner,
} from "./heavy-lock.mjs";

// test-process: own

const MODULE = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "heavy-lock.mjs")).href;
const HAS_FLOCK = !spawnSync("flock", ["--version"], { stdio: "ignore" }).error;
/** The mocked clock's start. */
const NOW = Date.parse("2026-12-12T10:00:00.000Z");
/** The source's defaults: the poll between slot rounds, the report interval, the run cap. */
const POLL_MS = 3000;
const REPORT_MS = 5 * 60_000;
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
 * group ends it (unless `ignoreTerm`), a SIGKILL always; `exit` records the code a hold function exits with.
 */
function fakeFlock() {
  const runs: FakeRun[] = [];
  const kills: [number, NodeJS.Signals | number][] = [];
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
    now: () => Date.now(),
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
  return { runs, kills, exits, sys, hold, spawned };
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
  const recall = () => join(dir, "recall.lock");
  const env = (more: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv => ({ HEAVY_LOCK_PATH: heavy(), RECALL_LOCK_PATH: recall(), ...more });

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
    const cases: { held: "heavy" | "recall"; heldShared: boolean; take: "heavy" | "recall"; shared: boolean; waits: string | null }[] = [
      { held: "heavy", heldShared: false, take: "heavy", shared: false, waits: "a build or checks" },
      { held: "heavy", heldShared: true, take: "heavy", shared: true, waits: null },
      { held: "heavy", heldShared: true, take: "heavy", shared: false, waits: "a build or checks" },
      { held: "heavy", heldShared: false, take: "heavy", shared: true, waits: "a build" },
      { held: "recall", heldShared: false, take: "recall", shared: true, waits: "a recall check" },
      { held: "recall", heldShared: true, take: "recall", shared: false, waits: "a recall check or a merge" },
      { held: "heavy", heldShared: false, take: "recall", shared: false, waits: null },
    ];
    for (const c of cases) {
      const errors = setup(t);
      const f = fakeFlock();
      const lock = c.take === "heavy" ? heavy() : recall();
      const holder = f.hold(c.held === "heavy" ? heavy() : recall(), c.heldShared);
      const hold = c.take === "heavy" ? holdHeavyLock : holdRecallLock;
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
    const done = holdRecallLock(dir, { env: env(), sys: f.sys });
    await settle();
    f.spawned()[0]!.end(75);
    await done;
    assert.equal(f.spawned().length, 1);
    assert.deepEqual(f.exits, [75]);
    assert.deepEqual(errors, []);
  });

  it("takes no lock when a parent holds it (HEAVY_LOCK_HELD=1, RECALL_LOCK_HELD=1) or flock is missing", async (t) => {
    setup(t);
    const f = fakeFlock();
    await holdHeavyLock(dir, { env: env({ HEAVY_LOCK_HELD: "1" }), sys: f.sys });
    await holdHeavyLock(dir, { shared: true, env: env({ HEAVY_LOCK_HELD: "1" }), sys: f.sys });
    await holdRecallLock(dir, { env: env({ RECALL_LOCK_HELD: "1" }), sys: f.sys });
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

    it("takes the first free slot with HEAVY_LOCK_HELD=1, names itself in the holder file while it runs, and logs the run", async (t) => {
      fresh();
      const errors = setup(t);
      const f = fakeFlock();
      const done = holdHeavyLock(dir, { env: slotEnv(), sys: f.sys });
      await settle();
      const [run] = f.spawned();
      assert.deepEqual(run!.args.slice(0, 4), ["-n", "-E", "75", slot(0)]);
      assert.equal(run!.env?.["HEAVY_LOCK_HELD"], "1");
      assert.equal(run!.env?.["HEAVY_CHECKOUT_HELD"], undefined);
      assert.deepEqual(JSON.parse(readFileSync(holderFile(0), "utf8")).pid, process.pid);
      await advance(t, 4000);
      run!.end(0);
      await done;
      assert.deepEqual(f.exits, [0]);
      assert.ok(!existsSync(holderFile(0)), "the holder file goes with its run");
      assert.deepEqual(logged(), [{ waitedMs: 0, ranMs: 4000, exit: 0, slotsHeld: 1, slots: 2, timedOut: undefined }]);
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
      const done = holdHeavyLock(dir, { shared: true, env: env({ HEAVY_SLOTS_DIR: slotsDir, HEAVY_SLOTS: "1" }), sys: f.sys });
      await settle();
      const [run, ...more] = f.spawned();
      assert.ok(run && more.length === 0);
      assert.deepEqual(run.args.slice(0, 5), ["-s", "-n", "-E", "75", heavy()]);
      assert.equal(run.env?.["HEAVY_LOCK_HELD"], "1");
      run.end(0);
      await done;
      assert.deepEqual(errors, []);
    });
  });
});

// Spawned on purpose: a lock is taken by re-running the process under flock and exiting with its code, so only real
// processes show the wiring: scripts/npm-ci.mjs, run from a temp git-less checkout that holds a copy of it and of
// heavy-lock.mjs, the way the runner runs it while node_modules is gone, with a fake `npm` first on PATH, takes the
// checkout's lock and a slot, and a second heavy run in that checkout waits for it.
describe("heavy lock with real processes", { skip: HAS_FLOCK ? false : "no flock on this system" }, () => {
  const SCRIPTS = join(dirname(fileURLToPath(import.meta.url)), "..");
  // Prints `npm start`, records its args and npm_config_allow_scripts, holds until its stdin closes, exits 3.
  const FAKE_NPM = `#!/bin/sh
echo "npm start"
printf '%s\\n' "$*" "allow_scripts=\${npm_config_allow_scripts-unset}" > "$NPM_RECORD"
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

  it("npm ci holds the checkout's lock and a slot, drops npm_config_allow_scripts, exits with npm's code and logs the run, while a second run waits", async () => {
    dir = mkdtempSync(join(tmpdir(), "heavy-lock-real-"));
    const repo = join(dir, "ci-checkout");
    mkdirSync(join(repo, "scripts", "lib"), { recursive: true });
    copyFileSync(join(SCRIPTS, "npm-ci.mjs"), join(repo, "scripts", "npm-ci.mjs"));
    for (const lib of ["heavy-lock.mjs", "git-run.ts"]) copyFileSync(join(SCRIPTS, "lib", lib), join(repo, "scripts", "lib", lib));
    const bin = join(dir, "fake-bin");
    mkdirSync(bin);
    writeFileSync(join(bin, "npm"), FAKE_NPM);
    chmodSync(join(bin, "npm"), 0o755);
    writeFileSync(join(dir, "second.mjs"), SECOND);
    const slotsDir = join(dir, "slots");
    const record = join(dir, "npm.txt");
    const env = { HEAVY_LOCK_PATH: join(repo, "heavy.lock"), HEAVY_SLOTS_DIR: slotsDir, HEAVY_SLOTS: "2", PATH: `${bin}:${process.env["PATH"]}`, NPM_RECORD: record, npm_config_allow_scripts: "false" };
    const held = () => heldHeavySlots(dir, { HEAVY_SLOTS_DIR: slotsDir, HEAVY_SLOTS: "2" });

    const ci = run([join(repo, "scripts", "npm-ci.mjs")], repo, env);
    await ci.seen(/npm start/);
    assert.equal(held(), 1);
    const second = run([join(dir, "second.mjs")], repo, env);
    await second.seen(/^waiting for a build or checks on this lock to finish \(.*ci-checkout\/heavy\.lock\)$/m);
    ci.child.stdin.end();
    const [rc, rs] = await Promise.all([ci.done, second.done]);
    assert.equal(rc.code, 3, rc.out);
    assert.equal(rs.code, 0, rs.out);
    assert.match(rs.out, /second ran/);
    assert.deepEqual(readFileSync(record, "utf8").trim().split("\n"), ["ci", "allow_scripts=unset"]);
    const log = readFileSync(join(slotsDir, "heavy-runs.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line) as { command: string; exit: number; slots: number });
    assert.deepEqual(log.map((r) => [r.command, r.exit, r.slots]), [["scripts/npm-ci.mjs", 3, 2], ["../second.mjs", 0, 2]]);
    assert.equal(held(), 0);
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
