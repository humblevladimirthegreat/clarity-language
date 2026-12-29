/**
 * `--build N` (docs/meta/design-search.md#building): builds the top N candidates the last audit saved and runs the
 * oracle on each, writing a record per build (build-record.ts) for `--dossier`. A searched move is built and judged in
 * this process (build.ts, oracle.ts). A structural move is the paid part: a `worker` agent builds it in a unit worktree
 * from the proposal, and the oracle runs there, as `engine-diff --diff` against the worktree's fork and `--forms` on the
 * worker's candidate. Its estimate goes through the spending guard before any worker starts, and each build records
 * what it really cost, so the next estimate uses that in place of the prior.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { REPO_ROOT } from "../../../src/repo-paths.js";
import { resolveAlias } from "../models/registry.ts";
import { tmpPath } from "../../../src/tmp-paths.js";
import { addUnits } from "../../../.runner/node_modules/story-runner/src/exports/units.ts";
import type { SavedCandidates } from "./audit.js";
import type { BuildKind, BuildRecord, OracleSummary } from "./build-record.js";
import { applyCandidate, designCost, readCandidate, verdictOf, type Candidate, type Design, type Terms } from "./cost.js";
import type { RateTable } from "./frequency.js";
import { familyInput, MovesRefusal, treeJudge } from "./moves.js";
import { failures, judgedLine, VERDICTS, type Judged, type OracleReport, type Verdict } from "./oracle.js";
import { guardSpend, spentLine } from "./spending.js";
import type { Proposal } from "./structural.js";
import { sweepLine } from "./sweep.js";

/** How many searched candidates `--build` builds when it is given no N. Structural builds have no default. */
export const SEARCHED_BUILDS = 3;
/** The dollars one structural build is estimated at until a build has recorded its real cost. */
export const STRUCTURAL_BUILD_PRIOR_USD = 20;
/** The tier the `worker` agent builds a structural move on, resolved to its alias at the launch (`workerProcess`). */
export const WORKER_MODEL = "deep";
/** Where each structural build's real cost is recorded, for the next estimate. */
export const BUILD_COSTS = tmpPath("state", "design-search", "build-costs.json");
/** Where the worker writes its candidate file, inside its worktree. */
export const STRUCTURAL_CANDIDATE = "tmp/out/design-search/structural-candidate.json";
/** Where `engine-diff --diff` writes each difference, inside a checkout. */
const DIFF_LOG = "tmp/logs/engine-diff.txt";

const STEP = "design-search --build --structural";

/** A build refused before it starts: no saved audit, no structural proposal, or no N for a structural build. */
export class BuildRefusal extends Error {}

/** One candidate to build: its id, who builds it, its family, the move in a sentence, the route that led to it, and its candidate or proposal. */
export type BuildItem = { id: string; kind: BuildKind; family: string; move: string; route: string; candidate?: Candidate; proposal?: Proposal };

/**
 * The top N candidates of the last audit: its buildable recommendations in ranking order, or with `structural` its
 * structural proposals, which take an N with no default since their cost grows with it.
 */
export function buildQueue(saved: SavedCandidates | undefined, options: { structural: boolean; n?: number }): BuildItem[] {
  if (options.structural && options.n === undefined) throw new BuildRefusal("--build --structural takes N, with no default: each build is a paid worker, so its cost grows with N");
  if (!saved) throw new BuildRefusal(`no audit has saved its candidates: run --audit${options.structural ? " --structural" : ""} first`);
  const n = options.n ?? SEARCHED_BUILDS;
  if (options.structural) {
    if (!saved.structural.length) throw new BuildRefusal("the saved audit holds no structural proposal: run --audit --structural first");
    return saved.structural.slice(0, n).map((p) => ({ id: p.id, kind: "structural", family: p.item.family, move: `${p.item.title}: ${p.item.move}`, route: "audit, structural pass: a model's proposal", proposal: p.item }));
  }
  if (!saved.ranking.length) throw new BuildRefusal("the saved audit holds no buildable recommendation");
  return saved.ranking.slice(0, n).map((r) => ({ id: r.id, kind: "searched", family: r.family, move: r.text, route: `audit, ${r.pass} pass: ${r.rank}`, candidate: r.candidate! }));
}

// ── Cost record ──

/** One structural build's real cost. */
export type BuildCost = { id: string; usd: number; at: string };

