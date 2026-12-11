// The test cost budget's findings and warning lines (docs/meta/code-layout.md#test-cost).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { confirmAlone, costFindings, costWarnings, parseAllow, TEST_FILE_BUDGET } from "./test-cost.ts";

const map = <V>(rows: [string, V][]) => new Map(rows);

describe("parseAllow", () => {
  it("reads path and reason, skips comments and blanks, and numbers the rows with no reason", () => {
    const { allow, unreasoned } = parseAllow("# header\n\na.test.ts\tbuilds the parser\nb.test.ts\n");
    assert.deepEqual([...allow], [["a.test.ts", "builds the parser"]]);
    assert.deepEqual(unreasoned, [4]);
  });
});

describe("costFindings", () => {
  const over = TEST_FILE_BUDGET + 1;
  it("finds a file over the budget with no row, newly slow files first, then slowest first", () => {
    const measured = map([["old.test.ts", over + 5], ["new.test.ts", over], ["unrecorded.test.ts", over + 1], ["fast.test.ts", 1]]);
    const recorded = map([["old.test.ts", 12], ["new.test.ts", 3]]);
    assert.deepEqual(costFindings(measured, recorded, new Map()).map((f) => f.path), ["unrecorded.test.ts", "new.test.ts", "old.test.ts"]);
  });
  it("leaves an allowed file over the budget, and finds a row whose file now runs well under it", () => {
    const measured = map([["slow.test.ts", over], ["quick.test.ts", 0.5], ["near.test.ts", TEST_FILE_BUDGET - 0.5]]);
    const allow = map([["slow.test.ts", "r"], ["quick.test.ts", "r"], ["near.test.ts", "r"], ["unmeasured.test.ts", "r"]]);
    assert.deepEqual(costFindings(measured, new Map(), allow), [{ kind: "stale", path: "quick.test.ts", seconds: 0.5, recorded: undefined }]);
  });
});

describe("confirmAlone", () => {
  it("times only likely new findings alone, drops one within the budget there, and keeps one it could not time", () => {
    const f = (path: string, recorded: number | undefined) => ({ kind: "over" as const, path, seconds: 9, recorded });
    const timed: string[] = [];
    const alone = new Map([["quiet.test.ts", 3], ["slow.test.ts", 8]]);
    const out = confirmAlone([f("quiet.test.ts", 2), f("slow.test.ts", undefined), f("failed.test.ts", undefined), f("old.test.ts", 12)], (path) => (timed.push(path), alone.get(path)));
    assert.deepEqual(timed, ["quiet.test.ts", "slow.test.ts", "failed.test.ts"]);
    assert.deepEqual(out.map((x) => [x.path, x.alone]), [["slow.test.ts", 8], ["failed.test.ts", undefined], ["old.test.ts", undefined]]);
    assert.match(costWarnings(out, [], "x").all[1]!, /slow\.test\.ts 9\.0 s, 8\.0 s alone \(no recorded time/);
  });
});

describe("costWarnings", () => {
  it("leads with what to do, shows at most five files, and names the list holding the rest", () => {
    const findings = Array.from({ length: 7 }, (_, i) => ({ kind: "over" as const, path: `f${i}.test.ts`, seconds: 9, recorded: 9 }));
    const { shown, all } = costWarnings(findings, [3], "tmp/logs/test-cost.txt");
    assert.match(shown[0]!, /^warning: test cost: 7 test file\(s\) over the 5 s budget[^\n]*bring it under the budget now[^\n]*follow-ups\.md unless an item there names it/);
    assert.equal(shown.filter((l) => / \d\.\d s \(/.test(l)).length, 5);
    assert.match(shown.at(-2)!, /… 2 more in tmp\/logs\/test-cost\.txt$/);
    assert.match(shown.at(-1)!, /line 3 gives no reason/);
    assert.equal(all.length, 1 + 7 + 1);
  });
  it("prints nothing when nothing is over and every row is needed", () => {
    assert.deepEqual(costWarnings([], [], "x"), { shown: [], all: [] });
  });
});
