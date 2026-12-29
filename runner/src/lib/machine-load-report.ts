/**
 * The summary of `npm run machine-load`: how the machine fared at each number of stories under
 * way and the memory used at each number of units running, from the load samples, and how heavy runs fared at each number of slots held, from the
 * heavy-run log. Pure: the caller reads both logs and writes the listing.
 */
import { STOP_INTERVAL_S } from "./machine-stops.ts";

/**
 * One line of the load-sample log (`machineLoadLog`, runner/src/lib/machine-load.ts), as the sampler writes it. A
 * field whose `/proc` file is missing is left out; the rises are absent on the first sample.
 */
export interface LoadSample {
  /** ISO time of the sample. */
  t: string;
  /** Seconds since the last sample; absent on the first. */
  intervalS?: number | undefined;
  memTotalKb?: number;
  memAvailableKb?: number;
  /** The lowest available memory the sampler's poll read since the last line; absent on older lines. */
  memAvailableMinKb?: number;
  swapTotalKb?: number;
  swapFreeKb?: number;
  /** Pages swapped in since the last sample. */
  pswpin?: number;
  /** Pages swapped out since the last sample. */
  pswpout?: number;
  /** OOM kills since the last sample. */
  oomKill?: number;
  load1?: number;
  cores?: number;
  /** Ids of the stories under way. */
  stories: string[];
  /** How many stories the machine's other runners had under way; absent with none. */
  others?: number;
  /** Heavy slots held, or null when they cannot be read. */
  slotsHeld: number | null;
  /** Unit worktrees with a process running in them; absent on samples taken before the field. */
  units?: number;
  /** Memory in kB of the processes working in each checkout (`main`, `run/<name>`, `unit/<key>`). */
  checkoutKb?: Record<string, number>;
  /** The overload signals tripped (`oom`, `swap-in`, `memory`, `load`); empty when calm. */
  overload: string[];
}

/** One line of the heavy-run log (`heavy-runs.jsonl`), appended when a heavy run ends, or a test run that waited for its slot. */
export interface HeavyRunRecord {
  /** `"test"` on a test run's line; a heavy run's line has none. */
  kind?: "test";
  /** Absolute root of the checkout the run ran in. */
  checkout: string;
  /** The script path relative to the checkout and its arguments. */
  command: string;
  /** ISO time it asked for a slot. */
  asked: string;
  waitedMs: number;
  ranMs: number;
  exit: number | null;
  /** Slots held right after it took one, its own included. */
  slotsHeld: number;
  /** `HEAVY_SLOTS` when it ran. */
  slots: number;
}

/** Options for {@link machineLoadSummary}. */
export interface MachineLoadSummaryOptions {
  /** Keep only samples taken, and runs that asked for a slot, at or after this time. */
  since?: string | Date | undefined;
  /** The memory guard's records (mem-guard.jsonl); given, the summary ends with its line of them. */
  guard?: readonly GuardRecord[] | undefined;
}

/** The order signals are listed in; a signal not named here follows, alphabetically. */
const SIGNAL_ORDER = ["oom", "swap-in", "memory", "load"];

/**
 * Summarizes load samples and heavy runs: `lines` is the short summary (time share and overload at
 * each number of stories under way, memory used at each number of units running, heavy runs by
 * slots held, waits, OOM kills), `listing` one line
 * per heavy run, oldest first. Each sample weighs its `intervalS`; the first sample, with none, and
 * the first after a stop of the machine weigh nothing (`weight`). An empty log, or one with nothing since `since`, is said plainly.
 */
