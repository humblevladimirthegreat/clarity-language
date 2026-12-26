/**
 * The `read-records` check of `npm run full-check` (docs/meta/full-check.md): makes the record of what each test and each
 * build job reads again (`test-doc-reads`, `build-job-reads`) and compares it with the one in git. The caches skip a test
 * or a job by the files its record names (docs/meta/test-caches.md), so a file it reads and its record lacks is a change they
 * would miss. A file only the old record names costs a run too many, and is no failure, nor is a file every key holds.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { cacheable, type JobRecord, type JobRecords, READS_FILE as JOB_READS, recordedReason, SHARED_INPUTS as JOB_SHARED } from "./build-job-cache.ts";
import { BUILD_JOBS, type BuildJob, commandLine } from "./build-jobs.ts";
import { type DocReads, recorded, readsCover, sourceHash } from "./doc-reads.ts";
import { allNamed, valuesBy } from "./full-check-output.ts";
import { endedText, type Failure, type Found, NotRun, type Tree } from "./full-check-run.ts";
import { readTree, SHARED_INPUTS as TEST_SHARED } from "./test-cache.ts";
import { stripAnsi } from "./verify.ts";

const TEST_READS = "scripts/lib/test-doc-reads.json";

/** One failure per test and file: what the test read when it was recorded again and its record in git does not cover. */
export function testGaps(was: DocReads, now: DocReads, tests: readonly string[]): Failure[] {
  const shared = new Set<string>(TEST_SHARED);
  return tests.flatMap((test) =>
    now[test]!.reads.filter((path) => !shared.has(path) && !readsCover(was[test]!.reads, path)).map((path) => gap("test", test, path, `npm run test-doc-reads -- --write ${test}`)),
  );
}

function gap(by: "test" | "job", name: string, path: string, fix: string): Failure {
  return { case: `${name} reads ${path}`, text: `${name} reads ${path}, which its record lacks (${fix})`, named: { by, values: [name] } };
}

/** What a job's record says it reads: files, folders it listed, bundles' entries, whole trees, and caches under `tmp/`. */
const readsOf = ({ reads, bundles, trees, tmp }: JobRecord): string[] => [...reads, ...bundles, ...trees, ...tmp];

/**
 * One failure per job and file its record in git lacks, of the checkout's `files` and the caches under `tmp/`: a job also
 * records the paths it looked for in vain, and what git ignores, such as another tool's cache. A listed folder covers the
 * names in it alone, as the job's key counts it, and a tree every file under it; the files the job table lists by hand
 * for a process, and the job's own caches, are in its key or left out of it on purpose. A job whose new record says it
 * must always run is a failure too.
 */
export function jobGaps(was: JobRecords, now: JobRecords, jobs: readonly BuildJob[], files: readonly string[]): Failure[] {
  const inCheckout = new Set(files.flatMap((file) => [file, ...foldersOf(file)]));
  return jobs.filter(cacheable).flatMap(({ label, cache }) => {
    const [old, fresh] = [was[label]!, now[label]!];
    const known = new Set([...JOB_SHARED, ...readsOf(old), ...(cache.caches ?? []), ...Object.values(cache.spawns ?? {}).flat()]);
    const fix = `npm run build-job-reads -- --write "${label}"`;
    const gaps = [...new Set(readsOf(fresh))].filter((path) => (path.startsWith("tmp/") || inCheckout.has(path)) && !known.has(path) && !readsCover(old.trees, path)).map((path) => gap("job", label, path, fix));
    const always = recordedReason(fresh, cache);
    return always === undefined || recordedReason(old, cache) !== undefined ? gaps : [...gaps, { case: `${label} always runs`, text: `${label} must always run, since ${always}, which its record lacks (${fix})`, named: { by: "job", values: [label] } }];
  });
}

/** The folders above `file`, each as a record names a folder it listed: `docs/meta/`, `docs/` and the root, `./`. */
const foldersOf = (file: string): string[] => ["./", ...[...file.matchAll(/\//g)].map(({ index }) => file.slice(0, index + 1))];

/** Runs one of the two recorders, and gives the lines of what failed while it was recorded, whose reads may stop short. */
async function record(tree: Tree, command: string, names: readonly string[]): Promise<string[]> {
  const ran = await tree.npm([command, "--", "--write", "--jobs", "4", ...names]);
  const out = stripAnsi(ran.out);
  if (ran.code !== 0 || !out.includes(`${command}: recorded `)) throw new NotRun(endedText(ran));
  return [...out.matchAll(/^ {2}failed while recording \((?:entry|record) kept\): (.+?)(?:; its last lines, .*)?$/gm)].map((found) => found[1]!);
}

const failedRecording = (by: "test" | "job", name: string): Failure => ({ case: `${name} failed while recorded`, text: `${name} failed while it was recorded, so what it reads is not known`, named: { by, values: [name] } });

export async function readRecords(tree: Tree, cases?: readonly Failure[]): Promise<Found> {
  const files = [TEST_READS, JOB_READS].map((path) => join(tree.root, path));
  const [testText, jobText] = files.map((file) => readFileSync(file, "utf8"));
  const [tests, jobs] = [JSON.parse(testText!) as DocReads, JSON.parse(jobText!) as JobRecords];
  const some = allNamed(cases) ? { tests: valuesBy(cases, "test"), jobs: valuesBy(cases, "job") } : undefined;
  const source = (path: string) => readFileSync(join(tree.root, path), "utf8");
  // Only a current record lets a cache skip: a test or job without one always runs.
  const testNames = Object.keys(tests).filter((test) => (!some || some.tests.includes(test)) && existsSync(join(tree.root, test)));
  const current = testNames.filter((test) => recorded(tests, test, sourceHash(source(test))));
  const cached = BUILD_JOBS.filter(cacheable).filter(({ label }) => !some || some.jobs.includes(label));
  const currentJobs = cached.filter((job) => jobs[job.label]?.hash === (existsSync(join(tree.root, job.cache.entry)) ? sourceHash(source(job.cache.entry)) : undefined) && jobs[job.label]?.command === commandLine(job));
  try {
    const failures: Failure[] = [];
    if (current.length) {
      failures.push(...(await record(tree, "test-doc-reads", some ? current : [])).filter((name) => current.includes(name)).map((name) => failedRecording("test", name)));
      failures.push(...testGaps(tests, JSON.parse(readFileSync(files[0]!, "utf8")) as DocReads, current));
    }
    if (currentJobs.length) {
      const labels = currentJobs.map(({ label }) => label);
      const checkout = readTree(tree.root);
      if ("error" in checkout) throw new NotRun(checkout.error);
      failures.push(...(await record(tree, "build-job-reads", labels)).filter((name) => labels.includes(name)).map((name) => failedRecording("job", name)));
      failures.push(...jobGaps(jobs, JSON.parse(readFileSync(files[1]!, "utf8")) as JobRecords, currentJobs, [...checkout.tree.keys()]));
    }
    const stale = [testNames.length - current.length, cached.length - currentJobs.length] as const;
    return { failures, note: stale[0] + stale[1] && !some ? `${stale[0]} test(s) and ${stale[1]} job(s) with no current record, which always run, not compared` : undefined };
  } finally {
    writeFileSync(files[0]!, testText!);
    writeFileSync(files[1]!, jobText!);
  }
}
