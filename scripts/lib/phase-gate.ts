/**
 * The runner's gate after a phase that hands off (docs/meta/procedures/queues.md#the-gate): the full `npm test`
 * passes (or the owner's full run that verify reused had no `test` key), and `npm run verify -- --since main --reuse`
 * has no new error in a file the handoff lists under
 * *Closed files*. A new error in a file a cluster left still names, or under *Open files*, does not count; a new
 * error that names no file counts, since it may be any file's. Its `test` keys are left to `npm test`. A changed test
 * file with no current doc-reads record, which verify names by no key, counts whoever owns the file.
 */
import { tmpRel } from "../../src/tmp-paths.ts";
import { parseTestFailures, testFailureLines } from "./build-output.ts";
import { h2Sections, sectionPaths } from "./handoff-check.ts";

/** The line that opens the full list of new keys at the end of `tmp/logs/verify-last.log` (`verify.ts`, `--last`). */
export const NEW_KEYS_MARK = "$ verify: new since the baseline";
/** What verify's closing list says, after their count and before their names, of changed test files with no current doc-reads record (`verify.ts`). */
export const UNRECORDED_MARK = "test file(s) this branch changed with no current doc-reads record:";
/** The full `npm test`'s log, and verify's, in the checkout they ran in. */
export const TEST_LOG = tmpRel("logs", "test-last.log");
export const VERIFY_LOG = tmpRel("logs", "verify-last.log");
/** The failing tests' lines a gate issue quotes from the test log; the rest are counted. */
const TEST_LINES = 30;
/** The new keys a gate issue quotes; the rest are counted. */
const KEYS_SHOWN = 10;

/** Where the runner leaves a failed gate's issues for the one fix session (`conduct.ts --fix-gate`), one per line. */
export function gateRel(name: string, phase: string): string {
  return tmpRel("state", "full-runs", `${name}-phase-${phase}-gate.txt`);
}

/** One new key from the closing list of a verify log, with every file it names: its context, then its `at` places. */
export type NewKey = { key: string; files: string[] };

/** The new keys a verify log lists after its {@link NEW_KEYS_MARK}; null when it holds no such list (verify did not finish). */
export function newVerifyKeys(log: string): NewKey[] | null {
  const at = log.lastIndexOf(`\n${NEW_KEYS_MARK}`);
  if (at < 0) return null;
  const out: NewKey[] = [];
  for (const line of log.slice(at + 1).split("\n").slice(1)) {
    const where = /^ {4}at (.+)$/.exec(line);
    if (where && out.length) {
      const places = where[1]!.split(", ").filter((p) => !p.startsWith("…"));
      const last = out[out.length - 1]!;
      for (const place of places) addFile(last.files, place.replace(/(?::\d+)+$/, "").replace(/\(\d+,\d+\)$/, ""));
      continue;
    }
    const key = /^ {2}(\S.*?) \| (.*)$/.exec(line);
    if (!key) continue;
    const files: string[] = [];
    const context = key[2]!.split(" | ")[0]!;
    if (/^\S+\.(?:md|ts|tsx|vue|csv|tsv|json|mjs|js)$/.test(context)) addFile(files, context);
    out.push({ key: line.trim(), files });
  }
  return out;
}

/** The changed test files with no current doc-reads record that a verify log names after its {@link NEW_KEYS_MARK}; empty when it names none. */
export function unrecordedTests(log: string): string[] {
  const at = log.lastIndexOf(`\n${NEW_KEYS_MARK}`);
  if (at < 0) return [];
  const line = log.slice(at).split("\n").find((l) => l.includes(UNRECORDED_MARK));
  return line === undefined ? [] : line.slice(line.indexOf(UNRECORDED_MARK) + UNRECORDED_MARK.length).trim().split(" ");
}

function addFile(files: string[], file: string): void {
  if (!files.includes(file)) files.push(file);
}

