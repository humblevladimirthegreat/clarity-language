import assert from "node:assert/strict";
import { ChildProcess } from "node:child_process";
import { EventEmitter } from "node:events";
import { existsSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it, mock } from "node:test";

import { fakeMachine, type FakeMachine } from "./live-process-fake.ts";
import { claimInstance, END_SIGNALS, endChildren, type Instance, instanceOf, instancePath, keepChild, liveInstance, type ReadOnlyWatch, removeInstance, startLifetime } from "./runner-ui-lifetime.ts";

let root: string;
const ME: Instance = { pid: 4242, port: 5001, startedAt: "2026-12-19T10:00:00.000Z" };
const OTHER: Instance = { pid: 4343, port: 5002, startedAt: "2026-12-19T11:00:00.000Z" };

/** A child as `spawn` returns one, never started, its `kill` mocked: what it was sent. */
function child(): { child: ChildProcess; sent: string[] } {
  const made = new ChildProcess();
  const sent: string[] = [];
  mock.method(made, "kill", (signal: string) => (sent.push(signal), true));
  return { child: made, sent };
}

/** A lifetime on its own emitter for the process, with a kept child and the instance file of `ME`, and what it did. */
function started(readOnly: Partial<ReadOnlyWatch> | null, more: { parent?: () => number; machine?: FakeMachine } = {}) {
  const host = new EventEmitter();
  const kept = child();
  keepChild(kept.child);
  claimInstance(root, ME, fakeMachine());
  const did = { lines: [] as string[], closed: 0, exits: [] as number[] };
  let exited: () => void = () => {};
  const exit = new Promise<void>((done) => (exited = done));
  const watch = readOnly && { root, pid: ME.pid, starter: 77, checkMs: 1000, idleMs: 60_000, longestMs: 3_600_000, ...readOnly };
  const life = startLifetime({
    close: async () => void (did.closed += 1),
    log: (line) => did.lines.push(line),
    exit: (code) => (did.exits.push(code), exited()),
    readOnly: watch,
    host,
    parent: more.parent ?? (() => 77),
    machine: more.machine ?? fakeMachine({ 77: { start: 1 } }),
  });
  return { host, life, did, exit, sent: kept.sent, file: () => existsSync(instancePath(root)) };
}

function setUp(): void {
  root = mkdtempSync(join(tmpdir(), "runner-ui-lifetime-"));
  endChildren();
  mock.timers.enable({ apis: ["setTimeout", "setInterval"] });
}

function tearDown(): void {
  mock.timers.reset();
  mock.restoreAll();
  endChildren();
  rmSync(root, { recursive: true, force: true });
}

describe("a runner UI server's lifetime", () => {
  beforeEach(setUp);
  afterEach(tearDown);

  it("ends on each signal in either mode, once: ends its children, removes the instance file, logs the reason, closes and exits 0", async () => {
    const got: string[] = [];
    for (const readOnly of [null, {}]) {
      for (const signal of END_SIGNALS) {
        const s = started(readOnly);
        s.host.emit(signal);
        s.host.emit(signal);
        await s.exit;
        // The plain mode keeps no instance file: the one claimed here stays.
        got.push(`${readOnly ? "read-only" : "plain"} ${signal}: ${JSON.stringify({ ...s.did, sent: s.sent, file: s.file() })}`);
        rmSync(instancePath(root), { force: true });
      }
    }
    const line = (mode: string, signal: string, file: boolean) =>
      `${mode} ${signal}: ${JSON.stringify({ lines: [`exiting 0: got ${signal}; ended 1 child process`], closed: 1, exits: [0], sent: ["SIGTERM"], file })}`;
    assert.deepEqual(got, [...END_SIGNALS.map((s) => line("plain", s, true)), ...END_SIGNALS.map((s) => line("read-only", s, false))]);
  });

  it("ends the kept children and removes the instance file when the process exits by any path", () => {
    const s = started({});
    s.host.emit("exit");
    assert.deepEqual({ sent: s.sent, file: s.file(), lines: s.did.lines }, { sent: ["SIGTERM"], file: false, lines: [] });
  });

  it("with --read-only, exits after the idle span with no request, a request starting the wait again", async () => {
    const s = started({ idleMs: 30_000 });
    mock.timers.tick(29_999);
    s.life.seen();
    mock.timers.tick(29_999);
    assert.deepEqual(s.did.lines, []);
    mock.timers.tick(1);
    await s.exit;
    assert.deepEqual(s.did.lines, ["exiting 0: no request in 0.5 minutes (--idle-exit); ended 1 child process"]);
  });

  it("with --read-only, exits after its longest run while requests keep coming", async () => {
    const s = started({ idleMs: 60_000, longestMs: 2 * 3_600_000 });
    for (let at = 0; at < 2 * 3_600_000; at += 30_000) {
      s.life.seen();
      mock.timers.tick(30_000);
    }
    await s.exit;
    assert.deepEqual(s.did.lines, ["exiting 0: ran its longest, 2 hours; ended 1 child process"]);
  });

  it("with --read-only, exits at the first check that finds its starter gone, or no longer its parent", async () => {
    const machine = fakeMachine({ 77: { start: 500 } });
    const gone = started({ checkMs: 1000 }, { machine });
    mock.timers.tick(1000);
    assert.deepEqual(gone.did.lines, []);
    // Its pid is another process's now.
    machine.procs[77] = { start: 900 };
    mock.timers.tick(1000);
    await gone.exit;
    const reparented = started({ checkMs: 1000 }, { parent: () => 1 });
    mock.timers.tick(1000);
    await reparented.exit;
    assert.deepEqual([...gone.did.lines, ...reparented.did.lines], [
      "exiting 0: its starter, pid 77, is gone; ended 1 child process",
      "exiting 0: its starter, pid 77, is no longer its parent (pid 1 is); ended 1 child process",
    ]);
  });
});

