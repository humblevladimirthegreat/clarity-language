/**
 * Whether to raise, hold or lower the runner's `parallel`, from the last day of load samples and heavy runs, or from
 * the mark the runner card's "measure from now" sets: the card's `parallel`, `by stories` and `heavy` rows
 * (docs/meta/procedures/queues.md#overload). Pure: the caller reads both logs and the mark.
 */
import { duration, gb, percent, percentile, weight, type HeavyRunRecord, type LoadSample } from "./machine-load-report.ts";

/** How far back the advice reads. */
export const ADVICE_WINDOW_MS = 24 * 60 * 60 * 1000;

/** Sample time at the current `parallel` below which the advice holds for want of data. */
export const ADVICE_MIN_SECONDS = 2 * 60 * 60;

/** Overloaded share of the time at the current `parallel` at or above which the advice holds rather than raises. */
export const ADVICE_MAX_OVERLOAD_SHARE = 0.1;

/** Available memory, 10th percentile at the current `parallel`, below which the advice holds rather than raises. */
export const ADVICE_MIN_AVAILABLE_KB = 8 * 1024 * 1024;

/** The highest `parallel` the settings take (`parallelRefusal`). */
export const PARALLEL_MAX = 5;

/** The overload signals that mean memory ran short: either at the current `parallel` advises lowering it. */
const MEMORY_SIGNALS: ReadonlySet<string> = new Set(["oom", "memory"]);

/**
 * Share of total memory under which a `swap-in` sample counts as a memory signal too. Above it, a burst of pages read
 * back from swap is idle pages woken while memory is plentiful, not a machine short of it.
 */
export const SWAP_IN_MAX_AVAILABLE_SHARE = 0.2;

/** The exit of a heavy run that gave up waiting for memory, and of one stopped at its time cap (scripts/lib/heavy-lock.mjs). */
const LOW_MEMORY_EXIT = 69;
const TIMED_OUT_EXIT = 124;

/** The time at one number of stories under way, and how the machine fared in it. */
export type StoriesRow = {
  stories: number;
  /** Seconds the samples stand for. */
  seconds: number;
  /** Share of those seconds whose sample tripped any signal. */
  overShare: number;
  /** Samples that tripped a memory signal (`oom`, `memory`, `swap-in`), and those that tripped `load`. */
  memorySamples: number;
  loadSamples: number;
  /** OOM kills summed over the samples. */
  oomKills: number;
  /** Available memory in kB, each line's lowest since the last (`lowestAvailable`): 10th percentile and lowest; null with no sample that has it. */
  availableP10Kb: number | null;
  availableMinKb: number | null;
};

/** The heavy runs that asked for a slot in the window. */
export type HeavyStats = {
  runs: number;
  /** 90th percentile of the waits, in ms. */
  waitP90Ms: number;
  /** Runs that waited over a minute. */
  longWaits: number;
  /** Runs that gave up for want of memory (exit 69), and runs stopped at their time cap (exit 124). */
  gaveUp: number;
  timedOut: number;
  /** `HEAVY_SLOTS` as the latest run saw it; null with no run. Every other field counts only the runs that saw it. */
  slots: number | null;
  /** Runs in the window that saw another `HEAVY_SLOTS`, left out of the rest. */
  otherSlots: number;
};

export type Verdict = "raise" | "hold" | "lower";

/** The advice and the card's lines for it. */
export type ParallelAdvice = {
  parallel: number;
  /** The mark the window starts at (ISO), null when it is the last `ADVICE_WINDOW_MS`. */
  since: string | null;
  verdict: Verdict;
  /** `raise: …`, `hold: …` or `lower: …`, with the reason. */
  line: string;
  /** One row per number of stories seen in the window, fewest first. */
  rows: StoriesRow[];
  /** The rows as one line, the current `parallel` marked: `1: 9h 12m 3% · [2: 14h 04m 4%] · 3: 35m 7%`. */
  storiesLine: string;
  heavy: HeavyStats;
  /** `slots 1 · 120 runs, wait p90 1m 29s, 12 over 1 min`, with gave-up and timed-out counts when any. */
  heavyLine: string;
  /** Whether a heavy run gave up or timed out, or an OOM kill happened, in the window. */
  failures: boolean;
};

