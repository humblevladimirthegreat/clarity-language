import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { REPO_ROOT } from "../../src/repo-paths.ts";
import { BUILD_JOBS, commandLine, guardLimitMb, jobsAtOnce, runBuildJobs, scopedJob, SEED_PRELOAD, seededJob, testJobEnv, type BuildJob } from "./build-jobs.ts";
import { readImportGraph } from "./test-imports.ts";

// The imports of each entry the job table names.
// reads: docs/grammar/.vitepress/ scripts/ src/

describe("scopedJob", () => {
  it("runs a tool from node_modules/.bin and leaves node and npm to the PATH", () => {
    const cmd = (command: string) => scopedJob({ label: "x", command, args: ["a"] }).cmd;
    assert.deepEqual(["tsx", "vue-tsc", "node", "npm"].map(cmd), ["node_modules/.bin/tsx", "node_modules/.bin/vue-tsc", "node", "npm"]);
  });

  it("keeps the job's label, arguments and environment", () => {
    assert.deepEqual(scopedJob({ label: "x", command: "npm", args: ["a", "--b"], env: { C: "1" } }), { label: "x", cmd: "npm", args: ["a", "--b"], env: { C: "1" } });
  });
});

describe("a job that seeds", () => {
  const row: BuildJob = { label: "lint a", command: "tsx", args: ["scripts/a.ts", "--check"], seeds: true, cache: { entry: "scripts/a.ts", caches: ["tmp/cache/a.json"] } };

  it("starts with the preload, in the build and in a scoped check, and counts the lookahead file among its caches", () => {
    const job = seededJob(row);
    const args = [`--import=./${SEED_PRELOAD}`, "scripts/a.ts", "--check"];
    assert.deepEqual(job.args, args);
    assert.deepEqual(scopedJob(job).args, args);
    assert.equal(commandLine(job), `tsx ${args.join(" ")}`);
    assert.deepEqual("entry" in job.cache && job.cache.caches, ["tmp/cache/a.json", "tmp/cache/lookahead.json"]);
  });

  it("leaves a row without the field as it is, and refuses one that tsx does not run", () => {
    const { seeds: _, ...plain } = row;
    assert.equal(seededJob(plain), plain);
    assert.throws(() => seededJob({ ...row, command: "npm" }), /only a cached job tsx runs can take `seeds`/);
  });

  it("reads no ALL(*) ambiguity report, which a seeded parser skips", () => {
    const reader = "takeAmbiguityReports";
    const rows = BUILD_JOBS.flatMap((job) => (job.seeds && "entry" in job.cache ? [job.cache.entry] : []));
    assert.ok(rows.length > 0);
    // docs:publish starts this one seeded.
    const entries = [...rows, "scripts/lib/site-data.ts"];
    /** The files `entry` reaches that name the reports' reader, less the module that declares it. */
    const readers = (from: readonly string[]): string[] =>
      [...readImportGraph([...from], REPO_ROOT).keys()].filter((path) => path !== "src/parse/sentence-shapes.ts" && readFileSync(join(REPO_ROOT, path), "utf8").includes(reader));
    assert.deepEqual(readers(["scripts/grammar-check.ts"]), ["scripts/grammar-check.ts"], "the scan finds the one script that reads them");
    assert.deepEqual(readers(entries), []);
  });
});

