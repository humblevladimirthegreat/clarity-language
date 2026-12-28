/**
 * What the runs cost: dollars, 7-day points, dollars per phase (per phase owner model, per launch transport, and an
 * old run's per unit and conductor), per line, overhead and outcomes, from
 * `tmp/state/full-runs.jsonl` and the usage-window readings in `tmp/state/rate-limits.jsonl`; and the backfill of
 * the schema 2 fields older lines can still give.
 *
 * A session build's lines (role `session-build`, written by `run-story --session`) are shown apart, in their own
 * block: their count, dollars and stories. Every other figure, dollars per point above all, leaves them out, since
 * a session build's cost may hold conversation that is not the build.
 *
 * The figures are `scripts/lib/run-stats.ts`'s and the backfill `scripts/lib/run-stats-backfill.ts`'s; this file
 * only reads the logs, the story files and the plans in git, and formats.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.ts";
import { tmpPath, tmpRel } from "../src/tmp-paths.ts";
import { PLANS_READY_DIR } from "./lib/plan-paths.ts";
import { loadBacklog, parseStoryText } from "./lib/backlog.ts";
import { declaredAreas } from "./lib/backlog-areas.ts";
import { clip } from "./lib/build-output.ts";
import { checkoutAt } from "./lib/checkouts.ts";
import { formatConflictRanking, rankConflicts } from "./lib/rebase-conflict-report.ts";
import { formatPoints } from "./lib/calculated-points.ts";
import { gitRaw, type GitRun } from "./lib/git-run.ts";
import { parseRunLine, phaseLabel, readRunLines, TRANSPORTS, type RunLine } from "./lib/full-runs-line.ts";
import { phaseUnitIds, planAt, planPhases } from "./lib/old-plans.ts";
import { backfill } from "./lib/run-stats-backfill.ts";
import { runStats, selectLines, type KindRate, type OwnerFigure, type RunStats, type Selection } from "./lib/run-stats.ts";
import { agentsByType, conductorUsd, sessionSubagents, unitCosts } from "./lib/session-agents.ts";
import { readHeavyRuns } from "./lib/token-report-story.ts";
import { history } from "./lib/usage-window-deltas.ts";

/** Where `--conflicts` writes its full listing. */
const CONFLICTS_FILE = "run-stats-conflicts.log";
const CONFLICTS_LOG = tmpRel("logs", CONFLICTS_FILE);
/** The rows of each ranking `--conflicts` prints. */
const CONFLICTS_TOP = 10;

/** A date `selectLines` reads: any string `Date.parse` reads, such as 2026-12-01 or an ISO instant. */
const isDate = (value: string): boolean => Number.isFinite(Date.parse(value));

const cli = defineCli({
  summary:
    "What the runs cost: dollars, 7-day points, dollars per phase, per line, overhead and outcomes, from\n" +
    "tmp/state/full-runs.jsonl and the usage-window readings in tmp/state/rate-limits.jsonl. A session\n" +
    "build's lines are shown apart and left out of every other figure.",
  flags: {
    since: { type: "string", value: "DATE", help: "only lines that started on or after DATE (such as 2026-12-01)", check: isDate },
    until: {
      type: "string",
      value: "DATE",
      help: "only lines that started before DATE; a bare YYYY-MM-DD takes in the whole day",
      check: isDate,
    },
    story: { type: "string", value: "IDS", help: "only these stories' lines (comma-separated ids)" },
    exclusive: { type: "boolean", help: "only runs whose every line ran alone" },
    json: { type: "boolean", help: "print the figures as JSON" },
    root: { type: "string", value: "DIR", path: true, help: "read DIR's logs (default this checkout's)" },
    backfill: {
      type: "boolean",
      help: "count the schema 2 fields the older lines can still give (no report)",
    },
    write: { type: "boolean", help: "with --backfill, write them too; full-runs.jsonl's old copy is kept as full-runs.jsonl.bak" },
    conflicts: {
      type: "boolean",
      help:
        "where costly rebases come from: the run-merger lines with conflicts ranked by their dollars per\n" +
        "path, story pair and area pair, then the merger lines with none; the top rows on stdout, the full\n" +
        `listing in ${CONFLICTS_LOG}`,
    },
  },
  exits: { 0: ["the figures printed", "the backfill counted (or written)", "the conflict rankings printed"] },
});

