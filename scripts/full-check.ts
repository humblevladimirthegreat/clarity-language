/**
 * Runs the checks too slow for a build, all together and now and then (docs/meta/full-check.md): each to a verdict, the
 * next one whatever the last one found. `--save-passes` keeps which passed, and `--blame` finds the merge that broke one.
 */
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join, normalize } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.ts";
import { tmpRel } from "../src/tmp-paths.ts";
import { outliveClosedPipe } from "./lib/closed-pipe.ts";
import { blameCases, blameLines, casesFailing, commitLine, mergesSince, removeBlameTree } from "./lib/full-check-blame.ts";
import { cheatSheetPrint, claimsEveryWord, everyCase, formsDrill, grammarCheck, noCacheBuild, roundTripVariants, solverLaws, truthCheck } from "./lib/full-check-output.ts";
import { differsFrom, passesAfter, PASSES_REL, readPasses, treeCode, writePasses } from "./lib/full-check-passes.ts";
import { readRecords } from "./lib/full-check-records.ts";
import { formTrades, TRADES } from "./lib/full-check-trades.ts";
import { type CheckResult, Commands, failureLines, type FullCheck, LINES_REL, NotRun, outputRel, resultLine, RESULTS_REL, type RunDeps, runChecks, Stopped, type Tree, withResult, writeResults } from "./lib/full-check-run.ts";
import { waitForMemory } from "../.runner/node_modules/story-runner/src/exports/locks.ts";

/** Every check, in the order they run. */
export const CHECKS: readonly FullCheck[] = [
  { name: "truth-check", finds: "a wrong answer of the solver, on every question and pair of the `truth` rules, or a mark to change", runs: "npm run truth-check -- --full", run: truthCheck },
  { name: "solver-laws", finds: "an answer that breaks a law nothing covers, or a list entry that covers nothing", runs: "npm run solver-laws -- --jobs 4", run: solverLaws },
  { name: "claims-every-word", finds: "two words of one kind that a claim's sentence reads differently", runs: "npm run claims -- --every-word", run: claimsEveryWord },
  { name: "grammar-check", finds: "a sentence with two trees or none, or a grammar that does not prove there is one", runs: "npm run grammar-check", run: grammarCheck },
  { name: "cheat-sheet-print", finds: "a page break no <PageBreak /> asks for, or a split table, on a printed sheet", runs: "npm run lint:cheat-sheet-print", run: cheatSheetPrint },
  { name: "no-cache-build", finds: "a build job or a test that fails, and whether a cache would have skipped it", runs: "BUILD_NO_CACHE=1 TEST_NO_CACHE=1 npm run build", run: noCacheBuild },
  { name: "read-records", finds: "a file a test reads and its key lacks, so a change to it would be skipped", runs: "npm run test-doc-reads -- --write --all --jobs 4", run: readRecords },
  { name: "forms-drill", finds: "a set of spellings whose drill no longer gives the result its saved baseline holds", runs: "npm run forms -- --drill --compare", run: formsDrill },
  { name: "form-trades", finds: "a text, a tool or an engine that names a form by its letters, so it does not follow when two forms trade their spellings", runs: "npm run retie-docs -- --forms MAP --write, then npm run build, in a scratch tree for each of two trades", run: formTrades },
  { name: "round-trip-variants", finds: "a changed doc example the realizer no longer writes back, by the variants' stored ratchet", runs: "npm run round-trip -- --variants --check", run: roundTripVariants },
  { name: "goal-slices", finds: "a goal whose slice of the wizard store answers otherwise than the whole store", runs: "TEST_EVERY_CASE=1 npm test -- src/knowledge/slice.test.ts", run: (tree) => everyCase(tree, "src/knowledge/slice.test.ts") },
  { name: "word-diff", finds: "an ordered choice of the word grammar whose reversal the differential test does not see, or a choice listed as free whose order matters", runs: "TEST_EVERY_CASE=1 npm test -- src/forms/word-diff.test.ts", run: (tree) => everyCase(tree, "src/forms/word-diff.test.ts") },
  { name: "trial-copies", finds: "an act of the wizard's world after which a trial copy says otherwise than the world", runs: "TEST_EVERY_CASE=1 npm test -- src/game/trial-copy.test.ts", run: (tree) => everyCase(tree, "src/game/trial-copy.test.ts") },
  { name: "act-descriptions", finds: "an act of the wizard's world that changes what its description does not say, or a need that the solver gets wrong of a copy", runs: "TEST_EVERY_CASE=1 npm test -- src/game/descriptions.test.ts", run: (tree) => everyCase(tree, "src/game/descriptions.test.ts") },
];
const NAMES = CHECKS.map(({ name }) => name);
/** How many failures of a check are printed; the lines file has them all. */
const SHOWN = 5;

