// The compact view `token-report --story <id> --retro` prints for the retro: Steps, Phases, Machine stops (when there is one), the long gaps, the costliest
// transcripts and their costliest calls, Flags, Recurring shapes, Hook fires, Procedure misses, File closure, Shared reads, Cluster growth, the phase reports'
// Outcome, Inefficient and Same fix again lines, and the epic's stories that skipped their retro since its last one. Each capped section keeps its
// costliest rows and says how many it left out. It imports run-queue-state.ts, which plain node cannot load:
// token-report.mjs registers tsx's loader before it imports this module.
import fs from "node:fs";
import path from "node:path";

import { PHASE_OWNER, phaseLabel } from "./full-runs-line.ts";
import type { LoadSample } from "./machine-load.ts";
import { machineStops } from "./machine-stops.ts";
import { LAST_HEADING } from "./retro-view-end.ts";
import { reportInefficient, reportOutcome, reportSameFix } from "./run-queue-state.ts";
import type { ProcedurePage } from "./procedure-sections.ts";
import { closureLines, runClosurePhases, sharedReadLines } from "./token-report-closure.ts";
import { clusterGrowthLines, gitTextAt, sessionCommits, storyGrowthSessions } from "./token-report-clusters.ts";
import { transcriptMisses } from "./token-report-misses.ts";
import type { Analysis, HookFire } from "./token-report-parse.ts";
import { callLines, flagLines, gapLines, hookLines, shapeLines, sum } from "./token-report-sections.ts";
import { phaseLines, resolveStory, sessionGapLines, sessionSpan, stepLines, storyAnalyses, type HeavyRun, type StoryAnalysis, type StoryRun } from "./token-report-story.ts";
import type { Reading } from "./usage-window-deltas.ts";
import type { Checkout } from "./checkouts.ts";
import type { GitRun } from "./git-run.ts";

/** Each section's cap: rows kept, the costliest first. */
export const RETRO_CAPS = { gapMinutes: 2, gaps: 30, transcripts: 5, calls: 10, flags: 40, shapes: 15, hooks: 20, misses: 20 } as const;

/** The line a capped section ends with when it left rows out. */
export const leftOut = (n: number): string => `  … ${n} more left out`;

/** The `cap` rows of `rows` that rank highest, in their own order, and how many were left out. */
export function keepCostliest<T>(rows: T[], cap: number, rank: (row: T) => number): { kept: T[]; left: number } {
  if (rows.length <= cap) return { kept: rows, left: 0 };
  const keep = new Set([...rows].sort((a, b) => rank(b) - rank(a)).slice(0, cap));
  return { kept: rows.filter((r) => keep.has(r)), left: rows.length - cap };
}

/** The *Machine stops* section: each stop of the machine or the runner (`machineStops`) during the story's sessions, with the phases it fell in; [] when there is none. */
export function machineStopLines(run: StoryRun, analyses: StoryAnalysis[], samples: LoadSample[]): string[] {
  const spans = run.sessions.flatMap((s) => {
    const { start, end } = sessionSpan(s, analyses);
    return start !== null && end !== null ? [{ s, start, end }] : [];
  });
  const stops = machineStops(samples, Math.min(...spans.map((x) => x.start)), Math.max(...spans.map((x) => x.end)));
  const rows = stops.map(({ from, to }) => {
    const phases = [...new Set(spans.flatMap(({ s, start, end }) => (s.role === PHASE_OWNER && start < to && end > from ? (phaseLabel(s.phase) ?? []) : [])))];
    const at = new Date(from).toISOString().slice(0, 16).replace("T", " ");
    const where = phases.length ? `inside phase ${phases.join(", ")}: the machine or the runner stopped; the phase's minutes and lock waits include it` : "inside no phase: the machine or the runner stopped";
    return `  no load sample for ${((to - from) / 60_000).toFixed(1)} min from ${at}, ${where}`;
  });
  return rows.length ? ["\n## Machine stops", ...rows] : [];
}