export function machineLoadSummary(
  samples: readonly LoadSample[],
  runs: readonly HeavyRunRecord[],
  opts: MachineLoadSummaryOptions = {},
): { lines: string[]; listing: string[] } {
  const since = sinceMs(opts.since);
  const kept = samples.filter((s) => since === null || timeMs(s.t) >= since);
  const keptRuns = runs.filter((r) => since === null || timeMs(r.asked) >= since).sort((a, b) => timeMs(a.asked) - timeMs(b.asked));
  const window = since === null ? "" : ` since ${new Date(since).toISOString()}`;
  return {
    lines: [...sampleLines(kept, samples.length, window), ...unitLines(kept), ...runLines(keptRuns, runs.length, window), oomLine(kept), ...(opts.guard ? [guardSummaryLine(opts.guard, since)] : [])],
    listing: runListing(keptRuns, window, guardedHeavyStops(opts.guard ?? [], runs, since)),
  };
}

/** The guard's commands of a heavy run: a full verify, a build, a full `npm test` (runner/src/lib/mem-guard.mjs's guardJob names). */
const HEAVY_GUARD_COMMANDS: ReadonlySet<string> = new Set(["npm run verify", "npm run build", "npm test"]);

/** How long after a heavy run's end a guard stop of its checkout still counts as its: the run's line is written as it ends. */
const STOP_JOIN_MS = 5_000;

/**
 * The memory guard's stops of a heavy run that left no line in the heavy-run log (the guard stops the process that
 * would write it), from `since` on: each stop of a heavy command whose checkout has no run in `runs` that asked before
 * it and ended within STOP_JOIN_MS after it.
 */
function guardedHeavyStops(guard: readonly GuardRecord[], runs: readonly HeavyRunRecord[], since: number | null): GuardRecord[] {
  return guard.filter((r) => {
    if (r.event !== "stopped" || !HEAVY_GUARD_COMMANDS.has(r.command)) return false;
    const at = timeMs(r.at);
    if (since !== null && at < since) return false;
    return !runs.some((run) => !run.kind && run.checkout === r.checkout && timeMs(run.asked) <= at && at <= timeMs(run.asked) + run.waitedMs + run.ranMs + STOP_JOIN_MS);
  });
}

/** Summary lines for the load samples: the time at each number of stories, and its overload. */
function sampleLines(samples: readonly LoadSample[], all: number, window: string): string[] {
  if (samples.length === 0) return [all === 0 ? "Machine load: the sample log is empty." : `Machine load: no samples${window} (${all} before).`];
  const total = samples.reduce((sum, s) => sum + weight(s), 0);
  const head = `Machine load: ${count(samples.length, "sample")}${window}`;
  if (total === 0) return [`${head}, no time measured yet (a sampler's first sample has no interval).`];
  const lines = [`${head} over ${duration(total * 1000)}.`];
  const groups = new Map<number, LoadSample[]>();
  for (const s of samples) {
    const n = storyCount(s);
    groups.set(n, [...(groups.get(n) ?? []), s]);
  }
  for (const n of [...groups.keys()].sort((a, b) => a - b)) {
    const group = groups.get(n)!;
    const time = group.reduce((sum, s) => sum + weight(s), 0);
    const over = group.filter((s) => s.overload?.length).reduce((sum, s) => sum + weight(s), 0);
    const signals = signalCounts(group);
    const detail = signals.length ? ` (${signals.map(([name, c]) => `${name} ${c}`).join(", ")})` : "";
    const overShare = time === 0 ? "no time measured" : `overloaded ${percent(over / time)}`;
    lines.push(`  ${count(n, "story", "stories")} under way${othersText(meanOthers(group))}: ${percent(time / total)} of time, ${overShare}${detail}`);
  }
  return lines;
}

/**
 * Memory lines for the samples that scanned the checkouts (those with `units`): used memory (total
 * less available) at each number of units running, all samples and those with a heavy slot held,
 * then the memory of one unit checkout across every sample that had one. None when no sample has
 * the field.
 */
