// The runner's step facts on a story's session lines: once a step's `after` reading is taken, `annotateStep` writes
// the step's name, the run id, the step's usage and how many other sessions ran beside each line, onto each line the
// story's sessions wrote in the step's checkout during the step.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { parseRunLine, readRunLines, type RunLine, type UsageReading } from "./full-runs-line.ts";
import { concurrent, stepUsage } from "./run-line-join.ts";
import { readingWindows, type Reading } from "./run-queue-procs.ts";
import { history, type Reading as HistoryReading } from "./usage-window-deltas.ts";
import { lineMissingPrices, type MissingPrice } from "./missing-prices.ts";

/** The checkout `cwd`'s session records. */
const runsFile = (cwd: string): string => join(cwd, "tmp", "state", "full-runs.jsonl");

/** A probe reading as the usage history holds it, for `stepUsage`; null stays null. */
function asHistory(r: Reading | null): HistoryReading | null {
  if (!r) return null;
  const w: UsageReading = readingWindows(r);
  return { captured_at: 0, source: "probe", session_id: null, rate_limits: { five_hour: w.five_hour ?? undefined, seven_day: w.seven_day ?? undefined } };
}

export type AnnotateStep = {
  /** The step's checkout, whose `tmp/state/full-runs.jsonl` is rewritten. */
  cwd: string;
  /** The story's id: lines whose `proposal` is `<id>.md` or `opt-<id>.md` are the story's. */
  id: string;
  /** The runner's step name (`planning`, `phase P1`, `retro` …). */
  step: string;
  /** When the step began: a line that started before it belongs to an earlier step. */
  since: Date;
  before: Reading | null;
  after: Reading | null;
  /** `<id>@<takenUp>`. */
  runId: string;
  /** The checkouts of the other stories under way, whose sessions may run beside this step's. */
  otherCwds: string[];
  /** The main checkout, whose session records and usage history are read too. */
  mainRoot: string;
  /** Now, for a line with no `end` yet; default the clock's. */
  now?: Date;
};

/**
 * What the price tables lack for the models of story `id`'s lines in `cwd`'s session records that started at or after
 * `since`, each seen at `<id> <step>` (`missing-prices.ts`); empty with no records.
 */
export function stepMissingPrices(cwd: string, id: string, step: string, since: Date): MissingPrice[] {
  const file = runsFile(cwd);
  if (!existsSync(file)) return [];
  const names = new Set([`${id}.md`, `opt-${id}.md`]);
  const mine = readRunLines(file).filter((l) => names.has(l.proposal) && typeof l.start === "string" && Date.parse(l.start) >= since.getTime());
  return mine.flatMap((l) => lineMissingPrices(l, `${id} ${step}`));
}

/**
 * Merges the step's fields into each of the story's lines in `cwd`'s session records that started at or after
 * `since`: `step`, `run_id`, `stepUsage`'s `usage` and `points_5h`, the `before` reading's windows as `usage_start`
 * (in `usage`'s shape), `concurrent` (the other sessions of every checkout's records and of the main checkout's
 * statusline readings that ran during the line, the story's own sessions aside) with `exclusive`. Each line keeps
 * its other fields; a line that is not JSON stays as it is. Returns the number of lines annotated; the file is not written when none is.
 */
export function annotateStep(o: AnnotateStep): number {
  const file = runsFile(o.cwd);
  if (!existsSync(file)) return 0;
  const names = new Set([`${o.id}.md`, `opt-${o.id}.md`]);
  const since = o.since.getTime();
  const now = (o.now ?? new Date()).getTime();
  const mine = (l: Pick<RunLine, "proposal" | "start">): boolean => names.has(l.proposal) && typeof l.start === "string" && Date.parse(l.start) >= since;
  const files = [...new Set([file, ...o.otherCwds.map(runsFile), runsFile(o.mainRoot)])];
  const others = files.flatMap((f) => readRunLines(f)).filter((l): l is RunLine & { start: string } => typeof l.start === "string");
  const runSessions = new Set(others.filter((l) => names.has(l.proposal)).map((l) => l.session));
  const readings = history(join(o.mainRoot, "tmp", "state", "rate-limits.jsonl"));
  const { usage, points_5h } = stepUsage(asHistory(o.before), asHistory(o.after));
  const usage_start = stepUsage(null, asHistory(o.before)).usage;
  let count = 0;
  const out = readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      const line = parseRunLine(l);
      if (!line || !mine(line)) return l;
      const span = { session: line.session, start: line.start!, end: line.end ?? new Date(now).toISOString() };
      const n = concurrent(span, others, readings, runSessions, now);
      count++;
      return JSON.stringify({ ...line, step: o.step, run_id: o.runId, usage, usage_start, points_5h, concurrent: n, exclusive: n === 0 });
    });
  if (count > 0) writeFileSync(file, `${out.join("\n")}\n`);
  return count;
}