/** Whether `file` (repo-relative, or relative to a folder below it) is the path `named` or under it. */
function namedBy(file: string, named: string): boolean {
  return file === named || file.startsWith(`${named}/`) || named.endsWith(`/${file}`);
}

/**
 * The new keys of verify log `log` that fail the gate for the handoff `handoff`: a key naming a closed file that no
 * cluster left or open file names, or naming no file; never a `test` key. `held`: the rest, left to the clusters.
 */
export function closedFileErrors(log: string, handoff: string): { failing: string[]; held: number } | null {
  const keys = newVerifyKeys(log);
  if (keys === null) return null;
  const sections = h2Sections(handoff);
  const left = [...sectionPaths(sections.get("Clusters left") ?? []), ...sectionPaths(sections.get("Open files") ?? [])];
  const closed = sectionPaths(sections.get("Closed files") ?? []).filter((path) => !left.includes(path));
  const failing: string[] = [];
  let held = 0;
  for (const { key, files } of keys) {
    if (key.startsWith("test | ")) continue;
    if (!files.length || files.some((file) => closed.some((path) => namedBy(file, path)))) failing.push(key);
    else held += 1;
  }
  return { failing, held };
}

/**
 * The gate's issues from the log `log` of a verify that failed, for the handoff `handoff`: its new errors in closed files
 * (`closedFileErrors`), its unrecorded tests (`unrecordedTests`), and a log that lists neither a new key nor such a test,
 * since nothing in it then explains the failure. `held`: the new keys left to the clusters, or to `npm test`, do not count.
 */
export function verifyIssues(log: string, handoff: string): { issues: string[]; held: number } {
  const errors = closedFileErrors(log, handoff);
  if (errors === null) return { issues: [verifyIssue(null)], held: 0 };
  const unrecorded = unrecordedTests(log);
  const issues = [...(errors.failing.length ? [verifyIssue(errors.failing)] : []), ...(unrecorded.length ? [unrecordedIssue(unrecorded)] : [])];
  if (!unrecorded.length && !newVerifyKeys(log)?.length) issues.push(`${SINCE_MAIN} failed, and \`${VERIFY_LOG}\` names neither a new error nor an unrecorded test`);
  return { issues, held: errors.held };
}

/**
 * A failing test as the gate matches it across checkouts: the test file that declares it, relative to its checkout's
 * root, and its name; `lines` is its block of `testFailureLines`, which the gate's issue quotes.
 */
export type GateFailure = { file: string; name: string; lines: string[] };

/** The failing tests of the test log text `log` in checkout `root`; empty when the log lists none (a crash before the list). */
export function gateFailures(log: string, root: string): GateFailure[] {
  const failures = parseTestFailures(log, root);
  if (!failures.length) return [];
  // testFailureLines gives one block per failure, in order, each opening with `✖ ` (its other lines are indented).
  const blocks: string[][] = [];
  for (const line of testFailureLines(log, root)) {
    if (line.startsWith("✖ ")) blocks.push([line]);
    else blocks[blocks.length - 1]!.push(line);
  }
  return failures.map((f, i) => ({ file: f.testFile, name: f.name, lines: blocks[i]! }));
}

/** A rerun of failing test files: whether it passed, and the failing tests its log lists. */
export type TestRerun = { passed: boolean; failures: readonly GateFailure[] };

/** A failed full `npm test`'s failures, sorted by its reruns (`sortGateFailures`): those left to fix, and the two kinds that are not the branch's. */
export type SortedFailures = { kept: GateFailure[]; passedOnRerun: GateFailure[]; alsoOnMain: GateFailure[] };

const sameTest = (a: GateFailure, b: GateFailure): boolean => a.file === b.file && a.name === b.name;

/**
 * Sorts the branch's failing tests `branch` (the full `npm test`'s) by the rerun of their files on the branch, `rerun`,
 * and the rerun on `main` of the files still failing, `main` (null: it did not run). A failure passed on the rerun when
 * the rerun passed, or when it listed failures and not this one (a rerun that failed with no list vouches for none). Of
 * the rest, a failure is `main`'s too when `main`'s rerun lists the same test (its file and name), not merely its file.
 */