describe("the read-only server's instance file", () => {
  beforeEach(() => void (root = mkdtempSync(join(tmpdir(), "runner-ui-instance-"))));
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("goes to the first claim, a later one getting the live holder; a dead holder's file, or one that names none, is replaced", () => {
    const text = (): unknown => JSON.parse(readFileSync(instancePath(root), "utf8"));
    const both = fakeMachine({ [ME.pid]: { start: 500 }, [OTHER.pid]: { start: 600 } });
    const claims = [claimInstance(root, ME, both), claimInstance(root, OTHER, both)];
    const live = liveInstance(root, both);
    const replaced = claimInstance(root, OTHER, fakeMachine({ [OTHER.pid]: { start: 600 } }));
    const kept = text();
    writeFileSync(instancePath(root), "{ cut off");
    const overJunk = claimInstance(root, ME, fakeMachine());
    assert.deepEqual({ claims, live, replaced, kept, overJunk, file: text() }, { claims: [ME, ME], live: ME, replaced: OTHER, kept: OTHER, overJunk: ME, file: ME });
  });

  it("names its server by its start and the boot, and reads as no server once that process is a zombie, its pid is another's or the machine restarted; no date changes that", () => {
    const there = fakeMachine({ [ME.pid]: { start: 500 } });
    const me = instanceOf(ME.pid, ME.port, ME.startedAt, there);
    assert.deepEqual(me, { ...ME, pidStart: 500, boot: "boot-1" });
    claimInstance(root, me, there);
    const file = instancePath(root);
    for (const days of [-1, 1]) {
      utimesSync(file, Date.now() / 1000 + days * 86_400, Date.now() / 1000 + days * 86_400);
      assert.deepEqual(liveInstance(root, there), me);
    }
    for (const machine of [
      fakeMachine({ [ME.pid]: { start: 500, state: "Z" } }),
      fakeMachine({ [ME.pid]: { start: 900 } }),
      fakeMachine({ [ME.pid]: { start: 500 } }, { boot: "boot-2" }),
    ]) assert.equal(liveInstance(root, machine), null);
    writeFileSync(file, JSON.stringify({ ...ME, startedAt: "2020-01-01T00:00:00.000Z" }));
    assert.equal(liveInstance(root, there)?.pid, ME.pid, "an older version's file is judged by its pid alone");
  });

  it("is removed only by the server it names, and reads as no server once that one is dead", () => {
    claimInstance(root, ME, fakeMachine());
    removeInstance(root, OTHER.pid);
    const dead = liveInstance(root, fakeMachine());
    const stays = existsSync(instancePath(root));
    removeInstance(root, ME.pid);
    assert.deepEqual({ dead, stays, gone: !existsSync(instancePath(root)) }, { dead: null, stays: true, gone: true });
  });
});
