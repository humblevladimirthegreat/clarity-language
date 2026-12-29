/**
 * The runner UI page's table of the advice on `parallel`, with no DOM: one line per number of stories under way in the
 * window, with its time, its overloaded share, how busy the heavy slots were and the heavy runs' wait p90, the current
 * `parallel` marked. `status-panel.ts` draws what this returns; the tests import this module directly.
 */
import type { StatusBody } from "../lib/runner-api.ts";
import { DASH, span } from "./done-view.ts";

/** The table's column heads and the title each shows on hover. */
export const ADVICE_HEADS: readonly (readonly [string, string])[] = [
  ["stories", "Stories under way at once; after a +, the stories of the machine's other runners beside them, on average"],
  ["time", "How long the runner ran with that many stories under way, in the window"],
  ["overloaded", "Share of that time whose load sample tripped a signal (memory, swap-in, load, OOM), with the samples that tripped a memory signal and the jobs the memory guard stopped"],
  ["heavy busy", "Share of that time the heavy-build slots were held"],
  ["heavy wait p90", "90th percentile of the heavy runs' waits for a slot, with how many runs asked"],
];

/** One number of stories under way, as `/api/status` gives it. */
export type AdviceRowView = NonNullable<StatusBody["load"]>["advice"]["rows"][number];

/** One line of the table: its cells in `ADVICE_HEADS`' order, and whether it is the current `parallel`. */
export type AdviceLine = { cells: string[]; current: boolean };

/** ` +1.5` for that many stories of the machine's other runners, on average; empty when they round to none. */
function othersCell(others: number): string {
  const shown = Math.round(others * 10) / 10;
  return shown === 0 ? "" : ` +${shown}`;
}

/** A share as a whole percent: `41%`. */
function percent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

/**
 * The table's lines, fewest stories first, from the advice's rows; the current `parallel` is marked, and gets a line of
 * dashes when the window measured no time at it, except at `parallel` 0, whose samples the advice's `idleLine` gives.
 */
export function adviceLines(rows: readonly AdviceRowView[], parallel: number): AdviceLine[] {
  const lines = rows.map((row): AdviceLine & { stories: number } => {
    const measured = row.seconds > 0;
    const memory = `${row.memorySamples ? ` · ${row.memorySamples} memory` : ""}${row.guardStops ? ` · ${row.guardStops} guard ${row.guardStops === 1 ? "stop" : "stops"}` : ""}`;
    return {
      stories: row.stories,
      current: row.stories === parallel,
      cells: [
        `${row.stories}${othersCell(row.others)}`,
        measured ? span(row.seconds * 1000) : DASH,
        measured ? `${percent(row.overShare)}${memory}` : DASH,
        measured ? percent(row.slotBusy) : DASH,
        row.waitRuns ? `${span(row.waitP90Ms)} (${row.waitRuns} ${row.waitRuns === 1 ? "run" : "runs"})` : DASH,
      ],
    };
  });
  if (parallel > 0 && !lines.some((line) => line.current)) lines.push({ stories: parallel, current: true, cells: [String(parallel), DASH, DASH, DASH, DASH] });
  return lines.sort((a, b) => a.stories - b.stories).map(({ cells, current }) => ({ cells, current }));
}
