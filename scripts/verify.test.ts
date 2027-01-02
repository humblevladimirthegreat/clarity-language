import { after, before, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { CliRefusal } from "../src/define-cli.mjs";
import { changedScope, scopedJobs } from "./lib/changed-scope.ts";
import type { DocReads } from "./lib/doc-reads.ts";
import type { GitRun } from "./lib/git-run.ts";
import { hasFlock } from "../.runner/node_modules/story-runner/src/exports/testing.ts";
import { jobKeys } from "./lib/verify.ts";
import { READER_JOBS } from "./lib/verify-reuse.ts";
import { backlogOnlyNote, buildCrash, buildEnv, decideSnapshot, fullRunAgain, importersNotRun, leftNote, lintJobsAtOnce, lintStep, missingPackageHint, missingPackageRefusal, oldBaselineLine, readOptions, rerunsInSnapshot, reusedFailure, reuseFiledMeanwhile, runJobs, runTestJob, scopedSteps, shToFile, start, summaryLine, uncommittedNote, unrecordedChanged, unrecordedRefusal, unrecordedWarning } from "./verify.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

/** A child's output so far and its exit, waited on by event, never by a set time. */
function watch(child: ChildProcess) {
  let out = "";
  let exited = false;
  const listeners = new Set<() => void>();
  const seen = (d: Buffer) => {
    out += d;
    for (const listener of listeners) listener();
  };
  child.stdout?.on("data", seen);
  child.stderr?.on("data", seen);
  child.stdin?.on("error", () => {});
  const done = new Promise<{ code: number | null; out: string }>((resolve) =>
    child.on("close", (code) => {
      exited = true;
      for (const listener of listeners) listener();
      resolve({ code, out });
    }),
  );
  const printed = (pattern: RegExp) =>
    new Promise<void>((resolve, reject) => {
      const check = () => {
        if (pattern.test(out)) resolve();
        else if (exited) reject(new Error(`exited before printing ${pattern}: ${out}`));
        else return;
        listeners.delete(check);
      };
      listeners.add(check);
      check();
    });
  return { child, exited: () => exited, printed, done };
}

describe("verify's command line", () => {
  const refused = (argv: string[], pattern: RegExp, env: NodeJS.ProcessEnv = {}) =>
    assert.throws(() => readOptions(argv, env), (error: unknown) => error instanceof CliRefusal && pattern.test(error.message));

  it("reads each run the flags ask for", () => {
    assert.deepEqual(readOptions(["--since", "origin/main", "--allow-generate"], {}), {
      last: false, wait: false, baseline: false, reuse: false, snapshot: false, harness: false, allowGenerate: true, fast: false, changed: true, lints: false, since: "origin/main",
    });
    const start = readOptions(["--baseline", "--reuse", "--snapshot", "--harness"], {});
    assert.deepEqual([start.baseline, start.reuse, start.snapshot, start.harness, start.changed], [true, true, true, true, false]);
    const gate = readOptions(["--since", "main", "--reuse"], {});
    assert.deepEqual([gate.reuse, gate.changed, gate.since, gate.baseline], [true, true, "main", false]);
  });

  it("refuses flags that do not combine, and one npm took", () => {
    refused(["--wait", "--changed"], /--wait takes no other flag/);
    refused(["--last", "--since", "main"], /--last takes no other flag/);
    refused(["--reuse"], /--reuse needs --baseline or --since/);
    refused(["--changed", "--reuse"], /--reuse needs --baseline or --since/);
    refused(["--baseline", "--snapshot", "--fast"], /--snapshot cannot take --fast/);
    refused(["--baseline", "--harness"], /--harness needs --snapshot/);
    refused(["--since", "main", "--fast"], /--changed cannot take --fast/);
    refused(["--lints"], /--lints needs --changed or --since/);
    refused(["--since", "main", "--reuse", "--lints"], /--lints needs --changed or --since, without --reuse/);
    refused([], /npm took --changed/, { npm_config_changed: "true" });
  });

  it("--lints: keeps the lint jobs, leaves the tests out, and says so on its summary line", () => {
    const options = readOptions(["--changed", "--lints"], {});
    assert.deepEqual([options.changed, options.lints], [true, true]);
    const [lint, test] = [{ label: "lint anchors", cmd: "tsx", args: [] }, { label: "test", cmd: "npm", args: [] }];
    assert.deepEqual(scopedSteps([lint, test], true), { lints: [lint], tests: [] });
    assert.deepEqual(scopedSteps([lint, test], false), { lints: [lint], tests: [test] });
    assert.equal(summaryLine(options, true, ["0 new"], ["1 pages", "9s"]), "verify --changed --lints: PASS, 0 new (1 pages; 9s); tests not run");
    assert.equal(summaryLine({ ...options, lints: false }, false, ["1 new"], ["9s"]), "verify --changed: FAIL, 1 new (9s)");
    const since = readOptions(["--since", "main", "--lints"], {});
    assert.deepEqual([since.changed, since.lints, since.since], [true, true, "main"]);
    assert.equal(summaryLine(since, true, ["0 new"], ["9s"]), "verify --since main --lints: PASS, 0 new (9s); tests not run");
  });

  it("--lints: names the tests that import a changed file, but not a hub's", () => {
    const index: Record<string, string[]> = { "a.ts": ["b.test.ts", "a.test.ts"], "c.ts": ["a.test.ts"], "hub.ts": ["1", "2", "3", "4", "5", "6"].map((n) => `${n}.test.ts`) };
    const importers = (source: string) => index[source] ?? [];
    assert.deepEqual(importersNotRun(["a.ts", "c.ts", "hub.ts", "page.md"], importers), ["tests of the changed code, not run: npm test -- a.test.ts b.test.ts"]);
    assert.deepEqual(importersNotRun(["hub.ts", "page.md"], importers), []);
  });

  it("names the tests a scoped check left out when they are few, and counts them when they are many", () => {
    assert.equal(leftNote([]), "");
    assert.match(leftNote(["a.test.ts", "b.test.ts"]), /^, 2 more reach .* \(a\.test\.ts b\.test\.ts\)/);
    assert.match(leftNote(["a.test.ts", "b.test.ts", "c.test.ts", "d.test.ts"]), /^, 4 more reach .* \(tmp\/logs\/verify-left-out\.txt\)/);
  });

  it("runs a baseline's tests and build jobs with no result cache, and a later full run's with it", () => {
    assert.equal(buildEnv(false, true)["TEST_NO_CACHE"], "1");
    assert.equal(buildEnv(false, true)["BUILD_NO_CACHE"], "1");
    assert.equal(buildEnv(false, false)["TEST_NO_CACHE"], undefined);
    assert.equal(buildEnv(false, false)["BUILD_NO_CACHE"], undefined);
  });

  it("exits 69 for a build that gave up waiting for memory, and 1 for one that crashed", () => {
    assert.equal(buildCrash(69).exit, 69);
    assert.match(buildCrash(69).reason, /gave up waiting for memory/);
    assert.equal(buildCrash(127).exit, 1);
  });
});

describe("a scoped check of a backlog-only change", () => {
  const backlog = ["docs/backlog/stories/my-story.md", "docs/plans/active/my-story.md", "docs/backlog/agent-decisions.tsv"];
  const added = { jobs: [{ label: "word test", cmd: "tsx", args: [] }] };
  const labels = (jobs: readonly { label: string }[]) => jobs.map((job) => job.label);
  /** The lint jobs the scope of `paths` gives, and the step made of them. */
  const stepOf = (paths: string[], build?: () => typeof added) => {
    const { lints } = scopedSteps(scopedJobs(changedScope(paths, () => true)), false);
    return { all: lints, step: lintStep(lints, paths, build) };
  };

  it("--changed: runs only the lints that read the backlog and plan folders, and counts the others", () => {
    const { all, step } = stepOf(backlog);
    assert.deepEqual(labels(step.lints), READER_JOBS);
    assert.equal(step.leftOut, all.length - READER_JOBS.length);
    assert.ok(step.leftOut > 0);
    assert.match(backlogOnlyNote(step.leftOut, false).join(), new RegExp(`^backlog-only change: ${step.leftOut} lint jobs .* left out$`));
  });

  it("--since: leaves out the build jobs it adds too, without planning them, and says so", () => {
    const { step } = stepOf(backlog, () => assert.fail("planned the build jobs"));
    assert.deepEqual([labels(step.lints), step.built], [READER_JOBS, undefined]);
    assert.match(backlogOnlyNote(step.leftOut, true).join(), /left out, and claims for the solver and word test$/);
  });

  it("runs every job when one script is changed beside it, and when no path is changed", () => {
    for (const paths of [[...backlog, "scripts/verify.ts"], []]) {
      const changed = stepOf(paths);
      assert.deepEqual(changed.step, { lints: changed.all });
      const since = stepOf(paths, () => added);
      assert.deepEqual(backlogOnlyNote(since.step.leftOut, true), []);
      assert.deepEqual(since.step, { lints: [...since.all, ...added.jobs], built: added });
    }
  });
});

describe("verify's job runner", () => {
  it("runs jobs side by side but logs them in job order, and runs the padding alone first", async () => {
    const dir = mkdtempSync(join(tmpdir(), "verify-jobs-"));
    try {
      const job = (label: string, script: string) => ({ label, cmd: "sh", args: ["-c", script] });
      const jobs = [
        job("pad spoiler blanks", "sleep 0.2; touch padded"),
        job("slow", "test -f padded && sleep 0.4; echo one"),
        job("fails", "sleep 0.2; echo two >&2; exit 3"),
        job("quick", "echo three"),
      ];
      const text = (await runJobs(jobs, dir, 3)).replace(/ \(-?\d+\.\ds\)$/gm, "");
      assert.equal(text, "\n✓ pad spoiler blanks\none\n\n✓ slow\ntwo\n\n✗ fails\nthree\n\n✓ quick\n");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("runs the test job with its stderr echoed as it comes, in the folder given", async () => {
    const dir = mkdtempSync(join(tmpdir(), "verify-test-job-"));
    const written = mock.method(process.stderr, "write", () => true);
    try {
      const text = await runTestJob({ label: "test", cmd: "sh", args: ["-c", "echo waiting >&2; pwd"] }, dir);
      assert.ok(written.mock.calls.some((call) => String(call.arguments[0]).includes("waiting")), "the stderr line was not echoed");
      assert.match(text, /✓ test \(\d+\.\ds\)\n$/);
      assert.ok(text.includes(dir), "the job did not run in the folder given");
    } finally {
      written.mock.restore();
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // The signal goes to the listener a running job adds, never to this process: the exit it asks for is the mock's.
  it("passes a stop on to the job it runs, starts no other, and exits once that job has ended", async (t) => {
    const dir = mkdtempSync(join(tmpdir(), "verify-stop-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const log = join(dir, "log");
    writeFileSync(log, "");
    // It ends only by the signal, and says so in a file, since a stopped run reports nothing.
    const script = (name: string) => `trap 'touch ${name}.stopped; exit 1' TERM; touch ${name}.started; while :; do sleep 0.05; done`;
    const job = (label: string) => ({ label, cmd: "sh", args: ["-c", script(label)] });
    const starts: Record<string, () => Promise<unknown>> = {
      lint: () => runJobs([job("lint"), job("next")], dir, 1),
      test: () => runTestJob(job("test"), dir),
      build: () => shToFile(`sh -c "cd ${dir}; ${script("build")}"`, {}, log),
    };
    for (const [name, start] of Object.entries(starts)) {
      const before = process.listeners("SIGTERM");
      const exits: number[] = [];
      const exited = new Promise<void>((resolve) => {
        t.mock.method(process, "exit", ((code: number) => (exits.push(code), resolve())) as typeof process.exit);
      });
      void start();
      const [stop, ...more] = process.listeners("SIGTERM").filter((listener) => !before.includes(listener));
      assert.ok(stop && more.length === 0, `${name}: no listener while the job runs`);
      while (!existsSync(join(dir, `${name}.started`))) await new Promise((resolve) => setTimeout(resolve, 10));
      stop("SIGTERM");
      assert.deepEqual(exits, [], `${name}: exited before its job had ended`);
      await exited;
      t.mock.restoreAll();
      assert.deepEqual([exits, existsSync(join(dir, `${name}.stopped`))], [[143], true], name);
      assert.deepEqual(process.listeners("SIGTERM"), before, `${name}: a listener is left`);
    }
    assert.ok(!existsSync(join(dir, "next.started")), "the job after a stopped one started");
  });

  it("logs the build's output as it comes, and gives what that run added", async (t) => {
    const dir = mkdtempSync(join(tmpdir(), "verify-log-"));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const log = join(dir, "log");
    writeFileSync(log, "before\n");
    assert.deepEqual(await shToFile("sh -c 'echo out; echo $GIVEN >&2; exit 3'", { GIVEN: "given" }, log), { code: 3, out: "out\ngiven\n" });
    assert.equal(readFileSync(log, "utf8"), "before\nout\ngiven\n");
  });

  it("runs one lint at a time in a wave, four otherwise, unless VERIFY_LINT_JOBS gives a count", () => {
    assert.deepEqual([lintJobsAtOnce(false, {}), lintJobsAtOnce(true, {})], [4, 1]);
    assert.equal(lintJobsAtOnce(true, { VERIFY_LINT_JOBS: "2" }), 2);
    assert.throws(() => lintJobsAtOnce(false, { VERIFY_LINT_JOBS: "0" }), /VERIFY_LINT_JOBS must be a whole number/);
  });
});

describe("verify's new keys", () => {
  const lint = "lint anchors | docs/x.md | dead link";

  it("--since: names each changed test file with no current doc-reads record, and only those", () => {
    const tests = new Set(["a.test.ts", "b.test.ts", "c.test.ts", "d.test.ts"]);
    const map: DocReads = { "a.test.ts": { hash: "ha", reads: [], tracked: true }, "b.test.ts": { hash: "old", reads: [], tracked: true }, "c.test.ts": { hash: "hc", reads: [] } };
    const changed = ["src/x.ts", "a.test.ts", "b.test.ts", "c.test.ts", "d.test.ts", "gone.test.ts"];
    assert.deepEqual(unrecordedChanged(changed, tests, map, (test) => `h${test[0]}`), ["b.test.ts", "c.test.ts", "d.test.ts"]);
    assert.deepEqual(unrecordedChanged(["src/x.ts"], tests, map, () => "none"), []);
  });

  it("--changed: warns of the change's own unrecorded test files with the command that records them, in words the gate does not read", () => {
    const [line, ...rest] = unrecordedWarning(["b.test.ts", "c.test.ts"]);
    assert.match(line!, /^warning: .*npm run test-doc-reads -- --write b\.test\.ts c\.test\.ts$/);
    assert.deepEqual([rest, unrecordedWarning([])], [[], []]);
  });

  it("--since: says how many uncommitted paths it covered, and nothing on a clean tree", () => {
    assert.deepEqual(uncommittedNote(["a.md", "b.ts"]), ["note: this check covered 2 uncommitted path(s) too; committing them unchanged needs no second run"]);
    assert.deepEqual(uncommittedNote([]), []);
  });

  it("--baseline: names a listed package the build stopped at tsc for want of, with the repair, and nothing for another stop", () => {
    const tsc = (ok: boolean, ...names: string[]) => [{ label: "tsc", ok, lines: names.map((name) => `src/x.ts(1,20): error TS2307: Cannot find module '${name}' or its corresponding type declarations.`) }];
    const listed = new Set(["xstate", "@scope/pkg"]);
    const [line, ...rest] = missingPackageHint(tsc(false, "xstate", "xstate/graph", "@scope/pkg/sub", "./gone.ts", "unlisted"), ["test"], listed);
    assert.match(line!, /^warning: .*: xstate, @scope\/pkg\. .*unlink node_modules.*node scripts\/npm-ci\.mjs.*without --reuse$/);
    assert.deepEqual(rest, []);
    for (const [jobs, missed] of [[tsc(false, "./gone.ts", "unlisted"), ["test"]], [tsc(false, "xstate"), []], [tsc(true, "xstate"), ["test"]]] as const) assert.deepEqual(missingPackageHint(jobs, missed, listed), []);
  });

  it("--baseline: refuses a checkout that lacks a package before it takes a lock or files a record, and names it with the repair", async (t) => {
    const root = mkdtempSync(join(tmpdir(), "verify-missing-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const packages = Object.fromEntries(["a", "b", "@s/c"].map((name) => [`node_modules/${name}`, { version: "1.0.0" }]));
    for (const key of Object.keys(packages)) mkdirSync(join(root, key), { recursive: true });
    writeFileSync(join(root, "package-lock.json"), JSON.stringify({ packages: { "": {}, ...packages, "node_modules/b": { version: "1.0.1" } } }));
    writeFileSync(join(root, "node_modules", ".package-lock.json"), JSON.stringify({ packages }));
    assert.equal(missingPackageRefusal(root), null, "a package at another version builds");
    rmSync(join(root, "node_modules/@s/c"), { recursive: true });
    const errors = t.mock.method(console, "error", () => {});
    let worked = 0;
    for (const argv of [["--baseline"], ["--baseline", "--reuse", "--snapshot"]]) assert.equal(await start(readOptions(argv, {}), root, async () => void worked++), 1);
    assert.equal(worked, 0, "nothing is built, reused or filed");
    assert.equal(existsSync(join(root, "tmp")), false, "nothing is saved");
    const [line] = errors.mock.calls.map((call) => String(call.arguments[0]));
    assert.match(line!, /^verify --baseline: refused, no baseline saved: .* @s\/c, which .*unlink node_modules.*node scripts\/npm-ci\.mjs.*without --reuse$/);
    assert.equal(errors.mock.callCount(), 2);
  });

  it("--since --reuse: refuses a full run while a changed test file has no current doc-reads record, and takes it once each has one", () => {
    const tests = new Set(["a.test.ts", "b.test.ts"]);
    const changed = ["src/x.ts", "a.test.ts", "b.test.ts"];
    const current: DocReads = { "a.test.ts": { hash: "ha", reads: [], tracked: true }, "b.test.ts": { hash: "hb", reads: [], tracked: true } };
    const refusal = (map: DocReads) => unrecordedRefusal(changed, tests, map, (test) => `h${test[0]}`);
    assert.equal(refusal({ ...current, "b.test.ts": { hash: "old", reads: [], tracked: true } }), "1 changed test file(s) with no current doc-reads record");
    assert.equal(refusal(current), null);
  });

  it("closes a failed full run with what to do next, and no run that passed or checked less", () => {
    const line = "next: fix it, run the tests it names, commit everything, and run `npm run verify` again, not --changed";
    assert.deepEqual(fullRunAgain(readOptions([]), false), [line]);
    assert.deepEqual(fullRunAgain(readOptions([]), true), []);
    for (const flags of [["--changed"], ["--since", "main"], ["--fast"], ["--baseline"]]) assert.deepEqual(fullRunAgain(readOptions(flags), false), [], flags.join(" "));
  });

  it("counts the claims nobody has compared on one line after the other keys, and keeps each in the closing list", () => {
    const title = "claims and word groups to compare with what the pages say, by a reader that did not write them, then `npm run grammar-rows -- --confirm-claims PAGE#ID|group:ID`:";
    const uncompared = Array.from({ length: 25 }, (_, i) => `  a.md#s${i}: "Every ${"long ".repeat(50)}…" is not compared as it stands`);
    const stale = '  a.md#gone: the stamp of "No hook…" is of what is no longer there';
    const keys = [...jobKeys({ label: "grammar rows", ok: false, lines: [title, ...uncompared, stale] }), lint];
    assert.equal(keys.length, 28);
    const { printed, closing } = reusedFailure("main", "a run", keys, [], [])!;
    assert.match(printed[0]!, /FAIL, 28 new/);
    assert.equal(printed.length, 5);
    assert.equal(printed[1], `  ${lint}`);
    assert.equal(printed[2], "  stale stamps of 1 section(s) or group(s): a.md#gone (tmp/logs/verify-last.log)");
    assert.match(printed[3]!, /^ {2}25 claimed sentence\(s\) or group\(s\) not compared yet: a reader compares them \(tmp\/logs\/verify-last\.log\)$/);
    assert.equal(closing.match(/a\.md#s\d+: /g)?.length, 25);
  });

  it("counts the sections with a stale stamp on one line, says when nothing else is new, and still fails with every key in the closing list", () => {
    const section = (at: string) => [
      `docs/grammar/beginner/${at} (src/grammar/core.ts): the rows changed since the stamp (first stamp by agent 2026-12-07)`,
      "  no field the block shows differs: a field it leaves out changed (a later witness, a same or differ pair)",
      " sentences those rows quote:",
      '  row.one: "A sentence." (#one)',
      " agent summary: none",
      `  confirm: npm run grammar-rows -- --confirm ${at}`,
    ];
    const lines = ["Section stamps the rows no longer match; read each section's prose and summary (list in tmp/logs/x.txt):", ...section("a.md#one"), ...section("b.md#two"), "… 3 more line(s) in the list", "confirm (2): npm run grammar-rows -- --confirm a.md#one b.md#two"];
    const stamps = jobKeys({ label: "grammar rows", ok: false, lines });
    const alone = reusedFailure("main", "a run", stamps, [], [])!;
    assert.match(alone.printed[0]!, new RegExp(`FAIL, ${stamps.length} new`));
    assert.deepEqual(alone.printed.slice(1, 3), ["  stale stamps of 2 section(s) or group(s): a.md#one, b.md#two (tmp/logs/verify-last.log)", "  nothing else is new"]);
    assert.ok(stamps.every((key) => alone.closing.includes(key)));
    const other = jobKeys({ label: "grammar rows", ok: false, lines: ["docs/grammar/beginner/a.md#one: the block is missing"] });
    const beside = reusedFailure("main", "a run", [...stamps, ...other], [], [])!.printed;
    assert.equal(beside[1], `  ${other[0]}`);
    assert.ok(!beside.includes("  nothing else is new"));
  });

  it("--changed: says that a baseline from before the fork from main may miss main's own errors, and nothing of another", () => {
    const [old, fork, later] = ["a".repeat(40), "b".repeat(40), "c".repeat(40)];
    const git: GitRun = (_cwd, ...args) => {
      if (args.join(" ") === "merge-base main HEAD") return { ok: true, out: fork };
      if (args.join(" ") === `merge-base --is-ancestor ${old} ${fork}`) return { ok: true, out: "" };
      return { ok: false, out: "", reason: "other" };
    };
    const saved = "2026-12-07T10:00:00.000Z";
    assert.match(oldBaselineLine({ saved, head: old }, git)!, /^the baseline is of 2026-12-07, at a{12}, .*may be main's, so run npm run verify -- --baseline --reuse/);
    for (const head of [fork, later]) assert.equal(oldBaselineLine({ saved, head }, git), null);
    assert.equal(oldBaselineLine({ saved }, git), null, "a baseline with no head");
    assert.equal(oldBaselineLine({ saved, head: old }, () => ({ ok: false, out: "", reason: "no-such-ref" })), null, "no main to compare with");
  });

  it("--since --reuse: fails on a full run known to fail, closing the log with its keys", () => {
    const run = "the full run of 0123456789ab (alpha)";
    const [summary, ...rest] = reusedFailure("main", run, [lint], ["test"], ["a note"])!.printed;
    assert.equal(summary, "verify --since main: FAIL, 1 new, from the full run of 0123456789ab (alpha)");
    assert.deepEqual(rest.slice(0, 3), [`  ${lint}`, "  did not run: test", "  a note"]);
    assert.notEqual(reusedFailure("main", run, [], ["test"], []), null, "a full run that stopped before some of its jobs");
    assert.equal(reusedFailure("main", run, [], [], ["a note"]), null);
  });
});

describe("verify --snapshot --reuse", () => {
  it("says once why nothing is reused: the second look, under the lock, finds nothing and prints nothing", async () => {
    const head = "a".repeat(40);
    // A git that knows HEAD and a clean tree, and no other commit: no record serves, whatever this checkout holds.
    const git: GitRun = (_cwd, ...args) => {
      if (args.join(" ") === "rev-parse HEAD") return { ok: true, out: head };
      if (args[0] === "status") return { ok: true, out: "" };
      return { ok: false, out: "no such object", reason: "other" };
    };
    const log = mock.method(console, "log", () => {});
    try {
      const needs = await decideSnapshot(head, { reuse: true, harness: true }, git);
      assert.deepEqual(needs, { build: true, save: true });
      const first = log.mock.calls.map((call) => String(call.arguments[0]));
      assert.deepEqual(first.map((line) => /^(verify: no reuse|engine-diff: no record to reuse)/.exec(line)?.[0]), ["verify: no reuse", "engine-diff: no record to reuse"]);
      const asked = { ...needs, saveAt: "b".repeat(40) };
      assert.deepEqual(await reuseFiledMeanwhile(head, asked, git), asked, "the save keeps its commit");
      assert.equal(log.mock.callCount(), first.length);
    } finally {
      log.mock.restore();
    }
  });

  it("reruns in a snapshot of the commit judged once HEAD has moved or the tree has a change a rerun could read", () => {
    assert.equal(rerunsInSnapshot("a", "a", []), false);
    assert.equal(rerunsInSnapshot("a", "a", ["docs/plans/active/x.md", "tmp/x"]), false);
    assert.equal(rerunsInSnapshot("a", "a", ["scripts/verify.ts"]), true);
    assert.equal(rerunsInSnapshot("a", "b", []), true);
  });
});

describe("verify --wait", () => {
  let dir = "";
  const lock = () => join(dir, "heavy.lock");
  const env = () => ({ ...process.env, HEAVY_LOCK_HELD: "", HEAVY_CHECKOUT_HELD: "", HEAVY_LOCK_PATH: lock() });
  const waitRun = () => watch(spawn(process.execPath, ["--import", "tsx", join(HERE, "verify.ts"), "--wait"], { cwd: dirname(HERE), env: env(), stdio: ["ignore", "pipe", "pipe"] }));

  before(() => {
    dir = mkdtempSync(join(tmpdir(), "verify-wait-"));
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  // The timeout only fails a run that never prints the line it waits for; no step waits on a set time.
  it("blocks while a baseline holds the lock, and prints the baseline's line once it ends", { timeout: 120_000 }, async (t) => {
    if (!hasFlock()) return t.skip("no flock on this system");
    const holder = watch(spawn("flock", [lock(), "sh", "-c", "echo held; cat >/dev/null"], { stdio: ["pipe", "pipe", "pipe"] }));
    try {
      await holder.printed(/^held$/m);
      const began = Date.now();
      const waiting = waitRun();
      await waiting.printed(/^waiting for a build on this lock to finish \(.*heavy\.lock\)$/m);
      assert.equal(waiting.exited(), false, "--wait returned while a baseline held the lock");
      holder.child.stdin?.end();
      const { code, out } = await waiting.done;
      assert.equal(code, 0);
      // The baseline is this checkout's own, so the line may carry the warning for a package it was missing.
      assert.match(out, /^verify --wait: (BASELINE saved|no baseline saved|the saved baseline cannot be read).*\n(?: {2}warning: missing from node_modules.*\n)? {2}--wait waits for a baseline alone: a scoped check's/m);
      const saved = Date.parse(/BASELINE saved ([^,]+),/.exec(out)?.[1] ?? "");
      // The holder saved none; a baseline of the last minute may be a run's that was still ending (baselineLine).
      if (saved < began - 60_000) assert.match(out, /from before this wait/);
    } finally {
      holder.child.stdin?.end();
      await holder.done;
    }
  });
});
