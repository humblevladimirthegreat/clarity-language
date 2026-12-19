/**
 * The runner's tracking of what a run spends: the USD total of every session it starts since tracking started and the
 * usage reading then (`tmp/state/queues/run-usage.json`), and the report after each story, appended to
 * `tmp/state/runner-usage.jsonl` (docs/meta/procedures/queues.md#sessions-and-costs).
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";
import { tmpRel } from "../../src/tmp-paths.ts";
import { addCells, calculatedPoints, type Cells, formatPoints, roundCells } from "./calculated-points.ts";
import { writeAtomic } from "./write-atomic.ts";
import type { StepReading } from "./run-queue-state.ts";

/** Below this many Unaccounted Points the window has been reset, so tracking starts again from the current reading. */
export const RESET_BELOW = -10;

const stepReadingSchema = z.object({ used: z.number(), resets_at: z.string().nullable() });

const trackingSchema = z.object({ started: z.string(), start: stepReadingSchema, usd: z.number(), cells: z.record(z.string(), z.number()).optional() });

/**
 * What the tracking file holds: when tracking started, the reading then, and the USD the run's sessions have cost
 * since, and the same by cell (missing in a file written before cells were kept, whose dollars then convert at the
 * fallback cell).
 */
export type Tracking = z.infer<typeof trackingSchema>;

/** The tracking file: tmp/state/queues/run-usage.json. */
export function trackingPath(root: string): string {
  return join(root, tmpRel("state", "queues", "run-usage.json"));
}

/** The usage log the runner appends to after each story: tmp/state/runner-usage.jsonl. */
export function usageLogPath(root: string): string {
  return join(root, tmpRel("state", "runner-usage.jsonl"));
}

function writeTracking(root: string, tracking: Tracking): void {
  writeAtomic(trackingPath(root), `${JSON.stringify(tracking)}\n`);
}

/** Starts tracking from `reading` at `now`, with a USD total of 0, over any tracking there was. */
export function startTracking(root: string, reading: StepReading, now: Date): Tracking {
  const tracking: Tracking = { started: now.toISOString(), start: reading, usd: 0 };
  writeTracking(root, tracking);
  return tracking;
}

/** The tracking file's contents; null when there is none. A file that is not JSON, or not a tracking record, throws. */
export function loadTracking(root: string): Tracking | null {
  const file = trackingPath(root);
  if (!existsSync(file)) return null;
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`${file}: not JSON: ${(e as Error).message}`);
  }
  const parsed = trackingSchema.safeParse(json);
  if (!parsed.success) throw new Error(`${file}: not a usage tracking record: ${parsed.error.message}`);
  return parsed.data;
}

/** Adds `usd`, split as `cells`, to the tracked total; does nothing when no tracking has started. */
export function addUsd(root: string, usd: number, cells: Cells = {}): void {
  const tracking = loadTracking(root);
  if (!tracking || !Number.isFinite(usd) || usd === 0) return;
  const merged = roundCells(addCells(tracking.cells, cells));
  writeTracking(root, { ...tracking, usd: tracking.usd + usd, ...(Object.keys(merged).length ? { cells: merged } : {}) });
}

/** The calculated points of the tracked USD, by cell. */
export function trackedPoints(tracking: Tracking): number {
  return calculatedPoints(tracking.usd, tracking.cells);
}

/** The points spent outside the tracked sessions: the reading's movement since tracking started less the tracked USD in calculated points. */
export function unaccountedPoints(tracking: Tracking, reading: StepReading): number {
  return reading.used - tracking.start.used - trackedPoints(tracking);
}

function appendLine(root: string, line: object): void {
  const file = usageLogPath(root);
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, `${JSON.stringify(line)}\n`);
}

/** A reading as the report writes it: its used points and its reset time. */
function readingText(r: StepReading): string {
  return `${r.used} (resets ${r.resets_at ?? "unknown"})`;
}

/** What `storyReport` needs: the story that ended, the run, the reading taken after it, the slots busy then, the time. */
export type StoryReportInput = { story: string; runId: string; reading: StepReading; busy: number; now: Date };

/**
 * The report after story `story` ended: appends a `story` line to the usage log (the USD total since tracking started,
 * the start and current readings, the busy slots; no calculated points) and returns the lines to log: the run's
 * calculated points since tracking started, the two readings, and Unaccounted Points. When Unaccounted Points is below
 * `RESET_BELOW`, the window has been reset: it appends a `reset` line, logs it, and starts tracking again from
 * `reading` with a USD total of 0. With no tracking, it starts tracking and returns that line alone.
 */
export function storyReport(root: string, input: StoryReportInput): { lines: string[] } {
  const { story, runId, reading, busy, now } = input;
  const tracking = loadTracking(root);
  if (!tracking) {
    startTracking(root, reading, now);
    return { lines: [`usage: no run tracking after ${story}; tracking starts from ${readingText(reading)}`] };
  }
  const at = now.toISOString();
  const start = { ...tracking.start, at: tracking.started };
  const base = { story, run_id: runId, usd: tracking.usd, ...(tracking.cells ? { cells: tracking.cells } : {}), start, now: reading, busy };
  appendLine(root, { at, kind: "story", ...base });
  const unaccounted = unaccountedPoints(tracking, reading);
  const lines = [
    `usage after ${story}: ${formatPoints(trackedPoints(tracking))} calculated since ${tracking.started} ($${tracking.usd.toFixed(2)}); ` +
      `reading ${readingText(tracking.start)} then, ${readingText(reading)} now; Unaccounted Points ${unaccounted.toFixed(2)}` +
      (busy > 1 ? ` (${busy} slots busy)` : ""),
  ];
  if (unaccounted < RESET_BELOW) {
    appendLine(root, { at, kind: "reset", ...base });
    startTracking(root, reading, now);
    lines.push(`usage: Unaccounted Points ${unaccounted.toFixed(2)} is below ${RESET_BELOW}: the window was reset; tracking starts again from ${readingText(reading)}`);
  }
  return { lines };
}
