// The arithmetic of `npm run run-stats`: which `full-runs.jsonl` lines a report covers, and what they cost in dollars
// and 7-day points, per phase, per line of code and per role. Schema 1 and 2 lines both count; every figure a line
// cannot give (no `cost_usd`, no 7-day points, no `lines`) is counted apart rather than guessed. A session build's
// lines (role `session-build`, or an older line's `interactive`, `run-story-cost.ts`) are counted apart too, in
// `sessionBuilds`: a session's cost there may
// hold conversation that is not the build, so they are in no other figure, dollars per point least of all.
import { calculatedPoints, lineCells } from "./calculated-points.ts";
import { lineRole, lineStory, lineTransport, phaseLabel, TRANSPORTS, type RunLine, type Transport } from "./full-runs-line.ts";
import { UNRECORDED_MODEL } from "./models/names.ts";
import { windowPoints, type Reading } from "./usage-window-deltas.ts";

/** What `selectLines` keeps. Dates are ISO strings; a bare `YYYY-MM-DD` `until` takes in the whole day. */
export type Selection = { since?: string | undefined; until?: string | undefined; stories?: string[] | undefined; exclusive?: boolean | undefined };

/** The run a line belongs to: its `run_id`, else its story. */
export const lineRun = (line: RunLine): string => (typeof line.run_id === "string" && line.run_id ? line.run_id : lineStory(line));

