/**
 * What the runs cost: dollars, 7-day points, dollars per phase and per line, overhead and outcomes, from
 * `tmp/state/full-runs.jsonl` and the usage-window readings in `tmp/state/rate-limits.jsonl`.
 *
 *   npm run run-stats                                  every line
 *   npm run run-stats -- --since 2026-12-01 --until 2026-12-07   lines that started in those days
 *   npm run run-stats -- --story a,b                   those stories' lines
 *   npm run run-stats -- --exclusive                   only runs whose every line ran alone
 *   npm run run-stats -- --json                        the figures as JSON
 *   npm run run-stats -- --root DIR                    read DIR's logs (default this checkout's)
 *
 * The figures are `scripts/lib/run-stats.ts`'s; this file only reads the logs and formats.
 */
import { join } from "node:path";
import { REPO_ROOT } from "../src/repo-paths.ts";
import { readRunLines } from "./lib/full-runs-line.ts";
import { runStats, selectLines, type KindRate, type RunStats, type Selection } from "./lib/run-stats.ts";
import { history } from "./lib/usage-window-deltas.ts";

const argv = process.argv.slice(2);
const value = (name: string): string | undefined => {
  const at = argv.indexOf(name);
  if (at < 0) return undefined;
  const v = argv[at + 1];
  if (v === undefined || v.startsWith("--")) throw new Error(`${name} needs a value`);
  return v;
};

const dollars = (n: number | null): string => (n === null ? "none" : `$${n.toFixed(2)}`);
const points = (n: number | null): string => (n === null ? "none" : n.toFixed(1));
const share = (n: number | null): string => (n === null ? "none" : `${(n * 100).toFixed(1)}%`);
const rate = (n: number | null): string => (n === null ? "none" : n.toFixed(1));
const kind = (r: KindRate): string =>
  `${rate(r.perDollar)} per $ (${r.added} added), ${rate(r.perDollarExMoved)} per $ without moved (${r.addedExMoved})`;
const when = (epochS: number): string => new Date(epochS * 1000).toISOString().replace(/\.\d+Z$/, "Z");

function format(s: RunStats): string[] {
  const out = [
    `lines: ${s.lines} in ${s.runs} run(s)`,
    `dollars: ${dollars(s.dollars)}${s.unpriced ? ` (${s.unpriced} unpriced line(s) as $0)` : ""}`,
    `7-day points: ${points(s.points)} (${s.stepsWithPoints} step(s) with points, ${s.stepsWithoutPoints} without)`,
    `dollars per point, summed: ${dollars(s.dollarsPerPoint)}`,
    s.tickToTick
      ? `dollars per point, tick to tick: ${dollars(s.tickToTick.dollarsPerPoint)} (${dollars(s.tickToTick.dollars)} over ${points(s.tickToTick.points)} points, ${when(s.tickToTick.from)} to ${when(s.tickToTick.to)})`
      : "dollars per point, tick to tick: none (fewer than two ticks)",
    `phases: ${s.phases} (${dollars(s.phaseDollars)})`,
    `dollars per phase, phases only: ${dollars(s.dollarsPerPhase)}`,
    `dollars per phase, all in: ${dollars(s.dollarsPerPhaseAllIn)}`,
    `overhead share: ${share(s.overheadShare)}`,
  ];
  const ld = s.linesPerDollar;
  if (Object.keys(ld.byKind).length) {
    out.push(`lines added, all kinds: ${kind(ld.total)} over ${dollars(ld.dollars)}`);
    for (const [k, r] of Object.entries(ld.byKind)) out.push(`lines added, ${k}: ${kind(r)}`);
  } else out.push("lines added: none");
  if (ld.missing) out.push(`lines with no line counts: ${ld.missing}`);
  for (const f of s.forecasts) out.push(`forecast ${f.run} ${f.phase ?? f.step}: ${points(f.budget)} planned, ${points(f.actual)} actual`);
  for (const [role, counts] of Object.entries(s.outcomes).sort(([a], [b]) => a.localeCompare(b))) {
    const parts = Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([o, n]) => `${o} ${n}`);
    out.push(`outcomes, ${role}: ${parts.join(", ")}`);
  }
  return out;
}

function main(): void {
  if (argv.includes("--backfill")) {
    console.log("--backfill: not yet");
    return;
  }
  const root = value("--root") ?? REPO_ROOT;
  const story = value("--story");
  const sel: Selection = {
    since: value("--since"),
    until: value("--until"),
    stories: story ? story.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
    exclusive: argv.includes("--exclusive"),
  };
  const lines = selectLines(readRunLines(join(root, "tmp", "state", "full-runs.jsonl")), sel);
  const stats = runStats(lines, history(join(root, "tmp", "state", "rate-limits.jsonl")));
  if (argv.includes("--json")) console.log(JSON.stringify(stats, null, 2));
  else for (const line of format(stats)) console.log(line);
}

main();
