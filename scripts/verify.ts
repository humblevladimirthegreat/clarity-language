/**
 * One quiet check per item: cheat-sheet blocks, build, and tests, compared with a saved baseline, so a change is
 * judged by the errors it adds. A full run, a saved baseline (built here, reused from an earlier full run, or built in
 * a snapshot of HEAD), a scoped check of the uncommitted change, a reprint of the last run, or a wait for a running
 * baseline; the spec below says which flag does what (scripts/lib/verify.ts, verify-reuse.ts, verify-snapshot.ts,
 * changed-scope.ts).
 */
import { spawn } from "node:child_process";
import { appendFileSync, closeSync, existsSync, globSync, mkdirSync, openSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";

import { CliRefusal, defineCli } from "../src/define-cli.mjs";
import { hasCheckpointEntry, loadAllowlist } from "../src/lint/allowlist.js";
import { PRACTICE_H3_RE } from "../src/lint/practice-sections.js";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { firstFailureLines, keysWithAssertions, metaDocsRerunLine, rerunLine, testAssertions, testFilesByName } from "./lib/build-output.ts";
import { changedScope, GRAMMAR_REGISTRY, LINT_JOBS, NOT_SCOPED, ONE_SHARD_TESTS, partialJobs, passedBlockKeys, rowFilesOf, scopedJobs, staleBlockFixes, testJob, type ChangedScope } from "./lib/changed-scope.ts";
import { changedReach } from "./lib/changed-reach.ts";
import { directImporterIndex, readProject, readSiteAliases } from "./lib/deps.ts";
import { docTests, recorded, sourceHash, type DocReads } from "./lib/doc-reads.ts";
import { failedLogOf, keepFailedLog } from "./lib/failed-log.ts";
import { folderTestIndex, type FolderTestIndex } from "./lib/folder-tests.ts";
import { changedFilesBetween } from "./lib/git-diff.ts";
import { gitRaw, type GitRun } from "./lib/git-run.ts";
import { changedPaths, statusEntries } from "./lib/git-status.ts";
import { isSceneFile } from "./lib/git-scene.ts";
import { firstNames, lockDrift } from "./lib/lock-drift.ts";
import { shownWarnings } from "./lib/test-cost.ts";
import { TEST_PATTERNS } from "./lib/test-files.ts";
import { readImportGraph } from "./lib/test-imports.ts";
import { holdRunTmp } from "./lib/test-tmpdir.ts";
import { guardJob, holdHeavyLock, LOCK_WAITED_FROM, LOW_MEMORY, noteGuardedJob, waitForMemory } from "../.runner/node_modules/story-runner/src/exports/locks.ts";
import { watchChild } from "./lib/stop-children.ts";
import { RESULT_ENV, verifyErrors, writeVerifyResult } from "./lib/verify-result.ts";
import { readUnitBaseline } from "./lib/unit-baseline.ts";
import { fullRunRefusal, inUnitWorktree, makeSnapshot, removeSnapshot, waveActive } from "../.runner/node_modules/story-runner/src/exports/worktrees.ts";
import { backlogOnly, outsideReusable, ownCandidate, pickRecord, READER_JOBS, readerPaths, recordFullRun, reusedBaseline, reusedKeys, sharedCandidate, unkeyedFailure, type PickedRecord } from "./lib/verify-reuse.ts";
import { engineStartCommit, keptEngineRecord, reuseEngineRecord, snapshotBaseline, SNAPSHOT_OF_ENV, type SnapshotNeeds } from "./lib/verify-snapshot.ts";
import { BUILD_JOBS, jobLabels, scopedJob, type ScopedJob } from "./lib/build-jobs.ts";
import { NO_CACHE_ENV, openRecording, planJobs, saveResults } from "./lib/build-job-cache.ts";
import { buildCrashed, jobsNotRun, missingPackageLines, PACKAGE_REPAIR, waitLines, VERIFY_JOB_ENV, WAIT_SCOPE, cleanTreeLine, compare, jobKeys, jobOf, keyLocations, splitFailedJobs, splitJobs, stripAnsi, type ErrorKey, type JobResult } from "./lib/verify.ts";

const BASELINE = tmpPath("state", "verify-baseline.json");
const LAST_LOG = tmpPath("logs", "verify-last.log");
const LAST_LOG_REL = tmpRel("logs", "verify-last.log");
/** The line that opens the full list of new keys at the end of the log, which `--last` prints. */
const NEW_KEYS_MARK = "$ verify: new since the baseline";
/** The tests the last scoped check left to the full run, one a line (`leftNote`). */
const LEFT_OUT = ["logs", "verify-left-out.txt"] as const;
const BUILD_LOG = tmpPath("logs", "build-last.log");
const DOC_READS = join(REPO_ROOT, "scripts", "lib", "test-doc-reads.json");
const SHOW = 22;
/** How long a full run takes, for its start line. */
const FULL_RUN_TIME = "about 2 min; a cold cache or a busy machine can pass 5";
/** Places listed under one new lint key; the rest are counted. */
const LOCATIONS = 8;
/**
 * In a wave, a changed source with more direct importing tests than this leaves them to the phase's `npm test`. In any
 * check, one with more importing modules than this leaves the tests beside those modules to the full run (`changedReach`).
 */
const HUB_IMPORTERS = 10;
/**
 * How many of a scoped check's lint jobs run at once, unless VERIFY_LINT_JOBS says otherwise. Outside a wave a check
 * runs alone in its phase (the owner's), and four at once peaked at 4.9 GB against 2.2 GB one at a time. In a wave up
 * to the leaf cap of checks run side by side, and 8 of them fit in the 18.7 GB a full verify leaves of a 31.2 GB
 * machine only one job at a time, as before.
 */
const LINT_JOBS_AT_ONCE = 4;
const LINT_JOBS_IN_A_WAVE = 1;
/** Jobs that run alone, never beside another: the padding rewrites grammar pages the lints read, and the test job is the heaviest. */
const RUN_ALONE = new Set(["pad spoiler blanks", "test"]);

/** Build jobs that no scoped job covers, which `--since` runs as the build does: only when the build job cache holds no pass of their key. */
const SINCE_BUILD_JOBS: readonly string[] = ["claims for the solver", "word test"];

/** `ran`: the jobs the baseline's build reached; a reused baseline has none. */
type Baseline = { saved: string; fast: boolean; keys: ErrorKey[]; head?: string; reusedFrom?: string; ran?: string[] };

export const cli = defineCli({
  summary:
    "One quiet check per item: `cheat-sheet-blocks --write`, then `node scripts/build.mjs` (which runs `npm test` as one\n" +
    "of its jobs, so tests run once), compared with the baseline saved in tmp/state/verify-baseline.json. Alone it prints\n" +
    "PASS or FAIL, the errors new since the baseline, and a resolved count. Keys come from the build's full log,\n" +
    "tmp/logs/build-last.log, not its stdout. Output stays under about 30 lines; the full log is in\n" +
    "tmp/logs/verify-last.log. A failed run lists at most about 22 lines of new keys, then one `rerun: npm test -- …`\n" +
    "line naming every test file behind its new test keys, and for new `lint meta docs` keys a\n" +
    "`rerun: npm run lint:meta-docs -- …` line naming the files they were printed at; the full list of new keys goes at\n" +
    "the end of tmp/logs/verify-last.log. A full run prints a start line at once and, while it runs, the log gains the\n" +
    "cheat-sheet step's output and then the build's status lines, one per job as it finishes, so a run in the background\n" +
    "shows progress.\n\n" +
    "A full run (not --fast, --changed or --since) also writes tmp/state/verify-last-full.json: its raw keys and the HEAD\n" +
    "it started on, unless tracked files outside docs/backlog/, docs/plans/ and tmp/ were changed then (it removes a\n" +
    "stale record). Every such record is also filed in the clone's shared store, `verify-full/` in the common git\n" +
    "directory (the newest 20), under its commit's inputs key, a hash of the tree without those three folders.\n\n" +
    "A build that exits nonzero with no failed job line never reached its jobs (it died spawning a tool, say): verify\n" +
    "prints FAIL whatever the baseline holds, --baseline saves nothing, and a full run removes its\n" +
    "verify-last-full.json, so no later run can match a crash as a key. A full run refuses in a unit worktree\n" +
    "(FULL_RUN_IN_WORKTREE=1 overrides).",
  flags: {
    baseline: {
      type: "boolean",
      help:
        "save the current errors to tmp/state/verify-baseline.json, with `head` and `ran`, the jobs its build reached: it\n" +
        "names the ones it did not, and a later verify notes the new keys from those jobs, which may predate the change\n" +
        "(it still fails on them). Its tests run every file and its build every job, with no result cache (TEST_NO_CACHE=1,\n" +
        "BUILD_NO_CACHE=1). It refuses to start, and saves nothing, while a package of package-lock.json has no folder in\n" +
        "node_modules (scripts/lib/lock-drift.ts)",
    },
    reuse: {
      type: "boolean",
      help:
        "with --baseline: copy the last full run's keys into the baseline instead of building, when its commit still\n" +
        "exists and the commits since it and the tracked changes now touch only docs/backlog/, docs/plans/ and tmp/\n" +
        "(scripts/lib/verify-reuse.ts). When this checkout's own record does not serve, it takes the one the shared store\n" +
        "filed under HEAD's key, from any checkout of the clone, and its line names the commit and the checkout the keys\n" +
        "came from (`BASELINE reused from <sha> (<checkout folder>)`); otherwise it prints its own record's reason and\n" +
        `runs the full baseline. Some jobs read the first two folders (${READER_JOBS.map((job) => `\`${job}\``).join(", ")}, and the tests the\n` +
        "doc-reads map records as reading a changed file there, untracked ones included), so a reuse reruns those, in\n" +
        "seconds, and takes their keys from the rerun; a rerun job that fails with no error line runs the full baseline.\n" +
        "With --since: take the same record's keys, after the same reruns, as the check of HEAD, and give the full run's\n" +
        "verdict without a build. It passes when they hold no key new against the baseline, writing\n" +
        "tmp/state/verify-since-reuse.json (the commit, the record's commit and its count of `test` keys) for the runner's\n" +
        "gate, and fails, listing them, when they hold one, or when the full run stopped before some of its jobs. With no\n" +
        "record that serves, or a changed test file with no current doc-reads record, it runs the scoped check as --since\n" +
        "alone does",
    },
    snapshot: {
      type: "boolean",
      help:
        "with --baseline, not --fast: read HEAD once, at the start, and build that commit, even if you commit meanwhile,\n" +
        "so you can edit while it runs. Its reuse judges that commit, not the tree, so your edits neither block a reuse\n" +
        "nor reach the build; when the tree has a change outside the three folders, or HEAD has moved, the reuse's reruns\n" +
        "run in a snapshot of the commit. When the build must run, it takes this checkout's heavy lock exclusive and a\n" +
        "slot, with --reuse looks once more for a record filed while it waited, and builds when there is none: it makes a\n" +
        "detached worktree of the commit at tmp/worktrees/<checkout folder>.baseline of the main checkout (seeded as a\n" +
        "run worktree: node_modules and .venv linked, tmp/cache/ and tmp/state/ copied), runs `verify --baseline` there,\n" +
        "writes its baseline into this checkout's tmp/state/verify-baseline.json with that commit as `head`, copies its\n" +
        "log to tmp/logs/verify-last.log, and removes the worktree, whether the build passed, failed or was stopped by a\n" +
        "signal (scripts/lib/verify-snapshot.ts). This checkout's scoped checks and --wait wait for it, as for a baseline\n" +
        "built here; the heavy-run log names this checkout. When every run it was asked for is reused, it makes no\n" +
        "worktree and takes no lock",
    },
    harness: {
      type: "boolean",
      help:
        "with --snapshot: add the `engine-diff` start save, of the fork from main (`git merge-base HEAD main`), so a\n" +
        "later --diff covers every commit since, also after a rebase. A clean record of the fork's engine inputs already\n" +
        "in tmp/state/engine-diff.json is kept. With --reuse, a record that serves the fork (this checkout's own, or the\n" +
        "shared store's for its engine-inputs key) is written there without running the engines; otherwise\n" +
        "`engine-diff --save` runs first, in a snapshot of the fork, under this checkout's `engine-diff` harness lock\n" +
        "and the same hold of its heavy lock and slot. Its record goes into this checkout's tmp/state/engine-diff.json\n" +
        "with the fork as `head` and `clean` true, and its run line\n" +
        "into tmp/state/engine-diff-run.json, so `npm run engine-diff -- --wait` here blocks until it ends and prints it",
    },
    "allow-generate": { type: "boolean", help: "also treat checkpoint errors on allowlist **generate** rows as expected" },
    fast: { type: "boolean", help: "skip tests (cheat-sheet blocks and build only)" },
    changed: {
      type: "boolean",
      help:
        "check only this checkout's uncommitted change: `git status --porcelain` (modified, added and untracked files;\n" +
        "workers never commit, so that is the unit's whole change); on a clean tree it runs nothing and fails, naming how\n" +
        "many commits HEAD is past main for `--since main`. It takes its orchestrator's heavy lock shared\n" +
        "(.runner/node_modules/story-runner/src/lib/heavy-lock.mjs): scoped checks run side by side, and wait only for that orchestrator's full build.\n" +
        "Before its lint step and its test step it waits, with no slot, for the free memory a heavy run needs\n" +
        "(HEAVY_MIN_FREE_MB), saying so; after HEAVY_MEMORY_WAIT_MS it gives up with exit 69 and runs no further step.\n" +
        "In a unit worktree with no baseline of its own, it then reads the orchestrator's (so it waits for a running\n" +
        "baseline first), and warns when that baseline is not from the unit's fork commit (scripts/lib/unit-baseline.ts).\n" +
        "It runs build.mjs's lint jobs under the same labels (`tsc` only when something other than Markdown or plain text\n" +
        "changed) and `lint ageben` on the changed grammar pages, side by side as the build does but at most\n" +
        `VERIFY_LINT_JOBS at once (default ${LINT_JOBS_AT_ONCE}; ${LINT_JOBS_IN_A_WAVE} while unit worktrees of this run exist, below), after the\n` +
        `spoiler-blank padding alone; then, alone, \`npm test\` (in one shard up to ${ONE_SHARD_TESTS} files, in three above) on the changed test files,\n` +
        "each changed source's sibling test, the test files that import a changed source directly, the tests beside the\n" +
        "modules that import one (when 10 or fewer do; the summary names or counts the rest it reaches), the test files\n" +
        "that list a changed file's folder (scripts/lib/folder-tests.ts), the browser-entries test on any `src/` code\n" +
        "change, the tests that pin what the engine writes on an engine code change (ENGINE_PINS, scripts/lib/changed-scope.ts),\n" +
        "and the tests recorded as reading a changed file, a doc or not, such as a data file, the store's version file\n" +
        "or a scene folder (scripts/lib/changed-scope.ts, scripts/lib/doc-reads.ts; package.json and tsconfig.json select none;\n" +
        "a test with no current record runs for any doc change, and `npm run test-doc-reads -- --write FILE…` records it).\n" +
        "While unit worktrees of this run exist (.runner/node_modules/story-runner/src/lib/wave-active.ts) the\n" +
        `doc-reading tests, the importing tests of a hub source (more than ${HUB_IMPORTERS}) and the pinned engine tests but the\n` +
        "round-trip ratchet are left to the phase's `npm test` and\n" +
        "full verify, so four checks fit beside it. It runs every job of the build\n" +
        "(scripts/lib/build-jobs.ts), a project's `tsc -p` only when a file under its folder changed, except:\n" +
        `${Object.entries(NOT_SCOPED).map(([label, why]) => `  ${label}: ${why}\n`).join("")}` +
        "A backlog-only change, every path of it under docs/backlog/, docs/plans/ or tmp/, runs only the lint jobs that read\n" +
        `those folders (${READER_JOBS.map((job) => `\`${job}\``).join(", ")})\n` +
        "and the tests above, and the summary line counts the lint jobs left out.\n" +
        "It runs no `cheat-sheet-blocks --write`. A change to checkpoint material (a page with a\n" +
        "Practice section, the drill allowlist, a `core` column) or to a form table (src/grammar/forms/, a data file with a\n" +
        "`job` column) runs `lint ageben` over the whole corpus. A change to a\n" +
        "grammar row file (one src/grammar/index.ts imports) also runs the tests that import src/grammar/index.ts, which\n" +
        "read every row file (in a wave, a hub's importers). In a unit worktree a stale generated block whose inputs the\n" +
        "change touches counts as expected (a cheat-sheet block, a grammar page's read-by block, or its grammar-rows\n" +
        "blocks, with the job's frame lines): the orchestrator refreshes the blocks after the merge. In any other checkout\n" +
        "(an owner's, a run's) it fails, as the full verify does, and a `fix:` line names each `--write` that refreshes\n" +
        "the blocks, and for a stale section stamp the `grammar-rows -- --render <pages>` that names its sections.\n" +
        "Baseline keys of a job not run, or of a scoped job (`test`, and `lint ageben` on pages), count\n" +
        "as not checked. It works with --allow-generate, refuses --baseline and --fast, and writes only the spoiler-blank\n" +
        "padding of the changed pages, as the build's own step would",
    },
    lints: {
      type: "boolean",
      help:
        "with --changed or --since: run its lint jobs (and the build job --since adds) and leave its tests out, to clear lint\n" +
        "errors before a check pays for its tests. It is not the cluster's check: its summary line ends `tests not run`,\n" +
        "and a line at the end names the few tests that import a changed file, as the command that runs them",
    },
    since: {
      type: "string",
      value: "REV",
      help:
        "--changed, plus the paths that differ between HEAD and its merge base with REV, so a committed branch (or a\n" +
        "rebase) is checked against what it adds to REV. It also fails on each test file among those paths with no\n" +
        "current record in scripts/lib/test-doc-reads.json (as `npm run -s test-doc-reads` judges one), naming the\n" +
        "`npm run test-doc-reads -- --write FILE…` that records them; other unrecorded tests of the checkout do not count.\n" +
        `When all those paths are backlog-only (--changed), it leaves out ${SINCE_BUILD_JOBS.map((job) => `\`${job}\``).join(" and ")} too`,
    },
    last: { type: "boolean", help: "alone: print the last run's new errors again, all of them, without building" },
    wait: {
      type: "boolean",
      help:
        "alone: take the same shared heavy lock as --changed, so it returns at once when no baseline or full build of\n" +
        "this checkout (or, in a unit worktree, of its orchestrator) holds the lock, and otherwise blocks until it ends;\n" +
        "then print one line: the saved baseline's time, key count and head, or that there is none. When it blocked and the\n" +
        "baseline is from before the wait, the line says that the run it waited for saved none. It builds nothing",
    },
  },
  exits: {
    0: ["PASS: no error new since the baseline", "the baseline saved or reused", "--last printed the list", "--wait printed the baseline's line"],
    1: [
      "FAIL: an error new since the baseline (with --since --reuse, one the reused full run found)",
      "FAIL: with --since, a changed test file with no current doc-reads record",
      "the build never reached its jobs (no baseline saved)",
      "--last found no list of new keys in the last run's log",
      "a full run asked for in a unit worktree",
      "a baseline asked for while node_modules lacks a package",
      "a step failed with an error, printed on stderr",
    ],
    2: ["a bad argument", "flags that do not combine", "a flag npm took for itself (give it after `--`)"],
    69: "gave up waiting for memory (HEAVY_MEMORY_WAIT_MS), so nothing, or not everything, was checked: run it again",
    129: "stopped by SIGHUP, once the jobs it ran had stopped too (--snapshot removes its worktree first)",
    130: "stopped by SIGINT, in the same way",
    143: "stopped by SIGTERM, in the same way",
  },
});

export type VerifyOptions = ReturnType<typeof readOptions>;

/** The run a command line asks for, read through the spec; a bad or clashing flag throws a `CliRefusal`. */
export function readOptions(argv: string[], env: NodeJS.ProcessEnv = process.env) {
  const { flags, given } = cli.read(argv, { env });
  // npm takes a flag given before `--` as its own config and passes the script nothing.
  for (const name of ["fast", "baseline", "reuse", "snapshot", "harness", "allow_generate", "changed", "lints", "since", "last", "wait"]) {
    if (env[`npm_config_${name}`]) {
      const flag = `--${name.replace("_", "-")}`;
      throw new CliRefusal(`npm took ${flag}; run \`npm run verify -- ${flag}\``);
    }
  }
  const since = flags.since;
  if (flags.last && given.length > 1) throw new CliRefusal("--last takes no other flag: it only reprints the last run");
  if (flags.wait && given.length > 1) throw new CliRefusal("--wait takes no other flag: it only waits for a running baseline");
  if (flags.reuse && !flags.baseline && since === undefined) throw new CliRefusal("--reuse needs --baseline or --since: it reuses the last full run as the baseline, or as the check");
  if (flags.snapshot && !flags.baseline) throw new CliRefusal("--snapshot needs --baseline: it builds the start baseline in a worktree of HEAD");
  if (flags.snapshot && flags.fast) throw new CliRefusal("--snapshot cannot take --fast: the snapshot builds the full baseline");
  if (flags.harness && !flags.snapshot) throw new CliRefusal("--harness needs --snapshot: it adds the engine-diff start save to the snapshot");
  const changed = flags.changed || since !== undefined;
  if (changed && flags.baseline) throw new CliRefusal("--changed cannot take --baseline: a baseline comes from a full run");
  if (changed && flags.fast) throw new CliRefusal("--changed cannot take --fast: --changed already runs only the tests beside the change");
  if (flags.lints && (!changed || flags.reuse)) throw new CliRefusal("--lints needs --changed or --since, without --reuse: it runs only the lint jobs of a scoped check");
  return { last: flags.last, wait: flags.wait, baseline: flags.baseline, reuse: flags.reuse, snapshot: flags.snapshot, harness: flags.harness, allowGenerate: flags["allow-generate"], fast: flags.fast, changed, lints: flags.lints, since };
}

