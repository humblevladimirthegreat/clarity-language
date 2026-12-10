import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { childExecArgv } from "./engine-diff-shard.ts";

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
    ];
    assert.deepEqual(childExecArgv(shard), [
      "--require",
      "/r/node_modules/tsx/dist/preflight.cjs",
      "--import",
      "file:///r/node_modules/tsx/dist/loader.mjs",
      "--enable-source-maps",
    ]);
  });

  it("leaves a plain run's flags alone", () => {
    assert.deepEqual(childExecArgv(["--import", "tsx", "--max-old-space-size=4096"]), ["--import", "tsx", "--max-old-space-size=4096"]);
  });
});
