import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { failedTestLines } from "./failed-tests.ts";

const log = (root: string): string => ["✖ failing tests:", "", `test at ${root}/a.test.ts:1:1`, "✖ breaks (1ms)", "  AssertionError: broke", `      at TestContext.<anonymous> (${root}/a.test.ts:4:3)`].join("\n");
const none = (): string => assert.fail("read npm test's log, which may be an earlier run's");

describe("failed-tests", () => {
  it("lists each failed test by its file, from the checkout's root, and its name", () => {
    assert.deepEqual(failedTestLines(log("/wt/run"), "/wt/run", none), ["a.test.ts\tbreaks"]);
    assert.deepEqual(failedTestLines("it crashed\n", "/wt/run", none), []);
  });

  it("reads npm test's full log only when the output names it", () => {
    assert.deepEqual(failedTestLines("1 failing test in a.test.ts; each is listed above (full output: tmp/logs/test-last.log)\n", "/wt/run", () => log("/wt/run")), ["a.test.ts\tbreaks"]);
  });
});