/** Runs `command` with its output appended to `file` as it is written, so a long step shows progress there. */
export function shToFile(command: string, env: NodeJS.ProcessEnv, file: string): Promise<{ code: number; out: string }> {
  const start = statSync(file).size;
  const fd = openSync(file, "a");
  try {
    // `exec`, so the child is the command itself and a signal sent to it stops the command, not only its shell.
    const child = spawn("sh", ["-c", `exec ${command}`], { cwd: REPO_ROOT, env: { ...process.env, FORCE_COLOR: "0", [VERIFY_JOB_ENV]: "1", ...env }, stdio: ["ignore", fd, fd] });
    return new Promise((resolve, reject) => watchChild(child, (code) => resolve({ code: code ?? 1, out: stripAnsi(readFileSync(file).subarray(start).toString("utf8")) }), reject));
  } finally {
    closeSync(fd); // the child holds its own copy
  }
}

/**
 * Run `cmd args` in `cwd` with stderr merged into stdout in order, as build.mjs logs a job; it does not block, so jobs
 * can run side by side.
 */
function exec(cmd: string, args: readonly string[], env: Record<string, string> = {}, cwd = REPO_ROOT): Promise<{ code: number; out: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn("sh", ["-c", 'exec "$0" "$@" 2>&1', cmd, ...args], {
      cwd,
      env: { ...process.env, FORCE_COLOR: "0", [VERIFY_JOB_ENV]: "1", ...env },
      stdio: ["ignore", "pipe", "ignore"],
    });
    const chunks: Buffer[] = [];
    child.stdout.on("data", (chunk: Buffer) => chunks.push(chunk));
    watchChild(child, (code) => resolve({ code: code ?? 1, out: stripAnsi(Buffer.concat(chunks).toString("utf8")) }), reject);
  });
}

