/**
 * The test cost budget (docs/meta/testing.md#test-cost): each test file over {@link TEST_FILE_BUDGET} with no row in
 * scripts/lib/test-cost-allow.tsv, each row its file no longer needs, each test over {@link TEST_BUDGET} whose file
 * has no row, and a run more than {@link SUITE_SLACK} over the suite record in scripts/lib/test-times.tsv, all read
 * from the last full `npm test`, and each test file that started more processes than its row in
 * scripts/lib/test-processes.tsv allows (scripts/lib/test-processes.ts). By default they are hygiene findings, which `npm run hygiene` reports
 * ({@link costHygiene}); with `--budgets` (or `TEST_BUDGETS=1`), scripts/test.mjs also prints them as `warning: test
 * cost:` lines after a full run that passes ({@link testCostReport}). It never fails. A full run on a busy machine can
 * take twice its quiet time, so a likely new file finding is timed again alone and dropped when it is within the budget
 * there. A test finding is not: the slow tests of a full run are spread over dozens of files, and timing them alone
 * would add minutes to every run.
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

import { AREAS, areaOf } from "../../.runner/node_modules/story-runner/src/exports/project.ts";
import { PROCESS_FILE, parseProcessRecord, processFindings, processMessage, readRunProcesses, type ProcessFinding } from "./test-processes.ts";
import { parseSuiteRecord, parseTimes, readRunTimes } from "./test-shards.ts";

/** Seconds a test file's tests may take in a full `npm test`, measured as test-times-reporter.mjs does. */
export const TEST_FILE_BUDGET = 5;
/** Seconds one test may take in a full `npm test`, measured as test-times-reporter.mjs does. */
export const TEST_BUDGET = 0.5;
/** The share a full run's total test-seconds may exceed the suite record by before the check warns. */
export const SUITE_SLACK = 0.15;
/** An allowed file under this share of each budget, its own and its slowest test's, no longer needs its row: far enough under that a quiet run is no reason. */
const STALE_SHARE = 0.6;
export const TIMES_FILE = "scripts/lib/test-times.tsv";
export const ALLOW_FILE = "scripts/lib/test-cost-allow.tsv";
export const COST_DOC = "docs/meta/testing.md#test-cost";
/** File lines printed on stdout; the rest go to the full list. */
const SHOWN = 5;

/** The rows of test-cost-allow.tsv, `path<TAB>reason`: path → reason, and the line numbers of rows that give no reason. */
export function parseAllow(text: string): { allow: Map<string, string>; unreasoned: number[] } {
  const allow = new Map<string, string>();
  const unreasoned: number[] = [];
  text.split("\n").forEach((line, i) => {
    if (!line.trim() || line.startsWith("#")) return;
    const [path = "", reason = ""] = line.split("\t");
    if (!reason.trim()) unreasoned.push(i + 1);
    else allow.set(path.trim(), reason.trim());
  });
  return { allow, unreasoned };
}

/**
 * A file over its budget with no row (`over`), a test over its budget whose file has no row (`test`, its `path` the
 * test's key `<file> :: <name>` and `recorded` its file's), or a row whose file now runs well under both (`stale`).
 */
export type CostFinding = { kind: "over" | "test" | "stale"; path: string; seconds: number; recorded: number | undefined; alone?: number };

/** The test file of a test key `<file> :: <name>`, as test-times-reporter.mjs writes it. */
export const fileOfTest = (key: string): string => key.slice(0, key.indexOf(" :: "));

/**
 * A file or test over its budget whose file's recorded time was within the file budget, or that has none: most likely
 * made slow by the change being checked.
 */
export const likelyNew = (f: CostFinding): boolean => f.kind !== "stale" && (f.recorded === undefined || f.recorded <= TEST_FILE_BUDGET);

const byLikelyNew = (a: CostFinding, b: CostFinding) => Number(likelyNew(b)) - Number(likelyNew(a)) || b.seconds - a.seconds || (a.path < b.path ? -1 : 1);

/**
 * The findings for one run's `measured` seconds per file and `tests` seconds per test key, given the `recorded` rows
 * of test-times.tsv and the `allow` rows. A file that failed to load leaves one test under its own name and none of its
 * tests, so its seconds say nothing of its cost and its row is not stale. The files over the budget come first, then
 * the tests: in each, the likely new ones first, since the change being checked most likely made them slow, then the
 * rest, slowest first. The stale rows come last.
 */
