// `npm run run-stats -- --backfill`: the fields of a schema 2 line that the older lines of `full-runs.jsonl` can still
// give, recovered from the lines themselves, the labeled usage readings, the plan, the git history and the transcripts. Nothing here
// reads a file: the caller passes the readings, the story's epic and plan phases, a phase's units, and the git helpers (`lineKinds`, a
// `rev-list --count`), which default to running git in `repo`.
import { spawnSync } from "node:child_process";

import { lineKinds as gitLineKinds } from "./git-line-stats.ts";
import { lineRole, lineStory, phaseLabel, RUN_LINE_SCHEMA, type KindLines, type RunLine } from "./full-runs-line.ts";
import { concurrent, stepUsage, type SessionSpan } from "./run-line-join.ts";
import type { HeavyRun } from "./token-report-story.ts";
import type { Reading } from "./usage-window-deltas.ts";

/** What `backfill` reads beside the lines. */
export type BackfillContext = {
  /** The usage readings of `rate-limits.jsonl`, in any order. */
  readings: Reading[];
  /** The heavy-lock rows of `heavy-runs.jsonl` (not used yet: an old line names no checkout to attribute them to). */
  heavyRuns: HeavyRun[];
  /** The checkout whose git history holds the lines' `head_start` / `head_end`. */
  repo: string;
  /** The story's epic file name, null for a lone story, undefined when the story file is not found. */
  storyEpic: (story: string) => string | null | undefined;
  /** The names of the plan's phases in order (`P1` or `1`), undefined when the plan is not found. */
  planPhases: (story: string) => string[] | undefined;
  /** The lines of `from..to` by kind; null when git cannot diff them (default: `git-line-stats.ts`'s `lineKinds`). */
  lineKinds?: (repo: string, from: string, to: string) => Record<string, KindLines> | null;
  /** The commits in `from..to`; null when git cannot count them (default: `git rev-list --count`). */
  revCount?: (repo: string, from: string, to: string) => number | null;
  /** A phase line's `units` and `conductor_usd`, from its transcripts and its plan at `head_start`; either absent when they cannot be read (default: none). */
  phaseUnits?: (line: RunLine) => { units?: RunLine["units"]; conductor_usd?: number };
};

/** The lines with what could be filled, in their order, and how many lines each field was filled on. */
export type BackfillResult = { lines: RunLine[]; filled: Record<string, number> };

/** `git rev-list --count from..to` in `repo`; null when git fails (a commit no longer exists). */
export function gitRevCount(repo: string, from: string, to: string): number | null {
  const r = spawnSync("git", ["rev-list", "--count", `${from}..${to}`], { cwd: repo, encoding: "utf8" });
  const n = Number(r.stdout.trim());
  return r.status === 0 && Number.isInteger(n) ? n : null;
}

const ms = (iso: unknown): number | undefined => {
  if (typeof iso !== "string") return undefined;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : undefined;
};

/** One measured step of a story: a `before <story>.md <step>` reading and the next `after` of the same label. */
type StepPair = { step: string; before: Reading; after: Reading };

/** The measured steps of each story, from the labeled readings: each `after` paired with the latest earlier `before`. */
function stepPairs(readings: Reading[]): Map<string, StepPair[]> {
  const sorted = readings.filter((r) => typeof r.label === "string").sort((a, b) => a.captured_at - b.captured_at);
  const open = new Map<string, Reading>();
  const out = new Map<string, StepPair[]>();
  for (const r of sorted) {
    const m = /^(before|after) (\S+)\.md (.+)$/.exec(r.label!);
    if (!m) continue;
    const [, side, story, step] = m as unknown as [string, string, string, string];
    const key = `${story}\n${step}`;
    if (side === "before") open.set(key, r);
    else {
      const before = open.get(key);
      if (!before) continue;
      open.delete(key);
      const list = out.get(story) ?? [];
      list.push({ step, before, after: r });
      out.set(story, list);
    }
  }
  return out;
}

/**
 * Whether the runner's step `step` can hold a session of `line`: a planner's `planning` (`trim` for a trim), a
 * plan-checker's `planning` or `plan check`, a phase's `phase <its label>` with any suffix (`phase 1 (rest)`), a
 * retro's `retro`, an optimizer's `optimize`, an auditor's `audit`, a merger's `rebase…`.
 */