/**
 * The advice for `parallel` from the samples and heavy runs of the `ADVICE_WINDOW_MS` before `now`, or from `since`
 * on when a mark is set (`readAdviceMark`). The heavy runs count only those at the latest run's `HEAVY_SLOTS`. Lower on any
 * memory signal (`memoryShort`) or OOM kill at the current `parallel`, or a heavy run that gave up for want of memory; raise when the
 * current `parallel` has at least `ADVICE_MIN_SECONDS` of samples, under `ADVICE_MAX_OVERLOAD_SHARE` of them
 * overloaded, and a 10th-percentile available memory of at least `ADVICE_MIN_AVAILABLE_KB`; otherwise hold.
 */
export function parallelAdvice(samples: readonly LoadSample[], runs: readonly HeavyRunRecord[], parallel: number, now: Date, since: Date | null = null): ParallelAdvice {
  const from = since === null ? now.getTime() - ADVICE_WINDOW_MS : since.getTime();
  const window = since === null ? "in 24h" : "since the mark";
  const rows = storiesRows(samples.filter((s) => Date.parse(s.t) >= from));
  const heavy = heavyStats(runs.filter((r) => Date.parse(r.asked) >= from));
  const current = rows.find((r) => r.stories === parallel) ?? null;
  const verdict = verdictOf(current, heavy, parallel, window);
  const oom = rows.reduce((sum, r) => sum + r.oomKills, 0);
  return {
    parallel,
    since: since === null ? null : since.toISOString(),
    verdict: verdict.verdict,
    line: `${verdict.verdict}: ${verdict.reason}`,
    rows,
    storiesLine: rows.length ? rows.map((r) => rowText(r, r.stories === parallel)).join(" · ") : `no samples ${window}`,
    heavy,
    heavyLine: heavyText(heavy, window),
    failures: heavy.gaveUp > 0 || heavy.timedOut > 0 || oom > 0,
  };
}

/**
 * The verdict and its reason from the current `parallel`'s row (null with no samples there) and the heavy runs;
 * `window` ends a reason that counts (`in 24h`, `since the mark`).
 */
function verdictOf(current: StoriesRow | null, heavy: HeavyStats, parallel: number, window: string): { verdict: Verdict; reason: string } {
  const at = `at ${parallel} ${parallel === 1 ? "story" : "stories"}`;
  if (current && (current.memorySamples > 0 || current.oomKills > 0)) {
    const parts = [current.memorySamples ? `${current.memorySamples} memory ${plural(current.memorySamples, "signal")}` : "", current.oomKills ? `${current.oomKills} OOM ${plural(current.oomKills, "kill")}` : ""];
    return { verdict: "lower", reason: `${parts.filter(Boolean).join(", ")} ${at} ${window}` };
  }
  if (heavy.gaveUp > 0) return { verdict: "lower", reason: `${heavy.gaveUp} heavy ${plural(heavy.gaveUp, "run")} gave up for want of memory ${window}` };
  if (current === null || current.seconds < ADVICE_MIN_SECONDS) {
    const had = current === null || current.seconds === 0 ? "no time measured" : `only ${duration(current.seconds * 1000)}`;
    return { verdict: "hold", reason: `${had} ${at} ${window}, needs ${duration(ADVICE_MIN_SECONDS * 1000)}` };
  }
  const summary = `${duration(current.seconds * 1000)} ${at}, ${percent(current.overShare)} overloaded`;
  if (current.overShare >= ADVICE_MAX_OVERLOAD_SHARE) return { verdict: "hold", reason: `${summary}${current.loadSamples ? " (load)" : ""}, at or above ${percent(ADVICE_MAX_OVERLOAD_SHARE)}` };
  if (current.availableP10Kb === null || current.availableP10Kb < ADVICE_MIN_AVAILABLE_KB) {
    const p10 = current.availableP10Kb === null ? "not measured" : gb(current.availableP10Kb);
    return { verdict: "hold", reason: `${summary}, but available memory p10 ${p10}, under ${gb(ADVICE_MIN_AVAILABLE_KB)}` };
  }
  if (parallel >= PARALLEL_MAX) return { verdict: "hold", reason: `${summary}; ${PARALLEL_MAX} is the most parallel takes` };
  return { verdict: "raise", reason: `${summary}, available memory p10 ${gb(current.availableP10Kb)}` };
}

