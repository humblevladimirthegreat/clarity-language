// The retro gate: whether a story's retro (and the optimize after it) runs, or is skipped because the story was done
// in one phase and nothing unusual happened. The runner's retro step calls it, in the local runner
// and in the cloud session alike. It takes plain values and imports nothing at all, not even as a type, so the runner
// UI may bundle it.

/** One phase report found in the run worktree: `phase` from its file name `<id>-phase-<phase>.md`, and its fields. */
export type GateReport = { phase: string; outcome: string | null; incidents: string | null };

/**
 * What the gate reads of a story: how many phases it ran (its life record's `phases`), its `spent` entries (every
 * step before the retro), the stops recorded during the run (`stops`, 0 when none), whether an older story's planner
 * handed back a carryover, and the phase reports found. An entry with `interactive` is an interactive build's
 * (`run-story --here`): it has no phase report, and the build counts as one phase however many entries it has.
 */
export type GateInput = {
  phases: number;
  spent: readonly { step: string; usd?: number | undefined; interactive?: true | undefined }[];
  stops: number;
  carryover: boolean;
  reports: readonly GateReport[];
};

/** The settings the gate reads: `skipRetro`, which skips every retro whatever the story. */
export type GateSettings = { skipRetro: boolean };

/**
 * The gate's verdict: `run` with why the retro runs, or `skip` with the `reason` the skipped `spent` entry records
 * and the `log` text the runner log prints.
 */
export type GateVerdict = { kind: "run"; why: string } | { kind: "skip"; reason: string; log: string };

/**
 * Whether a story's retro runs, by the first that holds: `skipRetro` skips it; a story that ran more than one phase
 * runs it; a recorded stop, an interactive build stopped and resumed (more than one `interactive` entry), a step name twice in `spent`, a `phase <name>` step with no report, a report whose
 * outcome is not `DONE` or whose `Incidents:` is missing or other than `none`, or an older planner's carryover runs it. Else the
 * story was done in one phase without incident and the retro is skipped.
 */
export function retroGate(input: GateInput, settings: GateSettings): GateVerdict {
  if (settings.skipRetro) return { kind: "skip", reason: "skipRetro", log: "skipRetro in the runner's settings" };
  if (input.phases > 1) return { kind: "run", why: `${input.phases} phases ran` };
  const unusual = unusualSignal(input);
  if (unusual !== null) return { kind: "run", why: unusual };
  return { kind: "skip", reason: "one phase, no incident", log: "done in one phase, no incident" };
}

/** The first unusual thing in a story's run, said as why the retro runs, or null when nothing unusual happened. */
function unusualSignal(input: GateInput): string | null {
  if (input.stops > 0) return input.stops === 1 ? "a stop was recorded" : `${input.stops} stops were recorded`;
  if (input.spent.filter((e) => e.interactive === true).length > 1) return "the interactive build was stopped and resumed";
  const seen = new Set<string>();
  for (const { step } of input.spent) {
    if (seen.has(step)) return `${step} ran more than once`;
    seen.add(step);
  }
  for (const { step, interactive } of input.spent) {
    if (!step.startsWith("phase ") || interactive === true) continue;
    const phase = step.slice("phase ".length);
    if (!input.reports.some((r) => r.phase === phase)) return `phase ${phase} has no report`;
  }
  for (const report of input.reports) {
    if (report.outcome !== "DONE") return `phase ${report.phase} ended ${report.outcome ?? "with no outcome"}`;
    if (report.incidents === null) return `phase ${report.phase}'s report has no Incidents line`;
    if (report.incidents.trim().toLowerCase() !== "none") return `phase ${report.phase}'s report names incidents: ${report.incidents.trim()}`;
  }
  if (input.carryover) return "an older planner handed back a carryover";
  return null;
}
