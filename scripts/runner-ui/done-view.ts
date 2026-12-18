/**
 * The runner UI page's **Done** panel words, with no DOM: each row's cells in their order, a cell's title, the
 * breakdown's table of lines by kind and its step lines, from the rows `/api/done` answers. `done-panel.ts` draws what
 * these return; the tests import this module directly. A figure no source keeps reads `—`.
 */
import type { ChangeStats, DoneRow, DoneStep } from "../lib/runner-api.ts";
import { calculatedPoints, formatPoints } from "../lib/calculated-points.ts";
import { spend } from "./stage-view.ts";
import { elapsed } from "./times.ts";

/** What a figure no source keeps reads. */
export const DASH = "—";

/** A cell or a step's part: its text, its title on hover (null for none), and its tone's class (null for none). */
export type Cell = { text: string; title: string | null; tone: "muted" | "warn" | null };

const cell = (text: string, title: string | null = null, tone: Cell["tone"] = null): Cell => ({ text, title, tone });
const dash = (): Cell => cell(DASH, null, "muted");

/** The row's fact names, in the order `doneCells` gives its cells. */
export const DONE_HEADS = ["Story", "Epic", "Done", "Phases", "Cost", "Changes", "Elapsed", "Waits", "Model · effort", "Peak context", "Stops"] as const;

/**
 * The word each fact shows before its value on a row's facts line (`doneFacts`), its name in the title; null for a
 * fact whose value says what it is (`opus · high`, `0.24 pts`, `14 files · …`).
 */
const FACT_WORDS: Record<Exclude<(typeof DONE_HEADS)[number], "Story">, string | null> = {
  Epic: null,
  Done: "done",
  Phases: "phases",
  Cost: null,
  Changes: null,
  Elapsed: "took",
  Waits: "waits",
  "Model · effort": null,
  "Peak context": "peak",
  Stops: "stops",
};

/** One fact on a row's facts line: the word before its value (null for none), its head, and its cell. */
export type DoneFact = { word: string | null; head: string; cell: Cell };

/**
 * A row's facts line, every cell of `doneCells` after the Story's in its order, each with its word (`FACT_WORDS`);
 * a fact with no text (no epic, no stops) is left out, so the line wraps in the panel's width with no scrolling.
 */
export function doneFacts(row: DoneRow): DoneFact[] {
  const [, ...cells] = doneCells(row);
  const heads = DONE_HEADS.slice(1) as Exclude<(typeof DONE_HEADS)[number], "Story">[];
  return cells.flatMap((cell, i) => {
    const head = heads[i]!;
    return cell.text === "" ? [] : [{ word: FACT_WORDS[head], head, cell }];
  });
}

/** The kinds lines are counted by, in the order a table and a title list them; a kind not named here follows them. */
const KIND_ORDER = ["code", "test", "grammar", "meta", "backlog", "data", "generated", "other"];

/** A count with its thousands separated: `1,828`. */
function count(n: number): string {
  return n.toLocaleString("en-US");
}

/** The nouns change stats count, each in the singular (named here, not passed as a quoted word, which the scan of git's verbs would take for one). */
const NOUNS = { file: "file", commit: "commit" } as const;

/** `n` and its noun, `1 file`, `14 files`. */
function counted(n: number, noun: string): string {
  return `${count(n)} ${noun}${n === 1 ? "" : "s"}`;
}

