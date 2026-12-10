// `token-report --unit-sizes`: every unit of every story run the main checkout's `tmp/state/full-runs.jsonl` records
// with a phase start commit, its size as the plan stood then (`phaseUnitShapes`), and what it cost to finish: how many
// workers the phase's conductors launched for it and the largest context any of them reached. A unit with more than
// one worker needed a continuation. The view gathers the data a size threshold for a unit would be judged on; it
// warns on nothing.
import path from "node:path";

import { lineStory, phaseLabel, readRunLines } from "./full-runs-line.ts";
import { analyse, type Transcript } from "./token-report-parse.ts";
import { kTokens, phaseStarts, phaseUnitShapes, type UnitShape } from "./token-report-unit-shape.ts";
import { resolveStory, storyTranscripts, type StoryRun } from "./token-report-story.ts";

/** One unit's size at its phase's start and its workers. */
export type UnitRow = UnitShape & { story: string; phase: string; workers: number; peakCtx: number };

/** A launched worker as this view reads it: the conductor session that launched it, its parent, description and peak context. */
export type Launched = Pick<Transcript, "session" | "parent" | "desc"> & { ctxMax: number };

/** Whether a worker's description names unit `id` as a whole token (`X2`, `X2-B`, `Unit X2`, never `X21`). */
export const namesUnit = (desc: string, id: string): boolean => new RegExp(`(?<![A-Za-z0-9])${id}(?![A-Za-z0-9])`).test(desc);

/** The workers the phase's sessions launched themselves (no worker's own subagent) whose description names unit `id`. */
export function unitWorkers(launched: readonly Launched[], sessions: ReadonlySet<string>, id: string): { workers: number; peakCtx: number } {
  const mine = launched.filter((t) => sessions.has(t.session) && t.parent === null && namesUnit(t.desc, id));
  return { workers: mine.length, peakCtx: Math.max(0, ...mine.map((t) => t.ctxMax)) };
}

/** A story's rows: each phase's units, from its first run, with the workers of all its runs (a rest included). */
export function storyUnitRows(run: StoryRun, root: string, launched: readonly Launched[]): UnitRow[] {
  return phaseStarts(run).flatMap((start) => {
    const phase = phaseLabel(start.phase) ?? "P?";
    const shapes = phaseUnitShapes(root, phase, start.head_start!, start.proposal);
    if (typeof shapes === "string") return [];
    const sessions = new Set(run.fullRuns.filter((l) => phaseLabel(l.phase) === phase).map((l) => l.session));
    return shapes.map((shape) => ({ ...shape, story: run.id, phase, ...unitWorkers(launched, sessions, shape.id) }));
  });
}

/** Every story's rows, and a line per story that could not be read. */
export function allUnitRows(mainRoot: string): { rows: UnitRow[]; skipped: string[] } {
  const ids = [...new Set(phaseStarts({ fullRuns: readRunLines(path.join(mainRoot, "tmp", "state", "full-runs.jsonl")) }).map(lineStory))];
  const rows: UnitRow[] = [];
  const skipped: string[] = [];
  for (const id of ids) {
    let run: StoryRun;
    try {
      run = resolveStory(mainRoot, id);
    } catch (error) {
      skipped.push(`${id}: ${(error as Error).message.split("\n")[0]}`);
      continue;
    }
    const conductors = new Set(run.fullRuns.filter((l) => phaseLabel(l.phase)).map((l) => l.session));
    const launched = storyTranscripts(run)
      .filter((t) => t.sub && t.parent === null && conductors.has(t.session))
      .map((t) => ({ session: t.session, parent: t.parent, desc: t.desc, ctxMax: analyse(t).ctxMax }));
    rows.push(...storyUnitRows(run, mainRoot, launched));
  }
  return { rows, skipped };
}

/** The upper bounds, in tokens, of the size buckets of the summary; the last bucket has none. */
const TOKEN_BUCKETS = [10_000, 25_000, 50_000, 100_000];
const FILE_BUCKETS = [3, 6, 8, 12];

function bucketLines(rows: readonly UnitRow[], label: string, value: (r: UnitRow) => number, bounds: readonly number[], unit: (n: number) => string): string[] {
  const edges = [0, ...bounds];
  return edges.map((low, i) => {
    const high = bounds[i];
    const inIt = rows.filter((r) => value(r) >= low && (high === undefined || value(r) < high));
    const continued = inIt.filter((r) => r.workers > 1).length;
    const big = inIt.filter((r) => r.peakCtx >= 150_000).length;
    const range = high === undefined ? `${unit(low)}+` : `${unit(low)}–${unit(high)}`;
    return `  ${label} ${range.padEnd(12)} units ${String(inIt.length).padStart(3)}  continued ${String(continued).padStart(3)}  peak context 150k+ ${String(big).padStart(3)}`;
  });
}

/** The view: one row per unit, then the units with a worker found, bucketed by May edit tokens and by files. */
export function unitSizeLines({ rows, skipped }: { rows: readonly UnitRow[]; skipped: readonly string[] }): string[] {
  const head = "story | phase | unit | items | files | May edit tokens | new | folders | workers | peak context";
  const body = rows.map((r) =>
    [r.story, r.phase, `${r.id}${r.tail ? " (tail)" : ""}`, r.size.items, r.size.files, r.edit.tokens, r.edit.added, r.edit.dirs, r.workers, r.peakCtx].join(" | "),
  );
  const seen = rows.filter((r) => r.workers > 0);
  return [
    `## Unit sizes: ${rows.length} units of ${new Set(rows.map((r) => r.story)).size} stories, ${seen.length} with a worker found`,
    head,
    ...body,
    "",
    `## Units with a worker found, by size at the phase's start: units, continued (more than one worker), peak context 150k+`,
    ...bucketLines(seen, "May edit", (r) => r.edit.tokens, TOKEN_BUCKETS, (n) => kTokens(n).slice(1)),
    ...bucketLines(seen, "files   ", (r) => r.size.files, FILE_BUCKETS, String),
    ...(skipped.length ? ["", `## Stories not read (${skipped.length})`, ...skipped.map((s) => `  ${s}`)] : []),
  ];
}
