import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseArgs } from "./run-queue-args.ts";

describe("run-queue args", () => {
  it("--parallel takes 1 to 5 and nothing else", () => {
    for (const n of [1, 2, 3, 4, 5]) assert.equal(parseArgs(["--parallel", String(n)]).parallel, n);
    assert.equal("parallel" in parseArgs([]), false, "no flag, no key");
    for (const n of [0, 6]) assert.throws(() => parseArgs(["--parallel", String(n)]), { message: new RegExp(`^parallel must be 1, 2, 3, 4 or 5, not ${n}\\n`) });
    assert.throws(() => parseArgs(["--parallel", "two"]), /^Error: parallel must be 1, 2, 3, 4 or 5, not "two"\n/);
    assert.throws(() => parseArgs(["--parallel"]), /^Error: parallel must be 1, 2, 3, 4 or 5, not nothing\n/);
  });

  it("--stop-at takes HH:MM and refuses anything else", () => {
    assert.deepEqual(parseArgs(["--stop-at", "07:30"]), { mode: "run", resume: false, stopAt: "07:30" });
    assert.throws(() => parseArgs(["--stop-at", "7h"]), /^Error: --stop-at takes HH:MM, not 7h\n/);
    assert.throws(() => parseArgs(["--stop-at"]), /^Error: --stop-at takes HH:MM, not nothing\n/);
  });

  it("--stop after-story takes a story id after it, or none", () => {
    assert.deepEqual(parseArgs(["--stop", "after-story", "x"]), { mode: "stop", resume: false, when: "after-story", stopAfter: "x" });
    assert.deepEqual(parseArgs(["--stop", "after-story"]), { mode: "stop", resume: false, when: "after-story" });
    assert.deepEqual(parseArgs(["--stop", "after-story", "--resume"]), { mode: "stop", resume: true, when: "after-story" }, "a flag is no id");
  });
});