/** The recorded costs, oldest first; none before the first build. */
export function readBuildCosts(path: string = BUILD_COSTS): BuildCost[] {
  // fallback: optional data: no structural build has run yet
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as { builds: BuildCost[] }).builds : [];
}

/** Appends one build's real cost to the record. */
export function recordBuildCost(cost: BuildCost, path: string = BUILD_COSTS): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify({ builds: [...readBuildCosts(path), cost] }, null, 2)}\n`);
}

/** The estimate of N structural builds: N times the mean recorded cost, or the prior before any build recorded one. */
export function estimateBuilds(n: number, costs: readonly BuildCost[]): { usd: number; from: string } {
  if (!costs.length) return { usd: n * STRUCTURAL_BUILD_PRIOR_USD, from: `the prior of $${STRUCTURAL_BUILD_PRIOR_USD} a build, since no build has recorded its cost` };
  const mean = costs.reduce((s, c) => s + c.usd, 0) / costs.length;
  return { usd: n * mean, from: `the mean of ${costs.length} recorded ${costs.length === 1 ? "build" : "builds"}, $${mean.toFixed(2)} each` };
}

// ── The oracle's summary ──

/** The count per verdict of some judged lines. */
function counts(list: readonly { verdict: Verdict }[]): Record<Verdict, number> {
  return Object.fromEntries(VERDICTS.map((v) => [v, list.filter((j) => j.verdict === v).length])) as Record<Verdict, number>;
}

/** Up to five lines of each failing verdict. */
function failureLines(failed: readonly Judged[]): string[] {
  return VERDICTS.slice(1).flatMap((v) => failed.filter((j) => j.verdict === v).slice(0, 5).map(judgedLine));
}

/** A searched build's oracle report as the record keeps it. */
export function summarizeOracle(report: OracleReport): OracleSummary {
  const failed = failures(report);
  const all = [...report.judged, ...(report.sweep?.results.flatMap((r) => (r.result ? [r.result] : [])) ?? [])];
  return {
    counts: counts(report.judged),
    skipped: report.skipped,
    ...(report.sweep ? { sweep: sweepLine(report.sweep) } : {}),
    failures: failureLines(failed),
    declared: all.filter((j) => j.declared).length,
    passes: failed.length === 0,
  };
}

/** The verdict of one difference class of `engine-diff --diff`: a parse that now accepts is gained, one that now rejects is lost, a sentence added is gained and one removed lost, the rest changed. */
export function differenceVerdict(cls: string): Verdict {
  if (/: reject to accept$/.test(cls) || / added$/.test(cls)) return "gained";
  if (/: accept to reject$/.test(cls) || / removed$/.test(cls)) return "lost";
  return "changed";
}

/**
 * A structural build's oracle: each line of the worktree's `engine-diff --diff` log (`class | text | before -> after`)
 * given its verdict, declared when the candidate's `declare` names its text, or when it is gained and one of the
 * candidate's own accept witnesses; with the `--forms` run's exit and lines when the candidate also trades.
 */
export function structuralOracle(log: string, candidate: Candidate, forms?: { code: number; out: string }): OracleSummary {
  const own = (candidate.rows?.add ?? []).flatMap((a) => (a.row.accept ?? []).map((w) => (typeof w === "string" ? w : w.text)));
  const judged = log
    .split("\n")
    .filter((l) => l.trim())
    .map((line) => {
      const [cls = "", text = ""] = line.split(" | ");
      const verdict = differenceVerdict(cls);
      const declared = candidate.declare?.some((d) => d.verdict === verdict && d.text === text) === true || (verdict === "gained" && own.includes(text));
      return { line, verdict, declared };
    });
  const failed = judged.filter((j) => !j.declared);
  const formsFailed = forms !== undefined && forms.code !== 0;
  return {
    counts: counts(judged),
    skipped: 0,
    failures: [...VERDICTS.slice(1).flatMap((v) => failed.filter((j) => j.verdict === v).slice(0, 5).map((j) => `  ${j.line}`)), ...(formsFailed ? [`  engine-diff --forms exited ${forms.code}:`, ...forms.out.trim().split("\n").slice(-10).map((l) => `    ${l}`)] : [])],
    declared: judged.filter((j) => j.declared).length,
    passes: failed.length === 0 && !formsFailed,
  };
}

// ── Scoring ──

/** What `--cost` says of a built candidate: the whole language's terms before and after, the verdict, and whether it is robust. */
export type Scored = Pick<BuildRecord, "before" | "after" | "verdict" | "robust">;
export type Scorer = (candidate: Candidate, family: string) => Scored;

/** The scorer of the tree: `designCost` before and after the candidate, and the moves judge's robustness on its family. */
export function treeScorer(design: Design, table: RateTable): Scorer {
  const before: Terms = designCost(design, table).whole.terms;
  return (candidate, family) => {
    const after = designCost(applyCandidate(design, candidate), table, design).whole.terms;
    let robust = false;
    try {
      robust = treeJudge(familyInput([family], { design, table }), table).robust(candidate);
    } catch (error) { // fallback: a family that is not searchable has no robustness to measure, so it is not robust
      if (!(error instanceof MovesRefusal)) throw error;
    }
    return { before, after, verdict: verdictOf(before, after), robust };
  };
}

// ── Searched builds ──

/** Builds a searched move in this process: the oracle's judge (`judgeCandidate` over the recorded sentences) and the scorer. */
export async function buildSearched(item: BuildItem, deps: { judge: (candidate: Candidate) => Promise<OracleReport>; score: Scorer; now?: () => Date }): Promise<BuildRecord> {
  const candidate = item.candidate!;
  const oracle = summarizeOracle(await deps.judge(candidate));
  return { id: item.id, kind: "searched", family: item.family, move: item.move, route: item.route, candidate, ...deps.score(candidate, item.family), oracle, builtAt: (deps.now ?? (() => new Date()))().toISOString() };
}

// ── Structural builds ──

/** A worker agent's run in a worktree: the prompt in, its cost in dollars out. */
export type WorkerRun = (cwd: string, prompt: string) => Promise<{ cost: number }>;
/** A command run in a checkout, its exit code and output. */
export type Shell = (cwd: string, command: string, args: readonly string[]) => { code: number; out: string };

/** The worker's prompt: the proposal, what to change, the candidate file to write, and what it never does. */
export function workerBrief(item: BuildItem): string {
  const p = item.proposal!;
  return [
    `You build one structural move of the design search (docs/meta/design-search.md#building) in this unit worktree, as a leaf: the design search's oracle judges your branch after you stop.`,
    ``,
    `The move, proposed by a model for the family ${p.family}: ${p.title}. ${p.move}`,
    `Why: ${p.why}. It is meant to lower: ${p.lowers.join(", ")}.`,
    ``,
    `Make the move as a change to the grammar rows (src/grammar/), the engine code that carries them out, and the grammar pages and doc examples that teach and use them, so the tree reads the move everywhere. Keep every check you run green.`,
    `Then write the candidate file ${STRUCTURAL_CANDIDATE} (a candidate as docs/meta/design-search.md#candidate gives it): "name": "${item.id}", any "trade" of closed spellings, the "rows" it removes and adds, and under "declare" each sentence whose reading the move means to change, with its verdict ("changed", "lost" or "gained") and its text as the base spells it.`,
    `Never commit, merge, rebase or push, and never touch the main checkout. Leave your changes uncommitted in this worktree: the oracle judges the tree as you leave it, and the dossier reads it there.`,
  ].join("\n");
}