const dollars = (n: number | null): string => (n === null ? "none" : `$${n.toFixed(2)}`);
const points = (n: number | null): string => (n === null ? "none" : n.toFixed(1));
const share = (n: number | null): string => (n === null ? "none" : `${(n * 100).toFixed(1)}%`);
const rate = (n: number | null): string => (n === null ? "none" : n.toFixed(1));
const kind = (r: KindRate): string =>
  `${rate(r.perDollar)} per $ (${r.added} added), ${rate(r.perDollarExMoved)} per $ without moved (${r.addedExMoved})`;
const when = (epochS: number): string => new Date(epochS * 1000).toISOString().replace(/\.\d+Z$/, "Z");

/** One transport's figure: dollars per phase, then its phases, dollars and handoff fixes. */
const perPhase = (o: OwnerFigure): string => `${dollars(o.perPhase)} (${o.phases} phases, ${dollars(o.dollars)}, ${o.handoffFixes} handoff fixes)`;

/** The transport block: each transport's total, then per phase owner model the transports side by side. */
function formatTransports(t: RunStats["transports"]): string[] {
  const out = [`phase dollars per phase by transport: ${TRANSPORTS.map((k) => `${k} ${perPhase(t[k])}`).join("; ")}`];
  const models = [...new Set(TRANSPORTS.flatMap((k) => Object.keys(t[k].owners)))].sort();
  const none: OwnerFigure = { phases: 0, dollars: 0, perPhase: null, handoffFixes: 0 };
  for (const model of models)
    // fallback: a model with no phase under one transport shows that transport as zero phases
    out.push(`  ${model}: ${TRANSPORTS.map((k) => `${k} ${perPhase(t[k].owners[model] ?? none)}`).join("; ")}`);
  return out;
}

function format(s: RunStats): string[] {
  const out = [
    `lines: ${s.lines} in ${s.runs} run(s)`,
    `dollars: ${dollars(s.dollars)}${s.unpriced ? ` (${s.unpriced} unpriced line(s) as $0)` : ""}`,
    `7-day points: ${points(s.points)} (${s.stepsWithPoints} step(s) with points, ${s.stepsWithoutPoints} without)`,
    `dollars per point, summed: ${dollars(s.dollarsPerPoint)}`,
    s.tickToTick
      ? `dollars per point, tick to tick: ${dollars(s.tickToTick.dollarsPerPoint)} (${dollars(s.tickToTick.dollars)} over ${points(s.tickToTick.points)} points, ${when(s.tickToTick.from)} to ${when(s.tickToTick.to)})`
      : "dollars per point, tick to tick: none (fewer than two ticks)",
    `phases: ${s.phases} (${dollars(s.phaseDollars)})`,
    `dollars per phase, phases only: ${dollars(s.dollarsPerPhase)}`,
    `dollars per phase, all in: ${dollars(s.dollarsPerPhaseAllIn)}`,
    `overhead share: ${share(s.overheadShare)}`,
  ];
  const ld = s.linesPerDollar;
  if (Object.keys(ld.byKind).length) {
    out.push(`lines added, all kinds: ${kind(ld.total)} over ${dollars(ld.dollars)}`);
    for (const [k, r] of Object.entries(ld.byKind)) out.push(`lines added, ${k}: ${kind(r)}`);
  } else out.push("lines added: none");
  if (ld.missing) out.push(`lines with no line counts: ${ld.missing}`);
  for (const [model, o] of Object.entries(s.owners))
    out.push(`phase owner dollars per phase, ${model}: ${dollars(o.perPhase)} (${o.phases} phases, ${o.handoffFixes} handoff fixes)`);
  out.push(...formatTransports(s.transports));
  for (const [model, p] of Object.entries(s.perPlannedUnit)) out.push(`old runs, dollars per planned unit, ${model}: ${dollars(p.perUnit)} (${p.units} units in ${p.phases} phases, ${dollars(p.dollars)})`);
  for (const [model, u] of Object.entries(s.unitCosts))
    out.push(`old runs, unit dollars, ${model}: ${u.units} units, mean ${dollars(u.mean)}, median ${dollars(u.median)}, p90 ${dollars(u.p90)}, ${u.continued} continued`);
  for (const [model, c] of Object.entries(s.conductors)) out.push(`old runs, conductor dollars per phase, ${model}: ${dollars(c.perPhase)} (${c.phases} phases)`);
  for (const f of s.forecasts) out.push(`forecast ${f.run} ${f.phase ?? f.step}: ${formatPoints(f.budget)} planned, ${f.actual === null ? "none" : formatPoints(f.actual)} actual (${dollars(f.usd)})`);
  for (const [role, counts] of Object.entries(s.outcomes).sort(([a], [b]) => a.localeCompare(b))) {
    const parts = Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([o, n]) => `${o} ${n}`);
    out.push(`outcomes, ${role}: ${parts.join(", ")}`);
  }
  const i = s.sessionBuilds;
  out.push(
    "",
    "session builds (in no figure above):",
    `  lines: ${i.lines}`,
    `  dollars: ${dollars(i.dollars)}${i.unpriced ? ` (${i.unpriced} unpriced line(s) as $0)` : ""}`,
    `  stories: ${i.stories.length ? i.stories.join(", ") : "none"}`,
  );
  return out;
}

