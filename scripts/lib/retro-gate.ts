// The retro gate: whether a story's retro (and the optimize after it) runs, or is skipped because the story was small
// and nothing unusual happened. The runner's retro step calls it, in the local runner and in the cloud session alike.
// It takes plain values and imports nothing at all, not even as a type, so the runner UI may bundle it.

/** One phase report found in the run worktree: `phase` from its file name `<id>-phase-<phase>.md`, and its fields. */
export type GateReport = { phase: string; outcome: string | null; incidents: string | null };

/**
 * What the gate reads of a story: its `spent` entries (every step before the retro), the stops recorded during the
 * run (`stops`, 0 when none), whether the planner handed back a carryover, and the phase reports found.
 */
export type GateInput = {
  spent: readonly { step: string; usd?: number | undefined }[];
  stops: number;
  carryover: boolean;
  reports: readonly GateReport[];
};

/** The settings the gate reads: the minimum total in dollars (`retroMinUsd`, 0 turns the gate off) and `skipRetro`. */
export type GateSettings = { retroMinUsd: number; skipRetro: boolean };

/**
 * The gate's verdict: `run` with why the retro runs, or `skip` with the `reason` the skipped `spent` entry records
 * and the `log` text the runner log prints.
 */
export type GateVerdict = { kind: "run"; why: string } | { kind: "skip"; reason: string; log: string };

/**
 * Whether a story's retro runs, by the first that holds: `skipRetro` skips it; `retroMinUsd` 0 runs it (the gate is
 * off); a step with no `usd` runs it (the total is unknown); a total of at least `retroMinUsd` runs it; a recorded
 * stop, a step name twice in `spent`, a `phase <name>` step with no report, a report whose outcome is not `DONE` or
 * whose `Incidents:` is missing or other than `none`, or a carryover runs it. Else the story was small and quiet and
 * the retro is skipped. The total sums every entry, shared ones too, rounded to the cent.
 */
export function retroGate(input: GateInput, settings: GateSettings): GateVerdict {
  if (settings.skipRetro) return { kind: "skip", reason: "skipRetro", log: "skipRetro in the settings file" };
  if (settings.retroMinUsd === 0) return { kind: "run", why: "the gate is off" };
  if (input.spent.some((e) => e.usd === undefined)) return { kind: "run", why: "a step has no cost recorded" };
  const total = Math.round(input.spent.reduce((sum, e) => sum + (e.usd ?? 0), 0) * 100) / 100;
  const min = `$${settings.retroMinUsd}`;
  if (total >= settings.retroMinUsd) return { kind: "run", why: `${dollars(total)} ≥ ${min}` };
  const unusual = unusualSignal(input);
  if (unusual !== null) return { kind: "run", why: unusual };
  return { kind: "skip", reason: `small: ${dollars(total)}, no incident`, log: `small: ${dollars(total)} < ${min}, no incident` };
}

/** The first unusual thing in a story's run, said as why the retro runs, or null when nothing unusual happened. */
function unusualSignal(input: GateInput): string | null {
  if (input.stops > 0) return input.stops === 1 ? "a stop was recorded" : `${input.stops} stops were recorded`;
  const seen = new Set<string>();
  for (const { step } of input.spent) {
    if (seen.has(step)) return `${step} ran more than once`;
    seen.add(step);
  }
  for (const { step } of input.spent) {
    if (!step.startsWith("phase ")) continue;
    const phase = step.slice("phase ".length);
    if (!input.reports.some((r) => r.phase === phase)) return `phase ${phase} has no report`;
  }
  for (const report of input.reports) {
    if (report.outcome !== "DONE") return `phase ${report.phase} ended ${report.outcome ?? "with no outcome"}`;
    if (report.incidents === null) return `phase ${report.phase}'s report has no Incidents line`;
    if (report.incidents.trim().toLowerCase() !== "none") return `phase ${report.phase}'s report names incidents: ${report.incidents.trim()}`;
  }
  if (input.carryover) return "the planner handed back a carryover";
  return null;
}

/** A dollar amount with two decimals: `$3.10`. */
function dollars(usd: number): string {
  return `$${usd.toFixed(2)}`;
}
