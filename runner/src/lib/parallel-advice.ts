/**
 * Whether to raise, hold or lower the runner's `parallel`, from the last day of load samples, heavy runs and the memory
 * guard's stops, or from the mark the runner card's "measure from now" sets: the card's `parallel`, `by stories` and
 * `heavy` rows (runner/docs/slots.md#overload). Pure: the caller reads the logs and the mark.
 */
import { duration, gb, meanOthers, othersText, percent, percentile, weight, type HeavyRunRecord, type LoadSample } from "./machine-load-report.ts";
import type { GuardRecord } from "./mem-guard.mjs";

/** How far back the advice reads. */
export const ADVICE_WINDOW_MS = 24 * 60 * 60 * 1000;

/** Sample time at the current `parallel` below which the advice holds for want of data. */
export const ADVICE_MIN_SECONDS = 2 * 60 * 60;

/** Overloaded share of the time at the current `parallel` at or above which the advice holds rather than raises. */
export const ADVICE_MAX_OVERLOAD_SHARE = 0.1;

/** Available memory, 10th percentile at the current `parallel`, below which the advice holds rather than raises. */
export const ADVICE_MIN_AVAILABLE_KB = 8 * 1024 * 1024;

/**
 * Time a heavy run held a slot at the current `parallel` past which the memory floor reads those samples alone: the
 * floor's worst case is a build beside the stories, and the heavy slot caps that build's own memory.
 */
export const ADVICE_MIN_HELD_SECONDS = 30 * 60;

/**
 * Share of the heavy slots' time, scaled to one more story (`busy × (all + 1) / all`, `all` the stories under way on
 * the machine, those of its other runners among them), at or above which the
 * advice holds rather than raises: past it the slot queue's waits grow faster than the stories it adds.
 */
export const ADVICE_MAX_SLOT_BUSY = 0.75;

/** 90th-percentile wait for a heavy slot at the current `parallel` at or above which the advice holds rather than raises. */
export const ADVICE_MAX_WAIT_P90_MS = 60_000;

/** Heavy runs at the current `parallel` below which their waits are too few to hold the advice. */
export const ADVICE_MIN_WAIT_RUNS = 10;

/** The highest `parallel` the settings take (`parallelRefusal`). */
export const PARALLEL_MAX = 5;

/** The overload signals that mean memory ran short: either at the current `parallel` advises lowering it. */
const MEMORY_SIGNALS: ReadonlySet<string> = new Set(["oom", "memory"]);

/**
 * Share of total memory under which a `swap-in` sample counts as a memory signal too. Above it, a burst of pages read
 * back from swap is idle pages woken while memory is plentiful, not a machine short of it.
 */
export const SWAP_IN_MAX_AVAILABLE_SHARE = 0.2;

/** The exit of a heavy run that gave up waiting for memory, and of one stopped at its time cap (runner/src/lib/heavy-lock.mjs). */
const LOW_MEMORY_EXIT = 69;
const TIMED_OUT_EXIT = 124;

/** The time at one number of stories under way, and how the machine fared in it. */
export type StoriesRow = {
  stories: number;
  /** The stories of the machine's other runners in that time, on average (`meanOthers`). */
  others: number;
  /** Seconds the samples stand for. */
  seconds: number;
  /** Share of those seconds whose sample tripped any signal. */
  overShare: number;
  /** Samples that tripped a memory signal (`oom`, `memory`, `swap-in`), and those that tripped `load`. */
  memorySamples: number;
  loadSamples: number;
  /** OOM kills summed over the samples. */
  oomKills: number;
  /** The memory guard's stops at this number of stories: each counts at the first sample at or after it, else the last before it. */
  guardStops: number;
  /** Available memory in kB, each line's lowest since the last (`lowestAvailable`): 10th percentile and lowest; null with no sample that has it. */
  availableP10Kb: number | null;
  availableMinKb: number | null;
  /** Seconds of the samples taken while a heavy run held a slot, and their overloaded share. */
  heldSeconds: number;
  heldOverShare: number;
  /** Share of the heavy slots' time held: each sample's slots held (at most `slots`) over `slots`, weighed by its time. */
  slotBusy: number;
  /** Available memory while a heavy run held a slot (10th percentile and median) and while none did (median); null with no such sample. */
  heldAvailableP10Kb: number | null;
  heldAvailableP50Kb: number | null;
  freeAvailableP50Kb: number | null;
  /** 90th percentile of the waits of the heavy runs that asked at this number of stories, and their count. */
  waitP90Ms: number;
  waitRuns: number;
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
  /** One row per number of stories seen in the window, 1 or more, fewest first. */
  rows: StoriesRow[];
  /**
   * The samples taken with no story under way, on their own line (`idleText`): `no story under way: 2h 00m in 24h, 0%
   * overloaded, available memory p10 20.0 GB`.
   */
  idleLine: string;
  heavy: HeavyStats;
  /**
   * `1 slot, busy 41% at 2 stories · 120 runs · wait p90 1m 29s · 12 waited over 1 min`, with gave-up and timed-out
   * counts when any (`heavyText`).
   */
  heavyLine: string;
  /** Whether a heavy run gave up or timed out, an OOM kill happened, or the memory guard stopped a job, in the window. */
  failures: boolean;
};