/**
 * Builds one structural move: the worker in a fresh unit worktree, its changes left uncommitted there, then the oracle
 * there and the scorer on the worker's candidate. A worker that writes no candidate file fails the build.
 */
export async function buildStructural(item: BuildItem, deps: { worktree: (id: string) => string; worker: WorkerRun; shell: Shell; score: Scorer; now?: () => Date }): Promise<{ record: BuildRecord; spent: number }> {
  const wt = deps.worktree(item.id);
  const { cost } = await deps.worker(wt, workerBrief(item));
  const branch = deps.shell(wt, "git", ["rev-parse", "--abbrev-ref", "HEAD"]).out.trim();
  const file = join(wt, STRUCTURAL_CANDIDATE);
  const base = { id: item.id, kind: "structural" as const, family: item.family, move: item.move, route: item.route, worktree: { path: wt, branch }, builtAt: (deps.now ?? (() => new Date()))().toISOString() };
  if (!existsSync(file)) {
    const candidate: Candidate = { name: item.id };
    const oracle: OracleSummary = { counts: counts([]), skipped: 0, failures: [`  the worker wrote no candidate file (${STRUCTURAL_CANDIDATE})`], declared: 0, passes: false };
    return { record: { ...base, candidate, ...deps.score(candidate, item.family), oracle, cost: { estimateUsd: 0, spentUsd: cost } }, spent: cost };
  }
  const candidate = readCandidate(file);
  const diff = deps.shell(wt, "npm", ["run", "-s", "engine-diff", "--", "--diff"]);
  if (diff.code > 1) throw new Error(`engine-diff --diff in ${wt} exited ${diff.code}:\n${diff.out.slice(-2000)}`);
  const log = readFileSync(join(wt, DIFF_LOG), "utf8");
  const forms = candidate.trade ? deps.shell(wt, "npm", ["run", "-s", "engine-diff", "--", "--forms", file]) : undefined;
  const oracle = structuralOracle(log, candidate, forms);
  return { record: { ...base, candidate, ...deps.score(candidate, item.family), oracle, cost: { estimateUsd: 0, spentUsd: cost } }, spent: cost };
}