describe("runBuildJobs", () => {
  it("runs every job but test side by side, then the test job once they have all ended", async () => {
    const events: string[] = [];
    const gates = new Map<string, () => void>();
    const run = (job: { label: string }) =>
      new Promise<string[]>((resolve) => {
        events.push(`start ${job.label}`);
        gates.set(job.label, () => {
          events.push(`end ${job.label}`);
          resolve([job.label]);
        });
      });
    const done = runBuildJobs([{ label: "test" }, { label: "lint a" }, { label: "lint b" }], run);
    await Promise.resolve();
    assert.deepEqual(events, ["start lint a", "start lint b"], "the two lints start at once, and the test job waits");
    gates.get("lint b")!();
    await Promise.resolve();
    assert.ok(!events.includes("start test"), "the test job waits for the last of the others");
    gates.get("lint a")!();
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepEqual(events.slice(-1), ["start test"]);
    gates.get("test")!();
    assert.deepEqual(await done, ["lint a", "lint b", "test"], "results in run order");
  });

  it("starts a job with an `after` once that job has ended, and refuses one that names no job above it", async () => {
    const events: string[] = [];
    let end = (): void => {};
    const run = (job: { label: string }): Promise<string[]> => {
      events.push(job.label);
      return job.label === "first" ? new Promise((resolve) => (end = () => resolve(["first"]))) : Promise.resolve([job.label]);
    };
    const done = runBuildJobs([{ label: "first" }, { label: "second", after: "first" }, { label: "third" }], run);
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepEqual(events, ["first", "third"]);
    end();
    assert.deepEqual(await done, ["first", "second", "third"], "results in the table's order");
    assert.deepEqual(events, ["first", "third", "second"]);
    await assert.rejects(runBuildJobs([{ label: "second", after: "first" }], run), /no job `first` stands above `second`/);
  });

  it("keeps to `atOnce` jobs side by side, a job that waits for its `after` counting as none, and still runs test last", async () => {
    const events: string[] = [];
    const ends = new Map<string, () => void>();
    const run = (job: { label: string }): Promise<string[]> => {
      events.push(job.label);
      return new Promise((resolve) => ends.set(job.label, () => resolve([job.label])));
    };
    const settle = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));
    const end = async (label: string): Promise<void> => {
      ends.get(label)!();
      await settle();
    };
    const done = runBuildJobs([{ label: "test" }, { label: "a" }, { label: "b", after: "a" }, { label: "c" }, { label: "d" }], run, 2);
    await settle();
    assert.deepEqual(events, ["a", "c"]);
    await end("c");
    assert.deepEqual(events, ["a", "c", "d"]);
    await end("a");
    assert.deepEqual(events, ["a", "c", "d", "b"]);
    await end("b");
    assert.ok(!events.includes("test"), "`d` still runs");
    await end("d");
    await end("test");
    assert.deepEqual(await done, ["a", "b", "c", "d", "test"], "results in the table's order");
  });

  it("reads BUILD_JOBS_AT_ONCE, and refuses what is no count", () => {
    for (const limit of [9_400, 19_000]) assert.equal(jobsAtOnce("3", limit), 3);
    for (const value of ["0", "-1", "two", "1.5"]) assert.throws(() => jobsAtOnce(value, 19_000), /BUILD_JOBS_AT_ONCE=.*a whole number of 1 or more/);
  });

  it("runs one job at a time where the memory guard would stop a whole build, and every one where it would not", () => {
    const unset = (env: Record<string, string>, totalMb: number) => ["", undefined].map((value) => jobsAtOnce(value, guardLimitMb(env, totalMb)));
    assert.deepEqual(unset({}, 15_700), [1, 1], "a machine of 16 GB");
    assert.deepEqual(unset({}, 31_912), [Infinity, Infinity], "a machine of 32 GB");
    assert.deepEqual(unset({ MEM_GUARD_MAX_MB: "9400" }, 31_912), [1, 1]);
    assert.deepEqual(unset({ MEM_GUARD_MAX_MB: "20000" }, 15_700), [Infinity, Infinity]);
    assert.deepEqual(unset({ MEM_GUARD: "0" }, 15_700), [Infinity, Infinity], "no guard to stop it");
  });

  it("runs three test shards at a time where the memory guard would stop a whole build, unless told a count, and all where it would not", () => {
    const small = guardLimitMb({}, 15_700);
    assert.deepEqual(testJobEnv({}, small), { TEST_SHARDS: "4", TEST_SHARDS_AT_ONCE: "3" });
    assert.deepEqual(testJobEnv({ TEST_SHARDS_AT_ONCE: "" }, small), { TEST_SHARDS: "4", TEST_SHARDS_AT_ONCE: "3" });
    assert.deepEqual(testJobEnv({ TEST_SHARDS: "6", TEST_SHARDS_AT_ONCE: "2" }, small), { TEST_SHARDS: "6", TEST_SHARDS_AT_ONCE: "2" });
    assert.deepEqual(testJobEnv({}, guardLimitMb({}, 31_912)), { TEST_SHARDS: "4" });
  });

  it("runs the others alone when the test job is left out", async () => {
    const results = await runBuildJobs([{ label: "lint a" }], async (job) => [job.label]);
    assert.deepEqual(results, ["lint a"]);
  });
});
