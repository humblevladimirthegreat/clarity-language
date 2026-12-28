/**
 * What the runner's gate makes of a failed check (docs/meta/procedures/queues.md#the-gate): which errors of the result a
 * check wrote (`checkResultSchema`) fail a phase that hands off, which of the failures that `checks.failures` lists are
 * the branch's, and the words of the gate's issues. `gate-test-reruns.ts` runs the commands.
 */
import { tmpRel } from "../../src/tmp-paths.ts";
import { h2Sections, sectionPaths } from "./handoff-check.ts";
import type { CheckResult } from "./project-checks.ts";
import { MAIN_BRANCH } from "./this-project.ts";

/** The errors or failures a gate issue quotes; the rest are counted. */
const SHOWN = 10;
/** The last lines of a check's log an issue quotes when nothing lists what failed. */
const LOG_LINES = 15;

/** Where the runner leaves a failed gate's issues for the one fix session (`conduct.ts --fix-gate`), one per line. */
export function gateRel(name: string, phase: string): string {
  return tmpRel("state", "full-runs", `${name}-phase-${phase}-gate.txt`);
}

/** Whether `file` (repo-relative, or relative to a folder below it) is the path `named` or under it. */
function namedBy(file: string, named: string): boolean {
  return file === named || file.startsWith(`${named}/`) || named.endsWith(`/${file}`);
}

/** `items` joined with `join`, the ones past `SHOWN` counted. */
function listed(items: readonly string[], join: string): string {
  return `${items.slice(0, SHOWN).join(join)}${items.length > SHOWN ? ` (… ${items.length - SHOWN} more)` : ""}`;
}

/**
 * The gate's issues from the result `result` of `command`, a check that failed, for the handoff `handoff`: an error in a
 * file under *Closed files* that no cluster left or open file names, one that names no file, since it may be any file's,
 * one that counts `always`, and a result that names no error, since nothing then explains the failure. An error marked
 * `later` is left to the gate's next command, unless this is the `last`. `held`: the errors left to the clusters.
 */
export function resultIssues(command: string, result: CheckResult, handoff: string, last: boolean): { issues: string[]; held: number } {
  if (!result.errors.length) return { issues: [`\`${command}\` failed, and its result names no error`], held: 0 };
  const sections = h2Sections(handoff);
  const left = [...sectionPaths(sections.get("Clusters left") ?? []), ...sectionPaths(sections.get("Open files") ?? [])];
  const closed = sectionPaths(sections.get("Closed files") ?? []).filter((path) => !left.includes(path));
  const always = result.errors.filter((e) => e.always);
  const owned = result.errors.filter((e) => !e.always && (last || !e.later));
  const failing = owned.filter(({ files }) => !files.length || files.some((file) => closed.some((path) => namedBy(file, path))));
  return {
    issues: [
      ...(failing.length ? [`\`${command}\` has ${failing.length} new error(s) in closed files or naming no file: ${listed(failing.map((e) => e.message), "; ")}`] : []),
      ...always.map((e) => `\`${command}\` fails: ${e.message}`),
    ],
    held: owned.length - failing.length,
  };
}

/** What failed, as a line of `checks.failures` gives it: a file, from its checkout's root, and the test in it when the line names one. */
export type Failed = { file: string; name: string | null };

/** The failures that `text`, the output of `checks.failures`, lists: one a line, a file, or a file, a tab and a test's name. */
export function failuresIn(text: string): Failed[] {
  return text.split("\n").map((line) => line.replace(/\r$/, "")).filter((line) => line.trim()).map((line) => {
    const tab = line.indexOf("\t");
    return tab < 0 ? { file: line, name: null } : { file: line.slice(0, tab), name: line.slice(tab + 1) };
  });
}

/** A check run again: whether it passed, and the failures listed of it; none for one that failed with no list, or found nothing out. */
export type Rerun = { passed: boolean; failures: readonly Failed[] };

/** A failed check's failures, sorted by its reruns (`sortFailures`): those left to fix, and the two kinds that are not the branch's. */
export type SortedFailures = { kept: Failed[]; passedOnRerun: Failed[]; alsoOnMain: Failed[] };

const same = (a: Failed, b: Failed): boolean => a.file === b.file && a.name === b.name;

/**
 * Sorts the branch's failures `branch` by the rerun of their files on the branch, `rerun` (null: it did not run), and
 * the run on the main branch, `main` (null: it did not run). A failure passed on the rerun when the rerun passed, or when
 * it listed failures and not this one (a rerun that failed with no list vouches for none). Of the rest, a failure is
 * main's too when the run there lists the same test (its file and name), not merely its file.
 */
export function sortFailures(branch: readonly Failed[], rerun: Rerun | null, main: Rerun | null): SortedFailures {
  const out: SortedFailures = { kept: [], passedOnRerun: [], alsoOnMain: [] };
  for (const failure of branch) {
    const passed = rerun !== null && (rerun.passed || (rerun.failures.length > 0 && !rerun.failures.some((f) => same(f, failure))));
    if (passed) out.passedOnRerun.push(failure);
    else if (main?.failures.some((f) => same(f, failure))) out.alsoOnMain.push(failure);
    else out.kept.push(failure);
  }
  return out;
}

/** How the gate's log line and issue name a failure. */
export function failedName({ file, name }: Failed): string {
  return name === null ? file : `"${name}" in ${file}`;
}

/** The runner's log line for what `what` names, a failure of story `id` that the gate drops as not the branch's. */
export function droppedLine(id: string, what: string, why: "rerun" | "there-too"): string {
  return `run-queue: ${id}: ${what} ${why === "there-too" ? `also fails on ${MAIN_BRANCH}` : "passed on a rerun"}; not the branch's`;
}

/** The gate's issue for `command`, which failed with nothing listing what, quoting the end of its log's text `text` (null: it left none). */
export function failedIssue(command: string, log: string, text: string | null): string {
  const lines = (text ?? "").split("\n").map((line) => line.trim()).filter(Boolean).slice(-LOG_LINES);
  return `\`${command}\` fails${lines.length ? `: ${lines.join(" / ")}` : ""}; its output is in \`${log}\``;
}

/** The gate's issue for the failures of `command` left after the reruns, `sorted`, naming apart those dropped; `log`: the last output that lists them. */
export function failuresIssue(command: string, log: string, { kept, passedOnRerun, alsoOnMain }: SortedFailures): string {
  const dropped = [
    ...(passedOnRerun.length ? [`${listed(passedOnRerun.map(failedName), ", ")} passed on a rerun`] : []),
    ...(alsoOnMain.length ? [`${listed(alsoOnMain.map(failedName), ", ")} also fail${alsoOnMain.length === 1 ? "s" : ""} on ${MAIN_BRANCH}`] : []),
  ];
  return `\`${command}\` fails: ${listed(kept.map(failedName), ", ")}; the output is in \`${log}\`${dropped.length ? `; left out as not the branch's: ${dropped.join("; ")}` : ""}`;
}
