/** Cases of `plan -- make --cases`: one that hangs is cut and hides no other, and a program that fails is no answer. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { casesOf, runCases } from "./plan-cases.js";

/** A program that sends `states` and says its goal, and then ends with `exit`. */
const says = (goal: string, exit: number): string => `process.send({ states: 7, seconds: 0.25 }, () => { console.log(${JSON.stringify(goal)}); process.exitCode = ${exit}; process.disconnect(); })`;

describe("plan cases", () => {
  it("are read one to a line, each with its rules", () => {
    assert.deepEqual(casesOf("# the first\na b.\n\nc. :: d. :: e.\n"), [["a b."], ["c.", "d.", "e."]]);
  });

  it("each run with a limit of their own: one that never yields is cut, and the others are told", async () => {
    const programs: Record<string, string> = { plan: says("a plan", 0), hang: "console.log('begun'); for (;;);", none: says("no plan", 3), bug: "throw new Error('a bug')" };
    const run = async (goals: string[]): Promise<{ exit: number; told: string[] }> => {
      const told: string[] = [];
      const exit = await runCases(goals.map((goal) => [goal, "r."]), 2, ([goal]) => ["-e", programs[goal!]!], (text) => void told.push(text));
      return { exit, told: told.sort() };
    };
    assert.deepEqual(await run(["hang", "plan", "none"]), {
      exit: 3,
      told: ["1. hang :: r.\n   cut at 2 s\n   begun", "2. plan :: r.\n   0.3 s, 7 states\n   a plan", "3. none :: r.\n   0.3 s, 7 states\n   no plan"],
    });
    const failed = await run(["bug", "plan"]);
    assert.equal(failed.exit, 1);
    assert.match(failed.told[0]!, /^1\. bug :: r\.\n {3}failed or refused after \d+\.\d s \(exit 1\)[^]*a bug/);
  });
});
