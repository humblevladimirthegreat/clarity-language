// The test cost budget's findings and warning lines (docs/meta/testing.md#test-cost).
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { aloneVerdict, areaLines, areaTimes, confirmAlone, costFindings, costWarnings, parseAllow, shownWarnings, suiteWarning, TEST_FILE_BUDGET } from "./test-cost.ts";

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
    assert.deepEqual(costFindings(measured, new Map(), recorded, new Map()).map((f) => f.path), ["unrecorded.test.ts", "new.test.ts", "old.test.ts"]);
  });
  it("finds a test over half a second whose file has no row, after the files, likely new first", () => {
    const measured = map([["a.test.ts", over], ["b.test.ts", 2], ["c.test.ts", 2], ["allowed.test.ts", 2]]);
    const tests = map([["b.test.ts :: slow", 0.9], ["b.test.ts :: quick", 0.4], ["c.test.ts :: slower", 1.5], ["allowed.test.ts :: slow", 1.8]]);
    const found = costFindings(measured, tests, map([["c.test.ts", 9]]), map([["allowed.test.ts", "r"]]));
    assert.deepEqual(found.map((f) => [f.kind, f.path, f.recorded]), [["over", "a.test.ts", undefined], ["test", "b.test.ts :: slow", undefined], ["test", "c.test.ts :: slower", 9]]);
    assert.match(costWarnings(found, [], "x").all[1]!, /^warning: test cost: 2 test\(s\) over the 0\.5 s budget whose file has no row/);
  });
  it("leaves an allowed file over the budget, and finds a row whose file and slowest test now run well under them", () => {
    const measured = map([["slow.test.ts", over], ["quick.test.ts", 0.5], ["near.test.ts", TEST_FILE_BUDGET - 0.5], ["one-slow.test.ts", 1]]);
    const allow = map([["slow.test.ts", "r"], ["quick.test.ts", "r"], ["near.test.ts", "r"], ["one-slow.test.ts", "r"], ["unmeasured.test.ts", "r"]]);
    const tests = map([["quick.test.ts :: t", 0.2], ["one-slow.test.ts :: t", 0.4]]);
    assert.deepEqual(costFindings(measured, tests, new Map(), allow), [{ kind: "stale", path: "quick.test.ts", seconds: 0.5, recorded: undefined }]);
  });
  it("finds no stale row for a file that failed to load, whose one test is the file itself", () => {
    const measured = map([["unloaded.test.ts", 0.0005]]);
    const tests = map([["unloaded.test.ts :: unloaded.test.ts", 0.0005]]);
    assert.deepEqual(costFindings(measured, tests, new Map(), map([["unloaded.test.ts", "r"]])), []);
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

describe("aloneVerdict", () => {
  it("clears a file within the budget alone, and asks for a faster file or a row over it", () => {
    assert.equal(aloneVerdict("a.test.ts", 3.84), "a.test.ts: 3.8 s alone, file budget 5 s: within budget: no tuning and no row needed");
    assert.match(aloneVerdict("a.test.ts", TEST_FILE_BUDGET), /within budget/);
    assert.match(aloneVerdict("a.test.ts", TEST_FILE_BUDGET + 1), /: over: time its parts, then make it faster only when the parts you can remove bring it within the budget; otherwise add a row to scripts\/lib\/test-cost-allow\.tsv$/);
  });
});

describe("suiteWarning", () => {
  it("warns on a run more than 15% over the record, and never with no record", () => {
    assert.deepEqual(suiteWarning(115, 100), []);
    assert.match(suiteWarning(120.4, 100)[0]!, /tests took 120 s, 20% over the suite record of 100 s in scripts\/lib\/test-times\.tsv[^\n]*--raise-record/);
    assert.deepEqual(suiteWarning(500, undefined), []);
  });
  it("leads the warnings, outside the five file and test lines", () => {
    const findings = Array.from({ length: 6 }, (_, i) => ({ kind: "test" as const, path: `f${i}.test.ts :: t`, seconds: 1, recorded: undefined }));
    const { shown } = costWarnings(findings, [], "list.txt", ["warning: test cost: the full run's tests took 9 s"]);
    assert.deepEqual([shown[0], shown.length], ["warning: test cost: the full run's tests took 9 s", 2 + 5 + 1]);
  });
});

describe("areaTimes", () => {
  it("sums each area's files, tests and seconds, and its tests' seconds over the budget, then the total", () => {
    const files = map([["src/interpret/a.test.ts", 3], [".runner/node_modules/story-runner/src/backlog.test.ts", 2], ["src/interpret/b.test.ts", 1]]);
    const tests = map([["src/interpret/a.test.ts :: slow", 2.5], ["src/interpret/a.test.ts :: quick", 0.5], ["src/interpret/b.test.ts :: t", 1], [".runner/node_modules/story-runner/src/backlog.test.ts :: t", 2]]);
    // b's tests ran concurrently: their seconds overlap, so its over-budget seconds stop at the file's 1 s.
    tests.set("src/interpret/b.test.ts :: u", 0.8);
    const rows = areaTimes(files, tests);
    const engine = rows.find((r) => r.area === "engine")!;
    assert.deepEqual(engine, { area: "engine", files: 2, tests: 4, seconds: 4, over: 3.5 });
    assert.deepEqual(rows.at(-1), { area: "total", files: 3, tests: 5, seconds: 6, over: 5.5 });
    assert.deepEqual(rows.map((r) => r.area), ["language", "engine", "learner", "workflow", "tooling", "none", "total"]);
    assert.equal(areaLines(rows)[2], "engine        2      4      4.0         3.5");
  });
});

describe("costWarnings", () => {
  it("leads with what to do, shows at most five files, and names the list holding the rest", () => {
    const findings = Array.from({ length: 7 }, (_, i) => ({ kind: "over" as const, path: `f${i}.test.ts`, seconds: 9, recorded: 9 }));
    const { shown, all } = costWarnings(findings, [3], "tmp/logs/test-cost.txt");
    assert.match(shown[0]!, /^warning: test cost: 7 test file\(s\) over the 5 s budget[^\n]*bring it under the budget now[^\n]*hygiene finding \(npm run hygiene\): leave it\./);
    assert.equal(shown.filter((l) => / \d\.\d s \(/.test(l)).length, 5);
    assert.match(shown.at(-2)!, /… 2 more in tmp\/logs\/test-cost\.txt$/);
    assert.match(shown.at(-1)!, /line 3 gives no reason/);
    assert.equal(all.length, 1 + 7 + 1);
  });
  it("prints nothing when nothing is over and every row is needed", () => {
    assert.deepEqual(costWarnings([], [], "x"), { shown: [], all: [] });
  });
});

describe("shownWarnings", () => {
  const warnings = ["warning: big.ts is 1600 lines", "warning: test cost: 2 test file(s) over", "warning: test cost: a.test.ts 9.0 s"];
  it("keeps every line on a PASS, and on a FAIL folds the test cost lines into one naming the list", () => {
    assert.deepEqual(shownWarnings(warnings, true, "list.txt"), warnings);
    assert.deepEqual(shownWarnings(warnings, false, "list.txt"), ["warning: big.ts is 1600 lines", "warning: test cost: 2 line(s) left out while verify fails: list.txt"]);
    assert.deepEqual(shownWarnings(warnings.slice(0, 1), false, "list.txt"), warnings.slice(0, 1));
  });
});