function stepFits(line: RunLine, role: string, step: string): boolean {
  switch (role) {
    case "planner":
      return step === (line.tag === "trim" ? "trim" : "planning");
    case "plan-checker":
      return step === "planning" || step === "plan check";
    case "phase": {
      const m = /^phase ([^\s,]+)/.exec(step);
      return !!m && phaseLabel(m[1]) === phaseLabel(line.phase);
    }
    case "retro":
      return step === "retro";
    case "optimization-applier":
      return step === "optimize";
    case "auditor":
      return step === "audit";
    case "run-merger":
      return step.startsWith("rebase");
    default:
      return false;
  }
}

/**
 * How far, in seconds, a reading may fall inside the session it measures: a line's `start` and its `before` reading's
 * stamp can disagree by a second (an old line started at 02:02:54.3 has its `before` captured at 02:02:55).
 */
const STAMP_SLACK_S = 5;

/**
 * The measured step around `line`: of the story's steps that fit its role, the ones whose `before` was captured at or
 * before its start and whose `after` at or after its end (to the second, as readings are, give or take
 * `STAMP_SLACK_S`), the nearest.
 */
function lineStep(line: RunLine, role: string, pairs: StepPair[]): StepPair | undefined {
  const start = ms(line.start);
  const end = ms(line.end);
  if (start === undefined || end === undefined) return undefined;
  const startS = start / 1000;
  const endS = Math.floor(end / 1000);
  let best: StepPair | undefined;
  let gap = Infinity;
  for (const p of pairs) {
    if (!stepFits(line, role, p.step)) continue;
    if (p.before.captured_at > startS + STAMP_SLACK_S || p.after.captured_at < endS - STAMP_SLACK_S) continue;
    const g = Math.abs(startS - p.before.captured_at) + Math.abs(p.after.captured_at - endS);
    if (g < gap) [best, gap] = [p, g];
  }
  return best;
}

/**
 * Each line's run id: the lines of a story, by start, from a planner line through its retro, then the optimizer and
 * merger lines that follow the retro, share one; the first of them that already has a `run_id` names it, else
 * `<story>@<the run's first start>`. A line outside such a span gets none.
 */
function runIds(lines: RunLine[], roles: string[], stories: string[]): (string | undefined)[] {
  const out: (string | undefined)[] = lines.map(() => undefined);
  const byStory = new Map<string, number[]>();
  lines.forEach((l, i) => {
    if (ms(l.start) === undefined) return;
    const list = byStory.get(stories[i]!) ?? [];
    list.push(i);
    byStory.set(stories[i]!, list);
  });
  for (const [story, idx] of byStory) {
    idx.sort((a, b) => ms(lines[a]!.start)! - ms(lines[b]!.start)!);
    let run: number[] | null = null;
    let afterRetro = false;
    const close = () => {
      if (!run) return;
      const own = run.map((i) => lines[i]!.run_id).find((id) => typeof id === "string" && id);
      const id = own ?? `${story}@${lines[run[0]!]!.start}`;
      for (const i of run) out[i] = id;
      run = null;
      afterRetro = false;
    };
    for (const i of idx) {
      const role = roles[i]!;
      if (run && afterRetro && role !== "optimization-applier" && role !== "run-merger") close();
      if (!run) {
        if (role !== "planner") continue;
        run = [];
      }
      run.push(i);
      if (role === "retro") afterRetro = true;
    }
    close();
  }
  return out;
}

/**
 * Each line with the schema 2 fields its data still gives, never overwriting a field already there (but `phase`,
 * which takes `phaseLabel`'s spelling, and a `P<n>` phase's `phase_index`, which is n); a schema 2 line gains the
 * fields its writer could not give (the runner's `usage` and `exclusive` on a phase line `conduct.ts` wrote). `filled`
 * counts, per field, the lines it was set or changed on.
 */