/**
 * The advice for `parallel` from the samples, heavy runs and memory guard records (`guard`, whose stops it counts) of the
 * `ADVICE_WINDOW_MS` before `now`, or from `since` on when a mark is set (`readAdviceMark`). The heavy runs count only
 * those at the latest run's `HEAVY_SLOTS`. Lower on any memory signal (`memoryShort`), OOM kill or memory guard stop at
 * the current `parallel`, or a heavy run that gave up for want of memory; raise when the
 * current `parallel` has at least `ADVICE_MIN_SECONDS` of samples, under `ADVICE_MAX_OVERLOAD_SHARE` of them
 * overloaded, a 10th-percentile available memory of at least `ADVICE_MIN_AVAILABLE_KB` (read from the samples taken
 * while a heavy run held a slot once they cover `ADVICE_MIN_HELD_SECONDS`), heavy slots that one more story would keep
 * busy under `ADVICE_MAX_SLOT_BUSY` of the time, and a heavy wait p90 under `ADVICE_MAX_WAIT_P90_MS`; otherwise hold.
 */
export function parallelAdvice(samples: readonly LoadSample[], runs: readonly HeavyRunRecord[], parallel: number, now: Date, since: Date | null = null, guard: readonly GuardRecord[] = []): ParallelAdvice {
  const from = since === null ? now.getTime() - ADVICE_WINDOW_MS : since.getTime();
  const window = since === null ? "in 24h" : "since the mark";
  const kept = samples.filter((s) => Date.parse(s.t) >= from);
  const keptRuns = runs.filter((r) => Date.parse(r.asked) >= from);
  const heavy = heavyStats(keptRuns);
  const stops = guard.filter((r) => r.event === "stopped" && Date.parse(r.at) >= from && Date.parse(r.at) <= now.getTime());
  const all = storiesRows(kept, latestSlotRuns(keptRuns), heavy.slots ?? 1, stops);
  const rows = all.filter((r) => r.stories > 0);
  const idle = all.find((r) => r.stories === 0) ?? null;
  const current = all.find((r) => r.stories === parallel) ?? null;
  const verdict = verdictOf(current, heavy, parallel, window);
  const oom = all.reduce((sum, r) => sum + r.oomKills + r.guardStops, 0);
  return {
    parallel,
    since: since === null ? null : since.toISOString(),
    verdict: verdict.verdict,
    line: `${verdict.verdict}: ${verdict.reason}`,
    rows,
    idleLine: idleText(idle, window),
    heavy,
    heavyLine: heavyText(heavy, window, current, parallel),
    failures: heavy.gaveUp > 0 || heavy.timedOut > 0 || oom > 0,
  };
}

/**
 * The verdict and its reason from the current `parallel`'s row (null with no samples there) and the heavy runs;
 * `window` ends a reason that counts (`in 24h`, `since the mark`). At `parallel` 0 it holds, with no lowering advice:
 * no story starts, so nothing the advice reads would come down.
 */