const isCheck = (value: string): true | string => NAMES.includes(value) || `a check: ${NAMES.join(", ")}`;
const TRADE_NAMES = TRADES.map(({ name }) => name);
const isTrade = (value: string): true | string => TRADE_NAMES.includes(value) || `a trade: ${TRADE_NAMES.join(", ")}`;

const cli = defineCli({
  summary: [
    "Runs the checks too slow for a build, one after another, and carries on past one that fails: about two and a half hours in all.",
    `Prints a line for each, its verdict and its time. Every failure is in ${LINES_REL}, one line each, and in`,
    `${RESULTS_REL}, and what a check's command printed in ${tmpRel("logs", "full-check-NAME.log")}. A check that crashed or`,
    "did not get the memory it needs is `not run`, neither a pass nor a failure. Nothing else runs this command.",
    "The checks:",
    ...CHECKS.map(({ name, finds }) => `  ${name.padEnd(20)} ${finds}`),
  ].join("\n"),
  flags: {
    check: { type: "string", value: "NAME", check: isCheck, help: "run one check only, and keep the last results of the others" },
    only: { type: "string", value: "FILE", check: (value) => existsSync(join(REPO_ROOT, value)) || "a file of the repo, by its path from the root", help: "with --check read-records: record and compare only FILE, when it is a test, or each test whose key leads to FILE; keeps no result, so it is no pass of the check" },
    trade: { type: "string", value: "NAME", check: isTrade, help: `with --check form-trades: make one trade only (${TRADE_NAMES.join(", ")}); a trade builds the commit, so commit the docs the code cites first; keeps no result, so it is no pass of the check` },
    blame: { type: "string", value: "NAME", check: isCheck, help: "run nothing else: find the merge since the check's last pass on which each failing case of the last run first fails, in a worktree of its own" },
    "save-passes": { type: "boolean", help: `run nothing: write the checks of the last run that passed to ${PASSES_REL}, each with the commit of main it ran on` },
  },
  exits: {
    0: ["every check that ran passed", "the passes saved, or the search done"],
    1: ["a check failed or did not run", "the passes refused: the code is not a commit of main's", "a commit the search needed could not be tried"],
    2: ["--blame, --check and --save-passes together", "--only without --check read-records", "--trade without --check form-trades"],
  },
});

/** The last run's results under `root`, none when there was no run. */
function lastResults(root: string): CheckResult[] {
  const file = join(root, RESULTS_REL);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as { checks: CheckResult[] }).checks : [];
}

const memory: RunDeps["memory"] = (step) => waitForMemory(step, { root: REPO_ROOT });

/**
 * Runs `checks` over the checkout at `root`, printing each one's line as it ends, and keeps the results and the
 * failures under `keepIn`. Gives the exit code.
 */
export async function runAndKeep(checks: readonly FullCheck[], root: string, commands: Commands, keepIn = root): Promise<number> {
  let kept = checks.length === CHECKS.length ? [] : lastResults(keepIn);
  writeResults(keepIn, kept);
  for (const { name } of checks) rmSync(join(keepIn, outputRel(name)), { force: true });
  // Each check's output has a log of its own.
  const treeOf = ({ name }: FullCheck) => commands.tree(root, join(keepIn, outputRel(name)));
  const results = await runChecks(checks, treeOf, { memory, now: Date.now, code: () => treeCode(root) }, (result) => {
    kept = withResult(kept, result, NAMES);
    writeResults(keepIn, kept);
    const lines = failureLines(result);
    for (const line of lines.slice(0, SHOWN)) console.log(`  ${line.slice(0, 400)}`);
    if (lines.length > SHOWN) console.log(`  … ${lines.length - SHOWN} more in ${LINES_REL}`);
    console.log(resultLine(result));
  });
  const passed = results.filter(({ verdict }) => verdict === "passed").length;
  console.log(`\nfull-check: ${passed} of ${results.length} passed; every failure in ${LINES_REL}`);
  for (const result of results) console.log(`  ${resultLine(result)}`);
  return passed === results.length ? 0 : 1;
}

/**
 * Runs part of the check `name` over `tree`, as `run` does it, and prints every failure. It keeps no result, since a pass
 * of a part is none of the check. Gives the exit code.
 */
async function runPart(name: string, run: FullCheck["run"], tree: Tree, deps: RunDeps): Promise<number> {
  const check: FullCheck = { ...CHECKS.find((one) => one.name === name)!, run };
  const [result] = await runChecks([check], () => tree, deps, (one) => {
    for (const line of failureLines(one)) console.log(`  ${line}`);
    console.log(resultLine(one));
  });
  return result!.verdict === "passed" ? 0 : 1;
}