/** One row per number of stories under way, fewest first; each sample weighs its `intervalS`. */
function storiesRows(samples: readonly LoadSample[]): StoriesRow[] {
  const groups = new Map<number, LoadSample[]>();
  for (const s of samples) {
    const n = Array.isArray(s.stories) ? s.stories.length : 0;
    groups.set(n, [...(groups.get(n) ?? []), s]);
  }
  return [...groups.keys()].sort((a, b) => a - b).map((stories) => {
    const group = groups.get(stories)!;
    const seconds = group.reduce((sum, s) => sum + weight(s), 0);
    const over = group.filter((s) => s.overload?.length).reduce((sum, s) => sum + weight(s), 0);
    const available = group.map(lowestAvailable).filter((kb): kb is number => kb !== undefined).sort((a, b) => a - b);
    return {
      stories,
      seconds,
      overShare: seconds === 0 ? 0 : over / seconds,
      memorySamples: group.filter(memoryShort).length,
      loadSamples: group.filter((s) => (s.overload ?? []).includes("load")).length,
      oomKills: group.reduce((sum, s) => sum + (s.oomKill ?? 0), 0),
      availableP10Kb: available.length ? percentile(available, 0.1) : null,
      availableMinKb: available[0] ?? null,
    };
  });
}

/** Whether a sample tripped `oom` or `memory`, or `swap-in` with under `SWAP_IN_MAX_AVAILABLE_SHARE` of memory available. */
function memoryShort(s: LoadSample): boolean {
  const signals = s.overload ?? [];
  if (signals.some((name) => MEMORY_SIGNALS.has(name))) return true;
  if (!signals.includes("swap-in")) return false;
  const available = lowestAvailable(s);
  return s.memTotalKb !== undefined && available !== undefined && available < SWAP_IN_MAX_AVAILABLE_SHARE * s.memTotalKb;
}

/** A sample's lowest available memory since the last line (`memAvailableMinKb`), or its own reading on a line without it. */
function lowestAvailable(s: LoadSample): number | undefined {
  return s.memAvailableMinKb ?? s.memAvailableKb;
}

/** The heavy runs' waits and failures, of the runs at the latest run's `HEAVY_SLOTS` alone. */
function heavyStats(all: readonly HeavyRunRecord[]): HeavyStats {
  const latest = [...all].sort((a, b) => Date.parse(a.asked) - Date.parse(b.asked)).at(-1);
  const runs = all.filter((r) => r.slots === latest?.slots);
  const waits = runs.map((r) => r.waitedMs).sort((a, b) => a - b);
  return {
    runs: runs.length,
    waitP90Ms: waits.length ? percentile(waits, 0.9) : 0,
    longWaits: waits.filter((ms) => ms > 60_000).length,
    gaveUp: runs.filter((r) => r.exit === LOW_MEMORY_EXIT).length,
    timedOut: runs.filter((r) => r.exit === TIMED_OUT_EXIT).length,
    slots: latest?.slots ?? null,
    otherSlots: all.length - runs.length,
  };
}

/** A row as `2: 14h 04m 4%`, with the memory-signal count when any, in brackets when `current`. */
function rowText(row: StoriesRow, current: boolean): string {
  const memory = row.memorySamples ? ` (${row.memorySamples} memory)` : "";
  const time = row.seconds === 0 ? "no time measured" : `${duration(row.seconds * 1000)} ${percent(row.overShare)}`;
  const text = `${row.stories}: ${time}${memory}`;
  return current ? `[${text}]` : text;
}

/** The heavy stats as one line, `window` (`in 24h`, `since the mark`) naming the window when there were no runs. */
function heavyText(heavy: HeavyStats, window: string): string {
  if (heavy.runs === 0) return `no heavy runs ${window}`;
  const failed = [heavy.gaveUp ? `${heavy.gaveUp} gave up` : "", heavy.timedOut ? `${heavy.timedOut} timed out` : ""].filter(Boolean);
  const tail = failed.length ? `, ${failed.join(", ")}` : "";
  const other = heavy.otherSlots ? `; ${heavy.otherSlots} at other slot counts left out` : "";
  return `slots ${heavy.slots} · ${heavy.runs} ${plural(heavy.runs, "run")}, wait p90 ${duration(heavy.waitP90Ms)}, ${heavy.longWaits} over 1 min${tail}${other}`;
}

/** `one`, or its plural when `n` is not 1. */
function plural(n: number, one: string): string {
  return n === 1 ? one : `${one}s`;
}
