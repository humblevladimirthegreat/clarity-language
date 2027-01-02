/** Tests for scripts/lib/test-shard-line.ts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { crashedShards, crashFilesLine, namesReporter, shardLine, testWarnings } from "./test-shard-line.ts";

const SHARD = { index: 1, shards: 2, code: 0, wall: 1.25, reporter: false };

describe("a shard's line", () => {
  it("counts from spec's and tap's totals, the last ones printed", () => {
    assert.equal(shardLine({ ...SHARD, out: "ℹ tests 9\nℹ pass 9\nℹ tests 3\nℹ pass 2\n", code: 1, load: 0.5 }), "✗ shard 1/2: 2/3 passed (1.3s, 0.5s loading)");
    assert.equal(shardLine({ ...SHARD, out: "ok 1 - a\n# tests 3\n# pass 3\n", reporter: true }), "✓ shard 1/2: 3/3 passed (1.3s)");
  });

  it("gives no counts for a named reporter that prints none, and ?/? for a shard that crashed before its totals", () => {
    assert.equal(shardLine({ ...SHARD, out: "...\n", reporter: true }), "✓ shard 1/2: passed (1.3s)");
    assert.equal(shardLine({ ...SHARD, out: "", code: 1 }), "✗ shard 1/2: ?/? passed (1.3s)");
  });

  it("names the files of a shard that ended before its totals, and of no other", () => {
    assert.equal(crashFilesLine("✗ shard 1/2: ?/? passed (1.3s)", ["a.test.ts", "b.test.ts"]), "  rerun its files: npm test -- a.test.ts b.test.ts");
    assert.equal(crashFilesLine("✗ shard 1/2: 2/3 passed (1.3s)", ["a.test.ts"]), undefined);
    assert.equal(crashFilesLine("✗ shard 1/2: failed (1.3s)", ["a.test.ts"]), undefined, "a reporter that prints no totals");
  });

  it("keeps the lines a test prints for whoever ran it, and no other warning", () => {
    assert.deepEqual(testWarnings("✔ a (1ms)\n  warning: test data: story s leaves out an area\nwarning: a fixture's own\n"), ["warning: test data: story s leaves out an area"]);
  });

  it("reads each crashed shard back with its own fatal error", () => {
    const [first, last] = ["✗ shard 1/3: ?/? passed (11.4s)", "✗ shard 3/3: ?/? passed (2.0s, 0.5s loading)"];
    const fatal = "FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory";
    assert.deepEqual(crashedShards(["✔ a (1ms)", fatal, "----- Native stack trace -----", first, "  rerun its files: npm test -- a.test.ts", "✗ shard 2/3: 0/1 passed (3.1s)", "✔ b (1ms)", last]), [
      { shard: "1/3", status: first, fatal, rerun: "rerun its files: npm test -- a.test.ts" },
      { shard: "3/3", status: last, fatal: undefined, rerun: undefined },
    ]);
  });

  it("sees a reporter in a flag for node, and none in its destination", () => {
    assert.equal(namesReporter(["--test-reporter=tap"]), true);
    assert.equal(namesReporter(["--test-reporter", "dot"]), true);
    assert.equal(namesReporter(["--test-reporter-destination=out.txt", "--test-only"]), false);
  });
});
