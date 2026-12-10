// The newest usage reading already on disk, for the runner UI's Runner card: it takes no probe of its own, so it shows
// what the runner's step probes (`usage-window`, before and after each step) and the status line last wrote. A probe
// in a run worktree writes that worktree's snapshot, and `fold-run-state` folds its history into the main checkout's
// at the merge, so the newest reading is in one of: the main checkout's snapshot, the tail of its history, or a run
// worktree's snapshot.
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Reading } from "./usage-window-deltas.ts";

/** A reading as the Runner card shows it: when it was taken (ISO) and each window's used percentage, null when absent. */
export type RunnerUsage = { at: string; fiveHour: number | null; sevenDay: number | null };

/** How much of the history's end is read for its last lines. */
const TAIL_BYTES = 16 * 1024;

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

function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** The snapshot `file` (`rate-limits.json`) as a measured reading; null when it is missing, unreadable or unmeasured. */
function snapshot(file: string): Reading | null {
  if (!existsSync(file)) return null;
  try {
    return measured(parsed(readFileSync(file, "utf8")));
  } catch {
    return null;
  }
}

/** The measured readings among the last lines of history `file` (`rate-limits.jsonl`); none when it is missing. */
function historyTail(file: string): Reading[] {
  if (!existsSync(file)) return [];
  let fd: number | null = null;
  try {
    const size = statSync(file).size;
    const length = Math.min(size, TAIL_BYTES);
    const buffer = Buffer.alloc(length);
    fd = openSync(file, "r");
    readSync(fd, buffer, 0, length, size - length);
    const lines = buffer.toString("utf8").split("\n");
    // The first line is cut unless the read began at the file's start.
    if (length < size) lines.shift();
    return lines.flatMap((line) => {
      const r = line.trim() ? measured(parsed(line)) : null;
      return r ? [r] : [];
    });
  } catch {
    return [];
  } finally {
    if (fd !== null) closeSync(fd);
  }
}

/**
 * The newest measured reading under main checkout `main`: its `tmp/state/rate-limits.json`, the end of its
 * `tmp/state/rate-limits.jsonl`, and each run worktree's (`.claude/worktrees/<id>/`) snapshot; null with none.
 */
export function latestUsage(main: string): RunnerUsage | null {
  const state = (root: string, file: string): string => join(root, "tmp", "state", file);
  const readings = [snapshot(state(main, "rate-limits.json")), ...historyTail(state(main, "rate-limits.jsonl"))];
  const worktrees = join(main, ".claude", "worktrees");
  if (existsSync(worktrees)) {
    for (const entry of readdirSync(worktrees, { withFileTypes: true })) {
      if (entry.isDirectory()) readings.push(snapshot(state(join(worktrees, entry.name), "rate-limits.json")));
    }
  }
  let best: Reading | null = null;
  for (const r of readings) if (r && (best === null || r.captured_at > best.captured_at)) best = r;
  if (best === null) return null;
  return { at: new Date(best.captured_at * 1000).toISOString(), fiveHour: percent(best.rate_limits?.five_hour), sevenDay: percent(best.rate_limits?.seven_day) };
}
