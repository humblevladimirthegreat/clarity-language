/**
 * The test cost budget (docs/meta/code-layout.md#test-cost). After a full `npm test` that passes, scripts/test.mjs
 * prints a `warning: test cost:` line for each test file over {@link TEST_FILE_BUDGET} with no row in
 * scripts/lib/test-cost-allow.tsv and for each row its file no longer needs; with `--budgets`, also for each test over
 * {@link TEST_BUDGET} whose file has no row, and for a run more than {@link SUITE_SLACK} over the suite record in
 * scripts/lib/test-times.tsv. It warns and never
 * fails: each head line asks whoever made a file or test slow to fix it now, and anyone else to see that a follow-up
 * names it. A full run on a busy machine can take twice its quiet time, so a likely new file finding, the kind a change
 * is asked to fix, is timed again alone and dropped when it is within the budget there. A test finding is not: the
 * slow tests of a full run are spread over dozens of files, and timing them alone would add minutes to every run.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { AREAS, areaOf } from "./story-areas.ts";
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
export const COST_DOC = "docs/meta/code-layout.md#test-cost";
const FOLLOW_UPS = "docs/backlog/follow-ups.md";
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
 * of test-times.tsv and the `allow` rows. The files over the budget come first, then the tests: in each, the likely
 * new ones first, since the change being checked most likely made them slow, then the rest, slowest first. The stale
 * rows come last.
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
  for (const [key, seconds] of tests) {
    const file = fileOfTest(key);
    slowest.set(file, Math.max(slowest.get(file) ?? 0, seconds));
    if (seconds > TEST_BUDGET && !allow.has(file)) slowTests.push({ kind: "test", path: key, seconds, recorded: recorded.get(file) });
  }
  for (const [path, seconds] of measured) {
    const finding = { path, seconds, recorded: recorded.get(path) };
    if (seconds > TEST_FILE_BUDGET && !allow.has(path)) over.push({ kind: "over", ...finding });
    else if (allow.has(path) && seconds < TEST_FILE_BUDGET * STALE_SHARE && (slowest.get(path) ?? 0) < TEST_BUDGET * STALE_SHARE) stale.push({ kind: "stale", ...finding });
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

const TO_DO = `One your change added or slowed: bring it under the budget now. Any other: add it to ${FOLLOW_UPS} unless an item there or an open story names it.`;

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
 * The warning lines for a run's `suite` line, its findings and the allow file's rows with no reason: `all` of them,
 * and `shown`, the head of that list with at most {@link SHOWN} file and test lines and a last line naming `listRel`,
 * where the caller saves `all`.
 */
export function costWarnings(findings: readonly CostFinding[], unreasoned: readonly number[], listRel: string, suite: readonly string[] = []): { shown: string[]; all: string[] } {
  const over = findings.filter((f) => f.kind === "over").length;
  const slow = findings.filter((f) => f.kind === "test").length;
  const head = [
    ...suite,
    ...(over ? [`warning: test cost: ${over} test file(s) over the ${TEST_FILE_BUDGET} s budget with no row in ${ALLOW_FILE} (${COST_DOC}). ${TO_DO}`] : []),
    ...(slow ? [`warning: test cost: ${slow} test(s) over the ${TEST_BUDGET} s budget whose file has no row in ${ALLOW_FILE} (${COST_DOC}). ${TO_DO}`] : []),
  ];
  const rows = unreasoned.map((n) => `warning: test cost: ${ALLOW_FILE} line ${n} gives no reason: say what the file covers that a cheaper test could not`);
  const lines = findings.map(findingLine);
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
 * The warnings for the last full run in checkout `root`, whose times are in `logsDir`, each likely new finding confirmed
 * with `aloneSeconds`; none when no run left times. The per-test budget and the suite record warn only with `budgets`
 * (`npm test -- --budgets`, or `TEST_BUDGETS=1` through the build and verify), for the work that is cutting the suite's
 * time: every other run would get lines it is not asked to act on.
 */
export function testCostReport(
  root: string,
  logsDir: string,
  listRel: string,
  aloneSeconds: (path: string) => number | undefined,
  budgets = false,
): { shown: string[]; all: string[] } {
  const run = readRunTimes(logsDir);
  // fallback: optional data: a checkout with no recorded times or no allow file has no rows to hold the run to.
  const read = (rel: string) => (existsSync(join(root, rel)) ? readFileSync(join(root, rel), "utf8") : "");
  const times = read(TIMES_FILE);
  const { allow, unreasoned } = parseAllow(read(ALLOW_FILE));
  const found = costFindings(run.files, run.tests, parseTimes(times), allow).filter((f) => budgets || f.kind !== "test");
  const suite = budgets ? suiteWarning(suiteSeconds(run.files), parseSuiteRecord(times)) : [];
  return costWarnings(confirmAlone(found, aloneSeconds), unreasoned, listRel, suite);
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
