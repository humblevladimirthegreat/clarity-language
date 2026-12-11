/**
 * The test cost budget (docs/meta/code-layout.md#test-cost). After a full `npm test` that passes, scripts/test.mjs
 * prints a `warning: test cost:` line for each test file over {@link TEST_FILE_BUDGET} that has no row in
 * scripts/lib/test-cost-allow.tsv, and for each row its file no longer needs. It warns and never fails: the first line
 * asks whoever made a file slow to fix it now, and anyone else to see that a follow-up names it. A full run on a busy
 * machine can take twice its quiet time, so a likely new finding, the kind a change is asked to fix, is timed again
 * alone and dropped when it is within the budget there.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { parseTimes, readRunTimes } from "./test-shards.ts";

/** Seconds a test file's tests may take in a full `npm test`, measured as test-times-reporter.mjs does. */
export const TEST_FILE_BUDGET = 5;
/** An allowed file under this many seconds no longer needs its row: far enough under the budget that a quiet run is no reason. */
const STALE_ALLOW_SECONDS = TEST_FILE_BUDGET * 0.6;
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

/** A file over the budget with no row, or a row whose file now runs well under it. */
export type CostFinding = { kind: "over" | "stale"; path: string; seconds: number; recorded: number | undefined; alone?: number };

/** A file over the budget whose recorded time was within it, or that has none: most likely made slow by the change being checked. */
export const likelyNew = (f: CostFinding): boolean => f.kind === "over" && (f.recorded === undefined || f.recorded <= TEST_FILE_BUDGET);

/**
 * The findings for one run's `measured` seconds per file, given the `recorded` rows of test-times.tsv and the `allow`
 * rows. A file over the budget whose recorded time was within it, or that has none, comes first, since the change
 * being checked most likely made it slow; then the rest, slowest first; then the stale rows.
 */
export function costFindings(measured: ReadonlyMap<string, number>, recorded: ReadonlyMap<string, number>, allow: ReadonlyMap<string, string>): CostFinding[] {
  const over: CostFinding[] = [];
  const stale: CostFinding[] = [];
  for (const [path, seconds] of measured) {
    const finding = { path, seconds, recorded: recorded.get(path) };
    if (seconds > TEST_FILE_BUDGET && !allow.has(path)) over.push({ kind: "over", ...finding });
    else if (seconds < STALE_ALLOW_SECONDS && allow.has(path)) stale.push({ kind: "stale", ...finding });
  }
  over.sort((a, b) => Number(likelyNew(b)) - Number(likelyNew(a)) || b.seconds - a.seconds || (a.path < b.path ? -1 : 1));
  stale.sort((a, b) => (a.path < b.path ? -1 : 1));
  return [...over, ...stale];
}

function findingLine(f: CostFinding): string {
  const s = f.seconds.toFixed(1);
  if (f.kind === "stale") return `warning: test cost: ${f.path} took ${s} s, well within the budget: remove its row from ${ALLOW_FILE}`;
  const note = f.recorded === undefined ? "no recorded time: new or newly slow" : f.recorded <= TEST_FILE_BUDGET ? `recorded ${f.recorded} s, within the budget` : `recorded ${f.recorded} s`;
  return `warning: test cost: ${f.path} ${s} s${f.alone === undefined ? "" : `, ${f.alone.toFixed(1)} s alone`} (${note})`;
}

/**
 * The warning lines for a run's findings and the allow file's rows with no reason: `all` of them, and `shown`, the head
 * of that list with at most {@link SHOWN} file lines and a last line naming `listRel`, where the caller saves `all`.
 */
export function costWarnings(findings: readonly CostFinding[], unreasoned: readonly number[], listRel: string): { shown: string[]; all: string[] } {
  const over = findings.filter((f) => f.kind === "over").length;
  const head = over
    ? [
        `warning: test cost: ${over} test file(s) over the ${TEST_FILE_BUDGET} s budget with no row in ${ALLOW_FILE} (${COST_DOC}). ` +
          `One your change added or slowed: bring it under the budget now. Any other: add it to ${FOLLOW_UPS} unless an item there names it.`,
      ]
    : [];
  const rows = unreasoned.map((n) => `warning: test cost: ${ALLOW_FILE} line ${n} gives no reason: say what the file covers that a cheaper test could not`);
  const lines = findings.map(findingLine);
  const all = [...head, ...lines, ...rows];
  if (lines.length <= SHOWN) return { shown: all, all };
  return { shown: [...head, ...lines.slice(0, SHOWN), `warning: test cost: … ${lines.length - SHOWN} more in ${listRel}`, ...rows], all };
}

/**
 * Each {@link likelyNew} finding timed again by `aloneSeconds` (its file run by itself; undefined when that failed):
 * dropped when within the budget there, else kept with that time beside the full run's.
 */
export function confirmAlone(findings: readonly CostFinding[], aloneSeconds: (path: string) => number | undefined): CostFinding[] {
  return findings.flatMap((f) => {
    if (!likelyNew(f)) return [f];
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
 * with `aloneSeconds`; none when no run left times.
 */
export function testCostReport(root: string, logsDir: string, listRel: string, aloneSeconds: (path: string) => number | undefined): { shown: string[]; all: string[] } {
  const run = readRunTimes(logsDir);
  const read = (rel: string) => (existsSync(join(root, rel)) ? readFileSync(join(root, rel), "utf8") : "");
  const recorded = parseTimes(read("scripts/lib/test-times.tsv"));
  const { allow, unreasoned } = parseAllow(read(ALLOW_FILE));
  return costWarnings(confirmAlone(costFindings(run.files, recorded, allow), aloneSeconds), unreasoned, listRel);
}
