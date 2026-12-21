import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { type GateTestDeps, gateTestIssues } from "./gate-test-reruns.ts";

/** A test log of the failing tests `tests` (`file:name`), as the spec reporter lists them, its paths under `root`. */
function testLog(root: string, tests: string[]): string {
  const blocks = tests.flatMap((test) => {
    const [file, name] = test.split(":");
    return [`test at ${root}/${file}:1:1`, `✖ ${name} (1ms)`, `  AssertionError: ${name} broke`, `      at TestContext.<anonymous> (${root}/${file}:4:3)`];
  });
  return ["✖ failing tests:", "", ...blocks].join("\n");
}

const BRANCH = "/wt/alpha";
const MAIN = "/wt/alpha.gate.baseline";

/** Fake runs: each checkout's rerun fails the tests `fails` gives it (none: it passes); `onMain` files the files it holds. */
function fakes(fails: Record<string, string[]>, mainFiles: string[] = ["a.test.ts", "b.test.ts"], ended = () => false) {
  const runs: string[] = [];
  const lines: string[] = [];
  const logs = new Map<string, string>();
  const deps: GateTestDeps = {
    cwd: BRANCH,
    run: async (checkout, files) => {
      runs.push(`${checkout}: ${files.join(" ")}`);
      const failing = (fails[checkout] ?? []).filter((t) => files.includes(t.split(":")[0]!));
      logs.set(checkout, testLog(checkout, failing));
      return failing.length === 0;
    },
    readLog: (checkout) => logs.get(checkout) ?? null,
    has: (checkout, file) => checkout !== MAIN || mainFiles.includes(file),
    onMain: async (body) => body(MAIN),
    ended,
    log: (line) => lines.push(line),
  };
  return { deps, runs, lines };
}

describe("gate test reruns", () => {
  const full = testLog(BRANCH, ["a.test.ts:both sides", "a.test.ts:second in a", "b.test.ts:flaky", "c.test.ts:new file"]);

  it("reruns the failing files on the branch, then the files still failing on main, and keeps only the branch's failures", async () => {
    const f = fakes({ [BRANCH]: ["a.test.ts:both sides", "a.test.ts:second in a", "c.test.ts:new file"], [MAIN]: ["a.test.ts:both sides", "a.test.ts:another"] });
    const issues = await gateTestIssues(f.deps, "alpha", full);
    assert.deepEqual(f.runs, [`${BRANCH}: a.test.ts b.test.ts c.test.ts`, `${MAIN}: a.test.ts`], "main reruns only the files still failing that it holds");
    assert.deepEqual(f.lines, [`run-queue: alpha: "flaky" in b.test.ts passed on a rerun; not the branch's`, `run-queue: alpha: "both sides" in a.test.ts also fails on main; not the branch's`]);
    assert.equal(issues.length, 1);
    assert.match((issues as string[])[0]!, /^the full `npm test` fails: ✖ second in a .*✖ new file .*; left out as not the branch's: /);
  });

  it("passes the test step when every failure passed on the rerun or fails on main too, with no main checkout when the rerun passed", async () => {
    const both = fakes({ [BRANCH]: ["a.test.ts:both sides"], [MAIN]: ["a.test.ts:both sides"] });
    assert.deepEqual(await gateTestIssues(both.deps, "alpha", testLog(BRANCH, ["a.test.ts:both sides", "b.test.ts:flaky"])), []);
    const flaky = fakes({});
    assert.deepEqual(await gateTestIssues(flaky.deps, "alpha", full), []);
    assert.deepEqual(flaky.runs, [`${BRANCH}: a.test.ts b.test.ts c.test.ts`]);
  });

  it("reruns nothing for a log that lists no failing test, and stops before a rerun once a mark ended the gate", async () => {
    const f = fakes({});
    assert.deepEqual(await gateTestIssues(f.deps, "alpha", "ℹ fail 1\n"), ["the full `npm test` fails: ℹ fail 1; its output is in `tmp/logs/test-last.log`"]);
    assert.deepEqual(await gateTestIssues(f.deps, "alpha", null), ["the full `npm test` fails; its output is in `tmp/logs/test-last.log`"]);
    assert.deepEqual(await gateTestIssues(fakes({}, [], () => true).deps, "alpha", full), "ended");
    assert.deepEqual(f.runs, []);
  });
});
