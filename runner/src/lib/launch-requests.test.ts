import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { beat, cancelStoryLaunches, claim, driverQuiet, heartbeatAge, openRequests, pendingCancels, promptPath, requestLaunch, writeResponse, type LaunchClock, type LaunchRequest } from "./launch-requests.ts";
import { fakeMachine, machineAt } from "./live-process-fake.ts";

const T0 = Date.parse("2026-12-16T12:00:00.000Z");
const MIN = 60_000;

/** A request with every field, as `conduct` writes one for phase 2 of story `alpha`. */
function sampleRequest(id: string, start = new Date(T0).toISOString()): LaunchRequest {
  return {
    schema: 1,
    id,
    role: "phase-owner",
    agent: "phase-owner",
    story: "alpha",
    phase: "2",
    description: `runner ${id}`,
    prompt: `Carry out phase 2 of story alpha. Your launch request is \`${id}\`.`,
    cwd: "/repo/.claude/worktrees/alpha",
    addDirs: ["/repo/tmp/worktrees"],
    model: "opus",
    effort: "high",
    contextThreshold: 200000,
    modelOverrides: {},
    result: "/repo/.claude/worktrees/alpha/tmp/state/full-runs/alpha-phase-2.md",
    resume: null,
    runs: "/repo/.claude/worktrees/alpha/tmp/state/full-runs.jsonl",
    line: id,
    headStart: null,
    start,
  };
}

/** The files of the driver's heartbeat. */
const HEARTBEAT = ["driver-beat.json", "driver.json"];

/** The driver beats at `ms`, on the steady clock and by the date alike. */
const beatAt = (dir: string, ms: number): void => beat(dir, new Date(ms), 7, machineAt(() => ms));

/**
 * A clock that moves only when the waiter sleeps, and runs `onSleep` at each pause with the time it has reached, so
 * a test plays the driver's part between two polls.
 */
function steppedClock(onSleep: (now: number) => void): LaunchClock & { at: () => number } {
  let now = T0;
  return {
    now: () => now,
    machine: machineAt(() => now),
    at: () => now,
    sleep: async (ms) => {
      now += ms;
      onSleep(now);
    },
  };
}

