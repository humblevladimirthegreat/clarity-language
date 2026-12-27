/**
 * How a runner UI server ends (scripts/runner-ui.ts, docs/meta/procedures/runner-ui.md#the-runner-ui). In both modes: the
 * children it starts and waits on, kept so that its exit by any path ends each one still running, and the signals that
 * end it. In the read-only mode also: the watch on the process that started it, the idle exit, the longest run, and the
 * instance file that keeps one read-only server per checkout. Each ending logs one line naming its reason.
 */
import type { ChildProcess } from "node:child_process";
import type { EventEmitter } from "node:events";
import { rmSync } from "node:fs";
import { join } from "node:path";

import { invariant } from "../../src/assert.ts";
import { tmpRel } from "../../src/tmp-paths.ts";
import { type Holder, holderOf, type Machine, realMachine, stillHeld } from "./live-process.mjs";
import { textIfThere, tryLockFile } from "./runner-lock.ts";

/** The signals that end the server, in both modes. */
export const END_SIGNALS = ["SIGTERM", "SIGINT", "SIGHUP"] as const;
/** How often the read-only server checks that its starter is alive and still its parent. */
export const STARTER_CHECK_MS = 1000;
/** The longest a read-only server runs, whatever else holds: as long as a session's Bash call may, two hours. */
export const LONGEST_RUN_MS = 2 * 60 * 60 * 1000;
/** The read-only server's idle exit by default, in minutes: `--idle-exit`. */
export const DEFAULT_IDLE_MINUTES = 15;
/** How long an ending waits for the server to close before it exits anyway. */
const CLOSE_CAP_MS = 2000;

// ── Children ──

/** The children this process started and waits on, until each exits. */
const children = new Set<ChildProcess>();

/** Keeps `child`, which this process started and waits on, until it exits: an ending ends it if it still runs. */
export function keepChild<C extends ChildProcess>(child: C): C {
  children.add(child);
  child.once("exit", () => children.delete(child));
  return child;
}

/**
 * Ends each kept child that still runs, with `SIGTERM`, and forgets every kept child: how many it signalled. It is
 * synchronous, so the process's `exit` handler can call it.
 */
export function endChildren(): number {
  let ended = 0;
  for (const child of children) {
    children.delete(child);
    if (child.exitCode === null && child.signalCode === null && child.kill("SIGTERM")) ended += 1;
  }
  return ended;
}

// ── The instance file ──

/** A read-only server as its instance file names it: its pid, its port, when it started serving, and its start ticks and the machine's boot where they could be read. */
export type Instance = { pid: number; port: number; startedAt: string; pidStart?: number; boot?: string };

/** Process `pid` as the read-only server on `port`, which starts serving at `startedAt`. */
export function instanceOf(pid: number, port: number, startedAt: string, machine: Machine = realMachine): Instance {
  const { start, boot } = holderOf(pid, machine);
  return { pid, port, startedAt, ...(start === undefined ? {} : { pidStart: start }), ...(boot === undefined ? {} : { boot }) };
}

/** The read-only server's instance file in the checkout at `root`. */
export function instancePath(root: string): string {
  return join(root, tmpRel("state", "runner-ui-read-only.json"));
}

/** The server that `text`, an instance file's, names, or null when it names none (a stale lock's case). */
function instanceIn(text: string): Instance | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
    // fallback: a stale lock: a file that is no JSON names no live server, and the next start replaces it
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    return null;
  }
  const { pid, port, startedAt, pidStart, boot } = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  if (typeof pid !== "number" || !Number.isInteger(pid) || pid <= 0 || typeof port !== "number" || typeof startedAt !== "string" || Number.isNaN(Date.parse(startedAt))) return null;
  const start = typeof pidStart === "number" && Number.isInteger(pidStart) && pidStart >= 0 ? { pidStart } : {};
  return { pid, port, startedAt, ...start, ...(typeof boot === "string" ? { boot } : {}) };
}

/** The process an instance file's text names: pid 0, which is dead, when it names no server. */
function serverIn(text: string): Holder {
  const found = instanceIn(text);
  return found ? { pid: found.pid, start: found.pidStart, boot: found.boot } : { pid: 0 };
}

/** The live read-only server of the checkout at `root`: its instance file's, while that process is alive (`stillHeld`); else null. */
export function liveInstance(root: string, machine: Machine = realMachine): Instance | null {
  const text = textIfThere(instancePath(root));
  return text !== null && stillHeld(serverIn(text), machine) ? instanceIn(text) : null;
}

/**
 * Makes `me` the read-only server of the checkout at `root`, unless a live one is: the instance file is taken as a lock
 * file is (`tryLockFile`), so two starts never both hold it, and a file whose server is gone is replaced. Gives the
 * server that holds it: `me`, or the live one.
 */