/** The fields `--backfill` reports, in the order of the schema. */
const BACKFILL_FIELDS = ["schema", "role", "phase", "phase_index", "story", "epic", "run_id", "step", "usage", "points_7d", "points_5h", "concurrent", "exclusive", "wall_ms", "lines", "commits", "units", "conductor_usd"];
/** The day from which every line should carry `role`, `story` and `usage`: the backfill reports those still without. */
const SCHEMA_2_SINCE = "2026-12-08";

/** The story's `epic` from its file under `docs/backlog/stories/` or `docs/backlog/done/` of `root`; undefined when neither holds it. */
export function storyEpic(root: string, story: string): string | null | undefined {
  for (const dir of ["stories", "done"]) {
    const file = join(root, "docs", "backlog", dir, `${story}.md`);
    if (!existsSync(file)) continue;
    let front: Record<string, unknown>;
    try {
      front = parseStoryText(readFileSync(file, "utf8")).front;
    } catch (error) {
      throw new Error(`${file}: ${(error as Error).message}`, { cause: error });
    }
    const epic = front["epic"];
    return typeof epic === "string" || epic === null ? epic : undefined;
  }
  return undefined;
}

/** The phase names of the story's plan as its `<id>.md: planned` commit holds it; undefined when git has none. */
export function gitPlanPhases(root: string, story: string, git: GitRun = gitRaw): string[] | undefined {
  const pattern = `^${story.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.md: planned`;
  const log = git(root, "log", "--all", "--format=%h", "-1", `--grep=${pattern}`);
  const hash = log.ok ? log.out.trim() : "";
  if (!hash) return undefined;
  const show = git(root, "show", `${hash}:${PLANS_READY_DIR}/${story}.md`);
  if (!show.ok) return undefined;
  const names = planPhases(show.out).map((p) => p.name);
  return names.length ? names : undefined;
}

/**
 * A phase line's `units` (its plan at `head_start`, its workers from its transcripts) and `conductor_usd`; each absent
 * when the transcripts, the plan or the phase cannot be found.
 */
function linePhaseUnits(root: string, line: RunLine): { units?: RunLine["units"]; conductor_usd?: number } {
  const subs = sessionSubagents(line.session, root);
  if (!subs) return {};
  const label = phaseLabel(line.phase);
  const plan = typeof line.head_start === "string" && line.head_start && label ? planAt(root, line.head_start, line.proposal) : null;
  const ids = plan && label ? phaseUnitIds(plan.text, label) : [];
  const conductor = conductorUsd(line.cost_usd, agentsByType(subs))["conductor_usd"];
  return { ...(ids.length ? { units: unitCosts(subs, ids) } : {}), ...(typeof conductor === "number" ? { conductor_usd: conductor } : {}) };
}

