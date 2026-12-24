/**
 * The runner UI's **Done** panel (`/api/done`, docs/meta/procedures/runner-ui.md#the-runner-ui): the stories most recently
 * done, newest first, each a row of what the run records keep, with its steps. It reads the backlog's store (each
 * story's last `done` or `marked-done` event, its record), the run lines of `tmp/state/full-runs.jsonl` (the checkout's, or
 * the `runsRoot` the server passes: the main checkout's) and each story's file, and nothing else: no git and no other process. `doneRow`, `doneSteps` and `lastDone` take plain
 * values, so a test calls them without a store.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { parseStoryFile } from "./backlog-files.ts";
import type { SizeChange, StoryRecord } from "./backlog-record.ts";
import { firstEstimate, phasesRan } from "./backlog-sizes.ts";
import type { MergeChanges } from "./backlog-schemas.ts";
import { type StoreEvent, storeFor } from "./backlog-store-for.ts";
import type { Checkout } from "./checkouts.ts";
import { lineRole, lineStory, lineTransport, readRunLines, type RunLine } from "./full-runs-line.ts";
import { storyFile, storyId } from "./plan-paths.ts";
import type { Done } from "./run-queue-life.ts";
import { costTotal, stepCells } from "./run-queue-state.ts";
import { UNRECORDED_MODEL } from "./models/names.ts";
import { lineCells } from "./calculated-points.ts";
import type { ChangeStats, DoneRow, DoneStep } from "./runner-api.ts";
import { stepPoints } from "./step-readings.ts";

/** How many stories the panel lists. */
export const DONE_LIMIT = 20;

/** A `spent` entry as a done record keeps it. */
type Spent = NonNullable<Done["spent"]>[number];

/** When a story was last set done, and whether by the runner's merge (`done`) or by hand (`marked-done`). */
export type DoneAt = { at: string; seq: number; merged: boolean };

/** What a story's file gives a row: its epic, model, effort, size, and whether it is a refill story (`standing`). */
export type DoneFile = { epic: string | null; model: string | null; effort: string | null; size: number | null; standing: boolean };

/** Everything one row is built from, as plain values. */
export type DoneFacts = {
  id: string;
  done: DoneAt;
  life: Done;
  sizes: readonly SizeChange[];
  /** Whether the store shows a cloud run of the story: its record's `cloud`, or a `cloud-fired` event. */
  cloud: boolean;
  /** Whether its record holds a session build's claim. */
  sessionBuild: boolean;
  /** Its file's facts; null when its file is gone. */
  file: DoneFile | null;
  /** Its run lines, in the order the file holds them. */
  lines: readonly RunLine[];
};

/**
 * Each story's last `done` or `marked-done` event, by story id, from the store's events in `seq` order; a story with
 * neither (one done before the store began) has none.
 */
export function lastDone(events: readonly StoreEvent[]): Map<string, DoneAt> {
  const found = new Map<string, DoneAt>();
  for (const event of events) {
    if (event.subject.kind !== "story") continue;
    const kind = (event.command as { kind?: unknown }).kind;
    if (kind !== "done" && kind !== "marked-done") continue;
    found.set(event.subject.id, { at: event.at, seq: event.seq, merged: kind === "done" });
  }
  return found;
}

/** The ids of the stories with a cloud run, by their `cloud-fired` events. */
function firedIds(events: readonly StoreEvent[]): Set<string> {
  const ids = new Set<string>();
  for (const event of events) if (event.subject.kind === "story" && (event.command as { kind?: unknown }).kind === "cloud-fired") ids.add(event.subject.id);
  return ids;
}

/** The `limit` most recent of `done`, newest first: by time, then by `seq`. */
export function newestDone(done: ReadonlyMap<string, DoneAt>, limit = DONE_LIMIT): [string, DoneAt][] {
  return [...done].sort(([, a], [, b]) => b.at.localeCompare(a.at) || b.seq - a.seq).slice(0, limit);
}

/** A merge's recorded `changes` as change stats. */
function mergeStats(changes: MergeChanges): ChangeStats {
  return { files: changes.files_changed, added: changes.lines_added, removed: changes.lines_removed, modified: changes.lines_modified, commits: changes.commits, lines: kindCounts(changes.lines) };
}

/** Lines by kind, only the three counts each kind shows. */
function kindCounts(lines: Record<string, { added: number; removed: number; moved: number }>): Record<string, { added: number; removed: number; moved: number }> {
  return Object.fromEntries(Object.entries(lines).map(([kind, { added, removed, moved }]) => [kind, { added, removed, moved }]));
}