export function backfill(lines: RunLine[], ctx: BackfillContext): BackfillResult {
  const kinds = ctx.lineKinds ?? gitLineKinds;
  const revCount = ctx.revCount ?? gitRevCount;
  const filled: Record<string, number> = {};
  const roles = lines.map((l) => lineRole(l));
  const stories = lines.map((l) => lineStory(l));
  const ids = runIds(lines, roles, stories);
  const pairs = stepPairs(ctx.readings);
  const runSessions = new Map<string, Set<string>>();
  lines.forEach((l, i) => {
    const id = ids[i];
    if (id === undefined) return;
    const set = runSessions.get(id) ?? new Set<string>();
    set.add(l.session);
    runSessions.set(id, set);
  });
  const spans: SessionSpan[] = lines.flatMap((l) => (typeof l.start === "string" && typeof l.end === "string" ? [{ session: l.session, start: l.start, end: l.end }] : []));
  // The order of each story's phases by first launch, for a plan that cannot be read.
  const phaseOrder = new Map<string, string[]>();
  lines
    .map((l, i) => ({ l, i }))
    .filter(({ l, i }) => roles[i] === "phase" && ms(l.start) !== undefined)
    .sort((a, b) => ms(a.l.start)! - ms(b.l.start)!)
    .forEach(({ l, i }) => {
      const label = phaseLabel(l.phase);
      if (label === undefined) return;
      const list = phaseOrder.get(stories[i]!) ?? [];
      if (!list.includes(label)) list.push(label);
      phaseOrder.set(stories[i]!, list);
    });
  const planCache = new Map<string, string[] | undefined>();
  const epicCache = new Map<string, string | null | undefined>();

  const out = lines.map((line, i): RunLine => {
    const next: RunLine = { ...line };
    const set = (field: string, value: unknown) => {
      if (value === undefined || next[field] !== undefined) return;
      next[field] = value;
      filled[field] = (filled[field] ?? 0) + 1;
    };
    const role = roles[i]!;
    const story = stories[i]!;
    set("schema", RUN_LINE_SCHEMA);
    if (role === "phase") set("role", "phase");
    const label = phaseLabel(line.phase);
    if (label !== undefined && label !== line.phase) {
      next.phase = label;
      filled.phase = (filled.phase ?? 0) + 1;
    }
    if (role === "phase" && label !== undefined) {
      // `P<n>` is the n-th phase, which corrects an index taken from a consolidated plan (it drops finished phases).
      const numbered = /^P(\d+)$/.exec(label);
      if (numbered && next.phase_index !== undefined && next.phase_index !== Number(numbered[1])) {
        next.phase_index = Number(numbered[1]);
        filled.phase_index = (filled.phase_index ?? 0) + 1;
      }
      if (!planCache.has(story)) planCache.set(story, ctx.planPhases(story));
      const fromPlan = planCache.get(story)?.findIndex((p) => phaseLabel(p) === label) ?? -1;
      const fromOrder = phaseOrder.get(story)?.indexOf(label) ?? -1;
      set("phase_index", numbered ? Number(numbered[1]) : fromPlan >= 0 ? fromPlan + 1 : fromOrder >= 0 ? fromOrder + 1 : undefined);
    }
    set("story", story);
    if (!epicCache.has(story)) epicCache.set(story, ctx.storyEpic(story));
    set("epic", epicCache.get(story));
    set("run_id", ids[i]);
    const step = lineStep(line, role, pairs.get(story) ?? []);
    if (step) {
      const u = stepUsage(step.before, step.after);
      set("step", step.step);
      // `RunLine.usage` is typed `{ before, after }`; the runner writes `stepUsage`'s `{ five_hour, seven_day }`.
      set("usage", u.usage as unknown as RunLine["usage"]);
      set("points_7d", u.points_7d);
      set("points_5h", u.points_5h);
    }
    const start = ms(line.start);
    const end = ms(line.end);
    if (start !== undefined && end !== undefined) {
      const sessions = (ids[i] !== undefined ? runSessions.get(ids[i]!) : undefined) ?? new Set([line.session]);
      const n = concurrent({ session: line.session, start: line.start!, end: line.end! }, spans, ctx.readings, sessions);
      set("concurrent", n);
      set("exclusive", n === 0);
      set("wall_ms", end - start);
    }
    if (role === "phase" && ctx.phaseUnits && (next.units === undefined || next.conductor_usd === undefined)) {
      const got = ctx.phaseUnits(line);
      set("units", got.units);
      set("conductor_usd", got.conductor_usd);
    }
    if (typeof line.head_start === "string" && typeof line.head_end === "string" && line.head_start && line.head_end) {
      if (next.lines === undefined) set("lines", kinds(ctx.repo, line.head_start, line.head_end) ?? undefined);
      if (next.commits === undefined) set("commits", revCount(ctx.repo, line.head_start, line.head_end) ?? undefined);
    }
    return next;
  });
  return { lines: out, filled };
}