export function costFindings(
  measured: ReadonlyMap<string, number>,
  tests: ReadonlyMap<string, number>,
  recorded: ReadonlyMap<string, number>,
  allow: ReadonlyMap<string, string>,
): CostFinding[] {
  const over: CostFinding[] = [];
  const slowTests: CostFinding[] = [];
  const stale: CostFinding[] = [];
  const slowest = new Map<string, number>();
  const loaded = new Set<string>();
  for (const [key, seconds] of tests) {
    const file = fileOfTest(key);
    if (key !== `${file} :: ${file}`) loaded.add(file);
    slowest.set(file, Math.max(slowest.get(file) ?? 0, seconds));
    if (seconds > TEST_BUDGET && !allow.has(file)) slowTests.push({ kind: "test", path: key, seconds, recorded: recorded.get(file) });
  }
  for (const [path, seconds] of measured) {
    const finding = { path, seconds, recorded: recorded.get(path) };
    if (seconds > TEST_FILE_BUDGET && !allow.has(path)) over.push({ kind: "over", ...finding });
    else if (allow.has(path) && loaded.has(path) && seconds < TEST_FILE_BUDGET * STALE_SHARE && (slowest.get(path) ?? 0) < TEST_BUDGET * STALE_SHARE) stale.push({ kind: "stale", ...finding });
  }
  stale.sort((a, b) => (a.path < b.path ? -1 : 1));
  return [...over.sort(byLikelyNew), ...slowTests.sort(byLikelyNew), ...stale];
}

function findingLine(f: CostFinding): string {
  const s = f.seconds.toFixed(1);
  if (f.kind === "stale") return `warning: test cost: ${f.path} took ${s} s with no test near the budget: remove its row from ${ALLOW_FILE}`;
  if (f.kind === "test") return `warning: test cost: ${f.path} ${s} s (${f.recorded === undefined ? "its file has no recorded time" : `its file recorded ${f.recorded} s`})`;
  const note = f.recorded === undefined ? "no recorded time: new or newly slow" : f.recorded <= TEST_FILE_BUDGET ? `recorded ${f.recorded} s, within the budget` : `recorded ${f.recorded} s`;
  return `warning: test cost: ${f.path} ${s} s${f.alone === undefined ? "" : `, ${f.alone.toFixed(1)} s alone`} (${note})`;
}

const TO_DO = "One your change added or slowed: bring it under the budget now. Any other is a hygiene finding (npm run hygiene): leave it.";
const TO_DO_PROCESSES =
  "One your change added: start fewer, or record a rise you mean with npm run test-processes -- --write FILE. Any other is a hygiene finding (npm run hygiene): leave it.";

/**
 * The line for a full run whose `total` test-seconds is more than {@link SUITE_SLACK} over the suite `record`, or none:
 * also none with no record.
 */
export function suiteWarning(total: number, record: number | undefined): string[] {
  if (record === undefined || (total - record) / record <= SUITE_SLACK) return [];
  const share = Math.round((total / record - 1) * 100);
  return [
    `warning: test cost: the full run's tests took ${Math.round(total)} s, ${share}% over the suite record of ${record} s in ${TIMES_FILE} (${COST_DOC}). ` +
      "Find what grew with `npm run test-times -- --areas` and `-- --tests`; a rise you meant is recorded with `npm run test-times -- --raise-record`.",
  ];
}

/**
 * The warning lines for a run's `suite` line, its findings, the allow file's rows with no reason and the files over
 * their process rows: `all` of them, and `shown`, the head of that list with at most {@link SHOWN} file, test and
 * process lines and a last line naming `listRel`, where the caller saves `all`.
 */
export function costWarnings(
  findings: readonly CostFinding[],
  unreasoned: readonly number[],
  listRel: string,
  suite: readonly string[] = [],
  processes: readonly ProcessFinding[] = [],
): { shown: string[]; all: string[] } {
  const over = findings.filter((f) => f.kind === "over").length;
  const slow = findings.filter((f) => f.kind === "test").length;
  const head = [
    ...suite,
    ...(over ? [`warning: test cost: ${over} test file(s) over the ${TEST_FILE_BUDGET} s budget with no row in ${ALLOW_FILE} (${COST_DOC}). ${TO_DO}`] : []),
    ...(slow ? [`warning: test cost: ${slow} test(s) over the ${TEST_BUDGET} s budget whose file has no row in ${ALLOW_FILE} (${COST_DOC}). ${TO_DO}`] : []),
    ...(processes.length ? [`warning: test cost: ${processes.length} test file(s) started more processes than their rows in ${PROCESS_FILE} allow (${COST_DOC}). ${TO_DO_PROCESSES}`] : []),
  ];
  const rows = unreasoned.map((n) => `warning: test cost: ${ALLOW_FILE} line ${n} gives no reason: say what the file covers that a cheaper test could not`);
  const lines = [...findings.map(findingLine), ...processes.map((f) => `warning: test cost: ${f.path} ${processMessage(f)}`)];
  const all = [...head, ...lines, ...rows];
  if (lines.length <= SHOWN) return { shown: all, all };
  return { shown: [...head, ...lines.slice(0, SHOWN), `warning: test cost: … ${lines.length - SHOWN} more in ${listRel}`, ...rows], all };
}

