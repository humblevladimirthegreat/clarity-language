import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { cacheable, type JobRecord } from "./build-job-cache.ts";
import { BUILD_JOBS, type BuildJob } from "./build-jobs.ts";
import { type DocReads, sourceHash } from "./doc-reads.ts";
import { jobGaps, readRecords } from "./full-check-records.ts";
import { NotRun, type Tree } from "./full-check-run.ts";

const root = mkdtempSync(join(tmpdir(), "full-check-records-"));
after(() => rmSync(root, { recursive: true, force: true }));
const [TESTS, JOBS] = ["scripts/lib/test-doc-reads.json", "scripts/lib/build-job-reads.json"];
const write = (path: string, text: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
const entry = (test: string, ...reads: string[]) => ({ [test]: { hash: sourceHash(test), reads, tracked: true as const } });

/** A checkout whose record of each test is `was`, and where the recorder writes `now` and prints `out`. */
function checkout(was: DocReads, now: DocReads, out = "test-doc-reads: recorded 1 test file(s)\n"): { tree: Tree; asked: string[] } {
  for (const test of Object.keys(was)) write(test, test);
  write(TESTS, JSON.stringify(was));
  write(JOBS, "{}");
  const asked: string[] = [];
  const npm: Tree["npm"] = async (args) => {
    asked.push(args.join(" "));
    write(TESTS, JSON.stringify(now));
    return { code: 0, signal: null, stdout: out, out };
  };
  return { tree: { root, npm }, asked };
}

describe("full-check read-records", () => {
  it("fails on a file a test reads and its record lacks, passes one only the record names or every key holds, and puts the record back", async () => {
    const was = { ...entry("a.test.ts", "docs/", "gone.md"), ...entry("b.test.ts", "x.md") };
    const { tree } = checkout(was, { ...entry("a.test.ts", "docs/meta/new.md"), ...entry("b.test.ts", "x.md", "data/y.csv", "package.json") });
    assert.deepEqual(await readRecords(tree), {
      failures: [
        {
          case: "b.test.ts reads data/y.csv",
          text: "b.test.ts reads data/y.csv, which its record lacks (npm run test-doc-reads -- --write b.test.ts)",
          named: { by: "test", values: ["b.test.ts"] },
        },
      ],
      note: `0 test(s) and ${BUILD_JOBS.filter(cacheable).length} job(s) with no current record, which always run, not compared`,
    });
    assert.equal(readFileSync(join(root, TESTS), "utf8"), JSON.stringify(was));
  });

  it("leaves out a test whose record is older than its source, which no cache skips, and fails on one that failed while recorded", async () => {
    const was = { ...entry("a.test.ts"), "b.test.ts": { hash: "old", reads: [], tracked: true as const } };
    const { tree, asked } = checkout(was, { ...entry("a.test.ts"), ...entry("b.test.ts", "x.md") }, "test-doc-reads: recorded 2 test file(s)\n  failed while recording (entry kept): a.test.ts\n  failed while recording (entry kept): b.test.ts\n");
    const named = { by: "test", values: ["a.test.ts"] };
    const failure = { case: "a.test.ts failed while recorded", text: "a.test.ts failed while it was recorded, so what it reads is not known", named };
    assert.deepEqual((await readRecords(tree)).failures, [failure]);
    assert.deepEqual(await readRecords(tree, [failure, { case: "c", text: "", named: { by: "test", values: ["c.test.ts"] } }]), { failures: [failure], note: undefined });
    assert.deepEqual(asked, ["test-doc-reads -- --write --jobs 4", "test-doc-reads -- --write --jobs 4 a.test.ts"]);
  });

  it("does not count a recorder that stopped short, and still puts the record back", async () => {
    const was = entry("a.test.ts");
    const { tree } = checkout(was, {}, "Error: out of memory\n");
    await assert.rejects(readRecords(tree), NotRun);
    assert.equal(readFileSync(join(root, TESTS), "utf8"), JSON.stringify(was));
  });

  it("holds a job's record to what its key counts: a listed folder by its names, a tree by its files, the inputs the table states, and nothing outside the checkout", () => {
    const record = (more: Partial<JobRecord> = {}): JobRecord => ({ hash: "", command: "", reads: [], bundles: [], spawns: [], trees: [], git: false, tmp: [], net: [], ...more });
    const job = (label: string, cache: BuildJob["cache"]): BuildJob => ({ label, command: "tsx", args: [], cache });
    const jobs = [job("lists", { entry: "a.ts" }), job("globs", { entry: "b.ts" }), job("table", { entry: "c.ts", caches: ["tmp/cache/own.json"], spawns: { python: ["d.py"] } }), job("git", { entry: "d.ts" }), job("always", { entry: "e.ts", always: "it reads git" })];
    const was = { lists: record({ reads: ["docs/"] }), globs: record({ trees: ["docs/"] }), table: record(), git: record(), always: record() };
    const reads = ["docs/", "docs/a.md", "docs/a.js", "docs/cache/", "docs/meta", "docs/meta/", "package.json"];
    const now = { lists: record({ reads, trees: ["docs/meta/"] }), globs: record({ reads, trees: ["docs/meta/"] }), table: record({ reads: ["d.py"], tmp: ["tmp/cache/own.json", "tmp/cache/other.json"] }), git: record({ git: true }), always: record({ reads }) };
    assert.deepEqual(jobGaps(was, now, jobs, ["d.py", "docs/a.md", "docs/meta/b.md", "package.json"]).map((one) => one.case), ["lists reads docs/a.md", "lists reads docs/meta/", "table reads tmp/cache/other.json", "git always runs"]);
  });
});
