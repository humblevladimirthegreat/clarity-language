/** Tests for scripts/lib/test-shard-line.ts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { namesReporter, shardLine } from "./test-shard-line.ts";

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

  it("sees a reporter in a flag for node, and none in its destination", () => {
    assert.equal(namesReporter(["--test-reporter=tap"]), true);
    assert.equal(namesReporter(["--test-reporter", "dot"]), true);
    assert.equal(namesReporter(["--test-reporter-destination=out.txt", "--test-only"]), false);
  });
});