const ms = (iso: unknown): number | undefined => {
  if (typeof iso !== "string") return undefined;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : undefined;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** The epoch ms a `--until` bound ends at: the end of the day for a bare date, else the instant itself. */
function untilMs(until: string): number {
  const t = ms(until);
  if (t === undefined) throw new Error(`not a date: ${until}`);
  return /^\d{4}-\d{2}-\d{2}$/.test(until) ? t + DAY_MS : t;
}

/**
 * The lines `sel` keeps, in their order: by `start` (a line with no start is dropped once `since` or `until` is set),
 * by story (`lineStory`), and with `exclusive` only the runs (`lineRun`) whose every kept line has `exclusive: true`.
 */
export function selectLines(lines: RunLine[], sel: Selection = {}): RunLine[] {
  const since = sel.since === undefined ? undefined : ms(sel.since);
  if (sel.since !== undefined && since === undefined) throw new Error(`not a date: ${sel.since}`);
  const until = sel.until === undefined ? undefined : untilMs(sel.until);
  const stories = sel.stories?.length ? new Set(sel.stories) : undefined;
  let kept = lines.filter((line) => {
    if (stories && !stories.has(lineStory(line))) return false;
    if (since === undefined && until === undefined) return true;
    const start = ms(line.start);
    if (start === undefined) return false;
    return (since === undefined || start >= since) && (until === undefined || start < until);
  });
  if (sel.exclusive) {
    const shared = new Set(kept.filter((line) => line.exclusive !== true).map(lineRun));
    kept = kept.filter((line) => !shared.has(lineRun(line)));
  }
  return kept;
}

/** Added lines of one kind (or all kinds), with and without the moved part, and per dollar. */
export type KindRate = { added: number; addedExMoved: number; perDollar: number | null; perDollarExMoved: number | null };

/** Two readings where the 7-day window ticked up a whole point, the points between them and the dollars inside. */
export type TickSpan = { from: number; to: number; points: number; dollars: number; dollarsPerPoint: number | null };

/** Dollars per unit over a set of units: how many, total, mean, median, 90th percentile, and how many needed a continuation. */
export type UnitSpread = { units: number; dollars: number; mean: number; median: number; p90: number; continued: number };

/** The model a line spent most on (`models`), without the `claude-` prefix; `unknown` when it has none. */
export function lineModel(line: RunLine): string {
  const top = Object.entries(line.models ?? {}).sort(([, a], [, b]) => b - a)[0]?.[0];
  return top ? top.replace(/^claude-/, "") : "unknown";
}

/** The value at share `p` (0–1) of sorted `xs`, interpolated. */
function quantile(xs: number[], p: number): number {
  const s = [...xs].sort((a, b) => a - b);
  const i = (s.length - 1) * p;
  const lo = Math.floor(i);
  return s[lo]! + (s[Math.ceil(i)]! - s[lo]!) * (i - lo);
}

/**
 * Per phase owner model, the phase lines that name one (`owner_model`) with a `cost_usd`: their dollars, subagents
 * included, over their phases, and how many were handoff fixes.
 */
export function ownerFigures(phaseLines: RunLine[]): RunStats["owners"] {
  const owners: RunStats["owners"] = {};
  for (const line of phaseLines) {
    if (typeof line.owner_model !== "string" || !line.owner_model || !num(line.cost_usd)) continue;
    const o = (owners[line.owner_model] ??= { phases: 0, dollars: 0, perPhase: null, handoffFixes: 0 });
    o.phases++;
    o.dollars += line.cost_usd;
    o.perPhase = o.dollars / o.phases;
    if (line.handoff_fix === true) o.handoffFixes++;
  }
  return owners;
}

/**
 * Per launch transport (`TRANSPORTS`, in its order; `lineTransport`: a line with no `transport` is a `process` one), the phase lines with a
 * `cost_usd`: their phases, dollars, dollars per phase and handoff fixes, and per phase owner model the same
 * (`ownerFigures`). Both transports are always present, so a report with no `session` line says so.
 */
export function transportFigures(phaseLines: RunLine[]): RunStats["transports"] {
  const out = {} as RunStats["transports"];
  for (const t of TRANSPORTS) {
    const own = phaseLines.filter((l) => lineTransport(l) === t && num(l.cost_usd));
    const dollars = own.reduce((sum, l) => sum + cost(l), 0);
    out[t] = {
      phases: own.length,
      dollars,
      perPhase: ratio(dollars, own.length),
      handoffFixes: own.filter((l) => l.handoff_fix === true).length,
      owners: ownerFigures(own),
    };
  }
  return out;
}

/** Per-model figures of an old run's phase units and conductor (`perPlannedUnit`, `unitCosts`, `conductors`). */
export function unitFigures(phaseLines: RunLine[]): Pick<RunStats, "perPlannedUnit" | "unitCosts" | "conductors"> {
  const perPlannedUnit: RunStats["perPlannedUnit"] = {};
  const conductors: RunStats["conductors"] = {};
  const units = new Map<string, { usd: number[]; continued: number }>();
  for (const line of phaseLines) {
    const model = lineModel(line);
    if (num(line.cost_usd) && num(line.units_planned) && line.units_planned > 0) {
      const p = (perPlannedUnit[model] ??= { phases: 0, units: 0, dollars: 0, perUnit: null });
      p.phases++;
      p.units += line.units_planned;
      p.dollars += line.cost_usd;
      p.perUnit = p.dollars / p.units;
    }
    if (num(line.conductor_usd)) {
      const c = (conductors[model] ??= { phases: 0, dollars: 0, perPhase: null });
      c.phases++;
      c.dollars += line.conductor_usd;
      c.perPhase = c.dollars / c.phases;
    }
    for (const u of Array.isArray(line.units) ? line.units : []) {
      if (!u || !num(u.workers) || u.workers <= 0 || !num(u.cost_usd)) continue;
      const key = typeof u.model === "string" && u.model ? u.model.replace(/^claude-/, "") : "unknown";
      const g = units.get(key) ?? { usd: [], continued: 0 };
      g.usd.push(u.cost_usd);
      if (u.workers > 1) g.continued++;
      units.set(key, g);
    }
  }
  const unitCosts: Record<string, UnitSpread> = {};
  for (const [model, g] of [...units].sort(([a], [b]) => a.localeCompare(b))) {
    const total = g.usd.reduce((sum, x) => sum + x, 0);
    unitCosts[model] = { units: g.usd.length, dollars: total, mean: total / g.usd.length, median: quantile(g.usd, 0.5), p90: quantile(g.usd, 0.9), continued: g.continued };
  }
  return { perPlannedUnit, unitCosts, conductors };
}

/**
 * A phase step's forecast (`forecast_calculated_points`, or an old line's `budget_points`) against the phase line's
 * `cost_usd` (`usd`) converted to calculated points (`actual`); both null when the line has no `cost_usd`.
 */
export type Forecast = { run: string; step: string; phase: string | undefined; budget: number; actual: number | null; usd: number | null };

/** The session builds' lines (`run-story --session`): how many, their dollars, and their stories. */
export type SessionBuildStats = { lines: number; dollars: number; unpriced: number; stories: string[] };

/** The roles of a session build's lines: `SESSION_BUILD_ROLE` (`run-story-cost.ts`), and `interactive` on a line written before the rename. */
const SESSION_BUILD_ROLES: ReadonlySet<string> = new Set(["session-build", "interactive"]);

/** Whether the line is a session build's, which every figure but `sessionBuilds` leaves out. */
export const isSessionBuild = (line: RunLine): boolean => SESSION_BUILD_ROLES.has(lineRole(line));

/** A phase owner model's phase lines with dollars: their phases, dollars, dollars per phase and handoff fixes. */
export type OwnerFigure = { phases: number; dollars: number; perPhase: number | null; handoffFixes: number };

export type RunStats = {
  /** The runner's and `conduct`'s lines: every line but the session builds'. */
  lines: number;
  runs: number;
  dollars: number;
  /** Lines with no `cost_usd`, counted as $0. */
  unpriced: number;
  /** 7-day points summed once per (run, step); null when no step has them. */
  points: number | null;
  /** Steps with 7-day points (`linePoints`), and steps without. */
  stepsWithPoints: number;
  stepsWithoutPoints: number;
  /** Dollars of the lines whose step has points, over those points. */
  dollarsPerPoint: number | null;
  /** Dollars per point between the first and last whole-point ticks inside the selection's span; null under two ticks. */
  tickToTick: TickSpan | null;
  phases: number;
  phaseDollars: number;
  /** Phase lines' dollars over the phase count. */
  dollarsPerPhase: number | null;
  /** Every selected line's dollars over the phase count. */
  dollarsPerPhaseAllIn: number | null;
  /** Dollars of non-phase lines over all dollars. */
  overheadShare: number | null;
  linesPerDollar: {
    /** Dollars of the lines that carry `lines`. */
    dollars: number;
    /** Lines with no `lines` field. */
    missing: number;
    byKind: Record<string, KindRate>;
    total: KindRate;
  };
  /** Per phase owner model (`owner_model`), phase lines with dollars: their dollars over their phases, and the handoff fixes among them. */
  owners: Record<string, OwnerFigure>;
  /**
   * Per launch transport (`process`, or `session` for an agent launched by a driver session), phase lines with dollars:
   * their phases, dollars, dollars per phase and handoff fixes, and per phase owner model as `owners` counts them.
   */
  transports: Record<Transport, OwnerFigure & { owners: Record<string, OwnerFigure> }>;
  /** Old runs: per conductor model, phase lines with `units_planned` and dollars: their dollars over their planned units. */
  perPlannedUnit: Record<string, { phases: number; units: number; dollars: number; perUnit: number | null }>;
  /** Old runs: per unit model, the units of `units` records that a worker ran and that are priced: their dollars, spread and continuations. */
  unitCosts: Record<string, UnitSpread>;
  /** Old runs: per conductor model, phase lines with `conductor_usd`: the conductor's own dollars, apart from its subagents. */
  conductors: Record<string, { phases: number; dollars: number; perPhase: number | null }>;
  forecasts: Forecast[];
  /** Per role, per outcome (`none` for a line with no outcome), the count of lines. */
  outcomes: Record<string, Record<string, number>>;
  /** The session builds' lines, which no other figure counts. */
  sessionBuilds: SessionBuildStats;
};

const cost = (line: RunLine): number => (typeof line.cost_usd === "number" && Number.isFinite(line.cost_usd) ? line.cost_usd : 0);
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const ratio = (a: number, b: number): number | null => (b > 0 ? a / b : null);
/**
 * A line's 7-day points: an old line's `points_7d`, else the rise from `usage_start` to `usage` (`windowPoints`);
 * null when neither gives a number.
 */
export function linePoints(line: RunLine): number | null {
  if (num(line.points_7d)) return line.points_7d;
  return windowPoints(line.usage_start?.seven_day, line.usage?.seven_day);
}

/** A line's phase forecast: `forecast_calculated_points`, else an old line's `budget_points`; null without either. */
export const lineForecast = (line: RunLine): number | null =>
  num(line.forecast_calculated_points) ? line.forecast_calculated_points : num(line.budget_points) ? line.budget_points : null;

const stepKey = (line: RunLine): string => `${lineRun(line)}\u0000${typeof line.step === "string" && line.step ? line.step : `session ${line.session}`}`;

/** A reading's 7-day window, or null when the reading has none. */
const sevenDay = (r: Reading) => r.rate_limits?.seven_day ?? null;

/**
 * The tick-to-tick figure, session builds' lines left out: among readings in [first start, last end] of `lines`, those where the 7-day used share
 * crossed a whole point since the reading before it within one `resets_at` (readings with no measured 7-day window
 * skipped). Between the first and last such tick, the points risen (summed reading to reading, a reset adding
 * nothing) and each line's dollars times the
 * share of its span inside the two ticks.
 */
export function tickToTick(all: RunLine[], readings: Reading[]): TickSpan | null {
  const lines = all.filter((l) => !isSessionBuild(l));
  const starts = lines.map((l) => ms(l.start)).filter(num);
  const ends = lines.map((l) => ms(l.end) ?? ms(l.start)).filter(num);
  if (!starts.length || !ends.length) return null;
  const spanFrom = Math.min(...starts) / 1000;
  const spanTo = Math.max(...ends) / 1000;
  // Only readings with a measured 7-day window: one with no window or a null field is skipped, not a break.
  const sorted = readings
    .filter((r) => num(r?.captured_at) && windowPoints(sevenDay(r), sevenDay(r)) !== null)
    .sort((a, b) => a.captured_at - b.captured_at);
  const ticks: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const r = sorted[i]!;
    if (r.captured_at < spanFrom || r.captured_at > spanTo) continue;
    const before = sevenDay(sorted[i - 1]!)!;
    const after = sevenDay(r)!;
    if (windowPoints(before, after) === null) continue;
    if (Math.floor(after.used_percentage) > Math.floor(before.used_percentage)) ticks.push(i);
  }
  if (ticks.length < 2) return null;
  const first = ticks[0]!;
  const last = ticks[ticks.length - 1]!;
  let points = 0;
  for (let i = first + 1; i <= last; i++) points += windowPoints(sevenDay(sorted[i - 1]!), sevenDay(sorted[i]!)) ?? 0;
  points = Math.round(points * 10) / 10;
  const from = sorted[first]!.captured_at;
  const to = sorted[last]!.captured_at;
  let dollars = 0;
  for (const line of lines) {
    const s = ms(line.start);
    if (s === undefined) continue;
    const a = s / 1000;
    const b = (ms(line.end) ?? s) / 1000;
    if (b <= a) dollars += a >= from && a <= to ? cost(line) : 0;
    else dollars += (cost(line) * Math.max(0, Math.min(b, to) - Math.max(a, from))) / (b - a);
  }
  return { from, to, points, dollars, dollarsPerPoint: ratio(dollars, points) };
}