/**
 * Each {@link likelyNew} file finding timed again by `aloneSeconds` (its file run by itself; undefined when that
 * failed): dropped when within the budget there, else kept with that time beside the full run's. Test findings are kept
 * as they are.
 */
export function confirmAlone(findings: readonly CostFinding[], aloneSeconds: (path: string) => number | undefined): CostFinding[] {
  return findings.flatMap((f) => {
    if (f.kind !== "over" || !likelyNew(f)) return [f];
    const alone = aloneSeconds(f.path);
    if (alone === undefined) return [f];
    return alone <= TEST_FILE_BUDGET ? [] : [{ ...f, alone }];
  });
}

/**
 * The warning lines `npm run verify` prints under its PASS / FAIL line: all of them on a PASS; on a FAIL the test cost
 * lines become one naming `listRel`, so they do not stand between the verdict and the new keys.
 */
export function shownWarnings(warnings: readonly string[], pass: boolean, listRel: string): string[] {
  const isCost = (l: string) => l.startsWith("warning: test cost: ");
  const cost = warnings.filter(isCost);
  if (pass || !cost.length) return [...warnings];
  return [...warnings.filter((l) => !isCost(l)), `warning: test cost: ${cost.length} line(s) left out while verify fails: ${listRel}`];
}

/**
 * The findings, suite line and process findings of the last full run in checkout `root`, whose times and process counts
 * are in `logsDir`, each likely new file finding confirmed with `aloneSeconds`; null when no full run left times there.
 */
function lastRunCost(root: string, logsDir: string, aloneSeconds: (path: string) => number | undefined) {
  const run = readRunTimes(logsDir);
  if (!run.logs) return null;
  // fallback: optional data: a checkout with no recorded times or no allow file has no rows to hold the run to.
  const read = (rel: string) => (existsSync(join(root, rel)) ? readFileSync(join(root, rel), "utf8") : "");
  const times = read(TIMES_FILE);
  const { allow, unreasoned } = parseAllow(read(ALLOW_FILE));
  const findings = confirmAlone(costFindings(run.files, run.tests, parseTimes(times), allow), aloneSeconds);
  const processes = processFindings(readRunProcesses(logsDir).files, parseProcessRecord(read(PROCESS_FILE)));
  return { findings, unreasoned, total: suiteSeconds(run.files), record: parseSuiteRecord(times), processes };
}

/** The warning lines for the last full run, as {@link lastRunCost} reads it: none when no run left times. Printed by `npm test -- --budgets`. */
export function testCostReport(
  root: string,
  logsDir: string,
  listRel: string,
  aloneSeconds: (path: string) => number | undefined,
): { shown: string[]; all: string[] } {
  const cost = lastRunCost(root, logsDir, aloneSeconds);
  if (!cost) return { shown: [], all: [] };
  return costWarnings(cost.findings, cost.unreasoned, listRel, suiteWarning(cost.total, cost.record), cost.processes);
}

/** A hygiene finding of the test cost check: where it is and what it says. */
export type CostHygiene = { file: string; line: number; message: string };

/**
 * The last full run's cost as hygiene findings: each file, test and stale row of {@link costFindings}, a suite over its
 * record, each allow row with no reason, and each file over its process row. Null when no full run left times in `logsDir`.
 */
export function costHygiene(root: string, logsDir: string, aloneSeconds: (path: string) => number | undefined): CostHygiene[] | null {
  const cost = lastRunCost(root, logsDir, aloneSeconds);
  if (!cost) return null;
  const one = (f: CostFinding): CostHygiene => {
    const s = f.seconds.toFixed(1);
    const recorded = f.recorded === undefined ? "no recorded time" : `recorded ${f.recorded} s`;
    if (f.kind === "stale") return { file: f.path, line: 1, message: `${s} s with no test near the budget: remove its row from ${ALLOW_FILE}` };
    if (f.kind === "test") return { file: fileOfTest(f.path), line: 1, message: `test "${f.path.slice(f.path.indexOf(" :: ") + 4)}" ${s} s, over the ${TEST_BUDGET} s test budget (its file ${recorded})` };
    const alone = f.alone === undefined ? "" : `, ${f.alone.toFixed(1)} s alone`;
    return { file: f.path, line: 1, message: `${s} s${alone}, over the ${TEST_FILE_BUDGET} s file budget (${recorded})` };
  };
  const suite = suiteWarning(cost.total, cost.record).length
    ? [{ file: TIMES_FILE, line: 1, message: `the full run's tests took ${Math.round(cost.total)} s, more than ${Math.round(SUITE_SLACK * 100)}% over the suite record of ${cost.record} s` }]
    : [];
  const rows = cost.unreasoned.map((line) => ({ file: ALLOW_FILE, line, message: "an allow row with no reason: say what the file covers that a cheaper test could not" }));
  const processes = cost.processes.map((f) => ({ file: f.path, line: 1, message: processMessage(f) }));
  return [...suite, ...cost.findings.map(one), ...rows, ...processes];
}

