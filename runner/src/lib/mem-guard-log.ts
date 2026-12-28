// The memory guard's log (`mem-guard.jsonl` beside the heavy-run log, runner/src/lib/mem-guard.mjs): its records, and
// what `npm run machine-load` and the runner's status show of them.
import { existsSync } from "node:fs";
import { readJsonl } from "./jsonl.ts";
import type { GuardReason, GuardRecord } from "./mem-guard.mjs";

/** The order the reasons are counted in, the machine's floor first since it stops jobs that did nothing wrong. */
const REASONS: readonly GuardReason[] = ["floor", "memory", "processes"];

/** How far back the runner's status looks for stops. */
export const RECENT_MS = 24 * 3600_000;

/** The records of the guard's log `file`, oldest first; none when there is no log yet. */
export function readGuardRecords(file: string | null): GuardRecord[] {
  if (file === null || !existsSync(file)) return [];
  return readJsonl<GuardRecord>(file).map((record, index) => {
    if (!record || typeof record.at !== "string" || (record.event !== "stopped" && record.event !== "ended")) {
      throw new Error(`${file}:${index + 1}: not a memory guard record: ${JSON.stringify(record).slice(0, 200)}`);
    }
    return record;
  });
}

/** The stops among `records` from `since` on (every one with null): how many, the count of each reason (`floor 2, memory 1`), and the last one's time. */
export function guardStops(records: readonly GuardRecord[], since: number | null): { stops: number; reasons: string; last: string } | null {
  const stops = records.filter((r) => r.event === "stopped" && (since === null || Date.parse(r.at) >= since));
  if (!stops.length) return null;
  const count = (reason: GuardReason) => stops.filter((r) => r.reason === reason).length;
  const reasons = REASONS.filter((reason) => count(reason) > 0).map((reason) => `${reason} ${count(reason)}`).join(", ");
  return { stops: stops.length, reasons, last: stops.at(-1)!.at };
}

/**
 * The runner's status of the guard: its stops in the 24 hours before `now`, or from `mark` on when the advice's mark
 * is set (**Measure from now**, `readAdviceMark`), as the advice on `parallel` reads; null with none.
 */
export function recentGuardStops(records: readonly GuardRecord[], now: Date, mark: Date | null = null): { stops: number; reasons: string; last: string } | null {
  return guardStops(records, mark === null ? now.getTime() - RECENT_MS : mark.getTime());
}

/** The window the runner's status counts the guard's stops in: `in the last 24 h`, or `since HH:MM` from the advice's mark (`since`, ISO), `clock` giving the time. */
export function guardWindow(since: string | null, clock: (iso: string) => string): string {
  return since === null ? "in the last 24 h" : `since ${clock(since)}`;
}

/**
 * The stops among `records` from `from` to `to` (ms), one line each, oldest first: when, the checkout (relative to
 * `mainRoot` when under it), the command, and the reason with its words:
 * `2026-12-19T18:15:37Z  .claude/worktrees/x  npm run verify  floor: the machine has 2.4 GB of memory left, …`.
 */
export function stopLines(records: readonly GuardRecord[], from: number, to: number, mainRoot: string): string[] {
  const where = (checkout: string) => (checkout === mainRoot ? "main checkout" : checkout.startsWith(`${mainRoot}/`) ? checkout.slice(mainRoot.length + 1) : checkout);
  return records
    .filter((r) => r.event === "stopped" && Date.parse(r.at) >= from && Date.parse(r.at) <= to)
    .map((r) => `${r.at.replace(/\.\d+Z$/, "Z")}  ${where(r.checkout)}  ${r.command}  ${r.reason}: ${r.why}`);
}

/** The words for `stops` stops: `3 stops (floor 2, memory 1)`. */
export function stopsText({ stops, reasons }: { stops: number; reasons: string }): string {
  return `${stops} ${stops === 1 ? "stop" : "stops"} (${reasons})`;
}

/**
 * The machine-load summary's line of the guard, from `since` on: its stops by reason, and the jobs it logged at their
 * end with the most memory one held: `Memory guard: 3 stops (floor 2, memory 1); 12 jobs logged at their end, the most
 * held 17.6 GB (npm run verify)`.
 */
export function guardSummaryLine(records: readonly GuardRecord[], since: number | null): string {
  const kept = records.filter((r) => since === null || Date.parse(r.at) >= since);
  const stops = guardStops(kept, null);
  const ended = kept.filter((r) => r.event === "ended");
  const head = `Memory guard: ${stops ? stopsText(stops) : "no stops"}`;
  if (!ended.length) return `${head}; no job logged at its end.`;
  const most = ended.reduce((a, b) => (b.heldMb > a.heldMb ? b : a));
  return `${head}; ${ended.length === 1 ? "1 job logged at its end" : `${ended.length} jobs logged at their end`}, the most held ${(most.heldMb / 1024).toFixed(1)} GB (${most.command}).`;
}