/** The gaps over `RETRO_CAPS.gapMinutes` minutes, the `cap` longest. */
export function retroGapLines(all: Analysis[], cap: number = RETRO_CAPS.gaps): string[] {
  const minutes = RETRO_CAPS.gapMinutes;
  const rows = all.flatMap((x) => x.gaps.filter((g) => g.ms > minutes * 60_000).map((g) => ({ x, g })));
  const { kept, left } = keepCostliest(rows, cap, (r) => r.g.ms);
  const pruned = all.map((x) => ({ ...x, gaps: kept.filter((r) => r.x === x).map((r) => r.g) }));
  return [...gapLines(pruned, minutes), ...(left ? [leftOut(left)] : [])];
}

/** The `transcripts` costliest transcripts, each with its `calls` costliest tool calls, in `--calls` row format. */
export function retroCallLines(all: Analysis[], root: string, transcripts: number = RETRO_CAPS.transcripts, calls: number = RETRO_CAPS.calls): string[] {
  const { kept, left } = keepCostliest(all, transcripts, (x) => x.cost);
  const top = [...kept].sort((a, b) => b.cost - a.cost);
  const [, ...rows] = callLines(top, { top: calls, root });
  const heading = `\n## The ${top.length} costliest transcripts, each with its ${calls} costliest tool calls: number, kind, result tokens, context at the call, cost of the API call, carry (weighted, share of that transcript's spend), label`;
  return [heading, ...rows, ...(left ? [`  … ${left} more transcripts left out`] : [])];
}

/** The Flags section, its `cap` costliest candidates. */
export function retroFlagLines(all: Analysis[], cap: number = RETRO_CAPS.flags): string[] {
  const rows = all.flatMap((x) => x.flags.map((f) => ({ x, f })));
  const { kept, left } = keepCostliest(rows, cap, (r) => r.f.cost);
  const pruned = all.map((x) => ({ ...x, flags: kept.filter((r) => r.x === x).map((r) => r.f) }));
  return [...flagLines(pruned), ...(left ? [leftOut(left)] : [])];
}

/** The Recurring shapes section over the story's subagents, its `cap` most common shapes. */
export function retroShapeLines(all: Analysis[], cap: number = RETRO_CAPS.shapes): string[] {
  return shapeLines(all, all, { narrowed: false, cap });
}

/** The Hook fires section, its `cap` most frequent hook and kind rows (its agents' list keeps its own 20). */
export function retroHookLines(fires: HookFire[], all: Analysis[], cap: number = RETRO_CAPS.hooks): string[] {
  const lines = hookLines(fires, all);
  if (!lines.length) return ["\n## Hook fires", "  none"];
  const agents = lines.findIndex((l) => l.startsWith("\n  agents with the most fires"));
  const end = agents < 0 ? lines.length : agents;
  const rows = lines.slice(1, end);
  if (rows.length <= cap) return lines;
  return [lines[0]!, ...rows.slice(0, cap), leftOut(rows.length - cap), ...lines.slice(end)];
}

/**
 * The Procedure misses section: each section of a meta page that a transcript pulled by id, or read from the page's
 * file, after a brief or a resolver call for tasks left it out (token-report-misses.ts), the `cap` largest. A line
 * names the transcript, the call's number, the page and id, the section's size, how it was read and what left it
 * out. The pages are read under `mainRoot`. With no miss it is one line.
 */
