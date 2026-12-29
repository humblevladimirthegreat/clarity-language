import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";

import { stopChildren } from "./stop-children.ts";

/** A watcher on fake signals, and children that end only when the test says so. */
function run() {
  const signals = new EventEmitter();
  const log: string[] = [];
  const watch = stopChildren({ signals, exit: (code) => void log.push(`exit ${code}`) });
  const start = (name: string) => {
    const child = Object.assign(new EventEmitter(), { kill: (signal: string) => void log.push(`${name} got ${signal}`) });
    watch(child, (code) => log.push(`${name} ended ${code}`), (error) => log.push(`${name} failed: ${error.message}`));
    return child;
  };
  return { signals, log, start };
}

describe("stopChildren", () => {
  it("passes a signal on to each running child, and exits once the last has ended, reporting no end", () => {
    const { signals, log, start } = run();
    start("done").emit("close", 0);
    const [a, b] = [start("a"), start("b")];
    signals.emit("SIGTERM", "SIGTERM");
    a.emit("close", null);
    assert.deepEqual(log, ["done ended 0", "a got SIGTERM", "b got SIGTERM"]);
    b.emit("close", 1);
    assert.deepEqual(log.slice(3), ["exit 143"]);
  });

  it("gives each signal its own exit code", () => {
    for (const [signal, code] of [["SIGINT", 130], ["SIGHUP", 129]] as const) {
      const { signals, log, start } = run();
      const child = start("a");
      signals.emit(signal, signal);
      child.emit("close", null);
      assert.deepEqual(log, [`a got ${signal}`, `exit ${code}`]);
    }
  });

  it("hears a signal only while a child runs, and counts a child that could not start once", () => {
    const { signals, log, start } = run();
    assert.equal(signals.listenerCount("SIGTERM"), 0);
    const child = start("a");
    assert.equal(signals.listenerCount("SIGTERM"), 1);
    child.emit("error", new Error("no such command"));
    child.emit("close", -2);
    assert.equal(signals.listenerCount("SIGTERM"), 0);
    assert.deepEqual(log, ["a failed: no such command"]);
  });
});
