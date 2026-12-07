import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseArgs } from "./run-queue-args.ts";

describe("run-queue args", () => {
  it("--parallel takes 1 or 2 and nothing else", () => {
    assert.equal(parseArgs(["--parallel", "2"]).parallel, 2);
    assert.equal(parseArgs(["--parallel", "1"]).parallel, 1);
    assert.equal("parallel" in parseArgs([]), false, "no flag, no key");
    assert.throws(() => parseArgs(["--parallel", "3"]), /--parallel needs 1 or 2/);
    assert.throws(() => parseArgs(["--parallel"]), /--parallel needs 1 or 2/);
  });
});
