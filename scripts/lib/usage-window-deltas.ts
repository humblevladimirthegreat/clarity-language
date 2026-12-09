// The usage-window history (tmp/state/rate-limits.jsonl) and what each labeled step cost of the 5-hour and 7-day
// windows: `npm run usage-window -- --deltas` prints them, and token-report's Steps section reads them.
import { existsSync, readFileSync } from "node:fs";
import { tmpPath } from "../../src/tmp-paths.ts";
import type { UsageWindow } from "./claude-cli.ts";

export type Reading = {
  captured_at: number;
  source: "probe" | "statusline";
  session_id: string | null;
  label?: string;
  cost_usd?: number;
  rate_limits: { five_hour?: UsageWindow | undefined; seven_day?: UsageWindow | undefined } | null;
};

export const HISTORY = tmpPath("state", "rate-limits.jsonl");

/** The readings of the history file `file` (default this checkout's), oldest first; a line that is not JSON is skipped. */
export function history(file = HISTORY): Reading[] {
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .flatMap((line) => {
      try {
        return [JSON.parse(line) as Reading];
      } catch {
        return [];
      }
    });
}

/** One usage window of a reading: its used percentage and when it resets (epoch seconds). */
export type Window = UsageWindow;

/** Whether `w` is a window whose used percentage and reset time are both numbers (a log line may hold nulls). */
const measured = (w: Window | null | undefined): w is Window => typeof w?.used_percentage === "number" && typeof w.resets_at === "number";

/**
 * The points a window rose from `before` to `after`, rounded to 0.1; null when either is missing or has a field that
 * is not a number, or when the window reset between them.
 */
export function windowPoints(before: Window | null | undefined, after: Window | null | undefined): number | null {
  if (!measured(before) || !measured(after) || after.resets_at !== before.resets_at) return null;
  return Math.round((after.used_percentage - before.used_percentage) * 10) / 10;
}

/**
 * One "after X" reading against the latest earlier "before X": the step `name` (X), each window's change (`+N`
 * points, `window reset` when the window reset between them, `–` when a reading lacks it or holds a non-number) and the minutes between.
 */
export type WindowDelta = { name: string; before: Reading; after: Reading; fiveHour: string; sevenDay: string; minutes: number };

/** Every "after X" reading of `rows` paired with the latest earlier "before X", in the order of the "after" readings. */
export function windowDeltas(rows: Reading[] = history()): WindowDelta[] {
  const out: WindowDelta[] = [];
  rows.forEach((after, i) => {
    if (!after.label?.startsWith("after ")) return;
    const name = after.label.slice("after ".length);
    const before = rows
      .slice(0, i)
      .reverse()
      .find((r) => r.label === `before ${name}`);
    if (!before) return;
    const delta = (key: "five_hour" | "seven_day") => {
      const a = after.rate_limits?.[key];
      const b = before.rate_limits?.[key];
      const points = windowPoints(b, a);
      if (points !== null) return `+${points}`;
      return measured(a) && measured(b) ? "window reset" : "–";
    };
    const minutes = Math.round((after.captured_at - before.captured_at) / 60);
    out.push({ name, before, after, fiveHour: delta("five_hour"), sevenDay: delta("seven_day"), minutes });
  });
  return out;
}

/** Prints what each phase cost: every "after X" reading against the latest earlier "before X" (no probe). */
export function deltas(): void {
  const rows = windowDeltas(history());
  for (const d of rows) console.log(`${d.name}: 5h ${d.fiveHour}, 7d ${d.sevenDay}, ${d.minutes} min`);
  if (!rows.length) console.log(`No "before X" / "after X" reading pairs in ${HISTORY}.`);
}
