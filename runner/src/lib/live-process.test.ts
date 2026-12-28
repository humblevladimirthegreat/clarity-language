import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { holderOf, holderState, type Machine, sinceStamp, steadyStamp, stillHeld } from "./live-process.mjs";

/** An error as `process.kill` and a file read throw it. */
const failed = (code: string): Error => Object.assign(new Error(code), { code });

/** A machine whose processes are `procs`, each pid's state letter and start. */
function machine(procs: Record<number, { state?: string; start: number }>, { host = "here", boot = "boot-1", steady = 0, foreign = [] as number[] } = {}): Machine {
  return {
    signal: (pid) => {
      if (foreign.includes(pid)) throw failed("EPERM");
      if (!procs[pid]) throw failed("ESRCH");
    },
    read: (file) => {
      if (file.endsWith("boot_id")) return `${boot}\n`;
      const proc = procs[Number(/^\/proc\/(\d+)\/stat$/.exec(file)?.[1])];
      if (!proc) throw failed("ENOENT");
      return `7 (a (strange) name) ${proc.state ?? "S"} ${Array.from({ length: 18 }, () => "0").join(" ")} ${proc.start} 0 0`;
    },
    host: () => host,
    steady: () => steady,
  };
}

describe("a lock's holder", () => {
  const there = machine({ 7: { start: 500 } });
  const holder = holderOf(7, there);

  it("is named by its pid, start, boot and host, and is alive", () => {
    assert.deepEqual(holder, { pid: 7, start: 500, boot: "boot-1", host: "here" });
    assert.equal(holderState(holder, there), "alive");
  });

  it("is dead once no process has its pid", () => assert.equal(holderState(holder, machine({})), "dead"));

  it("is dead as a zombie, whose pid still answers a signal", () => assert.equal(holderState(holder, machine({ 7: { state: "Z", start: 500 } })), "dead"));

  it("is dead when another process has taken its pid", () => assert.equal(holderState(holder, machine({ 7: { start: 900 } })), "dead"));

  it("is dead once the machine has restarted, whatever has its pid and start now", () => assert.equal(holderState(holder, machine({ 7: { start: 500 } }, { boot: "boot-2" })), "dead"));

  it("on another host is neither, and counts as holding", () => {
    const other = machine({}, { host: "there" });
    assert.equal(holderState(holder, other), "elsewhere");
    assert.equal(stillHeld(holder, other), true);
  });

  it("of another user is alive", () => assert.equal(holderState(holder, machine({ 7: { start: 500 } }, { foreign: [7] })), "alive"));

  it("in an older file, with a pid alone, is judged by that", () => {
    assert.equal(holderState({ pid: 7 }, there), "alive");
    assert.equal(holderState({ pid: 8 }, there), "dead");
    assert.equal(holderState({ pid: 0 }, there), "dead");
  });

  it("is this process, on the real machine", () => assert.equal(holderState(holderOf()), "alive"));
});

describe("the steady clock", () => {
  it("gives the time since a stamp, which no change of the date moves", (t) => {
    const stamp = steadyStamp(machine({}, { steady: 1000 }));
    t.mock.timers.enable({ apis: ["Date"], now: 0 });
    t.mock.timers.setTime(9_000_000);
    assert.equal(sinceStamp(stamp, machine({}, { steady: 1400 })), 400);
  });

  it("gives none across a restart of the machine", () => assert.equal(sinceStamp({ at: 1000, boot: "boot-1" }, machine({}, { boot: "boot-2", steady: 50 })), null));
});
