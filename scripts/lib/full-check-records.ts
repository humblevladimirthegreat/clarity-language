/**
 * The `read-records` check of `npm run full-check` (docs/meta/full-check.md): makes the record of what each test reads
 * again (`test-doc-reads`) and compares it with the one in git. The result cache skips a test by the files its record
 * leads to (docs/meta/test-caches.md#result-cache), so a file it reads and its record lacks is a change it would miss. A
 * file only the old record names costs a run too many, and is no failure, nor is a file every key holds. A build job
 * has no record in git to compare: each run of it records itself.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { type DocReads, recorded, readsCover, sourceHash } from "./doc-reads.ts";
import { allNamed, valuesBy } from "./full-check-output.ts";
import { endedText, type Failure, type Found, NotRun, type Tree } from "./full-check-run.ts";
import { SHARED_INPUTS } from "./test-cache.ts";
import { stripAnsi } from "./verify.ts";

const TEST_READS = "scripts/lib/test-doc-reads.json";

/** One failure per test and file: what the test read when it was recorded again and its record in git does not cover. */
export function testGaps(was: DocReads, now: DocReads, tests: readonly string[]): Failure[] {
  const shared = new Set<string>(SHARED_INPUTS);
  return tests.flatMap((test) =>
    now[test]!.reads.filter((path) => !shared.has(path) && !readsCover(was[test]!.reads, path)).map((path) => gap(test, path)),
  );
}

const gap = (test: string, path: string): Failure => ({
  case: `${test} reads ${path}`,
  text: `${test} reads ${path}, which its record lacks (npm run test-doc-reads -- --write ${test})`,
  named: { by: "test", values: [test] },
});

/** Runs the recorder, and gives the tests that failed while they were recorded, whose reads may stop short. */
async function record(tree: Tree, names: readonly string[]): Promise<string[]> {
  const ran = await tree.npm(["test-doc-reads", "--", "--write", "--jobs", "4", ...names]);
  const out = stripAnsi(ran.out);
  if (ran.code !== 0 || !out.includes("test-doc-reads: recorded ")) throw new NotRun(endedText(ran));
  return [...out.matchAll(/^ {2}failed while recording \(entry kept\): (.+)$/gm)].map((found) => found[1]!);
}

const failedRecording = (test: string): Failure => ({ case: `${test} failed while recorded`, text: `${test} failed while it was recorded, so what it reads is not known`, named: { by: "test", values: [test] } });

export async function readRecords(tree: Tree, cases?: readonly Failure[]): Promise<Found> {
  const file = join(tree.root, TEST_READS);
  const text = readFileSync(file, "utf8");
  const was = JSON.parse(text) as DocReads;
  const some = allNamed(cases) ? valuesBy(cases, "test") : undefined;
  // Only a current record lets the cache skip: a test without one always runs.
  const tests = Object.keys(was).filter((test) => (!some || some.includes(test)) && existsSync(join(tree.root, test)));
  const current = tests.filter((test) => recorded(was, test, sourceHash(readFileSync(join(tree.root, test), "utf8"))));
  const stale = tests.length - current.length;
  const note = stale && !some ? `${stale} test(s) with no current record, which always run, not compared` : undefined;
  if (!current.length) return { failures: [], note };
  try {
    const failed = (await record(tree, some ? current : [])).filter((test) => current.includes(test));
    const now = JSON.parse(readFileSync(file, "utf8")) as DocReads;
    return { failures: [...failed.map(failedRecording), ...testGaps(was, now, current)], note };
  } finally {
    writeFileSync(file, text);
  }
}
