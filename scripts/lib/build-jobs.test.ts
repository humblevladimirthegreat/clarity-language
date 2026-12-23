import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { runBuildJobs, scopedJob } from "./build-jobs.ts";

describe("scopedJob", () => {
  it("runs a tool from node_modules/.bin and leaves node and npm to the PATH", () => {
    const cmd = (command: string) => scopedJob({ label: "x", command, args: ["a"] }).cmd;
    assert.deepEqual(["tsx", "vue-tsc", "node", "npm"].map(cmd), ["node_modules/.bin/tsx", "node_modules/.bin/vue-tsc", "node", "npm"]);
  });

  it("keeps the job's label, arguments and environment", () => {
    assert.deepEqual(scopedJob({ label: "x", command: "npm", args: ["a", "--b"], env: { C: "1" } }), { label: "x", cmd: "npm", args: ["a", "--b"], env: { C: "1" } });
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

  it("runs the others alone when the test job is left out", async () => {
    const results = await runBuildJobs([{ label: "lint a" }], async (job) => [job.label]);
    assert.deepEqual(results, ["lint a"]);
  });
});