/**
 * How many lint jobs run at once: VERIFY_LINT_JOBS when it is a whole number above 0, else LINT_JOBS_IN_A_WAVE while
 * `wave` (this run's unit worktrees exist) and LINT_JOBS_AT_ONCE otherwise.
 */
export function lintJobsAtOnce(wave: boolean, env: NodeJS.ProcessEnv = process.env): number {
  const given = env["VERIFY_LINT_JOBS"];
  if (given === undefined || given === "") return wave ? LINT_JOBS_IN_A_WAVE : LINT_JOBS_AT_ONCE;
  const n = Number(given);
  if (!Number.isInteger(n) || n < 1) throw new Error(`VERIFY_LINT_JOBS must be a whole number above 0, not ${JSON.stringify(given)}`);
  return n;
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
  /** The build exited nonzero with no failed job line: it never reached its jobs ({@link buildCrashed}). `exit` is verify's own. */
  crashed?: { reason: string; exit: number };
};

/**
 * The build's environment: --fast skips the tests, and a baseline runs every test file and every build job, so a key it
 * saves never rests on a pass a cache carried over (docs/meta/test-caches.md#result-cache, #build-job-cache).
 */
export function buildEnv(fast: boolean, baseline: boolean): Record<string, string> {
  if (fast) return { BUILD_SKIP_TEST: "1", BUILD_VERBOSE: "" };
  return baseline ? { BUILD_VERBOSE: "", TEST_NO_CACHE: "1", [NO_CACHE_ENV]: "1" } : { BUILD_VERBOSE: "" };
}

/**
 * Why a build that exited `code` never reached its jobs, and verify's exit for it: `LOW_MEMORY` when the build gave up
 * waiting for memory, which says nothing about the tree, so a caller can tell it from a failure; else 1.
 */
export function buildCrash(code: number): { reason: string; exit: number } {
  if (code === LOW_MEMORY) return { reason: `the build gave up waiting for memory (exit ${code}): it never reached its jobs, so nothing was checked`, exit: LOW_MEMORY };
  return { reason: `the build exited ${code} with no failed job line: it never reached its jobs`, exit: 1 };
}

async function run(fast: boolean, baseline: boolean): Promise<Run> {
  // A full run takes minutes and is often started in the background: say so at once, and keep the log current.
  const what = fast ? "cheat-sheet blocks, then the build without tests" : "cheat-sheet blocks, then the full build with tests";
  console.log(`verify${baseline ? " --baseline" : ""}: started: ${what} (${FULL_RUN_TIME}); progress in ${LAST_LOG_REL}`);
  mkdirSync(tmpPath("logs"), { recursive: true });
  writeFileSync(LAST_LOG, `$ verify${baseline ? " --baseline" : ""} started ${new Date().toISOString()}; this log is replaced by the full output at the end\n`);
  const blocks = await exec("node_modules/.bin/tsx", ["scripts/cheat-sheet-blocks.ts", "--write"]);
  appendFileSync(LAST_LOG, `$ cheat-sheet-blocks --write (exit ${blocks.code})\n${blocks.out}\n$ build (one status line per job as it finishes)\n`);
  rmSync(BUILD_LOG, { force: true });
  const build = await shToFile("node scripts/build.mjs", buildEnv(fast, baseline), LAST_LOG);
  // build.mjs saves every job's full output; its stdout is only a footer. Fall back to stdout if it died before writing the log.
  const buildOut = existsSync(BUILD_LOG) ? stripAnsi(readFileSync(BUILD_LOG, "utf8")) : build.out;
  writeFileSync(LAST_LOG, `$ cheat-sheet-blocks --write (exit ${blocks.code})\n${blocks.out}\n$ build (exit ${build.code})\n${buildOut}`);

  const jobs = splitJobs(buildOut);
  const label = "cheat-sheet-blocks --write";
  jobs.unshift({ label, ok: blocks.code === 0, lines: blocks.out.split("\n") });
  const result = summarize(jobs, buildOut, new Set(jobs.map((j) => j.label)));
  if (buildCrashed(build.code, jobs.slice(1))) result.crashed = buildCrash(build.code);
  return result;
}

/** Keys and notes for a run's jobs, read from its build-format log. */
function summarize(jobs: JobResult[], log: string, ran: Set<string>): Run {
  const keys = jobs.flatMap(jobKeys);
  // The test cost budget prints only with TEST_BUDGETS=1, and only warns; show its lines so a test file over the budget
  // is seen on a passing run. The test job prints at most a few: the rest are in tmp/logs/test-cost.txt.
  const shown = (j: JobResult) => (j.label === "test" ? /^warning: test cost: / : null);
  const warnings = jobs.flatMap((j) => j.lines.filter((l) => shown(j)?.test(l)));
  return { keys, ran, failedJobs: jobs.filter((j) => !j.ok).map((j) => j.label), warnings, jobs, assertions: testAssertions(log), testFiles: testFilesByName(log), locations: keyLocations(jobs) };
}