function verdictOf(current: StoriesRow | null, heavy: HeavyStats, parallel: number, window: string): { verdict: Verdict; reason: string } {
  if (parallel === 0) return { verdict: "hold", reason: "parallel 0 starts no story, so there is nothing to lower" };
  const at = `at ${parallel} ${parallel === 1 ? "story" : "stories"}${othersText(current?.others ?? 0)}`;
  if (current && (current.memorySamples > 0 || current.oomKills > 0 || current.guardStops > 0)) {
    return { verdict: "lower", reason: `${signalParts(current).join(", ")} ${at} ${window}` };
  }
  if (heavy.gaveUp > 0) return { verdict: "lower", reason: `${heavy.gaveUp} heavy ${plural(heavy.gaveUp, "run")} gave up for want of memory ${window}` };
  if (current === null || current.seconds < ADVICE_MIN_SECONDS) {
    const had = current === null || current.seconds === 0 ? "no time measured" : `only ${duration(current.seconds * 1000)}`;
    return { verdict: "hold", reason: `${had} ${at} ${window}, needs ${duration(ADVICE_MIN_SECONDS * 1000)}` };
  }
  const summary = `${duration(current.seconds * 1000)} ${at}, ${percent(current.overShare)} overloaded`;
  if (current.overShare >= ADVICE_MAX_OVERLOAD_SHARE) return { verdict: "hold", reason: `${summary}${overloadDetail(current)}, at or above ${percent(ADVICE_MAX_OVERLOAD_SHARE)}` };
  const held = current.heldSeconds >= ADVICE_MIN_HELD_SECONDS;
  const floorKb = held ? current.heldAvailableP10Kb : current.availableP10Kb;
  const memory = `available memory p10${held ? " during heavy runs" : ""}`;
  if (floorKb === null || floorKb < ADVICE_MIN_AVAILABLE_KB) {
    return { verdict: "hold", reason: `${summary}, but ${memory} ${floorKb === null ? "not measured" : gb(floorKb)}, under ${gb(ADVICE_MIN_AVAILABLE_KB)}` };
  }
  if (parallel >= PARALLEL_MAX) return { verdict: "hold", reason: `${summary}; ${PARALLEL_MAX} is the most parallel takes` };
  // The machine's slots are every project's, so what holds them is every project's stories.
  const all = parallel + current.others;
  const busyNext = (current.slotBusy * (all + 1)) / all;
  const queue = [
    busyNext >= ADVICE_MAX_SLOT_BUSY ? `heavy slots busy ${percent(current.slotBusy)}, about ${percent(busyNext)} at ${parallel + 1} (limit ${percent(ADVICE_MAX_SLOT_BUSY)})` : "",
    current.waitRuns >= ADVICE_MIN_WAIT_RUNS && current.waitP90Ms >= ADVICE_MAX_WAIT_P90_MS ? `heavy wait p90 ${duration(current.waitP90Ms)} (limit ${duration(ADVICE_MAX_WAIT_P90_MS)})` : "",
  ].filter(Boolean);
  if (queue.length) return { verdict: "hold", reason: `${summary}, but ${queue.join(", ")}${moreSlotsText(current, heavy.slots ?? 1)}` };
  return { verdict: "raise", reason: `${summary}, ${memory} ${gb(floorKb)}, heavy slots busy ${percent(current.slotBusy)}` };
}

/**
 * The samples taken with no story under way as one line, from their row (null with none): their time, overloaded
 * share, memory signals and OOM kills when any, and available memory p10; `window` as in `verdictOf`.
 */
function idleText(idle: StoriesRow | null, window: string): string {
  if (idle === null || idle.seconds === 0) return `no story under way: no time measured ${window}`;
  const others = othersText(idle.others);
  const memory = `available memory p10 ${idle.availableP10Kb === null ? "not measured" : gb(idle.availableP10Kb)}`;
  const parts = [`${duration(idle.seconds * 1000)} ${window}`, `${percent(idle.overShare)} overloaded${overloadDetail(idle)}`, ...signalParts(idle), memory];
  return `no story under way${others}: ${parts.join(", ")}`;
}

/** A row's memory signals, OOM kills and memory guard stops, those it has: `2 memory signals`, `1 OOM kill`, `1 guard stop`. */
function signalParts(row: StoriesRow): string[] {
  return [
    row.memorySamples ? `${row.memorySamples} memory ${plural(row.memorySamples, "signal")}` : "",
    row.oomKills ? `${row.oomKills} OOM ${plural(row.oomKills, "kill")}` : "",
    row.guardStops ? `${row.guardStops} guard ${plural(row.guardStops, "stop")}` : "",
  ].filter(Boolean);
}

