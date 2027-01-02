import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { childExecArgv, forkJob } from "./shares.ts";

describe("childExecArgv", () => {
  it("drops node's test-runner flags, with or without =, and keeps the loader", () => {
    const shard = [
      "--require",
      "/r/node_modules/tsx/dist/preflight.cjs",
      "--import",
      "file:///r/node_modules/tsx/dist/loader.mjs",
      "--enable-source-maps",
      "--test",
      "--test-isolation=none",
      "--test-reporter=spec",
      "--test-reporter-destination=stdout",
      "--test-reporter",
      "/r/scripts/lib/test-times-reporter.mjs",
      "--test-reporter-destination",
      "/r/tmp/logs/test-times-1.json",
      "--test-name-pattern=x",
      "--experimental-test-coverage",
      "--import=/r/scripts/lib/test-memory-preload.mjs",
      "--import=/r/scripts/lib/lookahead-preload.ts",
    ];
    assert.deepEqual(childExecArgv(shard), [
      "--require",
      "/r/node_modules/tsx/dist/preflight.cjs",
      "--import",
      "file:///r/node_modules/tsx/dist/loader.mjs",
      "--enable-source-maps",
      "--import=/r/scripts/lib/lookahead-preload.ts",
    ]);
  });

  it("leaves a plain run's flags alone", () => {
    assert.deepEqual(childExecArgv(["--import", "tsx", "--max-old-space-size=4096"]), ["--import", "tsx", "--max-old-space-size=4096"]);
  });
});

describe("forkJob", () => {
  it("gives a fork's answer, and one that throws rejects and stops the others", async () => {
    const entry = join(mkdtempSync(join(tmpdir(), "shares-")), "entry.mjs");
    // It closes stderr first, so the stack it dies with stays out of this run's output.
    writeFileSync(entry, `import { closeSync } from "node:fs";
      process.on("message", ({ say, fail }) => {
        if (say) process.send(say);
        if (fail) { closeSync(2); throw new Error("broken"); }
      });`);
    let sent = 0;
    assert.deepEqual(await forkJob(entry, { say: [undefined, new Set(["a"])] }, "run", () => void sent++), [undefined, new Set(["a"])]);
    assert.equal(sent, 1, "the job had gone out before it was answered");
    // The first never answers: it ends only because the second one's end stops it.
    const ended = await Promise.allSettled([forkJob(entry, {}, "run"), forkJob(entry, { fail: true }, "run")]);
    assert.deepEqual(
      ended.map((one) => (one.status === "rejected" ? (one.reason as Error).message : one.status)),
      ["run: a share's process ended (SIGTERM) before it answered", "run: a share's process ended (1) before it answered"],
    );
  });
});
