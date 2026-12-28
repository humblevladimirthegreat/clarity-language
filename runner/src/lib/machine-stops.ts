/**
 * The machine's stops, read from the load samples (runner/src/lib/machine-load.ts): a gap in them longer than
 * `STOP_INTERVAL_S` that no asked end of the runner explains, so the machine or the runner stopped. The runner's log,
 * its status, the runner UI and the retro pack name them (docs/meta/procedures/queues.md#starting-stopping-resuming). The
 * runner UI's page bundles this file, so it imports no Node module and touches no DOM.
 */

/** Seconds between two samples above which the machine or the runner stopped, some ten missed samples. */
export const STOP_INTERVAL_S = 300;

/** How far back the runner's status shows a stop that is over. */
export const RECENT_STOPS_MS = 24 * 3600_000;

/** What a stop is read from, the part of a `LoadSample` this file needs. */
export type StopSample = { t: string; intervalS?: number | undefined; stories: string[]; ended?: true };

/** A stretch with no sample: its start and end, in epoch milliseconds, and the stories under way when it began. */
export type MachineStop = { from: number; to: number; stories: string[] };

/** A stop as the runner's status holds it, its times ISO; `to` is null while no sample has come since. */
export type StopView = { from: string; to: string | null; stories: string[] };

/**
 * The stop between the sample `prev` (null for the log's first) and the next one, `sample`; null when there is none.
 * A sampler's own samples are told apart by `intervalS`. The first of a restarted sampler has none, so the time since
 * `prev` counts, unless `prev` is the last line of a run that ended as asked (`ended`).
 */
export function stopBefore(prev: StopSample | null, sample: StopSample): MachineStop | null {
  const to = Date.parse(sample.t);
  if (sample.intervalS === undefined && (prev === null || prev.ended)) return null;
  const from = sample.intervalS === undefined ? Date.parse(prev!.t) : to - sample.intervalS * 1000;
  return to - from > STOP_INTERVAL_S * 1000 ? { from, to, stories: (prev ?? sample).stories } : null;
}

/** `stop` with its times ISO, as the runner's log and status take it. */
export function stopView({ from, to, stories }: MachineStop): StopView {
  return { from: new Date(from).toISOString(), to: new Date(to).toISOString(), stories };
}

/** The stops among `samples`, oldest first, that overlap `from` to `to` (epoch milliseconds). */
export function machineStops(samples: readonly StopSample[], from: number, to: number): MachineStop[] {
  return samples.flatMap((sample, i) => {
    const stop = stopBefore(samples[i - 1] ?? null, sample);
    return stop && stop.from < to && stop.to > from ? [stop] : [];
  });
}

/**
 * The stops the runner's status shows at `now`, oldest first: each with a story under way that ended in the last
 * `RECENT_STOPS_MS`, then the one still open, when the last sample is that old and no asked end.
 */
export function recentStops(samples: readonly StopSample[], now: Date): StopView[] {
  const over = machineStops(samples, now.getTime() - RECENT_STOPS_MS, Infinity).map(stopView);
  const last = samples.at(-1);
  const open = last && stopBefore(last, { t: now.toISOString(), stories: [] }) ? [{ from: last.t, to: null, stories: last.stories }] : [];
  return [...over, ...open].filter((stop) => stop.stories.length > 0);
}

/** A stop in words, `start` its start and `length` its length (so far, while it is open) as the caller writes them. */
export function stopText(stop: StopView, start: string, length: string): string {
  const during = `with ${stop.stories.join(", ")} under way`;
  return stop.to === null ? `the machine or the runner has been stopped for ${length}, since ${start}, ${during}` : `the machine or the runner stopped for ${length} from ${start}, ${during}`;
}