/** Runs `read-records` for `file` alone ({@link readRecords}), and prints how many tests it compared ({@link runPart}). */
export const runOnly = (file: string, tree: Tree, deps: RunDeps, read: typeof readRecords = readRecords): Promise<number> =>
  runPart("read-records", (on) => read(on, undefined, undefined, file), tree, deps);

/** Runs `form-trades` for the trade `name` alone ({@link formTrades}, {@link runPart}). */
export const runTrade = (name: string, tree: Tree, deps: RunDeps, make: typeof formTrades = formTrades): Promise<number> =>
  runPart("form-trades", (on) => make(on, undefined, undefined, TRADES.filter((trade) => trade.name === name)), tree, deps);

function savePasses(root: string): number {
  const after = passesAfter(readPasses(root), lastResults(root), (commit) => differsFrom(root, commit), NAMES);
  if ("refused" in after) {
    console.error(`full-check: no pass saved: ${after.refused}`);
    return 1;
  }
  writePasses(root, after.passes);
  console.log(after.saved.length ? `full-check: saved the pass of ${after.saved.join(", ")} in ${PASSES_REL}` : `full-check: no check of the last run passed, so ${PASSES_REL} is as it was`);
  return 0;
}

async function blame(root: string, name: string, commands: Commands): Promise<number> {
  const check = CHECKS.find((one) => one.name === name)!;
  const last = lastResults(root).find((result) => result.name === name);
  if (!last?.failures.length) {
    console.log(`${name}: the last run left no failing case, so there is nothing to search`);
    return 0;
  }
  const pass = readPasses(root)[name]?.commit;
  if (pass === undefined) {
    console.log(`${name}: no pass is recorded in ${PASSES_REL}, so there is no range to search`);
    return 0;
  }
  const commits = mergesSince(root, pass, last.code.head);
  if (!commits) return cli.refuse(`${name} last passed on ${pass.slice(0, 12)}, which the last run's commit ${last.code.head.slice(0, 12)} does not hold`);
  try {
    const cases = [...new Set(last.failures.map((one) => one.case))];
    console.log(`${name}: ${cases.length} failing case(s), ${commits.length - 1} commit(s) of main since its last pass`);
    const found = await blameCases(cases, commits, casesFailing(root, check, last.failures, commands, memory));
    for (const line of blameLines(name, found, pass, (commit) => commitLine(root, commit))) console.log(line);
    return 0;
  } catch (error) {
    if (!(error instanceof NotRun)) throw error;
    console.error(`${name}: the search stopped, since the check did not run there: ${error.message}`);
    return 1;
  } finally {
    removeBlameTree(root);
  }
}

async function main(): Promise<number> {
  const { flags } = cli.parse(process.argv.slice(2));
  // A run takes hours and keeps its results in files, so it goes on when its reader is gone.
  outliveClosedPipe();
  if ([flags.check !== undefined, flags.blame !== undefined, flags["save-passes"]].filter(Boolean).length > 1) return cli.refuse("--check, --blame and --save-passes each go alone");
  if (flags.only !== undefined && flags.check !== "read-records") return cli.refuse("--only goes with --check read-records");
  if (flags.trade !== undefined && flags.check !== "form-trades") return cli.refuse("--trade goes with --check form-trades");
  if (flags["save-passes"]) return savePasses(REPO_ROOT);
  const commands = new Commands();
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const) process.once(signal, () => commands.stop(signal));
  try {
    if (flags.blame !== undefined) return await blame(REPO_ROOT, flags.blame, commands);
    if (flags.only !== undefined || flags.trade !== undefined) {
      const log = join(REPO_ROOT, outputRel(`${flags.check}-only`));
      rmSync(log, { force: true });
      const [tree, deps]: [Tree, RunDeps] = [commands.tree(REPO_ROOT, log), { memory, now: Date.now, code: () => treeCode(REPO_ROOT) }];
      return flags.trade !== undefined ? await runTrade(flags.trade, tree, deps) : await runOnly(normalize(flags.only!), tree, deps);
    }
    return await runAndKeep(flags.check === undefined ? CHECKS : CHECKS.filter(({ name }) => name === flags.check), REPO_ROOT, commands);
  } catch (error) {
    if (!(error instanceof Stopped)) throw error;
    console.error(`full-check: ${error.message}`);
    return 1;
  }
}

if (process.argv[1] === import.meta.filename) process.exitCode = await main();
