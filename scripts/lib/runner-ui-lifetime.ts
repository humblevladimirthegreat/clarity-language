/**
 * How a runner UI server ends (scripts/runner-ui.ts, docs/meta/procedures/runner-ui.md#the-runner-ui). In both modes: the
 * children it starts and waits on, kept so that its exit by any path ends each one still running, and the signals that
 * end it. In the read-only mode also: the watch on the process that started it, the idle exit, the longest run, and the
 * instance file that keeps one read-only server per checkout. Each ending logs one line naming its reason.
 */
import type { ChildProcess } from "node:child_process";
import type { EventEmitter } from "node:events";
import { linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { tmpRel } from "../../src/tmp-paths.ts";
import { alive, holderAlive } from "./runner-lock.ts";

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

/** A read-only server as its instance file names it: its pid, its port, and when it started serving. */
/** A read-only server: its pid, port and start, and its start ticks (`processStartTicks`) where they could be read. */
export type Instance = { pid: number; port: number; startedAt: string; pidStart?: number };

/** A liveness test of an instance's server, `holderAlive`'s shape: its pid, its `startedAt` in epoch ms, its ticks if any. */
type InstanceAlive = (pid: number, since: number, pidStart: number | undefined) => boolean;

/** The default `InstanceAlive`: `holderAlive`, the ticks deciding where the file has them. */
const instanceAlive: InstanceAlive = (pid, since, pidStart) => holderAlive(pid, pidStart, since);

/** The read-only server's instance file in the checkout at `root`. */
export function instancePath(root: string): string {
  return join(root, tmpRel("state", "runner-ui-read-only.json"));
}

/** The instance file at `file`, or null when there is none or it names no server (a stale lock's case). */
function readInstance(file: string): Instance | null {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    return null;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
    // fallback: a stale lock: a file that is no JSON names no live server, and the next start replaces it
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    return null;
  }
  const { pid, port, startedAt, pidStart } = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  if (typeof pid !== "number" || !Number.isInteger(pid) || pid <= 0 || typeof port !== "number" || typeof startedAt !== "string" || Number.isNaN(Date.parse(startedAt))) return null;
  return typeof pidStart === "number" && Number.isInteger(pidStart) && pidStart >= 0 ? { pid, port, startedAt, pidStart } : { pid, port, startedAt };
}

/**
 * The live read-only server of the checkout at `root`: its instance file's, while that pid is alive and is the
 * process that wrote it (`holderAlive`: its `pidStart` ticks, or for a file with none, started no later than
 * the file says), so a reused pid reads as gone; else null.
 */
export function liveInstance(root: string, isAlive: InstanceAlive = instanceAlive): Instance | null {
  const found = readInstance(instancePath(root));
  return found && isAlive(found.pid, Date.parse(found.startedAt), found.pidStart) ? found : null;
}

/**
 * Makes `me` the read-only server of the checkout at `root`, unless a live one is: the file is written whole beside
 * its place and linked there in one step, which fails while a file is there, so two starts never both hold it; a
 * file whose server is gone is replaced. Gives the server that holds it: `me`, or the live one.
 */
export function claimInstance(root: string, me: Instance, isAlive: InstanceAlive = instanceAlive): Instance {
  const file = instancePath(root);
  mkdirSync(dirname(file), { recursive: true });
  const written = `${file}.${me.pid}`;
  writeFileSync(written, `${JSON.stringify(me)}\n`);
  try {
    for (let tries = 0; tries < 3; tries++) {
      try {
        linkSync(written, file);
        return me;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
      }
      const other = liveInstance(root, isAlive);
      if (other) return other;
      rmSync(file, { force: true });
    }
    throw new Error(`runner-ui: cannot claim ${file}: it came back after each of 3 removals`);
  } finally {
    rmSync(written, { force: true });
  }
}

/** Removes the instance file of the checkout at `root` when it names `pid`; one that names another server stays. */
export function removeInstance(root: string, pid: number): void {
  const file = instancePath(root);
  if (readInstance(file)?.pid === pid) rmSync(file, { force: true });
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
  /** Whether a pid is alive. */
  isAlive?: (pid: number) => boolean;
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
  const isAlive = o.isAlive ?? ((pid: number) => alive(pid));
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
  const idle = (): NodeJS.Timeout => setTimeout(() => void end(`no request in ${span(watch.idleMs)} (--idle-exit)`, 0), watch.idleMs).unref();
  const own = {
    longest: setTimeout(() => void end(`ran its longest, ${span(watch.longestMs)}`, 0), watch.longestMs).unref(),
    checks: setInterval(() => {
      const now = parent();
      if (now !== watch.starter) void end(`its starter, pid ${watch.starter}, is no longer its parent (pid ${now} is)`, 0);
      else if (!isAlive(watch.starter)) void end(`its starter, pid ${watch.starter}, is gone`, 0);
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