/** A run line's change stats; null when it keeps none of them. */
function lineStats(line: RunLine): ChangeStats | null {
  const stats: ChangeStats = {
    files: line.files_changed ?? null,
    added: line.lines_added ?? null,
    removed: line.lines_removed ?? null,
    modified: line.lines_modified ?? null,
    commits: line.commits ?? null,
    lines: line.lines ? kindCounts(line.lines) : null,
  };
  return Object.values(stats).every((v) => v === null) ? null : stats;
}

/** A line's step: its `step`, else its role (an old line's). */
function lineStep(line: RunLine): string {
  return typeof line.step === "string" && line.step ? line.step : lineRole(line);
}

/** A step's dollars by cell: its entry's when it has dollars (`stepCells`), else its run line's (`lineCells`); null with neither. */
function lineOrEntryCells(entry: Spent | null, line: RunLine | null): Record<string, number> | null {
  if (typeof entry?.usd === "number") return stepCells(entry);
  if (line && typeof line.cost_usd === "number") return lineCells(line.cost_usd, line.models, lineTransport(line), line.owner_model ?? UNRECORDED_MODEL);
  return null;
}

/** Step `step` from its `spent` entry, its run line, or both. */
function stepOf(step: string, entry: Spent | null, line: RunLine | null): DoneStep {
  const agents = (line?.agents ?? []).flatMap((a) => (typeof a.peak_context === "number" ? [{ type: a.type, peak: a.peak_context }] : []));
  return {
    step,
    tag: line?.tag ?? null,
    usd: entry?.usd ?? line?.cost_usd ?? null,
    cells: lineOrEntryCells(entry, line),
    points: entry ? stepPoints(entry) : null,
    model: entry?.model ?? line?.owner_model ?? null,
    wallMs: line?.wall_ms ?? null,
    heavyWaitMs: line?.heavy_wait_ms ?? null,
    testWaitMs: line?.test_wait_ms ?? null,
    heavyHeldMs: line?.heavy_held_ms ?? null,
    sharedHeldMs: line?.shared_held_ms ?? null,
    peak: line?.peak_context ?? null,
    warned: line?.context_warned === true,
    agents,
    changes: line ? lineStats(line) : null,
    shared: entry?.shared === true,
    skipped: entry?.skipped ?? null,
  };
}

/** A line's start in ms, or null with none that parses. */
function startMs(line: RunLine): number | null {
  const ms = line.start === undefined ? NaN : Date.parse(line.start);
  return Number.isNaN(ms) ? null : ms;
}

/**
 * A story's steps in the order they ran: each `spent` entry matched to its run line by step and order (the second
 * `phase 1` entry to the second `phase 1` line, by start), and each line no entry matched (a rest phase's second
 * session, a run merger's `verify`) a step of its own. An entry keeps its place among the entries; a line goes by its
 * start, after the steps that started no later.
 */
export function doneSteps(spent: readonly Spent[], lines: readonly RunLine[]): DoneStep[] {
  const byStart = lines.map((line, i) => ({ line, i, ms: startMs(line) })).sort((a, b) => (a.ms ?? Infinity) - (b.ms ?? Infinity) || a.i - b.i);
  const queues = new Map<string, RunLine[]>();
  for (const { line } of byStart) {
    const step = lineStep(line);
    const queue = queues.get(step) ?? [];
    queue.push(line);
    queues.set(step, queue);
  }
  const used = new Set<RunLine>();
  // Each step with the time it sorts by: its line's start, else the step before it's, so an entry keeps its place.
  const timed: { ms: number; step: DoneStep }[] = [];
  let last = -Infinity;
  for (const entry of spent) {
    const line = queues.get(entry.step)?.shift() ?? null;
    if (line) used.add(line);
    last = (line ? startMs(line) : null) ?? last;
    timed.push({ ms: last, step: stepOf(entry.step, entry, line) });
  }
  for (const { line, ms } of byStart) {
    if (used.has(line)) continue;
    const at = ms ?? Infinity;
    const index = timed.findIndex((t) => t.ms > at);
    timed.splice(index === -1 ? timed.length : index, 0, { ms: at, step: stepOf(lineStep(line), null, line) });
  }
  return timed.map((t) => t.step);
}

