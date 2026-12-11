/**
 * One quiet check per item: cheat-sheet blocks, build, and tests, compared with a saved baseline.
 *
 * Run: npm run verify -- --baseline          save the current errors to tmp/state/verify-baseline.json
 *      npm run verify -- --baseline --reuse  copy the last full run's keys instead, when only docs/backlog/, docs/plans/ and tmp/ changed since (rerunning the jobs that read the first two)
 *      npm run verify -- --baseline --reuse --snapshot [--harness]
 *                                            the same, but a full build runs in a throwaway worktree of HEAD, so you can edit meanwhile (see below)
 *      npm run verify                        print PASS/FAIL, errors new since the baseline, and a resolved count
 *      npm run verify -- --allow-generate    also treat checkpoint errors on allowlist **generate** rows as expected
 *      npm run verify -- --fast              skip tests (cheat-sheet blocks and build only)
 *      npm run verify -- --changed           check only this checkout's uncommitted change (see below)
 *      npm run verify -- --since REV         --changed, plus what the branch has committed since REV
 *      npm run verify -- --last              print the last run's new errors again, all of them, without building
 *      npm run verify -- --wait              block until no baseline or build of this checkout runs, then print the saved baseline's line
 *      npm run verify -- --help              print this comment and exit, before any other work (also -h)
 *
 * Steps: `cheat-sheet-blocks --write`, then `node scripts/build.mjs` (which runs `npm test` as one
 * of its jobs, so tests run once). Keys come from the build's full log, tmp/logs/build-last.log, not
 * its stdout. Output stays under about 30 lines; the full log is in tmp/logs/verify-last.log. Exit
 * code 0 means no new errors. A failed run lists at most about 22 lines of new keys, then one
 * `rerun: npm test -- …` line naming every test file behind its new test keys, and for new `lint meta docs`
 * keys a `rerun: npm run lint:meta-docs -- …` line naming the files they were printed at; the full list of new
 * keys goes at the end of tmp/logs/verify-last.log, and `--last` prints it again without building.
 * A full run prints a start line at once and, while it runs, the log
 * gains the cheat-sheet step's output and then the build's status lines, one per job as it
 * finishes, so a run in the background shows progress; at the end the log holds the full output.
 *
 * A full run (not --fast, --changed or --since) also writes tmp/state/verify-last-full.json: its raw
 * keys and the HEAD it started on, unless tracked files outside docs/backlog/, docs/plans/ and tmp/ were changed
 * then (it removes a stale record). --baseline records `head` too, and `ran`, the jobs its build
 * reached: it names the ones it did not, and a later verify notes the new keys from those jobs, which
 * may predate the change (it still fails on them). `--baseline --reuse` copies that
 * record's keys into the baseline when its commit still exists and the commits since it and the
 * tracked changes now touch only docs/backlog/, docs/plans/ and tmp/ (scripts/lib/verify-reuse.ts). Every such
 * record is also filed in the clone's shared store, `verify-full/` in the common git directory (the newest 20), under
 * its commit's inputs key, a hash of the tree without those three folders. When this checkout's own record does not
 * serve, --reuse takes the one filed under HEAD's key, from any checkout of the clone, and its line names the commit
 * and the checkout the keys came from (`BASELINE reused from <sha> (<checkout folder>)`); otherwise it prints its
 * own record's reason and runs the full baseline. Some jobs read the first two folders (`lint anchors`, `lint meta docs`,
 * and the tests the doc-reads map records as reading a changed file there, untracked ones included), so a reuse
 * reruns those, in seconds, and takes their keys from the rerun; a rerun job that fails with no error line runs the
 * full baseline instead. --reuse needs --baseline.
 *
 * --snapshot (with --baseline, not --fast) reads HEAD once, at the start, and builds that commit, even if you commit
 * meanwhile. Its reuse judges that commit, not the tree, so your edits neither block a reuse nor reach the build; when
 * the tree has a change outside the three folders, the reuse's reruns run in a snapshot of the commit. When the build
 * must run, it takes this checkout's heavy lock exclusive and a slot, makes a detached worktree of the commit at
 * tmp/worktrees/<checkout folder>.baseline of the main checkout (seeded as a run worktree: node_modules and .venv
 * linked, tmp/cache/ and tmp/state/ copied), runs `verify --baseline` there, writes its baseline into this checkout's
 * tmp/state/verify-baseline.json with that commit as `head`, copies its log to tmp/logs/verify-last.log, and removes
 * the worktree, whether the build passed, failed or was stopped by a signal (scripts/lib/verify-snapshot.ts). This
 * checkout's scoped checks and --wait wait for it, as for a baseline built here; the heavy-run log names this
 * checkout. When every run it was asked for is reused, it makes no worktree and takes no lock.
 *
 * --harness (with --snapshot) adds the `engine-diff` start save: with --reuse, a record that serves the snapshot's
 * commit (this checkout's own, or the shared store's for its engine-inputs key) is written to tmp/state/engine-diff.json
 * without running the engines; otherwise `engine-diff --save` runs in the same snapshot, first, under this checkout's
 * `engine-diff` harness lock and the same hold of its heavy lock and slot. Its record goes into this checkout's
 * tmp/state/engine-diff.json with the snapshot's commit as `head` and `clean` true, and its run line into
 * tmp/state/engine-diff-run.json, so `npm run engine-diff -- --wait` here blocks until it ends and prints it.
 *
 * A build that exits nonzero with no failed job line never reached its jobs (it died spawning a tool, say):
 * verify prints FAIL whatever the baseline holds, --baseline saves nothing, and a full run removes its
 * verify-last-full.json, so no later run can match a crash as a key.
 *
 * --changed scopes the check to `git status --porcelain` (modified, added and untracked files; workers
 * never commit, so that is the unit's whole change); on a clean tree it says it checked nothing, and how
 * many commits HEAD is past main for `--since main`. It takes its orchestrator's heavy lock shared
 * (scripts/lib/heavy-lock.mjs): scoped checks run side by side, and wait only for that orchestrator's
 * full build. In a unit worktree with no baseline of its own, it then reads the orchestrator's (so it
 * waits for a running baseline first), and warns when that baseline is not from the unit's fork
 * commit (scripts/lib/unit-baseline.ts). `--since REV` adds the
 * paths that differ between HEAD and its merge base with REV, so a committed branch (or a rebase)
 * is checked against what it adds to REV; it implies --changed. It runs build.mjs's lint jobs one at
 * a time under the same labels (`tsc` only when something other than Markdown or plain text
 * changed), `lint ageben` on the changed grammar pages, and one-shard `npm test` on the changed test
 * files, each changed source's sibling test, the test files that import a changed source directly, the
 * test files that list a changed file's folder (scripts/lib/folder-tests.ts), the browser-entries test on any `src/` code change, and the tests recorded as reading a changed doc
 * (scripts/lib/changed-scope.ts, scripts/lib/doc-reads.ts; a test with no current record runs for
 * any doc change, and `npm run test-doc-reads -- --write FILE…` records it). While unit worktrees
 * of this run exist (scripts/lib/wave-active.ts) the tests run in one shard, and the doc-reading tests and
 * the importing tests of a hub source (more than HUB_IMPORTERS) are left to the phase's `npm test` and full
 * verify, so four checks fit beside it; otherwise they run in four shards;
 * no site build, `lint game`, eslint, flashcards or full test suite, and no `cheat-sheet-blocks --write`.
 * A change to checkpoint material (a page with a Practice section, the drill allowlist, a `core`
 * column) runs `lint ageben` over the whole corpus, so a checkpoint unit sees its rows resolved.
 * A stale generated block whose inputs the change touches counts as expected (a cheat-sheet block,
 * a grammar page's read-by block, or its grammar-rows blocks, with the job's frame lines): the
 * orchestrator refreshes the blocks after the merge (`regeneratedBlockKeys`).
 * Baseline keys of a job not run, or of a scoped job (`test`, and `lint ageben` on pages), count as not checked.
 * It works with --allow-generate, refuses --baseline and --fast, and writes only the spoiler-blank
 * padding of the changed pages, as the build's own step would.
 *
 * --wait takes the same shared heavy lock as --changed, so it returns at once when no baseline or full
 * build of this checkout (or, in a unit worktree, of its orchestrator) holds the lock, and otherwise
 * blocks until it ends. It then prints one line: the saved baseline's time, key count and head, or that
 * there is none. It takes no other flag and builds nothing.
 */