export function claimInstance(root: string, me: Instance, machine: Machine = realMachine): Instance {
  const tried = tryLockFile(instancePath(root), `${JSON.stringify(me)}\n`, { machine, read: serverIn });
  if (tried.taken) return me;
  const other = instanceIn(tried.text);
  invariant(other, () => `${tried.file} is held and names no server`);
  return other;
}

/** Removes the instance file of the checkout at `root` when it names `pid`; one that names another server stays. */
export function removeInstance(root: string, pid: number): void {
  const file = instancePath(root);
  if (instanceIn(textIfThere(file) ?? "")?.pid === pid) rmSync(file, { force: true });
}

// ── The lifetime ──

/** The read-only mode's watches: its checkout and pid (for the instance file), its starter, and its limits in ms. */
export type ReadOnlyWatch = { root: string; pid: number; starter: number; checkMs: number; idleMs: number; longestMs: number };

/** What ends the server and how: in tests, an emitter for the process and stubs for the rest. */
export type LifetimeOptions = {
  /** Closes the server. */
  close: () => Promise<void>;
  log: (line: string) => void;
  exit: (code: number) => void;
  /** The read-only mode's watches; null in the plain mode, which has none. */
  readOnly: ReadOnlyWatch | null;
  /** Where the signals and the exit are heard: the process by default. */
  host?: EventEmitter;
  /** This process's parent now: `process.ppid` by default. */
  parent?: () => number;
  /** The machine that says whether the starter is alive: the real one by default. */
  machine?: Machine;
};

/** A server's lifetime: `seen` notes a request (the idle exit counts from it), and `end` ends the server once. */
export type Lifetime = { seen(): void; end(reason: string, code: 0 | 1): Promise<void> };

/** A span of minutes or hours as the ending line says it. */
function span(ms: number): string {
  const minutes = ms / 60_000;
  if (minutes >= 60 && minutes % 60 === 0) return `${minutes / 60} hour${minutes === 60 ? "" : "s"}`;
  return `${Number(minutes.toFixed(2))} minute${minutes === 1 ? "" : "s"}`;
}

/**
 * Starts the lifetime of a server that listens now. In both modes `END_SIGNALS` end it, and the process's exit, by any
 * path, ends each kept child and removes the instance file. In the read-only mode it also ends once its starter is
 * gone or is no longer its parent (checked each `checkMs`), after `idleMs` with no request, and after `longestMs`.
 * An ending ends each kept child, removes the instance file, logs `exiting CODE: REASON`, closes the server (waiting
 * at most 2 s) and exits with its code; a second ending does nothing.
 */
export function startLifetime(o: LifetimeOptions): Lifetime {
  const host = o.host ?? process;
  const parent = o.parent ?? (() => process.ppid);
  const { machine = realMachine } = o;
  const watch = o.readOnly;
  /** The read-only mode's timers: the longest run, the starter's check and the idle exit. */
  let timers: { longest: NodeJS.Timeout; checks: NodeJS.Timeout; idle: NodeJS.Timeout } | null = null;
  let ending: Promise<void> | null = null;
  const cleanUp = (): number => {
    const ended = endChildren();
    if (watch) removeInstance(watch.root, watch.pid);
    return ended;
  };
  const end = (reason: string, code: 0 | 1): Promise<void> => {
    ending ??= (async () => {
      if (timers) {
        clearTimeout(timers.longest);
        clearInterval(timers.checks);
        clearTimeout(timers.idle);
      }
      const ended = cleanUp();
      o.log(`exiting ${code}: ${reason}${ended ? `; ended ${ended} child process${ended === 1 ? "" : "es"}` : ""}`);
      const capped = new Promise<void>((resolve) => setTimeout(resolve, CLOSE_CAP_MS).unref());
      await Promise.race([o.close().catch((e: unknown) => o.log(`the server did not close cleanly: ${(e as Error).message ?? String(e)}`)), capped]);
      o.exit(code);
    })();
    return ending;
  };
  for (const signal of END_SIGNALS) host.on(signal, () => void end(`got ${signal}`, 0));
  host.on("exit", cleanUp);
  if (watch === null) return { seen: () => {}, end };
  const starter = holderOf(watch.starter, machine);
  const idle = (): NodeJS.Timeout => setTimeout(() => void end(`no request in ${span(watch.idleMs)} (--idle-exit)`, 0), watch.idleMs).unref();
  const own = {
    longest: setTimeout(() => void end(`ran its longest, ${span(watch.longestMs)}`, 0), watch.longestMs).unref(),
    checks: setInterval(() => {
      const now = parent();
      if (now !== watch.starter) void end(`its starter, pid ${watch.starter}, is no longer its parent (pid ${now} is)`, 0);
      else if (!stillHeld(starter, machine)) void end(`its starter, pid ${watch.starter}, is gone`, 0);
    }, watch.checkMs).unref(),
    idle: idle(),
  };
  timers = own;
  return {
    seen: () => {
      if (ending !== null) return;
      clearTimeout(own.idle);
      own.idle = idle();
    },
    end,
  };
}