/** The overload split by whether a heavy run held a slot, ` (load; 15% during heavy runs, 2% otherwise)`, when samples of both kinds exist. */
function overloadDetail(row: StoriesRow): string {
  const load = row.loadSamples ? "load" : "";
  const freeSeconds = row.seconds - row.heldSeconds;
  const split = row.heldSeconds > 0 && freeSeconds > 0 ? `${percent(row.heldOverShare)} during heavy runs, ${percent((row.overShare * row.seconds - row.heldOverShare * row.heldSeconds) / freeSeconds)} otherwise` : "";
  const parts = [load, split].filter(Boolean);
  return parts.length ? ` (${parts.join("; ")})` : "";
}

/**
 * Whether one more heavy slot would fit, from the memory a heavy run takes (the median available with no slot held,
 * less the median with one held) and the 10th percentile with one held: `; 2 heavy slots would leave about 1.3 GB,
 * under 8.0 GB`. Empty without samples of both kinds.
 */
function moreSlotsText(row: StoriesRow, slots: number): string {
  if (row.heldAvailableP10Kb === null || row.heldAvailableP50Kb === null || row.freeAvailableP50Kb === null) return "";
  const left = row.heldAvailableP10Kb - Math.max(0, row.freeAvailableP50Kb - row.heldAvailableP50Kb);
  const fits = left >= ADVICE_MIN_AVAILABLE_KB;
  return `; ${slots + 1} heavy slots would leave about ${gb(Math.max(0, left))}, ${fits ? "so raise the machine's heavySlots instead" : `under ${gb(ADVICE_MIN_AVAILABLE_KB)}`}`;
}

/** The runs at the latest run's `HEAVY_SLOTS`, as `heavyStats` counts them. */
function latestSlotRuns(all: readonly HeavyRunRecord[]): HeavyRunRecord[] {
  const latest = [...all].sort((a, b) => Date.parse(a.asked) - Date.parse(b.asked)).at(-1);
  return all.filter((r) => r.slots === latest?.slots);
}

/**
 * One row per number of stories under way, fewest first; each sample counts by its `weight`. A heavy run counts at the
 * number of stories of the first sample at or after it asked; a memory guard stop (`stops`) at that of the first sample
 * at or after it, else the last before it; `slots` is the `HEAVY_SLOTS` the slot share is out of.
 */
function storiesRows(samples: readonly LoadSample[], runs: readonly HeavyRunRecord[], slots: number, stops: readonly GuardRecord[]): StoriesRow[] {
  const groups = new Map<number, LoadSample[]>();
  for (const s of samples) groups.set(storyCount(s), [...(groups.get(storyCount(s)) ?? []), s]);
  const sorted = [...samples].sort((a, b) => Date.parse(a.t) - Date.parse(b.t));
  const waits = new Map<number, number[]>();
  for (const r of runs) {
    const at = sorted.find((s) => Date.parse(s.t) >= Date.parse(r.asked));
    if (at !== undefined) waits.set(storyCount(at), [...(waits.get(storyCount(at)) ?? []), r.waitedMs]);
  }
  const stopsAt = new Map<number, number>();
  for (const r of stops) {
    const at = sorted.find((s) => Date.parse(s.t) >= Date.parse(r.at)) ?? sorted.at(-1);
    if (at !== undefined) stopsAt.set(storyCount(at), (stopsAt.get(storyCount(at)) ?? 0) + 1);
  }
  return [...groups.keys()].sort((a, b) => a - b).map((stories) => {
    const group = groups.get(stories)!;
    const held = group.filter((s) => (s.slotsHeld ?? 0) > 0);
    const seconds = secondsOf(group);
    const heldSeconds = secondsOf(held);
    const available = sortedAvailable(group);
    const heldAvailable = sortedAvailable(held);
    const freeAvailable = sortedAvailable(group.filter((s) => (s.slotsHeld ?? 0) === 0));
    const runWaits = (waits.get(stories) ?? []).sort((a, b) => a - b);
    return {
      stories,
      others: meanOthers(group),
      seconds,
      overShare: seconds === 0 ? 0 : secondsOf(group.filter((s) => s.overload?.length)) / seconds,
      memorySamples: group.filter(memoryShort).length,
      loadSamples: group.filter((s) => (s.overload ?? []).includes("load")).length,
      oomKills: group.reduce((sum, s) => sum + (s.oomKill ?? 0), 0),
      guardStops: stopsAt.get(stories) ?? 0,
      availableP10Kb: available.length ? percentile(available, 0.1) : null,
      availableMinKb: available[0] ?? null,
      heldSeconds,
      heldOverShare: heldSeconds === 0 ? 0 : secondsOf(held.filter((s) => s.overload?.length)) / heldSeconds,
      slotBusy: seconds === 0 ? 0 : group.reduce((sum, s) => sum + weight(s) * Math.min(s.slotsHeld ?? 0, slots), 0) / (seconds * slots),
      heldAvailableP10Kb: heldAvailable.length ? percentile(heldAvailable, 0.1) : null,
      heldAvailableP50Kb: heldAvailable.length ? percentile(heldAvailable, 0.5) : null,
      freeAvailableP50Kb: freeAvailable.length ? percentile(freeAvailable, 0.5) : null,
      waitP90Ms: runWaits.length ? percentile(runWaits, 0.9) : 0,
      waitRuns: runWaits.length,
    };
  });
}