import { spawnSync } from "node:child_process";
import { appendFileSync, closeSync, existsSync, globSync, mkdirSync, openSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

import { hasCheckpointEntry, loadAllowlist } from "../src/lint/allowlist.js";
import { PRACTICE_H3_RE } from "../src/lint/practice-sections.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { keysWithAssertions, metaDocsRerunLine, rerunLine, testAssertions, testFilesByName } from "./lib/build-output.ts";
import { changedScope, LINT_JOBS, partialJobs, porcelainPaths, regeneratedBlockKeys, scopedJobs, testJob, type ChangedScope, type ScopedJob } from "./lib/changed-scope.ts";
import { directImporterIndex, readProject } from "./lib/deps.ts";
import { docTests, sourceHash, type DocReads } from "./lib/doc-reads.ts";
import { folderTestIndex, type FolderTestIndex } from "./lib/folder-tests.ts";
import { shownWarnings } from "./lib/test-cost.ts";
import { TEST_PATTERNS } from "./lib/test-files.ts";
import { holdHeavyLock } from "./lib/heavy-lock.mjs";
// The line that opens the full list of new keys at the end of the log, which `--last` prints and the runner's gate reads.
import { NEW_KEYS_MARK } from "./lib/phase-gate.ts";
import { readUnitBaseline } from "./lib/unit-baseline.ts";
import { fullRunRefusal, waveActive } from "./lib/wave-active.ts";
import { outsideReusable, ownCandidate, pickRecord, READER_JOBS, readerPaths, recordFullRun, reusedBaseline, sharedCandidate, unkeyedFailure } from "./lib/verify-reuse.ts";
import { makeSnapshot, removeSnapshot, reuseEngineRecord, snapshotBaseline, SNAPSHOT_OF_ENV, type SnapshotNeeds } from "./lib/verify-snapshot.ts";
import { baselineLine, buildCrashed, cleanTreeLine, buildJobLabels, compare, jobKeys, jobOf, keyLocations, splitFailedJobs, splitJobs, stripAnsi, type ErrorKey, type JobResult } from "./lib/verify.ts";

const BASELINE = tmpPath("state", "verify-baseline.json");
const LAST_LOG = tmpPath("logs", "verify-last.log");
const LAST_LOG_REL = tmpRel("logs", "verify-last.log");
const BUILD_LOG = tmpPath("logs", "build-last.log");
const DOC_READS = join(REPO_ROOT, "scripts", "lib", "test-doc-reads.json");
const SHOW = 22;
/** How long a full run takes, for its start line. */
const FULL_RUN_TIME = "about 2 min; a cold cache or a busy machine can pass 5";
/** Places listed under one new lint key; the rest are counted. */
const LOCATIONS = 8;
/** In a wave, a changed source with more direct importing tests than this leaves them to the phase's `npm test`. */
const HUB_IMPORTERS = 10;

/** `ran`: the jobs the baseline's build reached; a reused baseline has none. */
type Baseline = { saved: string; fast: boolean; keys: ErrorKey[]; head?: string; reusedFrom?: string; ran?: string[] };

function parseArgs(argv: string[]) {
  for (const name of ["fast", "baseline", "reuse", "snapshot", "harness", "allow_generate", "changed", "since", "last", "wait"]) {
    if (process.env[`npm_config_${name}`]) {
      const flag = `--${name.replace("_", "-")}`;
      throw new Error(`npm took ${flag}; run \`npm run verify -- ${flag}\``);
    }
  }
  const usage = "Usage: npm run verify -- [--baseline [--reuse] [--snapshot [--harness]]] [--allow-generate] [--fast | --changed | --since REV] | --last | --wait";
  let since: string | undefined;
  const at = argv.indexOf("--since");
  if (at >= 0) {
    since = argv[at + 1];
    if (!since || since.startsWith("--")) throw new Error(`--since needs a revision\n${usage}`);
    argv = [...argv.slice(0, at), ...argv.slice(at + 2)];
  }
  const flags = new Set(argv);
  for (const flag of flags) {
    if (!["--baseline", "--reuse", "--snapshot", "--harness", "--allow-generate", "--fast", "--changed", "--last", "--wait"].includes(flag)) {
      throw new Error(`Unknown argument: ${flag}\n${usage}`);
    }
  }
  if (flags.has("--last") && (flags.size > 1 || since !== undefined)) throw new Error(`--last takes no other flag: it only reprints the last run\n${usage}`);
  if (flags.has("--wait") && (flags.size > 1 || since !== undefined)) throw new Error(`--wait takes no other flag: it only waits for a running baseline\n${usage}`);
  if (flags.has("--reuse") && !flags.has("--baseline")) throw new Error(`--reuse needs --baseline: it reuses the last full run as the baseline\n${usage}`);
  if (flags.has("--snapshot") && !flags.has("--baseline")) throw new Error(`--snapshot needs --baseline: it builds the start baseline in a worktree of HEAD\n${usage}`);
  if (flags.has("--snapshot") && flags.has("--fast")) throw new Error(`--snapshot cannot take --fast: the snapshot builds the full baseline\n${usage}`);
  if (flags.has("--harness") && !flags.has("--snapshot")) throw new Error(`--harness needs --snapshot: it adds the engine-diff start save to the snapshot\n${usage}`);
  const changed = flags.has("--changed") || since !== undefined;
  const refused: [string, string][] = [
    ["--baseline", "a baseline comes from a full run"],
    ["--fast", "--changed already runs only the tests beside the change"],
  ];
  for (const [flag, why] of refused) {
    if (changed && flags.has(flag)) throw new Error(`--changed cannot take ${flag}: ${why}`);
  }
  return { last: flags.has("--last"), wait: flags.has("--wait"), baseline: flags.has("--baseline"), reuse: flags.has("--reuse"), snapshot: flags.has("--snapshot"), harness: flags.has("--harness"), allowGenerate: flags.has("--allow-generate"), fast: flags.has("--fast"), changed, since };
}

function sh(command: string, env: NodeJS.ProcessEnv = {}, args: readonly string[] = [], cwd = REPO_ROOT): { code: number; out: string } {
  const result = spawnSync("sh", ["-c", `${command} 2>&1`, ...args], {
    cwd,
    env: { ...process.env, FORCE_COLOR: "0", ...env },
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
  });
  return { code: result.status ?? 1, out: stripAnsi(result.stdout ?? "") };
}

/** Like `sh`, but the output is appended to `file` as it is written, so a long step shows progress there. */
function shToFile(command: string, env: NodeJS.ProcessEnv, file: string): { code: number; out: string } {
  const start = statSync(file).size;
  const fd = openSync(file, "a");
  try {
    const result = spawnSync("sh", ["-c", command], { cwd: REPO_ROOT, env: { ...process.env, FORCE_COLOR: "0", ...env }, stdio: ["ignore", fd, fd] });
    return { code: result.status ?? 1, out: stripAnsi(readFileSync(file).subarray(start).toString("utf8")) };
  } finally {
    closeSync(fd);
  }
}

/** Run `cmd args` in `cwd` with stderr merged into stdout in order, as build.mjs logs a job. */
function exec(cmd: string, args: readonly string[], env: Record<string, string> = {}, cwd = REPO_ROOT): { code: number; out: string } {
  return sh('exec "$0" "$@"', env, [cmd, ...args], cwd);
}

function generatePages(): Set<string> {
  return new Set(
    loadAllowlist()
      .filter((row) => row.status === "generate")
      .map((row) => row.file),
  );
}

type Run = {
  keys: ErrorKey[];
  ran: Set<string>;
  failedJobs: string[];
  warnings: string[];
  jobs: JobResult[];
  assertions: Map<string, string>;
  testFiles: Map<string, string>;
  locations: Map<ErrorKey, string[]>;
  /** The build exited nonzero with no failed job line: it never reached its jobs ({@link buildCrashed}). */
  crashed?: string;
};

function run(fast: boolean, baseline: boolean): Run {
  // A full run takes minutes and is often started in the background: say so at once, and keep the log current.
  const what = fast ? "cheat-sheet blocks, then the build without tests" : "cheat-sheet blocks, then the full build with tests";
  console.log(`verify${baseline ? " --baseline" : ""}: started: ${what} (${FULL_RUN_TIME}); progress in ${LAST_LOG_REL}`);
  mkdirSync(tmpPath("logs"), { recursive: true });
  writeFileSync(LAST_LOG, `$ verify${baseline ? " --baseline" : ""} started ${new Date().toISOString()}; this log is replaced by the full output at the end\n`);
  const blocks = sh("node_modules/.bin/tsx scripts/cheat-sheet-blocks.ts --write");
  appendFileSync(LAST_LOG, `$ cheat-sheet-blocks --write (exit ${blocks.code})\n${blocks.out}\n$ build (one status line per job as it finishes)\n`);
  rmSync(BUILD_LOG, { force: true });
  const build = shToFile("node scripts/build.mjs", fast ? { BUILD_SKIP_TEST: "1", BUILD_VERBOSE: "" } : { BUILD_VERBOSE: "" }, LAST_LOG);
  // build.mjs saves every job's full output; its stdout is only a footer. Fall back to stdout if it died before writing the log.
  const buildOut = existsSync(BUILD_LOG) ? stripAnsi(readFileSync(BUILD_LOG, "utf8")) : build.out;
  writeFileSync(LAST_LOG, `$ cheat-sheet-blocks --write (exit ${blocks.code})\n${blocks.out}\n$ build (exit ${build.code})\n${buildOut}`);

  const jobs = splitJobs(buildOut);
  const label = "cheat-sheet-blocks --write";
  jobs.unshift({ label, ok: blocks.code === 0, lines: blocks.out.split("\n") });
  const result = summarize(jobs, buildOut, new Set(jobs.map((j) => j.label)));
  if (buildCrashed(build.code, jobs.slice(1))) result.crashed = `the build exited ${build.code} with no failed job line: it never reached its jobs`;
  return result;
}

/** Keys and notes for a run's jobs, read from its build-format log. */
function summarize(jobs: JobResult[], log: string, ran: Set<string>): Run {
  const keys = jobs.flatMap(jobKeys);
  // The source-size lint and the test cost budget only warn; show their lines so a file past the ceiling or a test file
  // over the budget is seen on a passing run. The test job prints at most a few: the rest are in tmp/logs/test-cost.txt.
  const shown = (j: JobResult) => (j.label === "lint source size" ? /^warning: / : j.label === "test" ? /^warning: test cost: / : null);
  const warnings = jobs.flatMap((j) => j.lines.filter((l) => shown(j)?.test(l)));
  return { keys, ran, failedJobs: jobs.filter((j) => !j.ok).map((j) => j.label), warnings, jobs, assertions: testAssertions(log), testFiles: testFilesByName(log), locations: keyLocations(jobs) };
}

/** --changed: the scoped jobs one at a time, logged in build.mjs's format so keys match the baseline. */
/** Paths that differ between HEAD and its merge base with `rev`; a rename gives both its paths. */
function pathsSince(rev: string): string[] {
  const base = exec("git", ["merge-base", rev, "HEAD"]);
  if (base.code !== 0) throw new Error(`--since ${rev}: no merge base with HEAD: ${base.out.trim()}`);
  const diff = exec("git", ["diff", "--name-only", "--no-renames", "-z", base.out.trim(), "HEAD"]);
  if (diff.code !== 0) throw new Error(`git diff failed: ${diff.out}`);
  return diff.out.split("\0").filter(Boolean);
}

/** The tests that read any of the changed docs, from the recorded map; `unrecorded` collects the ones run for want of a current record. */
function docTestsFor(unrecorded: string[]): (docs: readonly string[]) => string[] {
  return (docs) => {
    if (docs.length === 0) return [];
    const map = existsSync(DOC_READS) ? (JSON.parse(readFileSync(DOC_READS, "utf8")) as DocReads) : {};
    const files = globSync(TEST_PATTERNS, { cwd: REPO_ROOT }).sort();
    const found = docTests(map, files, (test) => sourceHash(readFileSync(join(REPO_ROOT, test), "utf8")), docs);
    unrecorded.push(...found.unrecorded);
    return found.tests;
  };
}

/**
 * The test files that import a source directly, from one scan of every test file on the first lookup.
 * In a wave, a hub (more than {@link HUB_IMPORTERS} importing tests, such as src/parse/index.ts) gives
 * none and is pushed to `hubs`: its importers wait for the phase's `npm test`, like the doc-reading tests.
 */
function importerTestsOf(wave: boolean, hubs: string[]): (source: string) => string[] {
  let index: Map<string, Set<string>> | undefined;
  return (source) => {
    index ??= directImporterIndex(globSync(TEST_PATTERNS, { cwd: REPO_ROOT }), readProject(join(REPO_ROOT, "tsconfig.json")).options, REPO_ROOT);
    const tests = [...(index.get(source) ?? [])];
    if (wave && tests.length > HUB_IMPORTERS) return (hubs.push(source), []);
    return tests;
  };
}

/**
 * The test files that list a folder, or with `recursive` only those whose listing recurses into it
 * (scripts/lib/folder-tests.ts), from one scan of every test file on the first lookup.
 */
function folderTestsOf(): (dir: string, recursive: boolean) => string[] {
  let index: FolderTestIndex | undefined;
  return (dir, recursive) => {
    index ??= folderTestIndex(globSync(TEST_PATTERNS, { cwd: REPO_ROOT }), (test) => readFileSync(join(REPO_ROOT, test), "utf8"));
    return (recursive ? index.recursive : index.folders).get(dir) ?? [];
  };
}

function runChanged(since?: string): Run & { scope: ChangedScope; paths: string[]; unrecorded: string[]; wave: boolean; hubs: string[] } {
  const status = exec("git", ["status", "--porcelain", "-z", "--untracked-files=all"]);
  if (status.code !== 0) throw new Error(`git status failed: ${status.out}`);
  const hasCheckpoint = (rel: string) => {
    const markdown = readFileSync(join(REPO_ROOT, rel), "utf8");
    return hasCheckpointEntry(markdown) || markdown.split(/\r?\n/).some((line) => PRACTICE_H3_RE.test(line));
  };
  const paths = [...new Set([...porcelainPaths(status.out), ...(since ? pathsSince(since) : [])])];
  const unrecorded: string[] = [];
  // While this run's unit worktrees exist each check must stay small: one test shard, and the doc-reading tests wait for the phase's full verify.
  const wave = waveActive(REPO_ROOT);
  const hubs: string[] = [];
  const scope = changedScope(paths, (rel) => existsSync(join(REPO_ROOT, rel)), hasCheckpoint, wave ? undefined : docTestsFor(unrecorded), importerTestsOf(wave, hubs), folderTestsOf());
  const text = runJobs(scopedJobs(scope, wave ? "1" : "4"));
  mkdirSync(tmpPath("logs"), { recursive: true });
  const pages = `${scope.pages.join(" ") || "no pages"}${scope.corpus ? " (lint ageben: whole corpus)" : ""}`;
  writeFileSync(LAST_LOG, `$ verify --changed: ${pages}; ${scope.tests.join(" ") || "no test files"}\n${text}`);
  const jobs = splitJobs(text);
  // A scoped job checked only part of the tree, so its baseline keys stay not checked.
  const partial = partialJobs(scope);
  const ran = new Set(jobs.map((j) => j.label).filter((label) => !partial.has(label)));
  return { ...summarize(jobs, text, ran), scope, paths, unrecorded, wave, hubs };
}

/** Run `jobs` one at a time in `cwd`; their output, each closed by a status line in build.mjs's format, so keys match the baseline's. */
function runJobs(jobs: readonly ScopedJob[], cwd = REPO_ROOT): string {
  const log: string[] = [];
  for (const job of jobs) {
    const start = Date.now();
    const result = exec(job.cmd, job.args, { BUILD_VERBOSE: "", ...job.env }, cwd);
    log.push(result.out, `${result.code === 0 ? "✓" : "✗"} ${job.label} (${((Date.now() - start) / 1000).toFixed(1)}s)`);
  }
  return `${log.join("\n")}\n`;
}

/** HEAD, and the tracked paths changed in the tree now. */
function gitState(): { head: string; dirty: string[] } {
  const head = exec("git", ["rev-parse", "HEAD"]);
  if (head.code !== 0) throw new Error(`git rev-parse HEAD failed: ${head.out}`);
  const status = exec("git", ["status", "--porcelain", "-z", "--untracked-files=no"]);
  if (status.code !== 0) throw new Error(`git status failed: ${status.out}`);
  return { head: head.out.trim(), dirty: porcelainPaths(status.out) };
}

function writeJson(file: string, value: unknown): void {
  mkdirSync(tmpPath("state"), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

/**
 * --baseline --reuse: copy a full run's keys (this checkout's last, else the shared store's for the commit's inputs key)
 * when only the backlog, plan and tmp folders changed since, after rerunning the jobs that read the first two
 * (verify-reuse.ts) and taking their keys from the rerun; false (with a line saying why) otherwise. `snapshotHead`:
 * with --snapshot, the commit read at the start, judged in place of the tree; the reruns then run in a snapshot of it
 * when the checkout has a change outside REUSABLE_ROOTS, which they could otherwise read.
 */
function reuseLastFull(snapshotHead?: string): boolean {
  const { head: now, dirty } = gitState();
  const head = snapshotHead ?? now;
  const pick = pickRecord(ownCandidate(REPO_ROOT, head), () => sharedCandidate(REPO_ROOT, head), snapshotHead ? [] : dirty);
  if ("reason" in pick) {
    console.log(`verify: no reuse: ${pick.reason}; running the full baseline${snapshotHead ? " in a snapshot" : ""}`);
    return false;
  }
  const started = Date.now();
  const status = exec("git", ["status", "--porcelain", "-z", "--untracked-files=all"]);
  if (status.code !== 0) throw new Error(`git status failed: ${status.out}`);
  const local = porcelainPaths(status.out);
  const cwd = snapshotHead && local.some(outsideReusable) ? makeSnapshot(REPO_ROOT, head) : REPO_ROOT;
  let jobs: ScopedJob[];
  let tests: string[];
  let text: string;
  try {
    tests = docTestsFor([])(readerPaths([...pick.changed, ...(cwd === REPO_ROOT ? local : [])])).filter((test) => existsSync(join(cwd, test)));
    jobs = [...LINT_JOBS.filter((job) => READER_JOBS.includes(job.label)), ...(tests.length ? [testJob(tests)] : [])];
    text = runJobs(jobs, cwd);
  } finally {
    if (cwd !== REPO_ROOT) removeSnapshot(REPO_ROOT);
  }
  mkdirSync(tmpPath("logs"), { recursive: true });
  writeFileSync(LAST_LOG, `$ verify --baseline --reuse: reran ${jobs.map((j) => j.label).join(", ")}${cwd === REPO_ROOT ? "" : " in a snapshot"}; ${tests.join(" ") || "no test files"}\n${text}`);
  const rerun = splitJobs(text).flatMap(jobKeys);
  const unkeyed = rerun.find(unkeyedFailure);
  if (unkeyed) {
    console.log(`verify: no reuse: a rerun job failed with no error line (${unkeyed}); running the full baseline`);
    return false;
  }
  const baseline: Baseline = { saved: new Date().toISOString(), fast: false, ...reusedBaseline(pick.record, head, rerun) };
  writeJson(BASELINE, baseline);
  const reran = `reran ${jobs.map((j) => j.label).join(", ")}${tests.length ? ` on ${tests.length} test file(s)` : ""}`;
  const folder = basename(pick.record.checkout ?? REPO_ROOT);
  console.log(`verify: BASELINE reused from ${pick.record.head.slice(0, 12)} (${folder}) (${baseline.keys.length} error key(s); ${reran}; ${Math.round((Date.now() - started) / 1000)}s)`);
  const from = pick.from === "own" ? tmpRel("state", "verify-last-full.json") : "the clone's shared store (verify-full/ in the common git directory)";
  console.log(`  ${tmpRel("state", "verify-baseline.json")}; keys from ${from}`);
  return true;
}

/**
 * --snapshot's first pass, given the commit it read: makes every reuse it may (the baseline with --reuse, the
 * `engine-diff` record with --reuse --harness) and says what the snapshot must still run.
 */
function decideSnapshot(head: string, options: { reuse: boolean; harness: boolean }): SnapshotNeeds {
  const build = !(options.reuse && reuseLastFull(head));
  if (!options.harness) return { build, save: false };
  const line = options.reuse ? reuseEngineRecord(REPO_ROOT, head) : null;
  console.log(line ?? `engine-diff: ${options.reuse ? "no record to reuse; " : ""}the snapshot runs the save on ${head.slice(0, 12)}`);
  return { build, save: line === null };
}

/** New keys grouped by job, each job in the order its first key came. */
function byJobOrder(fresh: readonly ErrorKey[]): ErrorKey[] {
  const byJob = new Map<string, ErrorKey[]>();
  for (const key of fresh) byJob.set(jobOf(key), [...(byJob.get(jobOf(key)) ?? []), key]);
  return [...byJob.values()].flat();
}

/**
 * Lines for new keys until `cap` lines are used: each key (clipped), a test key's first assertion line,
 * and where a lint key was printed. `shown` counts the keys that fit.
 */
function keyLines(keys: readonly ErrorKey[], assertions: Map<string, string>, locations: Map<ErrorKey, string[]>, cap: number): { lines: string[]; shown: number } {
  const lines: string[] = [];
  let shown = 0;
  for (const key of keys) {
    if (lines.length >= cap) break;
    const [head, ...assertion] = keysWithAssertions([key], assertions);
    lines.push(head!.length > 220 ? `${head!.slice(0, 217)}...` : head!, ...assertion);
    // A lint key holds no line number; say where it was printed, every place it was.
    const at = locations.get(key) ?? [];
    if (at.length) lines.push(`  at ${at.slice(0, LOCATIONS).join(", ")}${at.length > LOCATIONS ? `, … ${at.length - LOCATIONS} more` : ""}`);
    shown += 1;
  }
  return { lines, shown };
}

/** --last: the full list of new keys that closes the last run's log. */
function printLast(): void {
  const log = existsSync(LAST_LOG) ? readFileSync(LAST_LOG, "utf8") : "";
  const at = log.lastIndexOf(`\n${NEW_KEYS_MARK}`);
  if (at < 0) {
    console.log(`verify --last: ${LAST_LOG_REL} holds no list of new keys (no run yet, a baseline, or a run that did not finish)`);
    process.exit(1);
  }
  process.stdout.write(log.slice(at + 1));
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (options.last) return printLast();
  // --wait: the shared heavy lock taken before main() let a running baseline end.
  if (options.wait) return void console.log(baselineLine(readUnitBaseline(REPO_ROOT).text));
  if (options.snapshot) process.exit(await snapshotBaseline(REPO_ROOT, (head) => decideSnapshot(head, options)));
  if (options.reuse && reuseLastFull()) return;
  const started = Date.now();
  // A full run records its keys against the HEAD it started on, when that HEAD describes the tree it checks.
  const full = !options.changed && !options.fast;
  const startState = full || options.baseline ? gitState() : undefined;
  const changed = options.changed ? runChanged(options.since) : undefined;
  const whole = changed ?? run(options.fast, options.baseline);
  const { ran, failedJobs, warnings, assertions, testFiles, locations } = whole;
  // --changed: stale generated blocks the change explains are the orchestrator's to refresh after the merge.
  const regenerated = changed ? regeneratedBlockKeys(whole.keys, changed.paths) : new Set<ErrorKey>();
  const keys = whole.keys.filter((k) => !regenerated.has(k));
  const jobs = whole.jobs.map((j) => (!j.ok && jobKeys(j).length > 0 && jobKeys(j).every((k) => regenerated.has(k)) ? { ...j, ok: true } : j));
  const staleBlocks = [...regenerated].filter((k) => /\| [\w.-]+\.md: /.test(k)).length;
  const secs = `${Math.round((Date.now() - started) / 1000)}s`;
  const failedNote = failedJobs.length ? `failed jobs: ${failedJobs.join(", ")}` : "every job passed";

  // A build that never reached its jobs is no key: a baseline that saved one would let a later run that crashed the same way pass.
  if (whole.crashed) {
    if (full) recordFullRun(REPO_ROOT, { ...startState!, keys: [], crashed: true });
    console.log(`verify${options.baseline ? " --baseline" : ""}: FAIL, ${whole.crashed}${options.baseline ? "; no baseline saved" : ""} (${secs})`);
    console.log(`  full log: ${LAST_LOG_REL}`);
    process.exit(1);
  }

  // A snapshot's build files its record for the checkout it builds for.
  if (full) recordFullRun(REPO_ROOT, { ...startState!, keys, crashed: false }, process.env[SNAPSHOT_OF_ENV] || REPO_ROOT);

  if (options.baseline) {
    const generate = generatePages();
    const onGenerate = compare(keys, [], ran, generate).generate;
    const baseline: Baseline = { saved: new Date().toISOString(), fast: options.fast, keys, head: startState!.head, ran: [...ran] };
    writeJson(BASELINE, baseline);
    const labels = buildJobLabels(readFileSync(join(REPO_ROOT, "scripts", "build.mjs"), "utf8"));
    const missed = labels.filter((label) => !ran.has(label) && !(options.fast && label === "test"));
    const missedNote = missed.length ? `; did not run: ${missed.join(", ")}` : "";
    console.log(`verify: BASELINE saved, ${keys.length} error key(s), ${onGenerate} on generate rows (${failedNote}${missedNote}; ${secs})`);
    console.log(`  ${tmpRel("state", "verify-baseline.json")}; full log ${LAST_LOG_REL}`);
    for (const line of warnings) console.log(`  ${line}`);
    return;
  }

  // A unit worktree with no baseline of its own reads its orchestrator's; the shared lock taken before main() let a running one end.
  const read = readUnitBaseline(REPO_ROOT);
  let baseline: Baseline = { saved: "none", fast: false, keys: [] };
  if (read.text !== null) baseline = JSON.parse(read.text) as Baseline;
  const baselineRan = baseline.ran ? new Set(baseline.ran) : undefined;
  const result = compare(keys, baseline.keys, ran, options.allowGenerate ? generatePages() : undefined, baselineRan);
  const pass = result.fresh.length === 0;
  const parts = [
    `${result.fresh.length} new`,
    `${result.resolved.length} resolved`,
    `${baseline.keys.length - result.resolved.length - result.unchecked} baseline still open`,
  ];
  if (options.allowGenerate) parts.push(`${result.generate} on generate rows (expected)`);
  if (result.unchecked) parts.push(`${result.unchecked} not checked (job skipped)`);
  if (staleBlocks) parts.push(`${staleBlocks} stale generated block(s) (refreshed after the merge)`);
  const split = splitFailedJobs(jobs, baseline.keys, options.allowGenerate ? generatePages() : undefined);
  const notes = [
    ...(split.failed.length ? [`failed jobs: ${split.failed.join(", ")}`] : []),
    ...(split.baselineOnly.length ? [`baseline only: ${split.baselineOnly.join(", ")}`] : []),
    ...(jobs.some((j) => !j.ok) ? [] : ["every job passed"]),
  ];
  const corpus = changed?.scope.corpus ? ", whole-corpus lint ageben" : "";
  const stale = changed?.unrecorded.length ? ` (${changed.unrecorded.length} with no current doc-reads record: npm run test-doc-reads)` : "";
  const waiting = changed?.wave && changed.scope.docs.length ? ", doc-reading tests left to the full verify (unit worktrees exist)" : "";
  const hubs = changed?.hubs.length ? `, importing tests of ${changed.hubs.join(" ")} left to the phase's npm test (more than ${HUB_IMPORTERS} each)` : "";
  const scoped = changed ? [`${changed.scope.pages.length} pages, ${changed.scope.tests.length} test files${stale}${corpus}${waiting}${hubs}`] : [];
  console.log(`verify${changed ? (options.since ? ` --since ${options.since}` : " --changed") : ""}: ${pass ? "PASS" : "FAIL"}, ${parts.join(", ")} (${[...notes, ...scoped, secs].join("; ")})`);
  if (changed && !options.since && changed.paths.length === 0) {
    const ahead = sh("git rev-list --count main..HEAD");
    console.log(`  ${cleanTreeLine(ahead.code === 0 ? Number(ahead.out.trim()) || 0 : null)}`);
  }
  for (const line of shownWarnings(warnings, pass, tmpRel("logs", "test-cost.txt"))) console.log(`  ${line}`);
  if (read.warning) console.log(`  warning: ${read.warning}`);
  if (baseline.saved === "none") console.log("  no baseline: run npm run verify -- --baseline first; every error counts as new");
  // After the key lines, so a `| tail` keeps them, and in the log's closing list, so a grep finds them.
  const unbaselinedNotes = [...new Set(result.unbaselined.map(jobOf))].map((job) => {
    const count = result.unbaselined.filter((k) => jobOf(k) === job).length;
    return `${count} of the new keys come from ${job}, which the baseline did not run (build stopped early): they may predate this change`;
  });
  const ordered = byJobOrder(result.fresh);
  const { lines, shown } = keyLines(ordered, assertions, locations, SHOW);
  for (const line of lines) console.log(`  ${line}`);
  if (result.fresh.length > shown) console.log(`  ... ${result.fresh.length - shown} more new; all of them: npm run verify -- --last`);
  const reruns = [rerunLine(ordered, testFiles), metaDocsRerunLine(ordered, locations)].filter((line): line is string => line !== null);
  for (const line of reruns) console.log(`  ${line}`);
  // The whole list, uncapped, closes the log; --last prints it again.
  const all = keyLines(ordered, assertions, locations, Infinity).lines;
  appendFileSync(LAST_LOG, `\n${NEW_KEYS_MARK} (${result.fresh.length})\n${[...all, ...reruns, ...unbaselinedNotes].map((l) => `  ${l}`).join("\n")}\n`);
  for (const line of unbaselinedNotes) console.log(`  ${line}`);
  if (!pass) console.log(`  full log: ${LAST_LOG_REL}`);
  process.exit(pass ? 0 : 1);
}

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]!.replace(/^\/\*\*\n?|^ \* ?/gm, ""));
  process.exit(0);
}

try {
  const scoped = process.argv.includes("--changed") || process.argv.includes("--since");
  const last = process.argv.includes("--last");
  const wait = process.argv.includes("--wait");
  const refusal = scoped || last || wait ? null : fullRunRefusal(REPO_ROOT, "A full verify");
  if (refusal) throw new Error(refusal);
  if (scoped || wait) await holdHeavyLock(REPO_ROOT, { shared: true });
  await main();
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