/** The sum of the lines' `key`, null when none keeps it. */
function sumOf(lines: readonly RunLine[], key: "heavy_wait_ms" | "test_wait_ms" | "heavy_held_ms" | "shared_held_ms"): number | null {
  const kept = lines.flatMap((line) => (typeof line[key] === "number" ? [line[key]] : []));
  return kept.length === 0 ? null : kept.reduce((a, b) => a + b, 0);
}

/** One row of the panel, from its facts. */
export function doneRow(facts: DoneFacts): DoneRow {
  const { life, file, lines } = facts;
  const spent = life.spent ?? [];
  const peaks = lines.flatMap((line) => (typeof line.peak_context === "number" ? [line.peak_context] : []));
  const label = file?.standing ? "refill" : facts.cloud ? "cloud" : facts.sessionBuild || spent.some((s) => s.sessionBuild) ? "session" : null;
  return {
    id: facts.id,
    label,
    epic: file?.epic ? file.epic.replace(/\.md$/, "") : null,
    doneAt: facts.done.at,
    merged: facts.done.merged,
    phases: { ran: phasesRan({ costs: life.costs, phases: life.phases }), first: file ? firstEstimate(file.size, facts.sizes) : null },
    spent: spent.length === 0 ? null : costTotal(spent),
    changes: life.changes ? mergeStats(life.changes) : null,
    takenUp: life.takenUp ?? null,
    waits: { heavy: sumOf(lines, "heavy_wait_ms"), test: sumOf(lines, "test_wait_ms"), merge: life.mergeWaitMs ?? null },
    held: { heavy: sumOf(lines, "heavy_held_ms"), shared: sumOf(lines, "shared_held_ms") },
    model: file ? (file.model ?? UNRECORDED_MODEL) : null,
    effort: file?.effort ?? null,
    peak: peaks.length === 0 ? null : Math.max(...peaks),
    warned: lines.some((line) => lineRole(line) === "phase" && line.context_warned === true),
    stops: life.stops ?? 0,
    steps: doneSteps(spent, lines),
  };
}

/** The run lines last read, kept while the file's size stands (`linesBy`). */
let kept: { file: string; size: number; byStory: Map<string, RunLine[]> } | null = null;

/** The run lines of `file` by story, read again only when its size has changed since the last read. */
function linesBy(file: string): Map<string, RunLine[]> {
  const size = existsSync(file) ? statSync(file).size : -1;
  if (kept && kept.file === file && kept.size === size) return kept.byStory;
  const byStory = new Map<string, RunLine[]>();
  for (const line of readRunLines(file)) {
    const id = lineStory(line);
    const list = byStory.get(id) ?? [];
    list.push(line);
    byStory.set(id, list);
  }
  kept = { file, size, byStory };
  return byStory;
}

/** Story `id`'s file facts, from its file; null when it has none. */
function fileFacts(root: Checkout, id: string): DoneFile | null {
  const path = storyFile(root, id);
  // fallback: optional data: a done story whose file is gone shows `—` for what its file gives
  if (!existsSync(path)) return null;
  const parsed = parseStoryFile(storyId(id), readFileSync(path, "utf8"), true).file;
  return { epic: parsed.epic, model: parsed.model ?? null, effort: parsed.effort ?? null, size: parsed.size, standing: parsed.standing !== undefined };
}

/** The panel's rows for the checkout at `root`: its `DONE_LIMIT` done stories most recently done, newest first. The run lines come from `runsRoot`'s `tmp/state/full-runs.jsonl` (default `root`'s: a server in a worktree passes the main checkout's). */
export function doneRows(root: Checkout, runsRoot: string = root): DoneRow[] {
  const store = storeFor(root);
  const events = store.events();
  const fired = firedIds(events);
  const byStory = linesBy(join(runsRoot, "tmp", "state", "full-runs.jsonl"));
  // A story set done and then reopened has a `done` event but is not done: only a done record is listed.
  const records = new Map<string, StoryRecord & { life: Done }>();
  const done = new Map<string, DoneAt>();
  for (const [id, at] of lastDone(events)) {
    const record = store.story(storyId(id));
    if (record?.life.status !== "done") continue;
    records.set(id, { ...record, life: record.life });
    done.set(id, at);
  }
  return newestDone(done).map(([id, at]) => {
    const record = records.get(id)!;
    return doneRow({ id, done: at, life: record.life, sizes: record.sizes ?? [], cloud: record.cloud !== undefined || fired.has(id), sessionBuild: record.sessionBuild !== undefined, file: fileFacts(root, id), lines: byStory.get(id) ?? [] });
  });
}
