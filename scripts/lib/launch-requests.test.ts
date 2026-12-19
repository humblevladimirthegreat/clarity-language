import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { awaitDriver, beat, cancelStoryLaunches, claim, openRequests, pendingCancels, promptPath, requestLaunch, writeResponse, type LaunchClock, type LaunchRequest } from "./launch-requests.ts";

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
    fableOverride: false,
    result: "/repo/.claude/worktrees/alpha/tmp/state/full-runs/alpha-phase-2.md",
    resume: null,
    runs: "/repo/.claude/worktrees/alpha/tmp/state/full-runs.jsonl",
    line: id,
    headStart: null,
    start,
  };
}

/**
 * A clock that moves only when the waiter sleeps, and runs `onSleep` at each pause with the time it has reached, so
 * a test plays the driver's part between two polls.
 */
function steppedClock(onSleep: (now: number) => void): LaunchClock & { at: () => number } {
  let now = T0;
  return {
    now: () => now,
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
    beat(dir, new Date(T0));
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
    assert.deepEqual(readdirSync(dir), ["driver.json"]);
  });

  it("a request no driver takes is taken back after the take limit", async () => {
    // The driver beats, but never claims: a driver busy elsewhere, or one whose wait is not running.
    const clock = steppedClock((now) => beat(dir, new Date(now)));
    beat(dir, new Date(T0));
    const outcome = await requestLaunch(dir, sampleRequest("alpha-p2-x2"), { clock, takeMs: 5 * MIN, pollMs: MIN });
    assert.deepEqual(outcome, { ok: false, reason: "launch alpha-p2-x2 was not taken within 5 min: no driver session claimed it" });
    assert.equal(clock.at(), T0 + 6 * MIN);
    assert.equal(existsSync(join(dir, "alpha-p2-x2.request.json")), false, "no driver can start it later");
  });

  it("a stale heartbeat refuses a request before it is written, and fails one claimed when its driver goes quiet", async () => {
    beat(dir, new Date(T0 - 11 * MIN));
    const never = steppedClock(() => assert.fail("a refused request waits for nothing"));
    assert.deepEqual(await requestLaunch(dir, sampleRequest("alpha-p2-x3"), { clock: never }), {
      ok: false,
      reason: "launch alpha-p2-x3 not written: the driver session's heartbeat is 11 min old (queues.md#the-driver-session)",
    });
    assert.deepEqual(readdirSync(dir), ["driver.json"]);

    beat(dir, new Date(T0));
    // The driver claims the request at the first poll, then beats no more: its session has died.
    const clock = steppedClock((now) => {
      if (now === T0 + MIN) assert.equal(claim(dir, "alpha-p2-x4", new Date(now)), true);
    });
    const outcome = await requestLaunch(dir, sampleRequest("alpha-p2-x4"), { clock, pollMs: MIN, staleMs: 10 * MIN });
    assert.deepEqual(outcome, { ok: false, reason: "launch alpha-p2-x4 was claimed, but the driver session's heartbeat is 11 min old: its agent is taken to have ended with it" });
    assert.deepEqual(readdirSync(dir), ["driver.json"]);
  });

  it("a runner's start waits for a driver's heartbeat: on at once when fresh, on when one beats in time, else the reason", async () => {
    const told: string[] = [];
    const onWait = (why: string) => told.push(why);
    const never = steppedClock(() => assert.fail("a fresh heartbeat waits for nothing"));
    beat(dir, new Date(T0 - 9 * MIN));
    assert.equal(await awaitDriver(dir, { clock: never, onWait }), null);
    beat(dir, new Date(T0 - 11 * MIN));
    // The driver opens two minutes in, within the wait.
    const opens = steppedClock((now) => now === T0 + 2 * MIN && beat(dir, new Date(now)));
    assert.equal(await awaitDriver(dir, { clock: opens, waitMs: 5 * MIN, pollMs: MIN, onWait }), null);
    rmSync(dir, { recursive: true, force: true });
    const late = steppedClock(() => {});
    assert.equal(await awaitDriver(dir, { clock: late, waitMs: 5 * MIN, pollMs: MIN, onWait }), "no driver session has run `npm run launch-driver -- wait` here");
    assert.deepEqual([told, late.at() - T0], [["the driver session's heartbeat is 11 min old", "no driver session has run `npm run launch-driver -- wait` here"], 5 * MIN]);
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
