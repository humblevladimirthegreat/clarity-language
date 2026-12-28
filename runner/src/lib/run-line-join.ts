// Pure joins of a run log line with the data read beside it: the usage windows of a step's before/after readings,
// how many other sessions ran during a line's span, and how long the run's checkouts waited on the heavy lock and for
// a test slot in it. The callers read the files (`history`, `readHeavyRuns`, `readTestRuns`); nothing here touches the disk.
import type { HeavyRun } from "./token-report-story.ts";
import { type Reading, type Window, windowPoints } from "./usage-window-deltas.ts";

/** A window as a log line records it: its used percentage and reset time, or null when the reading lacks it. */
export type WindowCopy = { used_percentage: number; resets_at: number } | null;

/** A step's usage: each window of its after reading (null without one), and the points each window rose. */
export type StepUsage = {
  usage: { five_hour: WindowCopy; seven_day: WindowCopy };
  points_7d: number | null;
  points_5h: number | null;
};

/** `w` copied as `{ used_percentage, resets_at }`, or null when it is missing. */
const copy = (w: Window | null | undefined): WindowCopy => (w ? { used_percentage: w.used_percentage, resets_at: w.resets_at } : null);

/** The usage of a step read `before` and `after` it: the after reading's windows, and the points from `windowPoints`. */
export function stepUsage(before: Reading | null, after: Reading | null): StepUsage {
  const a = after?.rate_limits;
  const b = before?.rate_limits;
  return {
    usage: { five_hour: copy(a?.five_hour), seven_day: copy(a?.seven_day) },
    points_7d: windowPoints(b?.seven_day, a?.seven_day),
    points_5h: windowPoints(b?.five_hour, a?.five_hour),
  };
}

/** A log line's session and span (ISO times); a line with no `end` is still running. */
export type SessionSpan = { session: string; start: string; end?: string | undefined };

/**
 * The number of distinct other sessions active at some moment of `line`'s span: the sessions of `others` whose span
 * overlaps it (one with no `end` runs to `now`; one that only touches an end does not count), and the sessions of the
 * statusline `readings` captured inside the span that are not in `runSessions`. A session counts once.
 */
export function concurrent(line: { session: string; start: string; end: string }, others: SessionSpan[], readings: Reading[], runSessions: Set<string>, now = Date.now()): number {
  const start = Date.parse(line.start);
  const end = Date.parse(line.end);
  const seen = new Set<string>();
  for (const o of others) {
    if (o.session === line.session) continue;
    const oEnd = o.end === undefined ? now : Date.parse(o.end);
    if (Date.parse(o.start) < end && oEnd > start) seen.add(o.session);
  }
  for (const r of readings) {
    if (r.source !== "statusline" || !r.session_id || r.session_id === line.session || runSessions.has(r.session_id)) continue;
    const at = r.captured_at * 1000;
    if (at >= start && at <= end) seen.add(r.session_id);
  }
  return seen.size;
}

/** Whether a heavy-lock row's `checkout` is `run` or one of its unit worktrees (`tmp/worktrees/<id>.<unit>`). */
const ofRun = (checkout: string, run: string): boolean => {
  if (checkout === run) return true;
  const id = run.split(/[\\/]/).at(-1) ?? "";
  const parts = checkout.split(/[\\/]/);
  const name = parts.at(-1) ?? "";
  const parent = parts.slice(-3, -1).join("/");
  return (parent === ".claude/worktrees" && name === id) || (parent === "tmp/worktrees" && name.startsWith(`${id}.`));
};

/**
 * The milliseconds `checkout` (a run worktree) and its unit worktrees waited on the heavy lock for the heavy runs asked
 * for inside `span`; undefined when `runs` is empty (no heavy-run log to read). Test runs (`kind: "test"`) do not count.
 */
export function heavyWaitMs(span: { start: string; end: string }, checkout: string, runs: HeavyRun[]): number | undefined {
  return waitMs(span, checkout, runs, undefined);
}

/**
 * The milliseconds `checkout` (a run worktree) and its unit worktrees waited for a test slot, measured as heavyWaitMs
 * measures the heavy lock's wait, over the test runs (`kind: "test"`, readTestRuns) asked for inside `span`; undefined
 * when `runs` is empty (no test run in the log to read).
 */
export function testWaitMs(span: { start: string; end: string }, checkout: string, runs: HeavyRun[]): number | undefined {
  return waitMs(span, checkout, runs, "test");
}

/**
 * The milliseconds `checkout` (a run worktree) and its unit worktrees held the heavy lock exclusive (`ranMs`) in the
 * heavy runs asked for inside `span`; undefined when `runs` is empty, as heavyWaitMs.
 */
export function heavyHeldMs(span: { start: string; end: string }, checkout: string, runs: HeavyRun[]): number | undefined {
  return sumMs(span, checkout, runs, undefined, "ranMs");
}

/**
 * The milliseconds `checkout` (a run worktree) and its unit worktrees held their checkout's lock shared, summed over
 * the shared holds (`kind: "shared"`, readSharedRuns, a scoped check each) asked for inside `span`, so two side by side
 * both count; undefined when `runs` is empty (no shared hold in the log to read).
 */
export function sharedHeldMs(span: { start: string; end: string }, checkout: string, runs: HeavyRun[]): number | undefined {
  return sumMs(span, checkout, runs, "shared", "ranMs");
}

/** The `waitedMs` summed over the rows of `runs` of `kind` that `checkout` or a unit of it asked for inside `span`; undefined when `runs` is empty. */
function waitMs(span: { start: string; end: string }, checkout: string, runs: HeavyRun[], kind: HeavyRun["kind"]): number | undefined {
  return sumMs(span, checkout, runs, kind, "waitedMs");
}

/** `field` summed over the rows of `runs` of `kind` that `checkout` or a unit of it asked for inside `span`; undefined when `runs` is empty. */
function sumMs(span: { start: string; end: string }, checkout: string, runs: HeavyRun[], kind: HeavyRun["kind"], field: "waitedMs" | "ranMs"): number | undefined {
  if (!runs.length) return undefined;
  const start = Date.parse(span.start);
  const end = Date.parse(span.end);
  let total = 0;
  for (const r of runs) {
    const asked = Date.parse(r.asked);
    const ms = r[field];
    if (r.kind === kind && asked >= start && asked <= end && ofRun(r.checkout, checkout) && typeof ms === "number") total += ms;
  }
  return total;
}