export function sortGateFailures(branch: readonly GateFailure[], rerun: TestRerun, main: TestRerun | null): SortedFailures {
  const out: SortedFailures = { kept: [], passedOnRerun: [], alsoOnMain: [] };
  for (const failure of branch) {
    const passed = rerun.passed || (rerun.failures.length > 0 && !rerun.failures.some((f) => sameTest(f, failure)));
    if (passed) out.passedOnRerun.push(failure);
    else if (main?.failures.some((f) => sameTest(f, failure))) out.alsoOnMain.push(failure);
    else out.kept.push(failure);
  }
  return out;
}

/** How the gate's log line and issue name a failing test. */
export function gateTestName(failure: GateFailure): string {
  return `"${failure.name}" in ${failure.file}`;
}

/** The runner's log line for a failing test of story `id` the gate drops (`sortGateFailures`) as not the branch's. */
export function droppedTestLine(id: string, failure: GateFailure, why: "rerun" | "main"): string {
  return `run-queue: ${id}: ${gateTestName(failure)} ${why === "main" ? "also fails on main" : "passed on a rerun"}; not the branch's`;
}

/**
 * The gate's issue for a failing `npm test`, quoting its failing tests from the text `log` of the test log in checkout
 * `root` (null: none). With `sorted`, the reruns' sorting of them, it quotes only the failures left (`kept`), and names
 * apart the ones dropped as not the branch's; the log then holds the branch's rerun of the failing files.
 */
export function testIssue(log: string | null, root: string, sorted?: SortedFailures): string {
  const lines = sorted ? sorted.kept.flatMap((f) => f.lines) : log === null ? [] : testFailureLines(log, root);
  const shown = lines.slice(0, TEST_LINES).join(" / ");
  const more = lines.length > TEST_LINES ? ` (… ${lines.length - TEST_LINES} more lines)` : "";
  const dropped = sorted ? droppedNote(sorted) : "";
  return `the full \`npm test\` fails${shown ? `: ${shown}${more}` : ""}; ${sorted ? "the rerun's" : "its"} output is in \`${TEST_LOG}\`${dropped}`;
}

/** The part of a test issue that names the failures the gate dropped; empty when it dropped none. */
function droppedNote({ passedOnRerun, alsoOnMain }: SortedFailures): string {
  const parts = [
    ...(passedOnRerun.length ? [`${passedOnRerun.map(gateTestName).join(", ")} passed on a rerun`] : []),
    ...(alsoOnMain.length ? [`${alsoOnMain.map(gateTestName).join(", ")} also fail${alsoOnMain.length === 1 ? "s" : ""} on main`] : []),
  ];
  return parts.length ? `; left out as not the branch's: ${parts.join("; ")}` : "";
}

/** The gate's verify, as its issues name it. */
const SINCE_MAIN = "`npm run verify -- --since main --reuse`";

/** The gate's issue for changed test files `tests` with no current doc-reads record: their names and the command that records them. */
function unrecordedIssue(tests: readonly string[]): string {
  const files = tests.join(" ");
  return `${SINCE_MAIN} found ${tests.length} changed test file(s) with no current doc-reads record: ${files}; run \`npm run test-doc-reads -- --write ${files}\` and commit the record`;
}

/** The gate's issue for verify's new errors in closed files, or for a verify that left no list of them. */
export function verifyIssue(failing: string[] | null): string {
  if (failing === null) return `${SINCE_MAIN} failed and \`${VERIFY_LOG}\` holds no list of new errors`;
  const shown = failing.slice(0, KEYS_SHOWN).join("; ");
  const more = failing.length > KEYS_SHOWN ? ` (… ${failing.length - KEYS_SHOWN} more: \`npm run verify -- --last\`)` : "";
  return `${SINCE_MAIN} has ${failing.length} new error(s) in closed files or naming no file: ${shown}${more}`;
}