/** One git command as `exec` reports a command: code 0 and its untrimmed output, or code 1 and git's message. */
function gitExec(run: GitRun, ...args: string[]): { code: number; out: string } {
  const r = run(REPO_ROOT, ...args);
  return { code: r.ok ? 0 : 1, out: r.out };
}

/** Paths that differ between HEAD and its merge base with `rev`; a rename gives both its paths. */
function pathsSince(rev: string, run: GitRun = gitRaw): string[] {
  const base = gitExec(run, "merge-base", rev, "HEAD");
  if (base.code !== 0) throw new Error(`--since ${rev}: no merge base with HEAD: ${base.out.trim()}`);
  return changedFilesBetween(REPO_ROOT, run, base.out.trim(), "HEAD");
}

/** The paths of the tree's uncommitted changes, untracked files included. */
const ownPaths = (run: GitRun = gitRaw): string[] => changedPaths(statusEntries(REPO_ROOT, run, "--untracked-files=all"));

/** The paths a scoped check covers: the tree's own changes (`ownPaths`), and with `since` the commits' since it (`pathsSince`). */
function scopedPaths(since?: string, run: GitRun = gitRaw): string[] {
  return [...new Set([...ownPaths(run), ...(since ? pathsSince(since, run) : [])])];
}

/** The recorded doc-reads map (scripts/lib/test-doc-reads.json), empty when there is none. */
function docReadsMap(): DocReads {
  // fallback: optional data: a checkout with no record yet records no test.
  return existsSync(DOC_READS) ? (JSON.parse(readFileSync(DOC_READS, "utf8")) as DocReads) : {};
}

/** The hash the doc-reads map stores for test file `test` of this checkout. */
const testHash = (test: string): string => sourceHash(readFileSync(join(REPO_ROOT, test), "utf8"));

/** The tests that read any of the changed paths, from the recorded map; `unrecorded` collects the ones run for want of a current record. */
function docTestsFor(unrecorded: string[]): (paths: readonly string[]) => string[] {
  return (paths) => {
    if (paths.length === 0) return [];
    const files = globSync(TEST_PATTERNS, { cwd: REPO_ROOT }).sort();
    const found = docTests(docReadsMap(), files, testHash, paths);
    unrecorded.push(...found.unrecorded);
    return found.tests;
  };
}

/**
 * --since: the changed paths that are test files (`testFiles`) with no current doc-reads record, judged as `npm run -s
 * test-doc-reads` judges one: no entry that covers the whole checkout (`tracked`), or one of another source hash.
 */
export function unrecordedChanged(paths: readonly string[], testFiles: ReadonlySet<string>, map: DocReads, hashOf: (test: string) => string): string[] {
  return [...new Set(paths)].filter((path) => testFiles.has(path) && !recorded(map, path, hashOf(path))).sort();
}

/** --changed without --since: the warning that names the change's test files with no current doc-reads record; none when each has one. */
export function unrecordedWarning(tests: readonly string[]): string[] {
  return tests.length ? [`warning: this change's own test(s) lack a current doc-reads record; before the commit: npm run test-doc-reads -- --write ${tests.join(" ")}`] : [];
}

/** --since: the advisory line for a check that passed on a tree with uncommitted changes, `own` their paths; none for a clean tree. */
export function uncommittedNote(own: readonly string[]): string[] {
  return own.length ? [`note: this check covered ${own.length} uncommitted path(s) too; committing them unchanged needs no second run`] : [];
}

/** --baseline: the last line for a build that stopped at `tsc` (`missed` names the jobs it left) for want of a package in `listed`, package.json's names: the packages and the repair; none otherwise. It fails nothing. */
export function missingPackageHint(jobs: readonly JobResult[], missed: readonly string[], listed: ReadonlySet<string>): string[] {
  const tsc = jobs.find((job) => job.label === "tsc" && !job.ok);
  if (!tsc || missed.length === 0) return [];
  return missingPackageLines(tsc.lines, listed);
}

/**
 * --baseline: why none may be taken in the checkout at `root`, or null when one may: node_modules has no folder for a
 * package of its lockfile, so the build's errors would be the missing package's. A package at another version builds.
 */
export function missingPackageRefusal(root: string): string | null {
  const { missing } = lockDrift(root);
  return missing.length === 0 ? null : `verify --baseline: refused, no baseline saved: node_modules has no folder for ${firstNames(missing)}, which package-lock.json lists. ${PACKAGE_REPAIR}`;
}

/** The packages package.json lists. */
function listedPackages(): Set<string> {
  const { dependencies, devDependencies } = JSON.parse(readFileSync(join(REPO_ROOT, "package.json"), "utf8")) as Record<string, Record<string, string> | undefined>;
  return new Set(Object.keys({ ...dependencies, ...devDependencies }));
}

/**
 * --since --reuse: why a full run may not stand for the check of `paths`, or null when it may: a changed test file with
 * no current doc-reads record (`unrecordedChanged`), which no key of a full run names, so only the scoped check fails on it.
 */
export function unrecordedRefusal(paths: readonly string[], testFiles: ReadonlySet<string>, map: DocReads, hashOf: (test: string) => string): string | null {
  const count = unrecordedChanged(paths, testFiles, map, hashOf).length;
  return count ? `${count} changed test file(s) with no current doc-reads record` : null;
}

/**
 * The test files that import a source directly, from one scan of every test file on the first lookup. A test's git
 * scene files count as part of it (isSceneFile), so a change to the module a scene calls selects the test that replays
 * it, whose replay then names `npm run record-git` if the module's git calls changed.
 * In a wave, a hub (more than {@link HUB_IMPORTERS} importing tests, such as src/parse/index.ts) gives
 * none and is pushed to `hubs`: its importers wait for the phase's `npm test`, like the doc-reading tests.
 */
function importerTestsOf(wave: boolean, hubs: string[]): (source: string) => string[] {
  let index: Map<string, Set<string>> | undefined;
  return (source) => {
    index ??= directImporterIndex(globSync(TEST_PATTERNS, { cwd: REPO_ROOT }), readProject(join(REPO_ROOT, "tsconfig.json")).options, REPO_ROOT, readSiteAliases(REPO_ROOT), isSceneFile);
    const tests = [...(index.get(source) ?? [])];
    if (wave && tests.length > HUB_IMPORTERS) return (hubs.push(source), []);
    return tests;
  };
}

/** The most test files a changed file may be imported by for --lints to name them: a hub's would drown the few that matter. */
const NAMED_IMPORTERS = 5;

