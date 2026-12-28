/**
 * The `read-records` check of `npm run full-check` (docs/meta/full-check.md): makes the record of what each test reads
 * again (`test-doc-reads`) and compares it with what the test's key holds by the one in git: the files its record names,
 * the import closure of each module among them, and the files that code has come to name since (docs/meta/test-caches.md#result-cache). A file a test reads and its
 * key lacks is a change the result cache would miss. A file only the old record names costs a run too many, and is no
 * failure, nor is a file every key holds. A test with no key always runs, so it is left out. A build job
 * has no record in git to compare: each run of it records itself.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { type DocReads, recorded, readsCover, sourceHash } from "./doc-reads.ts";
import { allNamed, valuesBy } from "./full-check-output.ts";
import { endedText, type Failure, type Found, NotRun, type Tree } from "./full-check-run.ts";
import { type ModuleScan, namedSince, readTree, scanModule, SHARED_INPUTS, testCovers } from "./test-cache.ts";
import { fileUnder } from "./test-imports.ts";
import { stripAnsi } from "./verify.ts";

const TEST_READS = "scripts/lib/test-doc-reads.json";

/** Each test's files that its key holds beside its record's reads, in the checkout at `root`, whose files are `paths`; a test the scan is blind to, which has no key, is left out. */
function followed(root: string, paths: readonly string[], was: DocReads, tests: readonly string[]): Map<string, ReadonlySet<string>> {
  const scans = new Map<string, ModuleScan>();
  const scan = (path: string): ModuleScan => {
    let found = scans.get(path);
    if (!found) scans.set(path, (found = scanModule(readFileSync(join(root, path), "utf8"))));
    return found;
  };
  const covers = testCovers(new Map(tests.map((test) => [test, was[test]!])), { paths, scan, exists: fileUnder(root) });
  return new Map([...covers].filter(([, cover]) => cover.blind === undefined).map(([test, cover]) => [test, new Set([...cover.files, ...namedSince(cover, was[test]!)])]));
}

/** Every tracked and untracked file of the checkout at `root`. */
function filesOf(root: string): string[] {
  const read = readTree(root);
  if ("error" in read) throw new NotRun(read.error);
  return [...read.tree.keys()];
}

/** One failure per test and file: what the test read when it was recorded again and its key by the record in git does not hold. */
function testGaps(was: DocReads, now: DocReads, held: ReadonlyMap<string, ReadonlySet<string>>): Failure[] {
  const shared = new Set<string>(SHARED_INPUTS);
  return [...held].flatMap(([test, own]) =>
    [...now[test]!.reads, ...(now[test]!.scripts ?? [])].filter((path) => !shared.has(path) && !own.has(path) && !readsCover(was[test]!.reads, path)).map((path) => gap(test, path)),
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

/**
 * Runs the check over every test, or over those that `cases` name, or for `only`, a test or a file: over that test, or
 * over each test whose key leads to that file by the record in git. Throws {@link NotRun} when `only` leaves none.
 */
export async function readRecords(tree: Tree, cases?: readonly Failure[], list = filesOf, only?: string): Promise<Found> {
  const file = join(tree.root, TEST_READS);
  const text = readFileSync(file, "utf8");
  const was = JSON.parse(text) as DocReads;
  const one = only !== undefined && Object.hasOwn(was, only);
  const some = one ? [only] : allNamed(cases) ? valuesBy(cases, "test") : undefined;
  // Only a current record and a scan that sees every import let the cache skip: a test without them always runs.
  const tests = Object.keys(was).filter((test) => (!some || some.includes(test)) && existsSync(join(tree.root, test)));
  const all = followed(tree.root, list(tree.root), was, tests.filter((test) => recorded(was, test, sourceHash(readFileSync(join(tree.root, test), "utf8")))));
  const held = only === undefined || one ? all : new Map([...all].filter(([test, own]) => own.has(only) || was[test]!.reads.includes(only)));
  const current = [...held.keys()];
  if (only !== undefined && !current.length) throw new NotRun(one ? `${only} has no key, so it always runs and there is nothing to compare` : `no test with a key leads to ${only}`);
  const left = tests.length - current.length;
  const note = only !== undefined ? `${current.length} test(s) compared for ${only}; one with no key always runs, and is left out` : left && !some ? `${left} test(s) with no key, which always run, not compared` : undefined;
  if (!current.length) return { failures: [], note };
  try {
    const failed = (await record(tree, some || only !== undefined ? current : [])).filter((test) => current.includes(test));
    const now = JSON.parse(readFileSync(file, "utf8")) as DocReads;
    return { failures: [...failed.map(failedRecording), ...testGaps(was, now, held)], note };
  } finally {
    writeFileSync(file, text);
  }
}