function unitLines(samples: readonly LoadSample[]): string[] {
  const scanned = samples.filter((s) => typeof s.units === "number" && s.memTotalKb !== undefined && s.memAvailableKb !== undefined);
  if (scanned.length === 0) return [];
  const used = (s: LoadSample) => s.memTotalKb! - s.memAvailableKb!;
  const lines = [`Memory used by units running (${count(scanned.length, "sample")}; median / 90th percentile):`];
  const groups = new Map<number, LoadSample[]>();
  for (const s of scanned) groups.set(s.units!, [...(groups.get(s.units!) ?? []), s]);
  for (const n of [...groups.keys()].sort((a, b) => a - b)) {
    const group = groups.get(n)!;
    const heavy = group.filter((s) => (s.slotsHeld ?? 0) > 0);
    const heavyPart = heavy.length ? `; heavy slot held ${spread(heavy.map(used))} (${count(heavy.length, "sample")})` : "";
    lines.push(`  ${count(n, "unit")} running: ${spread(group.map(used))} (${count(group.length, "sample")})${heavyPart}`);
  }
  const perUnit = scanned.flatMap((s) => Object.entries(s.checkoutKb ?? {}).filter(([label]) => label.startsWith("unit/")).map(([, kb]) => kb));
  if (perUnit.length) {
    const sorted = [...perUnit].sort((a, b) => a - b);
    lines.push(`  one unit checkout: ${spread(perUnit)}, largest ${gb(sorted.at(-1)!)} (${count(perUnit.length, "reading")})`);
  }
  return lines;
}

/** Median and 90th percentile of kB values, as `6.3 / 13.4 GB`. */
function spread(kb: readonly number[]): string {
  const sorted = [...kb].sort((a, b) => a - b);
  return `${gb(percentile(sorted, 0.5), false)} / ${gb(percentile(sorted, 0.9))}`;
}

/** kB as GB (GiB) to one decimal, with the unit unless `unit` is false. */
export function gb(kb: number, unit = true): string {
  return `${(kb / (1024 * 1024)).toFixed(1)}${unit ? " GB" : ""}`;
}

/** Summary lines for the heavy runs: count and waits, then run time at each number of slots held. */
function runLines(runs: readonly HeavyRunRecord[], all: number, window: string): string[] {
  if (runs.length === 0) return [all === 0 ? "Heavy runs: the run log is empty." : `Heavy runs: none${window} (${all} before).`];
  const waited = runs.filter((r) => r.waitedMs > 0);
  const totalWait = waited.reduce((sum, r) => sum + r.waitedMs, 0);
  const longest = waited.reduce((max, r) => Math.max(max, r.waitedMs), 0);
  const waits = waited.length
    ? `${waited.length} waited (${percent(waited.length / runs.length)}), total wait ${duration(totalWait)}, longest ${duration(longest)}`
    : "none waited";
  const lines = [`Heavy runs: ${runs.length}${window}, ${waits}.`];
  const groups = new Map<number, number[]>();
  for (const r of runs) groups.set(r.slotsHeld, [...(groups.get(r.slotsHeld) ?? []), r.ranMs]);
  for (const held of [...groups.keys()].sort((a, b) => a - b)) {
    const ran = groups.get(held)!.sort((a, b) => a - b);
    lines.push(`  ${count(held, "slot")} held: ${count(ran.length, "run")}, median ${duration(percentile(ran, 0.5))}, 90th percentile ${duration(percentile(ran, 0.9))}`);
  }
  return lines;
}

/** The OOM-kill line: the sum of `oomKill` over the samples. */
function oomLine(samples: readonly LoadSample[]): string {
  return `OOM kills: ${samples.reduce((sum, s) => sum + (s.oomKill ?? 0), 0)}`;
}

/**
 * One line per heavy run: when it asked, slots held of slots, wait, run time, exit, checkout, command; and one per heavy
 * run the memory guard stopped (`stopped`, which left no line of its own), in time order: when it was stopped, the
 * guard's reason, checkout, command.
 */