/**
 * The structural builds, through the spending guard: the estimate from the recorded costs is guarded before any worker
 * starts, each build's real cost is recorded as it ends, and what was spent is logged beside the estimate.
 */
export async function runStructuralBuilds(
  items: readonly BuildItem[],
  deps: Parameters<typeof buildStructural>[1] & { overCap: boolean; log?: (line: string) => void; costsPath?: string },
): Promise<BuildRecord[]> {
  const log = deps.log ?? console.log;
  const estimate = estimateBuilds(items.length, readBuildCosts(deps.costsPath));
  log(`${STEP}: ${items.length} ${items.length === 1 ? "build" : "builds"} (${items.map((i) => i.id).join(", ")}), a ${WORKER_MODEL} worker each; estimated from ${estimate.from}`);
  guardSpend(STEP, estimate.usd, deps.overCap, log);
  const records: BuildRecord[] = [];
  let spent = 0;
  for (const item of items) {
    const { record, spent: one } = await buildStructural(item, deps);
    spent += one;
    recordBuildCost({ id: item.id, usd: one, at: record.builtAt }, deps.costsPath);
    records.push({ ...record, cost: { estimateUsd: estimate.usd / items.length, spentUsd: one } });
  }
  log(spentLine(STEP, estimate.usd, spent));
  return records;
}

/** One build's report line: its id and move, the oracle's verdict, and the record's path. */
export function buildLine(r: BuildRecord): string {
  const c = r.oracle.counts;
  return `${r.id} (${r.kind}, ${r.family}): ${r.oracle.passes ? "passes" : "fails"}: same ${c.same}, changed ${c.changed}, lost ${c.lost}, gained ${c.gained}; ${r.verdict.verdict}${r.verdict.term ? ` (${r.verdict.term} ${r.verdict.by})` : ""}, ${r.robust ? "robust" : "not robust"}; ${r.move}`;
}

// ── The real processes ──

/** A fresh unit worktree for a build, as `npm run unit-worktree -- add build-<id>` makes it; its path. */
export function unitWorktree(id: string): string {
  return addUnits(REPO_ROOT, [`build-${id}`])[0]!;
}

/** Runs a command in a checkout, its output and error output together. */
export const shell: Shell = (cwd, command, args) => {
  const r = spawnSync(command, args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.error) throw r.error;
  return { code: r.status ?? 1, out: `${r.stdout}${r.stderr}` };
};

/** The real worker: `claude -p --agent worker` in the worktree on `model` (a tier or an alias) resolved, its cost read from the JSON result. */
export function workerProcess(model: string = WORKER_MODEL): WorkerRun {
  const alias = resolveAlias(model);
  return (cwd, prompt) =>
    new Promise((resolve, reject) => {
      const child = spawn("claude", ["-p", prompt, "--agent", "worker", "--model", alias, "--permission-mode", "auto", "--strict-mcp-config", "--output-format", "json"], { cwd, stdio: ["ignore", "pipe", "pipe"] });
      let stdout = "";
      let stderr = "";
      child.stdout.on("data", (chunk) => (stdout += chunk));
      child.stderr.on("data", (chunk) => (stderr += chunk));
      child.on("error", reject);
      child.on("close", (code) => {
        try {
          const json = JSON.parse(stdout) as { is_error?: boolean; result?: string; total_cost_usd?: number };
          if (json.is_error) throw new Error(json.result ?? "is_error");
          resolve({ cost: json.total_cost_usd ?? 0 });
        } catch (error) { // fallback: a worker run that fails is reported, as the rejection
          reject(new Error(`worker exited ${code}: ${error instanceof Error ? error.message : error}\n${stderr.slice(0, 500)}`));
        }
      });
    });
}