describe("launch requests", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "launches-"));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("a request the driver answers returns the response and leaves no file but the heartbeat", async () => {
    beatAt(dir, T0);
    let answered = false;
    const clock = steppedClock((now) => {
      if (answered) return;
      const [open] = openRequests(dir);
      if (!open) return;
      const { prompt, ...fields } = sampleRequest("alpha-p2-x1");
      assert.deepEqual(open, { ...fields, promptFile: promptPath(dir, open.id) }, "the request holds every field as written, the prompt's file in place of the prompt");
      assert.equal(readFileSync(promptPath(dir, open.id), "utf8"), prompt, "the prompt file holds the whole prompt");
      assert.equal(claim(dir, open.id, new Date(now)), true);
      assert.equal(claim(dir, open.id, new Date(now)), false, "a second claim loses");
      writeResponse(dir, { schema: 1, id: open.id, agent: "a1b2c3", driverSession: "s-1", end: new Date(now).toISOString(), error: null });
      answered = true;
    });
    const outcome = await requestLaunch(dir, sampleRequest("alpha-p2-x1"), { clock });
    assert.deepEqual(outcome, { ok: true, response: { schema: 1, id: "alpha-p2-x1", agent: "a1b2c3", driverSession: "s-1", end: new Date(T0 + 2000).toISOString(), error: null } });
    assert.deepEqual(readdirSync(dir), HEARTBEAT);
  });

  it("a request no driver takes is taken back after the take limit", async () => {
    // The driver beats, but never claims: a driver busy elsewhere, or one whose wait is not running.
    const clock = steppedClock((now) => beatAt(dir, now));
    beatAt(dir, T0);
    const outcome = await requestLaunch(dir, sampleRequest("alpha-p2-x2"), { clock, takeMs: 5 * MIN, pollMs: MIN });
    assert.deepEqual(outcome, { ok: false, reason: "launch alpha-p2-x2 was not taken within 5 min: no driver session claimed it" });
    assert.equal(clock.at(), T0 + 6 * MIN);
    assert.equal(existsSync(join(dir, "alpha-p2-x2.request.json")), false, "no driver can start it later");
  });

  it("a stale heartbeat refuses a request before it is written, and fails one claimed when its driver goes quiet", async () => {
    beatAt(dir, T0 - 11 * MIN);
    const never = steppedClock(() => assert.fail("a refused request waits for nothing"));
    assert.deepEqual(await requestLaunch(dir, sampleRequest("alpha-p2-x3"), { clock: never }), {
      ok: false,
      reason: "launch alpha-p2-x3 not written: the driver session's heartbeat is 11 min old (driver-session.md#the-driver-session)",
    });
    assert.deepEqual(readdirSync(dir), HEARTBEAT);

    beatAt(dir, T0);
    // The driver claims the request at the first poll, then beats no more: its session has died.
    const clock = steppedClock((now) => {
      if (now === T0 + MIN) assert.equal(claim(dir, "alpha-p2-x4", new Date(now)), true);
    });
    const outcome = await requestLaunch(dir, sampleRequest("alpha-p2-x4"), { clock, pollMs: MIN, staleMs: 10 * MIN });
    assert.deepEqual(outcome, { ok: false, reason: "launch alpha-p2-x4 was claimed, but the driver session's heartbeat is 11 min old: its agent is taken to have ended with it" });
    assert.deepEqual(readdirSync(dir), HEARTBEAT);
  });

  describe("the driver's heartbeat", () => {
    /** A beat of the `wait` of pid 7 at T0, and the machine it beat on, moved on by `ms` since. */
    const beaten = (ms: number) => {
      const machine = fakeMachine({ 7: { start: 500 } });
      beat(dir, new Date(T0), 7, machine);
      machine.now.ms += ms;
      return machine;
    };

    it("records the wait that beat, and its age is the steady clock's whichever way the date jumps", () => {
      const machine = beaten(3 * MIN);
      assert.deepEqual(JSON.parse(readFileSync(join(dir, "driver-beat.json"), "utf8")), { pid: 7, start: 500, boot: "boot-1", host: "here", at: new Date(T0).toISOString(), stamp: { at: 1_000_000, boot: "boot-1" } });
      for (const date of [T0 + 3 * MIN, T0 + 600 * MIN, T0 - 600 * MIN]) assert.equal(heartbeatAge(dir, date, machine), 3 * MIN);
      machine.now.ms += 8 * MIN;
      assert.equal(driverQuiet(dir, T0, undefined, machine), "the driver session's heartbeat is 11 min old");
    });

    it("is judged by its age alone once its wait has ended, is a zombie, or its pid is another's: the session lives on between waits", () => {
      const machine = beaten(MIN);
      for (const procs of [{}, { 7: { start: 500, state: "Z" } }, { 7: { start: 900 } }]) {
        machine.procs = procs;
        assert.equal(driverQuiet(dir, T0, undefined, machine), null, JSON.stringify(procs));
      }
    });

    it("is quiet at once after a restart of the machine", () => {
      const machine = beaten(MIN);
      machine.now.boot = "boot-2";
      assert.equal(driverQuiet(dir, T0, undefined, machine), "the machine has restarted since the driver session's last heartbeat");
    });

    it("from another host is aged by its file's mtime", () => {
      const machine = beaten(600 * MIN);
      Object.assign(machine.now, { host: "there", boot: "boot-2" });
      utimesSync(join(dir, "driver-beat.json"), new Date(T0), new Date(T0));
      assert.equal(heartbeatAge(dir, T0 + 2 * MIN, machine), 2 * MIN);
      assert.equal(driverQuiet(dir, T0 + 11 * MIN, undefined, machine), "the driver session's heartbeat is 11 min old");
    });

    it("keeps the file a runner loaded before this version reads as it was: the pid and the date, and no more", () => {
      beaten(0);
      assert.deepEqual(JSON.parse(readFileSync(join(dir, "driver.json"), "utf8")), { pid: 7, at: new Date(T0).toISOString() });
    });

    it("of an older version, with no stamp, is aged by the date it holds, also after a beat of this one", () => {
      const old = (at: number): void => writeFileSync(join(dir, "driver.json"), JSON.stringify({ pid: 8, at: new Date(at).toISOString() }));
      old(T0);
      assert.equal(heartbeatAge(dir, T0 + 2 * MIN, fakeMachine()), 2 * MIN);
      const machine = beaten(30 * MIN);
      old(T0 + 29 * MIN);
      assert.equal(heartbeatAge(dir, T0 + 30 * MIN, machine), MIN);
    });
  });

  it("a cancel no driver answers is given up after the wait, its line naming the request", async () => {
    writeFileSync(join(dir, "alpha-p2-c1.request.json"), JSON.stringify(sampleRequest("alpha-p2-c1")));
    claim(dir, "alpha-p2-c1", new Date(T0));
    const clock = steppedClock(() => {});
    const outcome = await cancelStoryLaunches(dir, "alpha", { clock, waitMs: 10 * MIN, pollMs: MIN });
    assert.deepEqual(outcome, { ended: false, answered: [], line: "story alpha's launches did not end: the driver session answered no cancel of alpha-p2-c1 within 10 min" });
    assert.equal(clock.at(), T0 + 10 * MIN);
    assert.deepEqual(pendingCancels(dir).map((r) => r.id), ["alpha-p2-c1"], "the cancel stands for a driver that comes back");
  });

  it("a request no driver has taken is answered by the runner at once, its agent the line's key", async () => {
    writeFileSync(join(dir, "alpha-p2-c2.request.json"), JSON.stringify(sampleRequest("alpha-p2-c2")));
    const outcome = await cancelStoryLaunches(dir, "alpha", { clock: steppedClock(() => assert.fail("an answered cancel waits for nothing")) });
    assert.deepEqual([outcome.ended, outcome.answered.map((r) => r.id), outcome.line], [true, ["alpha-p2-c2"], "story alpha's launches ended: answered alpha-p2-c2, which no driver had taken"]);
    assert.deepEqual(JSON.parse(readFileSync(join(dir, "alpha-p2-c2.response.json"), "utf8")), { schema: 1, id: "alpha-p2-c2", agent: "alpha-p2-c2", driverSession: null, end: new Date(T0).toISOString(), error: "cancelled" });
    assert.equal(claim(dir, "alpha-p2-c2", new Date(T0)), false, "no driver can start it later");
  });

  it("a request already done is left alone", async () => {
    const response = { schema: 1, id: "alpha-p2-c3", agent: "a1", driverSession: null, end: new Date(T0).toISOString(), error: null } as const;
    writeFileSync(join(dir, "alpha-p2-c3.request.json"), JSON.stringify(sampleRequest("alpha-p2-c3")));
    claim(dir, "alpha-p2-c3", new Date(T0));
    writeResponse(dir, response);
    const outcome = await cancelStoryLaunches(dir, "alpha", { clock: steppedClock(() => assert.fail("nothing to wait for")) });
    assert.deepEqual(outcome, { ended: true, answered: [], line: "no launch of story alpha was under way" });
    assert.deepEqual(JSON.parse(readFileSync(join(dir, "alpha-p2-c3.response.json"), "utf8")), response);
    assert.deepEqual(readdirSync(dir).sort(), ["alpha-p2-c3.claim.json", "alpha-p2-c3.request.json", "alpha-p2-c3.response.json"]);
  });
});