/**
 * Times test file `file` run by itself, with the times reporter `reporter` writing to `logFile`: its seconds, or
 * undefined when the run crashed or timed out and left no complete log.
 */
export function timeAlone(root: string, reporter: string, logFile: string, file: string): number | undefined {
  rmSync(logFile, { force: true });
  const tsx = join(root, "node_modules", ".bin", "tsx");
  spawnSync(tsx, ["--test", `--test-reporter=${reporter}`, `--test-reporter-destination=${logFile}`, file], {
    cwd: root,
    stdio: "ignore",
    timeout: 180_000,
    env: { ...process.env, CLAUDE_CODE_REMOTE: undefined },
  });
  let log: { files: Record<string, number> };
  try {
    log = JSON.parse(readFileSync(logFile, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code !== "ENOENT" && !(error instanceof SyntaxError)) throw error;
    return undefined; // fallback: optional data: a run that crashed or timed out leaves no complete log, so no alone time
  } finally {
    rmSync(logFile, { force: true });
  }
  return log.files[file];
}

/** The line `npm run test-times -- --alone` prints for a file's `seconds` run by itself, by the rule of {@link confirmAlone}. */
export function aloneVerdict(file: string, seconds: number): string {
  const verdict = seconds <= TEST_FILE_BUDGET ? "within budget: no tuning and no row needed" : `over: time its parts, then make it faster only when the parts you can remove bring it within the budget; otherwise add a row to ${ALLOW_FILE}`;
  return `${file}: ${seconds.toFixed(1)} s alone, file budget ${TEST_FILE_BUDGET} s: ${verdict}`;
}

/** A full run's total test-seconds: the sum of its files' seconds, which the suite record holds. */
export const suiteSeconds = (files: ReadonlyMap<string, number>): number => [...files.values()].reduce((sum, s) => sum + s, 0);

/** One area's row of `npm run test-times -- --areas`: its test files, tests and seconds, and the seconds of its tests over {@link TEST_BUDGET}. */
export type AreaTimes = { area: string; files: number; tests: number; seconds: number; over: number };

/**
 * Each area's row for a full run's `files` and `tests` seconds, in `AREAS` order, then `none` for the test files no
 * area owns, then `total`. Every test over the budget counts, an allowed file's included, so a trim's drop shows. A
 * file whose tests run concurrently has tests whose seconds overlap, so a file's over-budget seconds are capped at its
 * own seconds (a test of a helper module, which has none, is not capped).
 */
export function areaTimes(files: ReadonlyMap<string, number>, tests: ReadonlyMap<string, number>): AreaTimes[] {
  const rows = new Map<string, AreaTimes>([...AREAS, "none"].map((area) => [area, { area, files: 0, tests: 0, seconds: 0, over: 0 }]));
  const rowOf = (path: string) => rows.get(areaOf(path) ?? "none")!;
  for (const [path, seconds] of files) {
    const row = rowOf(path);
    row.files++;
    row.seconds += seconds;
  }
  const over = new Map<string, number>();
  for (const [key, seconds] of tests) {
    const file = fileOfTest(key);
    rowOf(file).tests++;
    if (seconds > TEST_BUDGET) over.set(file, (over.get(file) ?? 0) + seconds);
  }
  for (const [file, seconds] of over) rowOf(file).over += Math.min(seconds, files.get(file) ?? seconds);
  const all = [...rows.values()];
  const sum = (field: "files" | "tests" | "seconds" | "over") => all.reduce((n, row) => n + row[field], 0);
  return [...all, { area: "total", files: sum("files"), tests: sum("tests"), seconds: sum("seconds"), over: sum("over") }];
}

/** The lines `npm run test-times -- --areas` prints for {@link areaTimes}' rows: a header, then one aligned line a row. */
export function areaLines(rows: readonly AreaTimes[]): string[] {
  const cells = (r: AreaTimes) => [r.area, String(r.files), String(r.tests), r.seconds.toFixed(1), r.over.toFixed(1)];
  const table = [["area", "files", "tests", "seconds", `over ${TEST_BUDGET} s`], ...rows.map(cells)];
  const widths = table[0]!.map((_, i) => Math.max(...table.map((row) => row[i]!.length)));
  return table.map((row) => row.map((cell, i) => (i ? cell.padStart(widths[i]!) : cell.padEnd(widths[i]!))).join("  ").trimEnd());
}
