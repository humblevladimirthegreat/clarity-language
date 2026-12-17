/**
 * Whether to raise, hold or lower the runner's `parallel`, from the last day of load samples and heavy runs: the
 * runner card's `parallel`, `by stories` and `heavy` rows (docs/meta/procedures/queues.md#overload). Pure: the caller
 * reads both logs.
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
  /** Available memory in kB: 10th percentile and lowest; null with no sample that has it. */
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
  /** `HEAVY_SLOTS` as the latest run saw it; null with no run. */
  slots: number | null;
};

export type Verdict = "raise" | "hold" | "lower";

/** The advice and the card's lines for it. */
export type ParallelAdvice = {
  parallel: number;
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
 * The advice for `parallel` from the samples and heavy runs of the `ADVICE_WINDOW_MS` before `now`. Lower on any
 * memory signal (`memoryShort`) or OOM kill at the current `parallel`, or a heavy run that gave up for want of memory; raise when the
 * current `parallel` has at least `ADVICE_MIN_SECONDS` of samples, under `ADVICE_MAX_OVERLOAD_SHARE` of them
 * overloaded, and a 10th-percentile available memory of at least `ADVICE_MIN_AVAILABLE_KB`; otherwise hold.
 */
export function parallelAdvice(samples: readonly LoadSample[], runs: readonly HeavyRunRecord[], parallel: number, now: Date): ParallelAdvice {
  const from = now.getTime() - ADVICE_WINDOW_MS;
  const rows = storiesRows(samples.filter((s) => Date.parse(s.t) >= from));
  const heavy = heavyStats(runs.filter((r) => Date.parse(r.asked) >= from));
  const current = rows.find((r) => r.stories === parallel) ?? null;
  const verdict = verdictOf(current, heavy, parallel);
  const oom = rows.reduce((sum, r) => sum + r.oomKills, 0);
  return {
    parallel,
    verdict: verdict.verdict,
    line: `${verdict.verdict}: ${verdict.reason}`,
    rows,
    storiesLine: rows.length ? rows.map((r) => rowText(r, r.stories === parallel)).join(" · ") : "no samples in the last 24h",
    heavy,
    heavyLine: heavyText(heavy),
    failures: heavy.gaveUp > 0 || heavy.timedOut > 0 || oom > 0,
  };
}

/** The verdict and its reason from the current `parallel`'s row (null with no samples there) and the heavy runs. */
function verdictOf(current: StoriesRow | null, heavy: HeavyStats, parallel: number): { verdict: Verdict; reason: string } {
  const at = `at ${parallel} ${parallel === 1 ? "story" : "stories"}`;
  if (current && (current.memorySamples > 0 || current.oomKills > 0)) {
    const parts = [current.memorySamples ? `${current.memorySamples} memory ${plural(current.memorySamples, "signal")}` : "", current.oomKills ? `${current.oomKills} OOM ${plural(current.oomKills, "kill")}` : ""];
    return { verdict: "lower", reason: `${parts.filter(Boolean).join(", ")} ${at} in 24h` };
  }
  if (heavy.gaveUp > 0) return { verdict: "lower", reason: `${heavy.gaveUp} heavy ${plural(heavy.gaveUp, "run")} gave up for want of memory in 24h` };
  if (current === null || current.seconds < ADVICE_MIN_SECONDS) {
    const had = current === null || current.seconds === 0 ? "no time measured" : `only ${duration(current.seconds * 1000)}`;
    return { verdict: "hold", reason: `${had} ${at} in 24h, needs ${duration(ADVICE_MIN_SECONDS * 1000)}` };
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
    const available = group.flatMap((s) => (typeof s.memAvailableKb === "number" ? [s.memAvailableKb] : [])).sort((a, b) => a - b);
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
  return s.memTotalKb !== undefined && s.memAvailableKb !== undefined && s.memAvailableKb < SWAP_IN_MAX_AVAILABLE_SHARE * s.memTotalKb;
}

/** The heavy runs' waits, failures and slots. */
function heavyStats(runs: readonly HeavyRunRecord[]): HeavyStats {
  const waits = runs.map((r) => r.waitedMs).sort((a, b) => a - b);
  const latest = [...runs].sort((a, b) => Date.parse(a.asked) - Date.parse(b.asked)).at(-1);
  return {
    runs: runs.length,
    waitP90Ms: waits.length ? percentile(waits, 0.9) : 0,
    longWaits: waits.filter((ms) => ms > 60_000).length,
    gaveUp: runs.filter((r) => r.exit === LOW_MEMORY_EXIT).length,
    timedOut: runs.filter((r) => r.exit === TIMED_OUT_EXIT).length,
    slots: latest?.slots ?? null,
  };
}

/** A row as `2: 14h 04m 4%`, with the memory-signal count when any, in brackets when `current`. */
function rowText(row: StoriesRow, current: boolean): string {
  const memory = row.memorySamples ? ` (${row.memorySamples} memory)` : "";
  const time = row.seconds === 0 ? "no time measured" : `${duration(row.seconds * 1000)} ${percent(row.overShare)}`;
  const text = `${row.stories}: ${time}${memory}`;
  return current ? `[${text}]` : text;
}

/** The heavy stats as one line. */
function heavyText(heavy: HeavyStats): string {
  if (heavy.runs === 0) return "no heavy runs in the last 24h";
  const failed = [heavy.gaveUp ? `${heavy.gaveUp} gave up` : "", heavy.timedOut ? `${heavy.timedOut} timed out` : ""].filter(Boolean);
  const tail = failed.length ? `, ${failed.join(", ")}` : "";
  return `slots ${heavy.slots} · ${heavy.runs} ${plural(heavy.runs, "run")}, wait p90 ${duration(heavy.waitP90Ms)}, ${heavy.longWaits} over 1 min${tail}`;
}

/** `one`, or its plural when `n` is not 1. */
function plural(n: number, one: string): string {
  return n === 1 ? one : `${one}s`;
}