function kindRate(added: number, moved: number, dollars: number): KindRate {
  return { added, addedExMoved: added - moved, perDollar: ratio(added, dollars), perDollarExMoved: ratio(added - moved, dollars) };
}

/** The session builds' figures over `lines`: their count, dollars, unpriced lines and stories. */
export function sessionBuildStats(lines: RunLine[]): SessionBuildStats {
  const own = lines.filter(isSessionBuild);
  return {
    lines: own.length,
    dollars: own.reduce((sum, l) => sum + cost(l), 0),
    unpriced: own.filter((l) => !num(l.cost_usd)).length,
    stories: [...new Set(own.map(lineStory))].sort(),
  };
}

/**
 * Every figure of the report over `selected` (already selected) and the usage-window `readings`: the session
 * builds' lines in `sessionBuilds` only, every other figure over the rest.
 */
export function runStats(selected: RunLine[], readings: Reading[]): RunStats {
  const lines = selected.filter((l) => !isSessionBuild(l));
  const dollars = lines.reduce((sum, l) => sum + cost(l), 0);
  const unpriced = lines.filter((l) => !num(l.cost_usd)).length;

  // Points once per (run, step); a step's dollars are all its lines'.
  const steps = new Map<string, { points: number | null; dollars: number; lines: RunLine[] }>();
  for (const line of lines) {
    const key = stepKey(line);
    const step = steps.get(key) ?? { points: null, dollars: 0, lines: [] };
    if (step.points === null) step.points = linePoints(line);
    step.dollars += cost(line);
    step.lines.push(line);
    steps.set(key, step);
  }
  const pointed = [...steps.values()].filter((s) => s.points !== null);
  const points = pointed.length ? Math.round(pointed.reduce((sum, s) => sum + s.points!, 0) * 10) / 10 : null;
  const pointedDollars = pointed.reduce((sum, s) => sum + s.dollars, 0);

  const phaseLines = lines.filter((l) => lineRole(l) === "phase");
  const phaseDollars = phaseLines.reduce((sum, l) => sum + cost(l), 0);

  const byKindSums = new Map<string, { added: number; moved: number }>();
  let linedDollars = 0;
  let missing = 0;
  for (const line of lines) {
    if (!line.lines || typeof line.lines !== "object") {
      missing++;
      continue;
    }
    linedDollars += cost(line);
    for (const [kind, k] of Object.entries(line.lines)) {
      const sums = byKindSums.get(kind) ?? { added: 0, moved: 0 };
      sums.added += num(k?.added) ? k.added : 0;
      sums.moved += num(k?.moved) ? k.moved : 0;
      byKindSums.set(kind, sums);
    }
  }
  const byKind: Record<string, KindRate> = {};
  let allAdded = 0;
  let allMoved = 0;
  for (const [kind, s] of [...byKindSums].sort(([a], [b]) => a.localeCompare(b))) {
    byKind[kind] = kindRate(s.added, s.moved, linedDollars);
    allAdded += s.added;
    allMoved += s.moved;
  }

  const forecasts: Forecast[] = [];
  for (const [key, step] of steps) {
    const phase = step.lines.find((l) => lineRole(l) === "phase" && lineForecast(l) !== null);
    if (!phase) continue;
    const usd = num(phase.cost_usd) ? phase.cost_usd : null;
    forecasts.push({
      run: lineRun(phase),
      step: key.slice(key.indexOf("\u0000") + 1),
      phase: phaseLabel(phase.phase),
      budget: lineForecast(phase)!,
      actual: usd === null ? null : calculatedPoints(usd, lineCells(usd, phase.models, lineTransport(phase), phase.owner_model ?? UNRECORDED_MODEL)),
      usd,
    });
  }

  const outcomes: Record<string, Record<string, number>> = {};
  for (const line of lines) {
    const role = lineRole(line);
    const outcome = typeof line.outcome === "string" && line.outcome ? line.outcome : "none";
    const counts = (outcomes[role] ??= {});
    counts[outcome] = (counts[outcome] ?? 0) + 1;
  }

  return {
    lines: lines.length,
    runs: new Set(lines.map(lineRun)).size,
    dollars,
    unpriced,
    points,
    stepsWithPoints: pointed.length,
    stepsWithoutPoints: steps.size - pointed.length,
    dollarsPerPoint: points === null ? null : ratio(pointedDollars, points),
    tickToTick: tickToTick(lines, readings),
    phases: phaseLines.length,
    phaseDollars,
    dollarsPerPhase: ratio(phaseDollars, phaseLines.length),
    dollarsPerPhaseAllIn: ratio(dollars, phaseLines.length),
    overheadShare: ratio(dollars - phaseDollars, dollars),
    linesPerDollar: { dollars: linedDollars, missing, byKind, total: kindRate(allAdded, allMoved, linedDollars) },
    owners: ownerFigures(phaseLines),
    transports: transportFigures(phaseLines),
    ...unitFigures(phaseLines),
    forecasts,
    outcomes,
    sessionBuilds: sessionBuildStats(selected),
  };
}