export function retroMissLines(all: Analysis[], mainRoot: string, cap: number = RETRO_CAPS.misses): string[] {
  const pages = new Map<string, ProcedurePage | null>();
  const rows = all.flatMap((x) => transcriptMisses(x.toolCalls, { mainRoot, pages }).map((m) => ({ x, m })));
  if (!rows.length) return ["\n## Procedure misses: none (no section pulled by id or read from its page after a brief or a task call left it out)"];
  const { kept, left } = keepCostliest(rows, cap, (r) => r.m.tokens);
  const who = (x: Analysis): string => (x.sub ? `${x.type || "unknown"} ${x.desc || x.id.slice(0, 8)}` : `main ${x.session.slice(0, 8)}`);
  return [
    `\n## Procedure misses (${rows.length}): agent, call, page and section, size, how it was read, what left it out`,
    ...kept.map(({ x, m }) => `  ${who(x)} · #${m.n} · ${m.page}${m.id === null ? " (whole page)" : `#${m.id}`} · ~${m.tokens}t · ${m.how} · left out by ${m.by}`),
    ...(left ? [leftOut(left)] : []),
  ];
}

/** Each phase report's **Outcome**, *Inefficient* and *Same fix again* line. */
export function reportLines(reports: string[]): string[] {
  const out = [`\n${LAST_HEADING}: outcome, inefficient, same fix again`];
  for (const file of reports) {
    const text = fs.readFileSync(file, "utf8");
    out.push(`  ${path.basename(file, ".md")}: ${reportOutcome(text) ?? "no outcome"} · Inefficient: ${reportInefficient(text)} · Same fix again: ${reportSameFix(text)}`);
  }
  if (!reports.length) out.push("  none");
  return out;
}

/** A done story of the epic whose retro was skipped: what its skipped line prints. */
export type SkippedStory = { id: string; reason: string; finished: string | null; usd: number | null; unpriced: boolean; minutes: number | null; phases: number; flags: number };

/** When a story's run finished: its sessions' latest end (or start), else when the runner took it up. */
export function runFinished(run: StoryRun): string | null {
  const times = run.fullRuns.flatMap((l) => [l.end, l.start]).filter((t): t is string => typeof t === "string");
  return times.sort().at(-1) ?? run.state.takenUp ?? null;
}

/** The story's dollars: each session's recorded `cost_usd`, else its transcripts' priced dollars; `unpriced` when some have neither. */
function storyDollars(run: StoryRun, analyses: StoryAnalysis[]): { usd: number | null; unpriced: boolean } {
  let usd: number | null = null;
  let unpriced = false;
  for (const s of run.sessions) {
    const mine = analyses.filter((a) => a.session === s.id);
    const priced = mine.length && mine.every((a) => a.usd !== null) ? sum(mine, (a) => a.usd!) : null;
    const v = s.costUsd ?? priced;
    if (v === null) unpriced = true;
    else usd = (usd ?? 0) + v;
  }
  return { usd, unpriced };
}

/** The story's wall-clock minutes, from its first session's start to its last one's end. */
function storyMinutes(run: StoryRun): number | null {
  const starts = run.sessions.flatMap((s) => (s.start ? [Date.parse(s.start)] : []));
  const ends = run.sessions.flatMap((s) => (s.end ? [Date.parse(s.end)] : []));
  return starts.length && ends.length ? (Math.max(...ends) - Math.min(...starts)) / 60000 : null;
}

/**
 * The done stories of `run`'s epic (not `run` itself) whose `spent` has a `retro` entry with `skipped`, finished
 * after the epic's last done story whose `retro` entry has no `skipped`, by `runFinished`, oldest first. [] for a
 * lone story.
 */
export function skippedStories(mainRoot: Checkout, run: StoryRun, projects?: string): SkippedStory[] {
  if (!run.epic) return [];
  const doneDir = path.join(mainRoot, "docs", "backlog", "done");
  const ids = fs.existsSync(doneDir)
    ? fs
        .readdirSync(doneDir)
        .filter((f) => f.endsWith(".md"))
        .map((f) => f.slice(0, -3))
        .filter((id) => id !== run.id)
    : [];
  const runs = ids.flatMap((id) => {
    const file = path.join(doneDir, `${id}.md`);
    const front = /^---\n([\s\S]*?)\n---/.exec(fs.readFileSync(file, "utf8"))?.[1];
    if (front === undefined) throw new Error(`${file}: no front matter`);
    let epic: unknown;
    try {
      epic = (JSON.parse(front) as { epic?: unknown }).epic;
    } catch (error) {
      throw new Error(`${file}: front matter is not JSON: ${(error as Error).message}`, { cause: error });
    }
    if (epic !== run.epic) return [];
    const r = resolveStory(mainRoot, id, projects);
    const retro = (r.state.spent ?? []).filter((e) => e.step === "retro").at(-1);
    return retro ? [{ r, retro, finished: runFinished(r) }] : [];
  });
  const lastRetro = runs
    .filter((x) => !x.retro.skipped && x.finished)
    .map((x) => x.finished!)
    .sort()
    .at(-1);
  return runs
    .filter((x) => x.retro.skipped && (!lastRetro || (x.finished !== null && x.finished > lastRetro)))
    .sort((a, b) => (a.finished ?? "").localeCompare(b.finished ?? ""))
    .map(({ r, retro, finished }) => {
      const analyses = storyAnalyses(r);
      const phases = new Set(r.sessions.filter((s) => s.role === PHASE_OWNER && s.phase).map((s) => s.phase));
      return { id: r.id, reason: retro.skipped!, finished, ...storyDollars(r, analyses), minutes: storyMinutes(r), phases: r.state.phases?.length ?? phases.size, flags: sum(analyses, (a) => a.flags.length) };
    });
}

/** The *Skipped since the epic's last retro* section; [] for a lone story. */
export function skippedLines(run: StoryRun, skipped: SkippedStory[]): string[] {
  if (!run.epic) return [];
  const out = [`\n## Skipped since the epic's last retro (${run.epic}): story, dollars, minutes, phases, flags, why skipped`];
  for (const s of skipped) {
    const usd = `${s.usd === null ? "$?" : `$${s.usd.toFixed(2)}`}${s.unpriced && s.usd !== null ? " + ?" : ""}`;
    out.push(`  ${s.id}: ${usd} · ${s.minutes === null ? "?" : Math.round(s.minutes)} min · ${s.phases} phases · ${s.flags} flags · skipped: ${s.reason}`);
  }
  if (!skipped.length) out.push("  none");
  return out;
}

/** The *Cluster growth* section of the story's phase owner sessions, with each file read at its cluster's commit. */
function retroGrowthLines(run: StoryRun, analyses: StoryAnalysis[], mainRoot: string, git?: GitRun): string[] {
  const sessions = storyGrowthSessions(run, analyses);
  const commits = sessionCommits(mainRoot, sessions, git);
  return clusterGrowthLines(sessions, gitTextAt(mainRoot, sessions, git, commits), mainRoot, commits);
}

/** What `retroLines` prints from. */
export type RetroInput = { run: StoryRun; analyses: StoryAnalysis[]; readings: Reading[]; heavyRuns: HeavyRun[]; /** Unit worktrees' waits on their parent's lock (`readParentWaits`). */ parentWaits: HeavyRun[]; /** Scoped checks' shared holds (`readSharedRuns`). */ sharedRuns: HeavyRun[]; /** The machine-load samples (`readSamples`), none when left out. */ samples?: LoadSample[]; fires: HookFire[]; skipped: SkippedStory[]; root: string; mainRoot: string; /** Untrimmed git (`gitRaw`), the real one when left out. */ git?: GitRun };

/** The whole `--retro` view, in its order; `LAST_HEADING` opens the last section that every view has. */
export function retroLines(input: RetroInput): string[] {
  const { run, analyses: all } = input;
  return [
    "",
    ...stepLines(run, all, input.readings),
    "",
    ...phaseLines(run, all, input.heavyRuns, input.parentWaits, input.sharedRuns),
    ...machineStopLines(run, all, input.samples ?? []),
    ...retroGapLines(all),
    ...sessionGapLines(run, all, RETRO_CAPS.gapMinutes),
    ...retroCallLines(all, input.root),
    ...retroFlagLines(all),
    ...retroShapeLines(all),
    ...retroHookLines(input.fires, all),
    ...retroMissLines(all, input.mainRoot),
    ...closureLines(runClosurePhases(run, all, input.root, input.git), input.mainRoot),
    ...sharedReadLines(all, input.mainRoot),
    ...retroGrowthLines(run, all, input.mainRoot, input.git),
    ...reportLines(run.reports),
    ...skippedLines(run, input.skipped),
  ];
}
