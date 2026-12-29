/**
 * Machine load samples: reads memory, swap traffic, OOM kills, load average and the memory of the
 * clone's processes by checkout from `/proc`, records
 * one JSON line per sample in the clone's own file in the machine's folder (`machineLoadLog`), and names the overload
 * signals a sample trips. The run queue starts the sampler; the machine-load report and the heavy-run
 * history read the log back.
 */

import { appendFileSync, closeSync, copyFileSync, existsSync, fstatSync, mkdirSync, openSync, readdirSync, readFileSync, readSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import { parseJsonl, readJsonl } from "./jsonl.ts";
import { cloneName, machineFolder } from "./machine-folder.ts";
import { checkoutMemory } from "./machine-load-checkouts.ts";
import type { HeavyRunRecord } from "./machine-load-report.ts";
import { stopBefore, stopView, type StopView } from "./machine-stops.ts";

// ── Thresholds ──

/**
 * Swap pages read back per second above which the machine counts as overloaded. Pages written to
 * swap and left there are idle memory parked out of the way; pages read back in at this rate mean the
 * working set no longer fits and every process waits on the disk.
 */
export const SWAP_IN_PAGES_PER_S = 1000;

/**
 * Share of total memory below which available memory counts as overloaded. Under about a tenth the
 * kernel starts dropping file cache and reclaiming hard, and the next large process tips it into swap
 * or the OOM killer.
 */
export const MEM_AVAILABLE_MIN_SHARE = 0.1;

/**
 * One-minute load average per core above which the machine counts as overloaded. Up to one runnable
 * task per core is full use; half again more means tasks queue for a CPU and every run slows down.
 */
export const LOAD_PER_CORE_MAX = 1.5;

/** Days of samples the log keeps; older lines are trimmed away. */
export const SAMPLE_KEEP_DAYS = 7;

/**
 * How often the sampler reads `/proc/meminfo` between lines, keeping the lowest available memory for the next line:
 * available memory swings by several GB within one 30-second interval, so a line's own reading misses a build's peak.
 */
export const MEMORY_POLL_MS = 2000;

/** How often the sampler trims the log, after the trim at start. */
const TRIM_EVERY_MS = 60 * 60 * 1000;

/** Bytes from the end of the log that `latestSample` reads. */
const TAIL_BYTES = 64 * 1024;

// ── Records ──

/** An overload signal's name. */
export type OverloadSignal = "oom" | "swap-in" | "memory" | "load";

/** One line of the load log; a field whose `/proc` file is missing is left out. */
export type LoadSample = {
  t: string;
  intervalS?: number | undefined;
  memTotalKb?: number;
  memAvailableKb?: number;
  /**
   * The lowest available memory the sampler's memory poll (`MEMORY_POLL_MS`) read since the last line, this line's
   * own reading included; absent on a line with no poll before it, and on lines written before the poll.
   */
  memAvailableMinKb?: number;
  swapTotalKb?: number;
  swapFreeKb?: number;
  pswpin?: number;
  pswpout?: number;
  oomKill?: number;
  load1?: number;
  cores: number;
  stories: string[];
  /** How many stories the machine's other runners have under way (`otherStories`, runner/src/lib/machine-runners.ts); absent with none. */
  others?: number;
  slotsHeld: number | null;
  /** Unit worktrees with a process running in them; absent when the sample had no main checkout to scan for. */
  units?: number;
  /** Memory in kB of the processes working in each checkout of the clone (`main`, `run/<name>`, `unit/<key>`). */
  checkoutKb?: Record<string, number>;
  overload: OverloadSignal[];
  /** Set on the last line of a run that ended as asked, so the gap after it is no stop (runner/src/lib/machine-stops.ts). */
  ended?: true;
};

/** The fields `/proc/meminfo` gives a sample. */
export type Meminfo = { memTotalKb?: number; memAvailableKb?: number; swapTotalKb?: number; swapFreeKb?: number };

/** The running counters of `/proc/vmstat` a sample takes the rise of. */
export type VmstatCounters = { pswpin?: number; pswpout?: number; oomKill?: number };

/** What the next sample needs from this one: its time and the raw counters. */
export type SampleState = { at: number; vmstat?: VmstatCounters };

/** A sample and the state the next `takeSample` call takes as `prev`. */
export type TakenSample = { sample: LoadSample; state: SampleState };

// ── Parsing /proc ──

/** Reads the memory and swap totals (in kB) out of `/proc/meminfo` text. */
export function parseMeminfo(text: string): Meminfo {
  const keys: Record<string, keyof Meminfo> = {
    MemTotal: "memTotalKb",
    MemAvailable: "memAvailableKb",
    SwapTotal: "swapTotalKb",
    SwapFree: "swapFreeKb",
  };
  const out: Meminfo = {};
  for (const line of text.split("\n")) {
    const m = /^(\w+):\s+(\d+)/.exec(line);
    if (m && m[1]! in keys) out[keys[m[1]!]!] = Number(m[2]);
  }
  return out;
}

/** Reads the swap-in, swap-out and OOM-kill counters out of `/proc/vmstat` text. */
export function parseVmstat(text: string): VmstatCounters {
  const keys: Record<string, keyof VmstatCounters> = { pswpin: "pswpin", pswpout: "pswpout", oom_kill: "oomKill" };
  const out: VmstatCounters = {};
  for (const line of text.split("\n")) {
    const m = /^(\w+)\s+(\d+)/.exec(line);
    if (m && m[1]! in keys) out[keys[m[1]!]!] = Number(m[2]);
  }
  return out;
}

/** Reads the one-minute load average out of `/proc/loadavg` text. */
export function parseLoadavg(text: string): { load1?: number } {
  const first = Number(text.trim().split(/\s+/)[0]);
  return text.trim() && Number.isFinite(first) ? { load1: first } : {};
}

/** A `/proc` file's text, or null when it is missing (no /proc, or a kernel without the file). */
function readProc(procDir: string, name: string): string | null {
  try {
    return readFileSync(join(procDir, name), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return null;
  }
}

// ── Samples ──

/**
 * Takes one sample from `procDir`: memory and load as they stand, swap traffic and OOM kills as the
 * rise since `prev` (left out on the first sample, or when `/proc/vmstat` is missing). Never reads
 * `/proc/pressure`. With `mainRoot`, also scans the processes for `units` and `checkoutKb`
 * (machine-load-checkouts.ts). With `minAvailableKb`, the lowest available memory the poll read since the last
 * line, sets `memAvailableMinKb` to the lower of it and this reading. `others` counts the stories of the machine's
 * other runners. Returns the sample and the state to pass as
 * `prev` next time.
 */
export function takeSample(opts: {
  procDir?: string | undefined;
  mainRoot?: string | undefined;
  prev?: SampleState | undefined;
  stories?: string[];
  others?: number | undefined;
  slotsHeld?: number | null;
  minAvailableKb?: number | undefined;
  now?: Date;
}): TakenSample {
  const procDir = opts.procDir ?? "/proc";
  const now = opts.now ?? new Date();
  const prev = opts.prev;
  const sample: LoadSample = { t: now.toISOString(), cores: 0, stories: [], slotsHeld: null, overload: [] };
  if (prev) sample.intervalS = Math.round(now.getTime() - prev.at) / 1000;

  const meminfo = readProc(procDir, "meminfo");
  if (meminfo !== null) Object.assign(sample, parseMeminfo(meminfo));
  if (opts.minAvailableKb !== undefined && sample.memAvailableKb !== undefined) sample.memAvailableMinKb = Math.min(opts.minAvailableKb, sample.memAvailableKb);

  const vmstatText = readProc(procDir, "vmstat");
  const vmstat = vmstatText === null ? undefined : parseVmstat(vmstatText);
  if (vmstat && prev?.vmstat) {
    for (const key of ["pswpin", "pswpout", "oomKill"] as const) {
      const cur = vmstat[key];
      const before = prev.vmstat[key];
      if (cur === undefined || before === undefined) continue;
      // A counter that fell was reset (a reboot between samples): count from zero.
      sample[key] = cur >= before ? cur - before : cur;
    }
  }

  const loadavg = readProc(procDir, "loadavg");
  if (loadavg !== null) Object.assign(sample, parseLoadavg(loadavg));

  sample.cores = availableParallelism();
  sample.stories = opts.stories ?? [];
  sample.slotsHeld = opts.slotsHeld ?? null;
  sample.overload = overloadSignals(sample);
  const checkouts = opts.mainRoot === undefined ? undefined : checkoutMemory(procDir, opts.mainRoot);
  // Re-key so the line reads in the documented field order.
  const ordered: LoadSample = {
    t: sample.t,
    ...(sample.intervalS !== undefined && { intervalS: sample.intervalS }),
    ...pick(sample, ["memTotalKb", "memAvailableKb", "memAvailableMinKb", "swapTotalKb", "swapFreeKb", "pswpin", "pswpout", "oomKill", "load1"]),
    cores: sample.cores,
    stories: sample.stories,
    ...(opts.others ? { others: opts.others } : {}),
    slotsHeld: sample.slotsHeld,
    ...(checkouts && { units: checkouts.units, checkoutKb: checkouts.checkoutKb }),
    overload: sample.overload,
  };
  return { sample: ordered, state: { at: now.getTime(), ...(vmstat && { vmstat }) } };
}

/** The listed fields of `sample` that are set. */
function pick(sample: LoadSample, keys: (keyof LoadSample)[]): Partial<LoadSample> {
  const out: Record<string, unknown> = {};
  for (const key of keys) if (sample[key] !== undefined) out[key] = sample[key];
  return out as Partial<LoadSample>;
}

/**
 * Names the overload signals a sample trips, in a fixed order; empty when the machine is calm. `memory` reads the
 * lowest available memory since the last line (`memAvailableMinKb`) when the line has it.
 */
export function overloadSignals(sample: Partial<LoadSample>): OverloadSignal[] {
  const available = sample.memAvailableMinKb ?? sample.memAvailableKb;
  const out: OverloadSignal[] = [];
  if (sample.oomKill !== undefined && sample.oomKill > 0) out.push("oom");
  if (sample.pswpin !== undefined && sample.intervalS && sample.pswpin / sample.intervalS > SWAP_IN_PAGES_PER_S) out.push("swap-in");
  if (available !== undefined && sample.memTotalKb && available < MEM_AVAILABLE_MIN_SHARE * sample.memTotalKb) out.push("memory");
  if (sample.load1 !== undefined && sample.cores && sample.load1 > LOAD_PER_CORE_MAX * sample.cores) out.push("load");
  return out;
}

// ── The log ──

/**
 * The load log of the clone whose main checkout is `mainRoot`: a file of its own in the machine's folder, as `env` names
 * it (`machineFolder`), so that no two runners append to one file or trim it.
 */
export function machineLoadLog(mainRoot: string, env: NodeJS.ProcessEnv = process.env): string {
  return join(machineFolder(mainRoot, env), "machine-load", `${cloneName(mainRoot)}.jsonl`);
}

/**
 * Moves the log that a version from before the machine's folder left in the clone to `file`, when nothing is there yet,
 * so the advice on `parallel` keeps the day it reads.
 */
function takeOldLog(mainRoot: string, file: string): void {
  const old = join(mainRoot, "tmp", "state", "machine-load.jsonl");
  if (existsSync(file) || !existsSync(old)) return;
  // A copy, then a rename: the two may be on different filesystems, and a reader never sees half a log.
  const tmp = `${file}.${process.pid}.tmp`;
  copyFileSync(old, tmp);
  renameSync(tmp, file);
  rmSync(old);
}

/** Removes the logs of other clones beside `file` that nobody wrote for `SAMPLE_KEEP_DAYS` days before `now`, so each of their samples is one a trim drops. */
export function dropOldLogs(file: string, now: Date = new Date()): void {
  const cutoff = now.getTime() - SAMPLE_KEEP_DAYS * 24 * 60 * 60 * 1000;
  for (const name of readdirSync(dirname(file))) {
    const other = join(dirname(file), name);
    if (other !== file && (statSync(other, { throwIfNoEntry: false })?.mtimeMs ?? cutoff) < cutoff) rmSync(other, { force: true });
  }
}

/** `record`, a line of the log `file`, as a sample; throws when it has no time `t`. */
function asSample(record: unknown, file: string): LoadSample {
  const value = record as LoadSample | null;
  if (!value || typeof value.t !== "string" || Number.isNaN(Date.parse(value.t))) throw new Error(`${file}: a line that is not a sample: ${JSON.stringify(record).slice(0, 200)}`);
  return value;
}

/** Reads the log's samples, oldest first, from `since` on when given; a missing file gives none. */
export function readSamples(file: string, since?: Date | string): LoadSample[] {
  if (!existsSync(file)) return [];
  const from = since === undefined ? -Infinity : new Date(since).getTime();
  return readJsonl(file)
    .map((record) => asSample(record, file))
    .filter((sample) => Date.parse(sample.t) >= from);
}

/** The log's last sample, read from the file's tail; null when there is none. */
export function latestSample(file: string): LoadSample | null {
  if (!existsSync(file)) return null;
  const fd = openSync(file, "r");
  try {
    const size = fstatSync(fd).size;
    const length = Math.min(size, TAIL_BYTES);
    const buf = Buffer.alloc(length);
    readSync(fd, buf, 0, length, size - length);
    let text = buf.toString("utf8");
    // A tail that starts mid-file starts mid-line: that first piece is dropped.
    if (length < size) text = text.includes("\n") ? text.slice(text.indexOf("\n") + 1) : "";
    const last = parseJsonl(text, file).at(-1);
    if (last !== undefined) return asSample(last, file);
  } finally {
    closeSync(fd);
  }
  // No whole line in the tail (a line longer than the tail): read the file.
  return readSamples(file).at(-1) ?? null;
}

/** Rewrites the log keeping only the samples of the last `SAMPLE_KEEP_DAYS` days before `now`. */
export function trimSamples(file: string, now: Date = new Date()): void {
  if (!existsSync(file)) return;
  const cutoff = now.getTime() - SAMPLE_KEEP_DAYS * 24 * 60 * 60 * 1000;
  const kept = readSamples(file).filter((sample) => Date.parse(sample.t) >= cutoff);
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, kept.map((sample) => `${JSON.stringify(sample)}\n`).join(""));
  renameSync(tmp, file);
}

/** GB (GiB) from kB, to `digits` decimals. */
const gb = (kb: number, digits: number) => (kb / (1024 * 1024)).toFixed(digits);

/**
 * One line on a sample for a status display, for example `memory 12.3 GB available of 31 GB, swap
 * 1.2 GB in use, load 3.4 on 12 cores`, ending `; overloaded: swap-in` when a signal tripped.
 */
export function loadStatusLine(sample: LoadSample): string {
  const parts: string[] = [];
  if (sample.memAvailableKb !== undefined && sample.memTotalKb !== undefined) {
    parts.push(`memory ${gb(sample.memAvailableKb, 1)} GB available of ${gb(sample.memTotalKb, 0)} GB`);
  }
  if (sample.swapTotalKb !== undefined && sample.swapFreeKb !== undefined) {
    parts.push(sample.swapTotalKb === 0 ? "no swap" : `swap ${gb(sample.swapTotalKb - sample.swapFreeKb, 1)} GB in use`);
  }
  if (sample.load1 !== undefined) parts.push(`load ${sample.load1.toFixed(1)} on ${sample.cores} cores`);
  const line = parts.length ? parts.join(", ") : "machine load unknown";
  return sample.overload?.length ? `${line}; overloaded: ${sample.overload.join(", ")}` : line;
}

// ── The sampler ──

/**
 * Starts sampling into `file` (by default the clone's own log in the machine's folder, `machineLoadLog(mainRoot)`, which takes over
 * the log an older version left in the clone): trims the log to its last `SAMPLE_KEEP_DAYS` days, takes a sample at
 * once and then every `intervalMs` (on an `unref`'d timer, so it never keeps the process alive),
 * appends each as a line, and trims again once an hour. Between lines it reads `/proc/meminfo` every `pollMs`
 * (`MEMORY_POLL_MS`), and each line holds the lowest available memory read since the last (`memAvailableMinKb`). A failed sample or trim is skipped, never
 * thrown. With `mainRoot`, each sample also holds the clone's memory by checkout. `others` counts the stories of the machine's other
 * runners as each sample is taken. `onStop` hears of each stop with a
 * story under way as the sample after it is taken (`stopBefore`), one before this sampler started included. Returns a
 * function that takes one last sample, `ended` unless its caller failed, and stops the sampler.
 */
export function startSampler(opts: {
  intervalMs?: number;
  pollMs?: number;
  procDir?: string | undefined;
  stories: () => string[];
  others?: () => number;
  slotsHeld: () => number | null;
  onStop?: (stop: StopView) => void;
} & ({ file: string; mainRoot?: string | undefined } | { file?: undefined; mainRoot: string })): (failed?: boolean) => void {
  const { procDir, mainRoot } = opts;
  const file = opts.file ?? machineLoadLog(opts.mainRoot!);
  const intervalMs = opts.intervalMs ?? 30_000;
  const pollMs = opts.pollMs ?? MEMORY_POLL_MS;
  let prev: SampleState | undefined;
  /** The lowest available memory the poll read since the last line; undefined before the first poll after a line. */
  let lowest: number | undefined;
  let lastTrim = 0;
  /** The line before the next one: at first the log's last, read before the first trim can drop it. */
  let before: LoadSample | null = null;
  try {
    mkdirSync(dirname(file), { recursive: true });
    if (opts.file === undefined) takeOldLog(opts.mainRoot!, file);
  } catch { // fallback: optional data, the sampler never stops its caller; the appends then fail quietly too, or an older log stays where it is
  }
  try {
    before = latestSample(file);
  } catch { // fallback: optional data, the sampler never stops its caller; a stop before this start then goes unsaid
  }

  const trim = () => {
    try {
      trimSamples(file);
      if (opts.file === undefined) dropOldLogs(file);
    } catch { // fallback: optional data, the sampler never stops its caller; a failed trim leaves the log longer, and the next hour tries again
    }
    lastTrim = Date.now();
  };

  const tick = (ended = false) => {
    try {
      if (Date.now() - lastTrim >= TRIM_EVERY_MS) trim();
      const taken = takeSample({ procDir, mainRoot, prev, stories: opts.stories(), others: opts.others?.(), slotsHeld: opts.slotsHeld(), minAvailableKb: lowest });
      prev = taken.state;
      lowest = undefined;
      const sample: LoadSample = ended ? { ...taken.sample, ended } : taken.sample;
      const stop = stopBefore(before, sample);
      before = sample;
      appendFileSync(file, `${JSON.stringify(sample)}\n`);
      if (stop?.stories.length) opts.onStop?.(stopView(stop));
    } catch { // fallback: optional data, the sampler never stops its caller; a missed sample leaves a gap that the next interval's `intervalS` spans
    }
  };

  const poll = () => {
    try {
      const text = readProc(procDir ?? "/proc", "meminfo");
      const available = text === null ? undefined : parseMeminfo(text).memAvailableKb;
      if (available !== undefined) lowest = lowest === undefined ? available : Math.min(lowest, available);
    } catch { // fallback: optional data, the sampler never stops its caller; a missed poll leaves the line's minimum to the polls around it
    }
  };

  tick();
  const timer = setInterval(() => tick(), intervalMs);
  const poller = setInterval(poll, pollMs);
  timer.unref();
  poller.unref();
  return (failed = false) => {
    clearInterval(timer);
    clearInterval(poller);
    tick(!failed);
  };
}

/**
 * The heavy-run log's heavy runs, its test runs (`kind: "test"`) left out; a cut-off last line is dropped, and any other
 * line that is not a run throws. A missing file gives none.
 */
export function readHeavyRuns(file: string | null): HeavyRunRecord[] {
  if (file === null || !existsSync(file)) return [];
  return readJsonl<HeavyRunRecord>(file).filter((value, index) => {
    if (!value || typeof value.asked !== "string" || typeof value.command !== "string" || (value.kind !== undefined && value.kind !== "test")) throw new Error(`${file}:${index + 1}: not a heavy run: ${JSON.stringify(value).slice(0, 200)}`);
    return value.kind === undefined;
  });
}
