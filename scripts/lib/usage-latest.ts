// The newest usage reading already on disk, for the runner UI's Runner card: it takes no probe of its own, so it shows
// what the runner's step probes (`usage-window`, before and after each step) and the status line last wrote. A probe
// in a run worktree writes that worktree's snapshot, and `fold-run-state` folds its history into the main checkout's
// at the merge, so the newest reading is in one of: the main checkout's snapshot, the tail of its history, or a run
// worktree's snapshot.
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from "node:fs";
import { join } from "node:path";
import { hasErrnoCode } from "../../src/fs-required.ts";
import { parseJsonl } from "./jsonl.ts";
import type { Reading } from "./usage-window-deltas.ts";

/**
 * A reading as the Runner card shows it: when it was taken (ISO) and each window's used percentage, null when absent;
 * `today` the 7-day points used since the day's start (`dayStart`), null with no 7-day reading since it.
 */
export type RunnerUsage = { at: string; fiveHour: number | null; sevenDay: number | null; today: number | null };

/** How much of the history's end is read for its last lines. */
const TAIL_BYTES = 16 * 1024;

/** The hour, local time, at which the Runner card's day of usage starts. */
const DAY_START_HOUR = 6;

/** The start of the usage day `now` falls in: the latest 06:00 local time at or before it. */
export function dayStart(now: Date): Date {
  const start = new Date(now);
  start.setHours(DAY_START_HOUR, 0, 0, 0);
  if (start > now) start.setDate(start.getDate() - 1);
  return start;
}

/** The percentage of window `w` when it is measured, else null. */
function percent(w: unknown): number | null {
  const used = (w as { used_percentage?: unknown } | null | undefined)?.used_percentage;
  return typeof used === "number" && Number.isFinite(used) ? used : null;
}

/** `value` as a reading with at least one measured window, else null. */
function measured(value: unknown): Reading | null {
  const r = value as Partial<Reading> | null;
  if (typeof r?.captured_at !== "number") return null;
  if (percent(r.rate_limits?.five_hour) === null && percent(r.rate_limits?.seven_day) === null) return null;
  return r as Reading;
}

/** The snapshot `file` (`rate-limits.json`, written whole by a rename) as a measured reading; null when it is missing or unmeasured. */
function snapshot(file: string): Reading | null {
  if (!existsSync(file)) return null;
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (error) {
    if (!hasErrnoCode(error, "ENOENT")) throw error; // missing: a run worktree removed between the check and the read
    return null;
  }
  try {
    return measured(JSON.parse(text));
  } catch (error) {
    throw new Error(`${file}: not a JSON reading: ${error instanceof Error ? error.message : error}`, { cause: error });
  }
}

/**
 * The measured readings among the last lines of history `file` (`rate-limits.jsonl`), oldest first; none when it is
 * missing. With `since` (epoch seconds), the read grows from `TAIL_BYTES` until it reaches a reading taken at or before
 * it, or the file's start.
 */
function historyTail(file: string, since?: number): Reading[] {
  if (!existsSync(file)) return [];
  let size: number;
  try {
    size = statSync(file).size;
  } catch (error) {
    if (!hasErrnoCode(error, "ENOENT")) throw error; // missing: a run worktree removed between the check and the read
    return [];
  }
  for (let bytes = TAIL_BYTES; ; bytes *= 4) {
    const readings = tailOf(file, size, bytes);
    if (since === undefined || bytes >= size || (readings[0] !== undefined && readings[0].captured_at <= since)) return readings;
  }
}

/** The measured readings among the last `bytes` of history `file`, `size` long; none when it has gone. */
function tailOf(file: string, size: number, bytes: number): Reading[] {
  let fd: number | null = null;
  try {
    const length = Math.min(size, bytes);
    const buffer = Buffer.alloc(length);
    fd = openSync(file, "r");
    readSync(fd, buffer, 0, length, size - length);
    let text = buffer.toString("utf8");
    // The first line is cut unless the read began at the file's start.
    if (length < size) text = text.includes("\n") ? text.slice(text.indexOf("\n") + 1) : "";
    return parseJsonl(text, file).flatMap((record) => {
      const r = measured(record);
      return r ? [r] : [];
    });
  } catch (error) {
    if (!hasErrnoCode(error, "ENOENT")) throw error; // missing: a run worktree removed between the check and the read
    return [];
  } finally {
    if (fd !== null) closeSync(fd);
  }
}

/**
 * The 7-day points used since `since` (epoch seconds) over `readings`, oldest first: counted from the last reading at
 * or before it (else the first after it) to the last. Each stretch of one 7-day window adds its rise; a stretch after
 * the window reset adds its first reading too, used from zero. Null with no 7-day reading after `since`.
 */
export function pointsSince(readings: readonly Reading[], since: number): number | null {
  const seven = readings.flatMap((r) => {
    const w = r.rate_limits?.seven_day;
    return percent(w) === null ? [] : [{ at: r.captured_at, used: w!.used_percentage, resets: w!.resets_at }];
  });
  if (!seven.some((r) => r.at > since)) return null;
  const after = seven.findIndex((r) => r.at > since);
  const span = seven.slice(Math.max(after - 1, 0));
  let total = 0;
  let first = span[0]!;
  let last = first;
  for (const r of span.slice(1)) {
    if (r.resets !== last.resets) {
      total += last.used - first.used + r.used;
      first = r;
    }
    last = r;
  }
  total += last.used - first.used;
  return Math.round(total * 10) / 10;
}

/**
 * The newest measured reading under main checkout `main`: its `tmp/state/rate-limits.json`, the end of its
 * `tmp/state/rate-limits.jsonl`, and each run worktree's (`.claude/worktrees/<id>/`) snapshot; null with none.
 */
export function latestUsage(main: string, now: Date = new Date()): RunnerUsage | null {
  const state = (root: string, file: string): string => join(root, "tmp", "state", file);
  const since = dayStart(now).getTime() / 1000;
  const history = historyTail(state(main, "rate-limits.jsonl"), since);
  const readings = [snapshot(state(main, "rate-limits.json")), ...history];
  const worktrees = join(main, ".claude", "worktrees");
  if (existsSync(worktrees)) {
    for (const entry of readdirSync(worktrees, { withFileTypes: true })) {
      if (entry.isDirectory()) readings.push(snapshot(state(join(worktrees, entry.name), "rate-limits.json")));
    }
  }
  let best: Reading | null = null;
  for (const r of readings) if (r && (best === null || r.captured_at > best.captured_at)) best = r;
  if (best === null) return null;
  // The newest reading may be a snapshot newer than the history's last line: the day runs to it.
  const lastLogged = history.at(-1);
  const day = lastLogged !== undefined && lastLogged.captured_at >= best.captured_at ? history : [...history, best];
  return {
    at: new Date(best.captured_at * 1000).toISOString(),
    fiveHour: percent(best.rate_limits?.five_hour),
    sevenDay: percent(best.rate_limits?.seven_day),
    today: pointsSince(day, since),
  };
}