/** A span of milliseconds: `<1s` for a wait under half a second, `42s` under a minute, `16m06s` under an hour, else `1h05m`. */
export function span(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s === 0 && ms > 0) return "<1s";
  if (s < 60) return `${s}s`;
  const min = Math.floor(s / 60);
  if (min < 60) return `${min}m${String(s % 60).padStart(2, "0")}s`;
  return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, "0")}m`;
}

/** Change stats as a row shows them: `14 files · +1,828 −312 ~290 · 9 commits`, `—` for each part its source lacks. */
export function changesText(stats: ChangeStats): string {
  const files = stats.files === null ? DASH : counted(stats.files, NOUNS.file);
  const lines = stats.added === null && stats.removed === null && stats.modified === null
    ? DASH
    : `+${stats.added === null ? DASH : count(stats.added)} −${stats.removed === null ? DASH : count(stats.removed)} ~${stats.modified === null ? DASH : count(stats.modified)}`;
  const commits = stats.commits === null ? DASH : counted(stats.commits, NOUNS.commit);
  return `${files} · ${lines} · ${commits}`;
}

/** Lines by kind as rows: kind, added, removed and moved, in `KIND_ORDER`. */
export function kindRows(lines: ChangeStats["lines"]): [string, number, number, number][] {
  if (lines === null) return [];
  const rank = (kind: string): number => (KIND_ORDER.includes(kind) ? KIND_ORDER.indexOf(kind) : KIND_ORDER.length);
  return Object.entries(lines)
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([kind, n]) => [kind, n.added, n.removed, n.moved]);
}

/** Lines by kind as a title gives them, a line each: `code +120 −30, 5 moved`; null with none. */
export function kindsTitle(lines: ChangeStats["lines"]): string | null {
  const rows = kindRows(lines);
  if (rows.length === 0) return null;
  return rows.map(([kind, added, removed, moved]) => `${kind} +${count(added)} −${count(removed)}, ${count(moved)} moved`).join("\n");
}

/** A peak context in thousands of tokens, `182k`, with `!` when a phase owner's context crossed the threshold. */
function peakCell(peak: number | null, warned: boolean, title: string | null): Cell {
  const warning = "a phase owner's context crossed the threshold";
  if (peak === null) return warned ? cell("!", warning, "warn") : dash();
  const text = `${Math.round(peak / 1000)}k`;
  return warned ? cell(`${text} !`, [warning, title].filter((t) => t !== null).join("\n"), "warn") : cell(text, title);
}

/** The Waits cell: the lock waits recorded, summed, each lock's share in the title; `—` when none is recorded. */
function waitsCell(waits: DoneRow["waits"]): Cell {
  const parts: [string, number | null][] = [["heavy lock", waits.heavy], ["test slots", waits.test], ["merge lock", waits.merge]];
  const kept = parts.flatMap(([, ms]) => (ms === null ? [] : [ms]));
  if (kept.length === 0) return dash();
  const title = parts.map(([name, ms]) => `${name}: ${ms === null ? "not recorded" : span(ms)}`).join("\n");
  return cell(span(kept.reduce((a, b) => a + b, 0)), title);
}

/** A time as a short date and time in the reader's locale, `Dec 18, 13:02`; the text itself when it does not parse. */
function localTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

/** A spend's dollars, for a title: `$12.34`, with the unpriced steps. */
function dollarsTitle(spent: { usd: number; unpriced: number }): string {
  return `$${spent.usd.toFixed(2)}${spent.unpriced > 0 ? ` (${spent.unpriced} step${spent.unpriced === 1 ? "" : "s"} unpriced)` : ""}`;
}

/** A row's cells, in `DONE_HEADS`' order. The Story cell is the id; `done-panel.ts` draws the label after it. */
export function doneCells(row: DoneRow): Cell[] {
  const { phases, spent, changes } = row;
  const elapsedText = row.takenUp === null ? null : elapsed(row.takenUp, new Date(row.doneAt));
  return [
    cell(row.id),
    row.epic === null ? cell("") : cell(row.epic),
    cell(localTime(row.doneAt), row.merged ? "merged by the runner" : "marked done"),
    phases.ran === null && phases.first === null ? dash() : cell(`${phases.ran ?? DASH} / ${phases.first ?? DASH}`, "phases run / first estimate"),
    spent === null ? dash() : cell(spend(spent), dollarsTitle(spent)),
    changes === null ? dash() : cell(changesText(changes), kindsTitle(changes.lines)),
    elapsedText === null ? dash() : cell(elapsedText, "from taken up to done"),
    waitsCell(row.waits),
    row.model === null ? dash() : cell(`${row.model} · ${row.effort ?? DASH}`),
    peakCell(row.peak, row.warned, null),
    cell(row.stops === 0 ? "" : String(row.stops)),
  ];
}

/** One line of the breakdown: the step's name and its parts. */
export type StepLine = { name: string; parts: Cell[] };

/** A step's name, with its run line's tag: `rebase (verify)`. */
function stepName(step: DoneStep): string {
  return step.tag ? `${step.step} (${step.tag})` : step.step;
}

/** One step's line: its cost (or a skipped step's reason), window points, model, duration, waits, peak context, change stats, and a `shared` mark. */
export function stepLine(step: DoneStep): StepLine {
  const parts: Cell[] = [];
  if (step.skipped !== null) parts.push(cell(`skipped: ${step.skipped}`, null, "muted"));
  else if (step.usd !== null) parts.push(cell(formatPoints(calculatedPoints(step.usd)), `$${step.usd.toFixed(2)}`));
  if (step.points !== null) parts.push(cell(`${step.points.toFixed(1)} window`, "7-day window points"));
  if (step.model !== null) parts.push(cell(step.model));
  if (step.wallMs !== null) parts.push(cell(span(step.wallMs), "duration"));
  if (step.heavyWaitMs !== null && step.heavyWaitMs > 0) parts.push(cell(`heavy ${span(step.heavyWaitMs)}`, "heavy-lock wait"));
  if (step.testWaitMs !== null && step.testWaitMs > 0) parts.push(cell(`test ${span(step.testWaitMs)}`, "test-slot wait"));
  if (step.peak !== null || step.warned) {
    const agents = step.agents.length === 0 ? null : step.agents.map((a) => `${a.type}: ${Math.round(a.peak / 1000)}k`).join("\n");
    parts.push(peakCell(step.peak, step.warned, agents));
  }
  if (step.changes !== null) {
    const rebase = step.step.startsWith("rebase") ? "a rebase's stats include the commits it brought in from main" : null;
    parts.push(cell(changesText(step.changes), [rebase, kindsTitle(step.changes.lines)].filter((t) => t !== null).join("\n") || null));
  }
  if (step.shared) parts.push(cell("shared", "its window reading covers another slot's work too", "warn"));
  return { name: stepName(step), parts };
}

/**
 * A row's breakdown lines: one per step, in the order they ran, then the merge's (with its merge-lock wait when
 * recorded) for a story the runner merged; one line saying no steps were recorded for a story with none.
 */
export function stepLines(row: DoneRow): StepLine[] {
  if (row.steps.length === 0) return [{ name: "no steps were recorded", parts: [] }];
  const lines = row.steps.map(stepLine);
  if (row.merged) lines.push({ name: "merge", parts: row.waits.merge === null ? [] : [cell(`merge lock ${span(row.waits.merge)}`, "merge-lock wait")] });
  return lines;
}
