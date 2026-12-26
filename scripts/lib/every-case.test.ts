import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { casesToRun, EVERY_CASE_ENV } from "./every-case.ts";

describe("casesToRun", () => {
  const run = (kept: Record<string, string>, env: NodeJS.ProcessEnv) => casesToRun(["a", "b", "c"], (one) => one, kept, env);

  it("runs the kept cases, and every case with the variable set", () => {
    assert.deepEqual([run({ b: "why" }, {}), run({ b: "why" }, { [EVERY_CASE_ENV]: "1" })], [["b"], ["a", "b", "c"]]);
  });

  it("refuses a kept name no case has", () => {
    assert.throws(() => run({ b: "why", gone: "why" }, {}), /no case is named `gone`/);
  });
});