/** `--backfill [--write]`: the counts per field, and with `--write` the file rewritten (its old copy kept as `.bak`). */
function runBackfill(root: string, write: boolean): void {
  const state = join(root, "tmp", "state");
  const file = join(state, "full-runs.jsonl");
  // Every line is kept, in its place: one that `readRunLines` would skip is written back as it was.
  const raw = existsSync(file) ? readFileSync(file, "utf8").split("\n").filter((l) => l.trim()) : [];
  const parsed = raw.map(parseRunLine);
  const lines = parsed.filter((o): o is RunLine => o !== null);
  if (!lines.length) {
    console.log(`no lines in ${file}`);
    return;
  }
  const { lines: out, filled } = backfill(lines, {
    readings: history(join(state, "rate-limits.jsonl")),
    heavyRuns: readHeavyRuns(root),
    repo: root,
    storyEpic: (s) => storyEpic(root, s),
    planPhases: (s) => gitPlanPhases(root, s),
    phaseUnits: (line) => linePhaseUnits(root, line),
  });
  for (const f of BACKFILL_FIELDS) console.log(`${f}: ${filled[f] ?? 0} of ${lines.length} lines`);
  const recent = out.filter((l) => typeof l.start === "string" && l.start >= SCHEMA_2_SINCE);
  const lacking = recent.filter((l) => l.role === undefined || l.story === undefined || l.usage === undefined).length;
  console.log(`lines from ${SCHEMA_2_SINCE} on still without role, story or usage: ${lacking} of ${recent.length}`);
  if (!write) return;
  copyFileSync(file, `${file}.bak`);
  let next = 0;
  const text = raw.map((l, i) => (parsed[i] === null ? l : JSON.stringify(out[next++])));
  writeFileSync(file, `${text.join("\n")}\n`);
  console.log(`wrote ${file} (the old file is ${file}.bak)`);
}

/** `--conflicts`: the rankings, each story's areas from `root`'s backlog; the top rows printed, every row in `CONFLICTS_LOG`. */
function printConflicts(root: string, lines: RunLine[], json: boolean): void {
  const backlog = loadBacklog(checkoutAt(root), new Date());
  const byId = new Map(backlog.stories.map((s) => [s.id as string, s]));
  const ranking = rankConflicts(lines, (id) => {
    const story = byId.get(id);
    return story ? declaredAreas(backlog, story) : null;
  });
  if (json) {
    console.log(JSON.stringify(ranking, null, 2));
    return;
  }
  const log = tmpPath("logs", CONFLICTS_FILE);
  mkdirSync(dirname(log), { recursive: true });
  writeFileSync(log, `${formatConflictRanking(ranking).join("\n")}\n`);
  for (const line of formatConflictRanking(ranking, CONFLICTS_TOP)) console.log(clip(line));
  console.log(`\nfull listing: ${CONFLICTS_LOG}`);
}

function main(): void {
  const { flags } = cli.parse(process.argv.slice(2));
  const root = flags.root ?? REPO_ROOT;
  if (flags.backfill) {
    runBackfill(root, flags.write);
    return;
  }
  const story = flags.story;
  const sel: Selection = {
    since: flags.since,
    until: flags.until,
    stories: story ? story.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
    exclusive: flags.exclusive,
  };
  const lines = selectLines(readRunLines(join(root, "tmp", "state", "full-runs.jsonl")), sel);
  if (flags.conflicts) {
    printConflicts(root, lines, flags.json);
    return;
  }
  const stats = runStats(lines, history(join(root, "tmp", "state", "rate-limits.jsonl")));
  if (flags.json) console.log(JSON.stringify(stats, null, 2));
  else for (const line of format(stats)) console.log(line);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