function runListing(runs: readonly HeavyRunRecord[], window: string, stopped: readonly GuardRecord[]): string[] {
  if (runs.length === 0 && stopped.length === 0) return [`Heavy runs${window}: none.`];
  const lines = [
    ...runs.map((r) => ({ at: timeMs(r.asked), text: [r.asked, `${r.slotsHeld}/${r.slots}`, duration(r.waitedMs), duration(r.ranMs), `exit ${r.exit ?? "-"}`, r.checkout, r.command].join("  ") })),
    ...stopped.map((r) => ({ at: timeMs(r.at), text: [r.at, "-", "-", "-", `stopped by the memory guard (${r.reason})`, r.checkout, r.command].join("  ") })),
  ].sort((a, b) => a.at - b.at);
  return [`Heavy runs${window}: asked, slots held/slots, waited, ran, exit, checkout, command`, ...lines.map((l) => l.text)];
}

/** Each overload signal tripped in these samples with its count of samples, in {@link SIGNAL_ORDER}. */
function signalCounts(samples: readonly LoadSample[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const s of samples) for (const name of s.overload ?? []) counts.set(name, (counts.get(name) ?? 0) + 1);
  const rank = (name: string) => (SIGNAL_ORDER.includes(name) ? SIGNAL_ORDER.indexOf(name) : SIGNAL_ORDER.length);
  return [...counts].sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b));
}

/**
 * The seconds a sample stands for: its `intervalS`, or 0 when it has none, or one over `STOP_INTERVAL_S`: the machine or
 * the runner stopped in it, so nothing ran for most of that time.
 */
export function weight(s: LoadSample): number {
  return typeof s.intervalS === "number" && s.intervalS > 0 && s.intervalS <= STOP_INTERVAL_S ? s.intervalS : 0;
}

/** The stories of the machine's other runners under way over the samples, on average by the time each stands for. */
export function meanOthers(samples: readonly LoadSample[]): number {
  const seconds = samples.reduce((sum, s) => sum + weight(s), 0);
  return seconds === 0 ? 0 : samples.reduce((sum, s) => sum + weight(s) * (s.others ?? 0), 0) / seconds;
}

/** ` (and on average 1.5 of other projects)` for that many stories of the machine's other runners (`meanOthers`); empty when they round to none. */
export function othersText(others: number): string {
  const shown = Math.round(others * 10) / 10;
  return shown === 0 ? "" : ` (and on average ${shown} of other projects)`;
}

/** The number of stories under way at a sample. */
function storyCount(s: LoadSample): number {
  return Array.isArray(s.stories) ? s.stories.length : 0;
}

/** The nearest-rank percentile `p` (0–1) of sorted values. */
export function percentile(sorted: readonly number[], p: number): number {
  return sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)] ?? 0;
}

/** Milliseconds since the epoch for an ISO time; NaN sorts and filters as never. */
function timeMs(iso: string): number {
  return Date.parse(iso);
}

/** The `since` option as milliseconds, or null when absent; throws on a date that does not parse. */
function sinceMs(since: string | Date | undefined): number | null {
  if (since === undefined) return null;
  const ms = since instanceof Date ? since.getTime() : Date.parse(since);
  if (Number.isNaN(ms)) throw new Error(`machine-load: --since ${String(since)} is not a date`);
  return ms;
}

/** A share as a whole percentage, `<1%` for a share above 0 that rounds to 0. */
export function percent(share: number): string {
  const p = Math.round(share * 100);
  return p === 0 && share > 0 ? "<1%" : `${p}%`;
}

/** A count with its noun, plural when not 1. */
function count(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** A duration in milliseconds as `850 ms`, `12.3 s`, `4m 05s` or `2h 03m`. */
export function duration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)} s`;
  const s = Math.round(ms / 1000);
  if (s < 3600) return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
  const m = Math.round(s / 60);
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}import { guardSummaryLine } from "./mem-guard-log.ts";
import type { GuardRecord } from "./mem-guard.mjs";