/** --lints: the line that names the tests left out that import a changed file directly, as a command to paste; none when there are none. */
export function importersNotRun(paths: readonly string[], importers: (source: string) => readonly string[]): string[] {
  const tests = new Set(paths.map((path) => importers(path)).filter((found) => found.length <= NAMED_IMPORTERS).flat());
  return tests.size ? [`tests of the changed code, not run: npm test -- ${[...tests].sort().join(" ")}`] : [];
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

/** A scoped check's jobs as its lint step and its test step (the test job is always last); --lints leaves the test step empty. */
export function scopedSteps(jobs: readonly ScopedJob[], lintsOnly: boolean): { lints: ScopedJob[]; tests: ScopedJob[] } {
  const isTest = (job: ScopedJob) => job.label === "test";
  return { lints: jobs.filter((job) => !isTest(job)), tests: lintsOnly ? [] : jobs.filter(isTest) };
}

/**
 * A scoped check's lint step for the changed `paths`: its `lints`, then with --since the build jobs `build` gives. A
 * backlog-only change runs only the lints that read those folders (`READER_JOBS`) and plans no build job; `leftOut` counts the
 * other lints. They ran no job, so their baseline keys count as not checked.
 */
export function lintStep<B extends { jobs: readonly ScopedJob[] }>(lints: readonly ScopedJob[], paths: readonly string[], build?: () => B): { lints: ScopedJob[]; built?: B; leftOut?: number } {
  if (backlogOnly(paths)) {
    const kept = lints.filter((job) => READER_JOBS.includes(job.label));
    return { lints: kept, leftOut: lints.length - kept.length };
  }
  const built = build?.();
  return built ? { lints: [...lints, ...built.jobs], built } : { lints: [...lints] };
}

/** What a scoped check says of a backlog-only change, which left out `leftOut` lint jobs, and with `since` the build jobs --since adds. */
export function backlogOnlyNote(leftOut: number | undefined, since: boolean): string[] {
  if (leftOut === undefined) return [];
  return [`backlog-only change: ${leftOut} lint jobs that read none of it left out${since ? `, and ${SINCE_BUILD_JOBS.join(" and ")}` : ""}`];
}

/**
 * The line that closes a full run that failed, empty for one that passed and for any other check: a scoped check in the
 * rerun's place leaves the runner's gate no passing full run to reuse, so that it checks everything itself.
 */
export function fullRunAgain(options: Pick<VerifyOptions, "changed" | "fast" | "baseline">, pass: boolean): string[] {
  if (pass || options.changed || options.fast || options.baseline) return [];
  return ["next: fix it, run the tests it names, commit everything, and run `npm run verify` again, not --changed"];
}

/** The summary line of a check; a --lints run says at both ends that it is not the whole scoped check. */
export function summaryLine(options: Pick<VerifyOptions, "changed" | "lints" | "since">, pass: boolean, parts: readonly string[], notes: readonly string[]): string {
  const flags = options.since ? ` --since ${options.since}` : options.changed ? " --changed" : "";
  return `verify${flags}${options.lints ? " --lints" : ""}: ${pass ? "PASS" : "FAIL"}, ${parts.join(", ")} (${notes.join("; ")})${options.lints ? "; tests not run" : ""}`;
}

/**
 * --changed: the scoped lint jobs side by side (runJobs), then, without --lints, the test job alone, logged in
 * build.mjs's format so keys match the baseline.
 */
async function runChanged(since?: string, lintsOnly = false, run: GitRun = gitRaw): Promise<Run & { scope: ChangedScope; paths: string[]; unrecorded: string[]; wave: boolean; hubs: string[]; left: string[]; notRun: string[]; leftOut: number | undefined }> {
  const hasCheckpoint = (rel: string) => {
    const markdown = readFileSync(join(REPO_ROOT, rel), "utf8");
    return hasCheckpointEntry(markdown) || markdown.split(/\r?\n/).some((line) => PRACTICE_H3_RE.test(line));
  };
  const paths = scopedPaths(since, run);
  if (!since && paths.length === 0) {
    const ahead = gitExec(run, "rev-list", "--count", "main..HEAD");
    console.log(cleanTreeLine(ahead.code === 0 ? Number(ahead.out.trim()) || 0 : null));
    process.exit(1);
  }
  const unrecorded: string[] = [];
  // While this run's unit worktrees exist each check must stay small: the doc-reading tests, a hub's importers and most of ENGINE_PINS wait for the phase's full verify.
  const wave = waveActive(REPO_ROOT);
  const hubs: string[] = [];
  const importers = importerTestsOf(wave, hubs);
  const direct = changedScope(paths, (rel) => existsSync(join(REPO_ROOT, rel)), hasCheckpoint, wave ? undefined : docTestsFor(unrecorded), importers, folderTestsOf(), rowFilesOf(readFileSync(join(REPO_ROOT, GRAMMAR_REGISTRY), "utf8")), wave);
  const { scope, left } = lintsOnly ? { scope: direct, left: [] } : withReach(direct, paths, wave ? 0 : HUB_IMPORTERS);
  // The test step, always last, waits for the free-memory floor a heavy run needs and takes no heavy slot; its `npm test`
  // then takes one of the machine's test slots, and says so on stderr while it waits for one (heavy-lock.mjs).
  const steps = scopedSteps(scopedJobs(scope), lintsOnly);
  const tests = steps.tests;
  const { lints, built, leftOut } = lintStep(steps.lints, paths, since === undefined ? undefined : sinceBuildJobs);
  mkdirSync(tmpPath("logs"), { recursive: true });
  const pages = `${scope.pages.join(" ") || "no pages"}${scope.corpus ? " (lint ageben: whole corpus)" : ""}`;
  noteGuardedJob({ testFiles: lintsOnly ? 0 : scope.tests.length, lintJobs: lints.length, pages: scope.pages.length, corpus: scope.corpus, wave, since: since !== undefined });
  // The lints run side by side, so they wait for the same free-memory floor as the tests. The tests start only once
  // every lint has ended, so the two never overlap: measured with the guard's end record (MEM_GUARD_PEAKS=1), a scoped
  // check of 24 lint jobs and 6 test files held at most 7.0 GB, and the 26 logged on 2026-12-19 (up to 115 test
  // files) at most 7.0 GB, under the free memory a heavy run starts with (heavy-lock.mjs), so they need no further wait.
  if (lints.length && !(await waitForMemory("a scoped check's lints", { root: REPO_ROOT }))) {
    writeFileSync(LAST_LOG, `$ verify --changed: ${pages}; gave up waiting for memory before the lints (HEAVY_MEMORY_WAIT_MS)\n`);
    process.exit(LOW_MEMORY);
  }
  let text = lints.length || !tests.length ? await runJobs(lints, REPO_ROOT, lintJobsAtOnce(wave)) : "";
  if (tests.length && !(await waitForMemory("a scoped check's tests", { root: REPO_ROOT }))) {
    writeFileSync(LAST_LOG, `$ verify --changed: ${pages}; gave up waiting for memory before the tests (HEAVY_MEMORY_WAIT_MS)\n${text}`);
    process.exit(LOW_MEMORY);
  }
  for (const job of tests) text += await runTestJob(job);
  writeFileSync(LAST_LOG, `$ verify --changed${lintsOnly ? " --lints" : ""}: ${pages}; ${lintsOnly ? "tests not run" : scope.tests.join(" ") || "no test files"}\n${text}`);
  const results = splitJobs(text);
  built?.save(results);
  // A scoped job checked only part of the tree, so its baseline keys stay not checked.
  const partial = partialJobs(scope);
  const ran = new Set(results.map((j) => j.label).filter((label) => !partial.has(label)));
  return { ...summarize(results, text, ran), scope, paths, unrecorded, wave, hubs, left, notRun: lintsOnly ? importersNotRun(paths, importers) : [], leftOut };
}

/**
 * A scope with the tests beside the changed sources' importers added (`changedReach`, `cap` importers at most), and the
 * tests that reach the change and still do not run, listed in {@link LEFT_OUT}.
 */
function withReach(scope: ChangedScope, paths: readonly string[], cap: number): { scope: ChangedScope; left: string[] } {
  const { near, left } = scope.code ? changedReach(paths, scope.tests, readImportGraph(globSync(TEST_PATTERNS, { cwd: REPO_ROOT }), REPO_ROOT), cap) : { near: [], left: [] };
  mkdirSync(tmpPath("logs"), { recursive: true });
  writeFileSync(tmpPath(...LEFT_OUT), left.map((test) => `${test}\n`).join(""));
  return { scope: { ...scope, tests: [...scope.tests, ...near].sort() }, left };
}

/** What a scoped check says of the tests it left out: those named when they are few, else counted, all in {@link LEFT_OUT}. */
export function leftNote(left: readonly string[]): string {
  if (!left.length) return "";
  return `, ${left.length} more reach the change through other modules and did not run (${left.length <= 3 ? left.join(" ") : tmpRel(...LEFT_OUT)}): the full verify runs them`;
}

/** What a check says when there is no baseline to compare with. */
const NO_BASELINE = "no baseline: run npm run verify -- --baseline first; every error counts as new";

/**
 * What a scoped check with new keys says of a `baseline` saved at a commit before this branch's fork from main, or null
 * for a later one, for one with no head, and when git cannot tell: main's own errors since then count as new too.
 */
export function oldBaselineLine(baseline: { saved: string; head?: string }, run: GitRun = gitRaw): string | null {
  if (!baseline.head) return null;
  const fork = gitExec(run, "merge-base", "main", "HEAD");
  if (fork.code !== 0 || fork.out.trim() === baseline.head) return null;
  if (gitExec(run, "merge-base", "--is-ancestor", baseline.head, fork.out.trim()).code !== 0) return null;
  return `the baseline is of ${baseline.saved.slice(0, 10)}, at ${baseline.head.slice(0, 12)}, before this branch's fork from main: a new error outside your change may be main's, so run npm run verify -- --baseline --reuse and check again before you trace one`;
}

/**
 * --since: the jobs of {@link SINCE_BUILD_JOBS} the build job cache would not skip (`planJobs`; every one when it cannot
 * plan), and a save of their outcomes that keeps the other jobs' keys, so a later build skips a job that passed here.
 */
function sinceBuildJobs(): { jobs: ScopedJob[]; save: (results: readonly JobResult[]) => void } {
  const jobs = BUILD_JOBS.filter((job) => SINCE_BUILD_JOBS.includes(job.label));
  const plan = planJobs(REPO_ROOT, true, jobs);
  const run = "error" in plan ? jobs : jobs.filter((job) => !plan.skip.has(job.label));
  if ("error" in plan) return { jobs: run.map(scopedJob), save: () => {} };
  const recording = openRecording(REPO_ROOT);
  const save = (results: readonly JobResult[]): void => {
    const runs = new Map(run.flatMap((job) => results.filter((r) => r.label === job.label).map((r) => [job.label, { passed: r.ok, record: recording.record(job) }] as const)));
    for (const [label, why] of saveResults(REPO_ROOT, plan, runs)) console.log(`warning: build cache: ${label} runs on the next build too: ${why}`);
    recording.close();
  };
  return { jobs: run.map((job) => scopedJob({ ...job, env: { ...job.env, ...recording.env(job) } })), save };
}

/**
 * Run `jobs` in `cwd`, up to `atOnce` side by side, as build.mjs runs its lints; a RUN_ALONE job runs by itself, after
 * every job before it and before any after it. Their output in the jobs' order whatever order they end in, each closed
 * by a status line in build.mjs's format, so keys match the baseline's.
 */
export async function runJobs(jobs: readonly ScopedJob[], cwd: string, atOnce: number): Promise<string> {
  const log: string[][] = [];
  const runAt = async (i: number) => {
    const job = jobs[i]!;
    // The monotonic clock: a wall-clock step under load gave a negative time (`(-2.1s)`).
    const start = performance.now();
    const result = await exec(job.cmd, job.args, { BUILD_VERBOSE: "", ...job.env }, cwd);
    log[i] = [result.out, `${result.code === 0 ? "✓" : "✗"} ${job.label} (${((performance.now() - start) / 1000).toFixed(1)}s)`];
  };
  for (let from = 0; from < jobs.length; ) {
    if (RUN_ALONE.has(jobs[from]!.label)) {
      await runAt(from++);
      continue;
    }
    let to = from;
    while (to < jobs.length && !RUN_ALONE.has(jobs[to]!.label)) to++;
    let next = from;
    const worker = async () => {
      while (next < to) await runAt(next++);
    };
    await Promise.all(Array.from({ length: Math.min(atOnce, to - from) }, worker));
    from = to;
  }
  return `${log.flat().join("\n")}\n`;
}

/**
 * Runs the scoped test job as runJobs does, with its stderr also printed as it is written: the run waits for a test slot
 * before its first shard and says so there (`waiting for a test slot`), and a check that waits in silence looks hung.
 * `cwd`: where it runs, a reuse's snapshot for its reruns.
 */
export function runTestJob(job: ScopedJob, cwd: string = REPO_ROOT): Promise<string> {
  const start = performance.now();
  return new Promise((resolve, reject) => {
    const child = spawn(job.cmd, job.args, {
      cwd,
      env: { ...process.env, FORCE_COLOR: "0", [VERIFY_JOB_ENV]: "1", BUILD_VERBOSE: "", ...job.env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => (out += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => {
      out += chunk;
      process.stderr.write(chunk);
    });
    watchChild(child, (code) => resolve(`${stripAnsi(out)}\n${code === 0 ? "✓" : "✗"} ${job.label} (${((performance.now() - start) / 1000).toFixed(1)}s)\n`), reject);
  });
}

/** HEAD, and the tracked paths changed in the tree now. */
function gitState(run: GitRun = gitRaw): { head: string; dirty: string[] } {
  const head = gitExec(run, "rev-parse", "HEAD");
  if (head.code !== 0) throw new Error(`git rev-parse HEAD failed: ${head.out}`);
  return { head: head.out.trim(), dirty: changedPaths(statusEntries(REPO_ROOT, run, "--untracked-files=no")) };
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
 * when the checkout no longer shows that commit (`rerunsInSnapshot`). `quiet` leaves out the line saying why, for a
 * second look after one that said it.
 */
async function reuseLastFull(snapshotHead?: string, { quiet = false, run }: { quiet?: boolean; run?: GitRun | undefined } = {}): Promise<boolean> {
  const { head: now, dirty } = gitState(run);
  const head = snapshotHead ?? now;
  const pick = pickRecord(ownCandidate(REPO_ROOT, head, run), () => sharedCandidate(REPO_ROOT, head, run), snapshotHead ? [] : dirty);
  if ("reason" in pick) {
    if (!quiet) console.log(`verify: no reuse: ${pick.reason}; running the full baseline${snapshotHead ? " in a snapshot" : ""}`);
    return false;
  }
  const started = Date.now();
  const reruns = await rerunReaders(pick, head, snapshotHead === undefined ? undefined : now, "--baseline --reuse", run);
  if ("unkeyed" in reruns) {
    if (!quiet) console.log(`verify: no reuse: a rerun job failed with no error line (${reruns.unkeyed}); running the full baseline`);
    return false;
  }
  const baseline: Baseline = { saved: new Date().toISOString(), fast: false, ...reusedBaseline(pick.record, head, reruns.rerun) };
  writeJson(BASELINE, baseline);
  const folder = basename(pick.record.checkout ?? REPO_ROOT);
  console.log(`verify: BASELINE reused from ${pick.record.head.slice(0, 12)} (${folder}) (${baseline.keys.length} error key(s); ${reruns.reran}; ${Math.round((Date.now() - started) / 1000)}s)`);
  const from = pick.from === "own" ? tmpRel("state", "verify-last-full.json") : "the clone's shared store (verify-full/ in the common git directory)";
  console.log(`  ${tmpRel("state", "verify-baseline.json")}; keys from ${from}`);
  return true;
}

/**
 * Whether a `--snapshot` reuse's reruns need a snapshot of `head`, the commit judged: the checkout's HEAD `now` is
 * another commit, as when the session committed while the run waited for the lock, or its tree has a change (`local`)
 * outside REUSABLE_ROOTS. The reruns could otherwise read either.
 */
export const rerunsInSnapshot = (head: string, now: string, local: readonly string[]): boolean => now !== head || local.some(outsideReusable);

/**
 * A reuse's reruns (verify-reuse.ts): the jobs that read the backlog and plan folders, and the tests recorded as reading
 * a changed file there, run on the tree (in a snapshot of `head` when `now`, the checkout's HEAD, is given and
 * `rerunsInSnapshot` asks for one), the jobs side by side and the tests after them alone with their stderr echoed (runJobs, runTestJob), logged to LAST_LOG under
 * `flags`. Their keys and a line saying what reran, or the first key
 * of a job that failed with no error line, which a reuse cannot trust.
 */
async function rerunReaders(pick: Exclude<PickedRecord, { reason: string }>, head: string, now: string | undefined, flags: string, run: GitRun = gitRaw): Promise<{ rerun: ErrorKey[]; reran: string } | { unkeyed: ErrorKey }> {
  const local = changedPaths(statusEntries(REPO_ROOT, run, "--untracked-files=all"));
  const cwd = now !== undefined && rerunsInSnapshot(head, now, local) ? makeSnapshot(REPO_ROOT, head) : REPO_ROOT;
  let jobs: ScopedJob[];
  let tests: string[];
  let text: string;
  try {
    tests = docTestsFor([])(readerPaths([...pick.changed, ...(cwd === REPO_ROOT ? local : [])])).filter((test) => existsSync(join(cwd, test)));
    const lints = LINT_JOBS.filter((job) => READER_JOBS.includes(job.label));
    const test = tests.length ? testJob(tests) : undefined;
    jobs = [...lints, ...(test ? [test] : [])];
    text = await runJobs(lints, cwd, lintJobsAtOnce(waveActive(REPO_ROOT)));
    // The tests alone after the lints, their stderr echoed, as the scoped check's: a wait for a test slot says so.
    if (test) text += await runTestJob(test, cwd);
  } finally {
    if (cwd !== REPO_ROOT) removeSnapshot(REPO_ROOT);
  }
  mkdirSync(tmpPath("logs"), { recursive: true });
  writeFileSync(LAST_LOG, `$ verify ${flags}: reran ${jobs.map((j) => j.label).join(", ")}${cwd === REPO_ROOT ? "" : " in a snapshot"}; ${tests.join(" ") || "no test files"}\n${text}`);
  const rerun = splitJobs(text).flatMap(jobKeys);
  const unkeyed = rerun.find(unkeyedFailure);
  if (unkeyed) return { unkeyed };
  return { rerun, reran: `reran ${jobs.map((j) => j.label).join(", ")}${tests.length ? ` on ${tests.length} test file(s)` : ""}` };
}

/**
 * --since REV --reuse: the check of HEAD from a full run's keys (this checkout's last, else the shared store's), after
 * the reruns a reuse makes, when the record serves HEAD, each changed test file has a current doc-reads record
 * (`unrecordedRefusal`, asked before any rerun). It gives the full run's own verdict, since the scoped check runs fewer
 * jobs and could pass a commit known to fail. With no new key it prints PASS, closes the log with an empty list of new
 * keys and says so in the result file at `resultFile`; with one, or with jobs the full run never reached, it prints
 * FAIL and closes the log with them (`reusedFailure`). When the full run cannot serve, it says why and returns null, and
 * the scoped check runs.
 */
async function reuseSince(since: string, allowGenerate: boolean, resultFile: string | undefined): Promise<"pass" | "fail" | null> {
  const started = Date.now();
  const { head, dirty } = gitState();
  const pick = pickRecord(ownCandidate(REPO_ROOT, head), () => sharedCandidate(REPO_ROOT, head), dirty);
  if ("reason" in pick) {
    console.log(`verify: no reuse: ${pick.reason}; running the scoped check`);
    return null;
  }
  const refusal = unrecordedRefusal(scopedPaths(since), new Set(globSync(TEST_PATTERNS, { cwd: REPO_ROOT })), docReadsMap(), testHash);
  if (refusal !== null) {
    console.log(`verify: no reuse: ${refusal}; running the scoped check`);
    return null;
  }
  const reruns = await rerunReaders(pick, head, undefined, `--since ${since} --reuse`);
  // A rerun that failed with no error line vouches for nothing, but the errors the full run found in the other jobs stand.
  const found = reusedKeys(pick.record.keys, "unkeyed" in reruns ? [] : reruns.rerun);
  const unit = inUnitWorktree(REPO_ROOT);
  // As the scoped check does: in a unit worktree, a stale generated block the change explains is the orchestrator's.
  const regenerated = passedBlockKeys(found, scopedPaths(since), unit);
  const keys = found.filter((key) => !regenerated.has(key));
  const read = readUnitBaseline(REPO_ROOT);
  const baseline: Baseline = read.text === null ? { saved: "none", fast: false, keys: [] } : (JSON.parse(read.text) as Baseline);
  const missed = pick.record.missed ?? [];
  // A full run ran every job of the build it did not miss, and the cheat-sheet step before it.
  const ran = new Set(["cheat-sheet-blocks --write", ...jobLabels()].filter((label) => !missed.includes(label)));
  const result = compare(keys, baseline.keys, ran, allowGenerate ? generatePages() : undefined, baseline.ran ? new Set(baseline.ran) : undefined);
  const { fresh } = result;
  const sha = pick.record.head.slice(0, 12);
  const folder = basename(pick.record.checkout ?? REPO_ROOT);
  const notes = [...(baseline.saved === "none" ? [NO_BASELINE] : []), ...(unit ? [] : staleBlockFixes(fresh)), ...unbaselinedLines(result.unbaselined)];
  const failure = reusedFailure(since, `the full run of ${sha} (${folder})`, fresh, missed, notes);
  if (failure) {
    for (const line of failure.printed) console.log(line);
    appendFileSync(LAST_LOG, failure.closing);
    keepFailedLog(LAST_LOG);
    writeVerifyResult(resultFile, { errors: verifyErrors(fresh, new Map(), { missed }) });
    return "fail";
  }
  if ("unkeyed" in reruns) {
    console.log(`verify: no reuse: a rerun job failed with no error line (${reruns.unkeyed}); running the scoped check`);
    return null;
  }
  const testKeys = keys.filter((key) => jobOf(key) === "test").length;
  // The full run's build ran the whole suite, so with no failed test in it nothing is left to run.
  writeVerifyResult(resultFile, { reused: pick.record.head, complete: testKeys === 0 });
  appendFileSync(LAST_LOG, `\n${NEW_KEYS_MARK} (0)\n`);
  console.log(`verify --since ${since}: PASS, 0 new, reused the full run of ${sha} (${folder}) (${keys.length} error key(s), ${testKeys} of them test keys; ${reruns.reran}; ${Math.round((Date.now() - started) / 1000)}s)`);
  return "pass";
}

/**
 * What `--since REV --reuse` says when `run`, the full run it reuses, is known to fail: the lines it prints, and the
 * list of new keys that closes the log. `missed`: the jobs that run
 * never reached. Null when it found no new key and missed no job, so it passes. The keys come with no line numbers,
 * which a full run's record does not keep.
 */
export function reusedFailure(since: string, run: string, fresh: readonly ErrorKey[], missed: readonly string[], notes: readonly string[]): { printed: string[]; closing: string } | null {
  if (!fresh.length && !missed.length) return null;
  const ordered = byJobOrder(fresh);
  const { lines } = cappedKeyLines(ordered, new Map(), new Map());
  const all = keyLines(ordered, new Map(), new Map(), Infinity).lines;
  const after = [...(missed.length ? [`did not run: ${missed.join(", ")}`] : []), ...notes, `${run} failed: fix what it found, or run npm run verify again if the machine was at fault, not the code`];
  return {
    printed: [`verify --since ${since}: FAIL, ${fresh.length} new, from ${run}`, ...[...lines, ...after].map((line) => `  ${line}`)],
    closing: `\n${NEW_KEYS_MARK} (${fresh.length})\n${[...all, ...after].map((line) => `  ${line}`).join("\n")}\n`,
  };
}

/**
 * --snapshot's first pass, given the commit it read: makes every reuse it may (the baseline with --reuse, the
 * `engine-diff` record of the fork from main with --reuse --harness, a start record of the fork's engine inputs with
 * --harness) and says what the snapshot must still run. The start record is of the fork, never of HEAD, so a later
 * phase's `--diff` covers the story's every commit also after a rebase.
 */
export async function decideSnapshot(head: string, options: { reuse: boolean; harness: boolean }, run?: GitRun): Promise<SnapshotNeeds> {
  const build = !(options.reuse && (await reuseLastFull(head, { run })));
  if (!options.harness) return { build, save: false };
  const fork = engineStartCommit(REPO_ROOT, head, run);
  const line = keptEngineRecord(REPO_ROOT, head, run) ?? (options.reuse ? reuseEngineRecord(REPO_ROOT, fork, run) : null);
  const at = `${fork.slice(0, 12)}${fork === head ? "" : ", the fork from main"}`;
  console.log(line ?? `engine-diff: ${options.reuse ? "no record to reuse; " : ""}the snapshot runs the save on ${at}`);
  return { build, save: line === null, ...(line === null && fork !== head ? { saveAt: fork } : {}) };
}

/**
 * --snapshot --reuse's second look, under the locks: makes the reuses `decideSnapshot` could not, of a record the run
 * it waited for has filed since, and says what the snapshot must still run. It takes only what the first look would,
 * and prints nothing when it finds nothing, since the first look said why. Its reruns hold the heavy slot for the
 * seconds they take, against a build's minutes, and take no lock themselves (HEAVY_LOCK_HELD, TEST_SLOT_HELD).
 */
export async function reuseFiledMeanwhile(head: string, needs: SnapshotNeeds, run?: GitRun): Promise<SnapshotNeeds> {
  const build = needs.build && !(await reuseLastFull(head, { quiet: true, run }));
  const { saveAt, ...rest } = needs;
  const line = needs.save ? reuseEngineRecord(REPO_ROOT, saveAt ?? head, run) : null;
  if (line === null) return { ...needs, build };
  console.log(line);
  return { ...rest, build, save: false };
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

/** The key of a claimed sentence or group nobody has compared yet, and of the title it stands under in `grammar-rows -- --check`. */
const UNCOMPARED_KEY = /^grammar rows \| claims and word groups to compare with .* is not compared as it stands$/;
const UNCOMPARED_TITLE = /^grammar rows \| claims and word groups to compare with [^|]*\.\.\.$/;

/** A key of a section whose stamp is stale (`stampReport` in src/grammar/stamp.ts), the lines of its comparison too, and the lines around those sections. */
const STALE_SECTION_KEY = /^grammar rows \| docs\/grammar\/(?:\S+\/)?([\w.-]+\.md#[\w-]+) \(src\/grammar\//;
const STALE_SECTION_FRAME = /^grammar rows \| (?:Section stamps the rows no longer match|confirm \(N\)|… N more line\(s\) in the list)$/;
/** The key of the stamp of a claimed sentence or group that is gone or changed. */
const STALE_CLAIM_KEY = /^grammar rows \| claims and word groups to compare with .* \| (\S+): the stamp of .* is of what is no longer there$/;

/**
 * The lines a check prints for its new keys: {@link keyLines} of up to SHOW lines, how many keys that leaves out, and a
 * line each that counts the stale stamps and the claims not compared yet, which are settled after the leaf that made them.
 * When these are all, a last line says so. `listed`: the keys the capped lines are of, of which `shown` fit.
 */
function cappedKeyLines(ordered: readonly ErrorKey[], assertions: Map<string, string>, locations: Map<ErrorKey, string[]>): { lines: string[]; listed: ErrorKey[]; shown: number } {
  const uncompared = ordered.filter((key) => UNCOMPARED_KEY.test(key)).length;
  const stale = new Set(ordered.flatMap((key) => STALE_SECTION_KEY.exec(key)?.[1] ?? STALE_CLAIM_KEY.exec(key)?.[1] ?? []));
  const folded = [UNCOMPARED_KEY, STALE_SECTION_KEY, STALE_CLAIM_KEY, ...(uncompared || stale.size ? [UNCOMPARED_TITLE] : []), ...(stale.size ? [STALE_SECTION_FRAME] : [])];
  const listed = ordered.filter((key) => !folded.some((re) => re.test(key)));
  const { lines, shown } = keyLines(listed, assertions, locations, SHOW);
  const named = [...stale].slice(0, LOCATIONS).join(", ");
  return {
    lines: [
      ...lines,
      ...(listed.length > shown ? [`... ${listed.length - shown} more new; all of them: npm run verify -- --last`] : []),
      ...(stale.size ? [`stale stamps of ${stale.size} section(s) or group(s): ${named}${stale.size > LOCATIONS ? ", …" : ""} (${LAST_LOG_REL})`] : []),
      ...(uncompared ? [`${uncompared} claimed sentence(s) or group(s) not compared yet: a reader compares them (${LAST_LOG_REL})`] : []),
      ...(ordered.length && !listed.length ? ["nothing else is new"] : []),
    ],
    listed,
    shown,
  };
}

/** A line for each job whose new keys `unbaselined` the baseline could not hold, since it did not run the job. */
function unbaselinedLines(unbaselined: readonly ErrorKey[]): string[] {
  return [...new Set(unbaselined.map(jobOf))].map((job) => {
    const count = unbaselined.filter((k) => jobOf(k) === job).length;
    return `${count} of the new keys come from ${job}, which the baseline did not run (build stopped early): they may predate this change`;
  });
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

async function main(options: VerifyOptions): Promise<void> {
  if (options.last) return printLast();
  // --wait: the shared heavy lock taken before main() let a running baseline end, and says when it had to wait for it.
  if (options.wait) return void console.log([...waitLines(readUnitBaseline(REPO_ROOT).text, listedPackages(), Number(process.env[LOCK_WAITED_FROM]) || undefined), WAIT_SCOPE].join("\n"));
  if (options.snapshot) process.exit(await snapshotBaseline(REPO_ROOT, (head) => decideSnapshot(head, options), undefined, undefined, options.reuse ? reuseFiledMeanwhile : undefined));
  // Taken out of the environment, so that no verify a job or a test starts writes this one's result.
  const resultFile = process.env[RESULT_ENV];
  delete process.env[RESULT_ENV];
  if (options.reuse && options.since !== undefined) {
    const verdict = await reuseSince(options.since, options.allowGenerate, resultFile);
    if (verdict === "fail") process.exit(1);
    if (verdict === "pass") return;
  }
  if (options.reuse && options.baseline && (await reuseLastFull())) return;
  const started = Date.now();
  // A full run records its keys against the HEAD it started on, when that HEAD describes the tree it checks.
  const full = !options.changed && !options.fast;
  const startState = full || options.baseline ? gitState() : undefined;
  const own = options.since !== undefined && !options.lints ? ownPaths() : [];
  const changed = options.changed ? await runChanged(options.since, options.lints) : undefined;
  const whole = changed ?? (await run(options.fast, options.baseline));
  const { ran, failedJobs, warnings, assertions, testFiles, locations } = whole;
  // A whole run that stopped before some of its jobs checked less than it says, whatever its keys match.
  const missed = changed ? [] : jobsNotRun(ran, jobLabels(), options.fast);
  const missedNote = missed.length ? `did not run: ${missed.join(", ")}` : "";
  // --changed: in a unit worktree, stale generated blocks the change explains are the orchestrator's to refresh after
  // the merge; in any other checkout they fail, as the full verify fails on them, and the failure names each --write.
  const unit = inUnitWorktree(REPO_ROOT);
  const regenerated = changed ? passedBlockKeys(whole.keys, changed.paths, unit) : new Set<ErrorKey>();
  const keys = whole.keys.filter((k) => !regenerated.has(k));
  const jobs = whole.jobs.map((j) => (!j.ok && jobKeys(j).length > 0 && jobKeys(j).every((k) => regenerated.has(k)) ? { ...j, ok: true } : j));
  const staleBlocks = [...regenerated].filter((k) => /\| [\w.-]+\.md: /.test(k)).length;
  const secs = `${Math.round((Date.now() - started) / 1000)}s`;
  const failedNote = failedJobs.length ? `failed jobs: ${failedJobs.join(", ")}` : "every job passed";

  // A build that never reached its jobs is no key: a baseline that saved one would let a later run that crashed the same way pass.
  if (whole.crashed) {
    if (full) recordFullRun(REPO_ROOT, { ...startState!, keys: [], crashed: true });
    console.log(`verify${options.baseline ? " --baseline" : ""}: FAIL, ${whole.crashed.reason}${options.baseline ? "; no baseline saved" : ""} (${secs})`);
    keepFailedLog(LAST_LOG);
    console.log(`  full log: ${LAST_LOG_REL}`);
    for (const line of fullRunAgain(options, false)) console.log(`  ${line}`);
    process.exit(whole.crashed.exit);
  }

  // A snapshot's build files its record for the checkout it builds for.
  if (full) recordFullRun(REPO_ROOT, { ...startState!, keys, missed, crashed: false }, process.env[SNAPSHOT_OF_ENV] || REPO_ROOT);

  if (options.baseline) {
    const generate = generatePages();
    const onGenerate = compare(keys, [], ran, generate).generate;
    const baseline: Baseline = { saved: new Date().toISOString(), fast: options.fast, keys, head: startState!.head, ran: [...ran] };
    writeJson(BASELINE, baseline);
    console.log(`verify: BASELINE saved, ${keys.length} error key(s), ${onGenerate} on generate rows (${failedNote}${missedNote ? `; ${missedNote}` : ""}; ${secs})`);
    console.log(`  ${tmpRel("state", "verify-baseline.json")}; full log ${LAST_LOG_REL}`);
    for (const line of warnings) console.log(`  ${line}`);
    for (const line of missingPackageHint(jobs, missed, listedPackages())) console.log(`  ${line}`);
    return;
  }

  // A unit worktree with no baseline of its own reads its orchestrator's; the shared lock taken before main() let a running one end.
  const read = readUnitBaseline(REPO_ROOT);
  let baseline: Baseline = { saved: "none", fast: false, keys: [] };
  if (read.text !== null) baseline = JSON.parse(read.text) as Baseline;
  const baselineRan = baseline.ran ? new Set(baseline.ran) : undefined;
  const result = compare(keys, baseline.keys, ran, options.allowGenerate ? generatePages() : undefined, baselineRan);
  const { fresh } = result;
  // --since: a test file the branch changed needs a current doc-reads record. An uncommitted change is only warned, on the last line.
  const lacking = changed ? unrecordedChanged(changed.paths, new Set(globSync(TEST_PATTERNS, { cwd: REPO_ROOT })), docReadsMap(), testHash) : [];
  const unrecorded = options.since !== undefined ? lacking : [];
  const pass = fresh.length === 0 && missed.length === 0 && unrecorded.length === 0;
  const parts = [
    `${fresh.length} new`,
    ...(unrecorded.length ? [`${unrecorded.length} changed test file(s) with no doc-reads record`] : []),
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
    ...(jobs.some((j) => !j.ok) || missed.length ? [] : ["every job passed"]),
    ...(missedNote ? [missedNote] : []),
  ];
  const corpus = changed?.scope.corpus ? ", whole-corpus lint ageben" : "";
  const stale = changed?.unrecorded.length ? ` (${changed.unrecorded.length} test files in the checkout, not only this change, with no current doc-reads record: npm run -s test-doc-reads lists them)` : "";
  const waiting = changed?.wave && changed.scope.docs.length ? ", doc-reading tests left to the full verify (unit worktrees exist)" : "";
  const hubs = changed?.hubs.length ? `, importing tests of ${changed.hubs.join(" ")} left to the phase's npm test (more than ${HUB_IMPORTERS} each)` : "";
  const scoped = options.lints ? [`${changed!.scope.pages.length} pages${corpus}`] : changed ? [`${changed.scope.pages.length} pages, ${changed.scope.tests.length} test files${leftNote(changed.left)}${stale}${corpus}${waiting}${hubs}`] : [];
  console.log(summaryLine(options, pass, parts, [...notes, ...backlogOnlyNote(changed?.leftOut, options.since !== undefined), ...scoped, secs]));
  for (const line of shownWarnings(warnings, pass, tmpRel("logs", "test-cost.txt"))) console.log(`  ${line}`);
  if (read.warning) console.log(`  warning: ${read.warning}`);
  if (baseline.saved === "none") console.log(`  ${NO_BASELINE}`);
  const old = options.changed && options.since === undefined && !unit && fresh.length ? oldBaselineLine(baseline) : null;
  if (old) console.log(`  ${old}`);
  // After the key lines, so a `| tail` keeps them, and in the log's closing list, so a grep finds them.
  const unbaselinedNotes = unbaselinedLines(result.unbaselined);
  const ordered = byJobOrder(fresh);
  const { lines, listed, shown } = cappedKeyLines(ordered, assertions, locations);
  for (const line of lines) console.log(`  ${line}`);
  for (const line of firstFailureLines(listed, shown, assertions)) console.log(`  ${line}`);
  const reruns = [rerunLine(ordered, testFiles), metaDocsRerunLine(ordered, locations)].filter((line): line is string => line !== null);
  for (const line of reruns) console.log(`  ${line}`);
  const fixes = changed && !unit ? staleBlockFixes(fresh) : [];
  for (const line of fixes) console.log(`  ${line}`);
  const kept = [
    ...(unrecorded.length ? [`${unrecorded.length} test file(s) this branch changed with no current doc-reads record: ${unrecorded.join(" ")}`, `record them: npm run test-doc-reads -- --write ${unrecorded.join(" ")}`] : []),
  ];
  for (const line of kept) console.log(`  ${line}`);
  // The whole list, uncapped, closes the log; --last prints it again.
  const all = keyLines(ordered, assertions, locations, Infinity).lines;
  appendFileSync(LAST_LOG, `\n${NEW_KEYS_MARK} (${fresh.length})\n${[...all, ...reruns, ...fixes, ...kept, ...unbaselinedNotes].map((l) => `  ${l}`).join("\n")}\n`);
  for (const line of unbaselinedNotes) console.log(`  ${line}`);
  if (!pass) {
    keepFailedLog(LAST_LOG);
    console.log(`  full log: ${LAST_LOG_REL}, kept past the next run that passes as ${failedLogOf(LAST_LOG_REL)}`);
  }
  for (const line of changed?.notRun ?? []) console.log(`  ${line}`);
  if (options.since === undefined) for (const line of unrecordedWarning(lacking)) console.log(`  ${line}`);
  if (pass) for (const line of uncommittedNote(own)) console.error(`  ${line}`);
  for (const line of fullRunAgain(options, pass)) console.log(`  ${line}`);
  writeVerifyResult(resultFile, { errors: pass ? [] : verifyErrors(fresh, locations, { unrecorded, missed }) });
  process.exit(pass ? 0 : 1);
}

/**
 * Runs what `options` ask for in the checkout at `root`: a refusal first, before any lock or record, printed on stderr
 * with exit code 1; else the locks, then `work`, which exits by itself on a failed check, and 0.
 */
export async function start(options: VerifyOptions, root: string = REPO_ROOT, work: (options: VerifyOptions) => Promise<void> = main): Promise<number> {
  const scoped = options.changed;
  const refusal = scoped || options.last || options.wait ? null : (fullRunRefusal(root, "A full verify") ?? (options.baseline ? missingPackageRefusal(root) : null));
  if (refusal !== null) {
    console.error(refusal);
    return 1;
  }
  // The guard stops the verify, and everything it started, if it runs away (.runner/node_modules/story-runner/src/lib/mem-guard.mjs).
  // A scoped check's peak is logged too, with its size (noteGuardedJob in runChanged), to size checks run side by side.
  if (!options.last) guardJob(scoped ? "npm run verify --changed" : "npm run verify", { peaks: !options.wait });
  if (scoped || options.wait) await holdHeavyLock(root, { shared: true });
  // Every job inherits TMPDIR. --last and --wait start none, and the verify that --snapshot starts makes its own
  // folder, for the snapshot's checkout (scripts/lib/test-tmpdir.ts).
  if (!options.last && !options.wait && !options.snapshot) holdRunTmp(root);
  await work(options);
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  let options: VerifyOptions;
  try {
    options = readOptions(process.argv.slice(2));
  } catch (error) {
    if (error instanceof CliRefusal) cli.refuse(error.message);
    throw error;
  }
  try {
    const code = await start(options);
    if (code !== 0) process.exit(code);
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  }
}
