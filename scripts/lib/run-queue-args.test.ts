import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseArgs } from "./run-queue-args.ts";

describe("run-queue args", () => {
  it("--parallel takes 1 to 4 and nothing else", () => {
    for (const n of [1, 2, 3, 4]) assert.equal(parseArgs(["--parallel", String(n)]).parallel, n);
    assert.equal("parallel" in parseArgs([]), false, "no flag, no key");
    for (const n of [0, 5]) assert.throws(() => parseArgs(["--parallel", String(n)]), { message: new RegExp(`^parallel must be 1, 2, 3 or 4, not ${n}\\n`) });
    assert.throws(() => parseArgs(["--parallel", "two"]), /^Error: parallel must be 1, 2, 3 or 4, not "two"\n/);
    assert.throws(() => parseArgs(["--parallel"]), /^Error: parallel must be 1, 2, 3 or 4, not nothing\n/);
  });
});