/** The number of stories under way at a sample. */
function storyCount(s: LoadSample): number {
  return Array.isArray(s.stories) ? s.stories.length : 0;
}

/** The seconds the samples stand for. */
function secondsOf(samples: readonly LoadSample[]): number {
  return samples.reduce((sum, s) => sum + weight(s), 0);
}

/** The samples' lowest available memory (`lowestAvailable`), in kB, ascending, leaving out those without it. */
function sortedAvailable(samples: readonly LoadSample[]): number[] {
  return samples.map(lowestAvailable).filter((kb): kb is number => kb !== undefined).sort((a, b) => a - b);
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
  const runs = latestSlotRuns(all);
  const waits = runs.map((r) => r.waitedMs).sort((a, b) => a - b);
  return {
    runs: runs.length,
    waitP90Ms: waits.length ? percentile(waits, 0.9) : 0,
    longWaits: waits.filter((ms) => ms > 60_000).length,
    gaveUp: runs.filter((r) => r.exit === LOW_MEMORY_EXIT).length,
    timedOut: runs.filter((r) => r.exit === TIMED_OUT_EXIT).length,
    slots: runs[0]?.slots ?? null,
    otherSlots: all.length - runs.length,
  };
}

/**
 * The heavy stats as one line: the slots and how busy they were at the current `parallel` (from its row, `current`;
 * `not measured` with none), then the runs, their wait p90, the long waits and any failures; `window` (`in 24h`, `since
 * the mark`) names the window when there were no runs.
 */
function heavyText(heavy: HeavyStats, window: string, current: StoriesRow | null, parallel: number): string {
  if (heavy.runs === 0) return `no heavy runs ${window}`;
  const slots = heavy.slots ?? 1;
  const at = `at ${parallel} ${parallel === 1 ? "story" : "stories"}`;
  const busy = current === null || current.seconds === 0 ? `busy not measured ${at}` : `busy ${percent(current.slotBusy)} ${at}`;
  const failed = [heavy.gaveUp ? `${heavy.gaveUp} gave up` : "", heavy.timedOut ? `${heavy.timedOut} timed out` : ""].filter(Boolean);
  const other = heavy.otherSlots ? ` (${heavy.otherSlots} at other slot counts left out)` : "";
  const parts = [
    `${slots} ${plural(slots, "slot")}, ${busy}`,
    `${heavy.runs} ${plural(heavy.runs, "run")}${other}`,
    `wait p90 ${duration(heavy.waitP90Ms)}`,
    `${heavy.longWaits} waited over 1 min`,
    ...failed,
  ];
  return parts.join(" · ");
}

/** `one`, or its plural when `n` is not 1. */
function plural(n: number, one: string): string {
  return n === 1 ? one : `${one}s`;
}
