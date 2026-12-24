import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { closedFileErrors, droppedTestLine, gateFailures, gateRel, NEW_KEYS_MARK, newVerifyKeys, sortGateFailures, testIssue, UNRECORDED_MARK, verifyIssue, verifyIssues } from "./phase-gate.ts";

const log = (lines: string[]): string => `verify: building\n✗ lint meta-docs (1.2s)\n\n${NEW_KEYS_MARK} (${lines.length})\n${lines.map((l) => `  ${l}`).join("\n")}\n`;

const handoff = [
  "# x: handoff",
  "## Closed files",
  "- `scripts/a.ts`, `docs/meta/b.md`, `docs/grammar/beginner/clause.md`, `docs/meta/procedures`",
  "- `scripts/reopened.ts`",
  "## Clusters left",
  "1. **C2** (D2): `scripts/reopened.ts`, `scripts/c.ts`",
  "## Open files",
  "None.",
].join("\n\n");

describe("phase gate", () => {
  it("reads each new key of a verify log with the files it names: its context, then every place under it", () => {
    const text = log(["tsc | scripts/a.ts | TS2322: a type error", "  at scripts/a.ts:12, scripts/c.ts:3, … 2 more", "lint ageben | Learning order", "test | a test", "rerun: npm test -- scripts/a.test.ts"]);
    assert.deepEqual(newVerifyKeys(text), [
      { key: "tsc | scripts/a.ts | TS2322: a type error", files: ["scripts/a.ts", "scripts/c.ts"] },
      { key: "lint ageben | Learning order", files: [] },
      { key: "test | a test", files: [] },
    ]);
    assert.equal(newVerifyKeys("verify: building\n"), null, "a log with no closing list");
  });

  it("fails on a key in a closed file (or under a closed folder, or at a path relative to a folder below it) or naming no file; never a test key, or a file a cluster left names", () => {
    const keys = [
      "tsc | scripts/a.ts | an error",
      "lint meta-docs | docs/meta/procedures/queues.md | a page in a closed folder",
      "build | beginner/clause.md | a path relative to docs/grammar",
      "lint ageben | Learning order",
      "test | a test",
      "tsc | scripts/reopened.ts | closed, then reopened by a cluster",
      "tsc | scripts/c.ts | left",
    ];
    assert.deepEqual(closedFileErrors(log(keys), handoff), { failing: keys.slice(0, 4), held: 2 });
    assert.equal(closedFileErrors("no list", handoff), null);
  });

  it("fails a verify that names changed tests with no doc-reads record, whatever keys it lists, and one that names nothing at all", () => {
    const held = "tsc | scripts/c.ts | left";
    const line = `2 ${UNRECORDED_MARK} scripts/c.test.ts src/d.test.ts`;
    const record = "record them: npm run test-doc-reads -- --write scripts/c.test.ts src/d.test.ts";
    const issue = "`npm run verify -- --since main --reuse` found 2 changed test file(s) with no current doc-reads record: scripts/c.test.ts src/d.test.ts; run `npm run test-doc-reads -- --write scripts/c.test.ts src/d.test.ts` and commit the record";
    assert.deepEqual(verifyIssues(log([line, record]), handoff), { issues: [issue], held: 0 });
    assert.deepEqual(verifyIssues(log([held, line, record]), handoff), { issues: [issue], held: 1 });
    assert.deepEqual(verifyIssues(log([held, "test | a test"]), handoff), { issues: [], held: 1 });
    assert.deepEqual(verifyIssues(log([]), handoff), { issues: ["`npm run verify -- --since main --reuse` failed, and `tmp/logs/verify-last.log` names neither a new error nor an unrecorded test"], held: 0 });
  });

  /** A test log of the failing tests `tests` (`file:name`), as the spec reporter lists them, its paths under `root`. */
  const testLog = (root: string, tests: string[]): string => {
    const blocks = tests.flatMap((test) => {
      const [file, name] = test.split(":");
      return [`test at ${root}/${file}:1:1`, `✖ ${name} (1ms)`, `  AssertionError: ${name} broke`, `      at TestContext.<anonymous> (${root}/${file}:4:3)`];
    });
    return ["✖ failing tests:", "", ...blocks].join("\n");
  };
  const failing = (root: string, tests: string[]) => ({ passed: false, failures: gateFailures(testLog(root, tests), root) });

  it("reads each failing test by its file, relative to its checkout, so two checkouts' failures compare", () => {
    const [onBranch] = gateFailures(testLog("/wt/run", ["a.test.ts:breaks"]), "/wt/run");
    const [onMain] = gateFailures(testLog("/wt/run.gate.baseline", ["a.test.ts:breaks"]), "/wt/run.gate.baseline");
    assert.deepEqual({ ...onBranch, lines: [] }, { file: "a.test.ts", name: "breaks", lines: [] });
    assert.deepEqual({ ...onMain, lines: [] }, { ...onBranch, lines: [] });
    assert.deepEqual(onBranch!.lines, ["✖ breaks", "  a.test.ts:4", "  AssertionError: breaks broke", "  rerun: npm test -- a.test.ts"]);
    assert.deepEqual(gateFailures("ℹ fail 1\n", "/wt/run"), [], "a log that lists no failing test");
  });

  it("drops a failure that passes on a rerun or fails on main too, and keeps one only the branch has, also beside a test of its file that fails on main", () => {
    const branch = gateFailures(testLog("/b", ["a.test.ts:both sides", "b.test.ts:branch only", "a.test.ts:second in a", "c.test.ts:flaky"]), "/b");
    const rerun = failing("/b", ["a.test.ts:both sides", "b.test.ts:branch only", "a.test.ts:second in a"]);
    const sorted = sortGateFailures(branch, rerun, failing("/m", ["a.test.ts:both sides", "a.test.ts:another"]));
    const names = (fs: { name: string }[]) => fs.map((f) => f.name);
    assert.deepEqual([names(sorted.kept), names(sorted.passedOnRerun), names(sorted.alsoOnMain)], [["branch only", "second in a"], ["flaky"], ["both sides"]]);
    assert.deepEqual(names(sortGateFailures(branch, { passed: true, failures: [] }, null).passedOnRerun), names(branch), "a rerun that passed");
    assert.deepEqual(names(sortGateFailures(branch, { passed: false, failures: [] }, null).kept), names(branch), "a rerun that failed with no list vouches for none");
    assert.deepEqual(names(sortGateFailures(branch, rerun, { passed: true, failures: [] }).kept), ["both sides", "branch only", "second in a"], "main passed");
    assert.equal(droppedTestLine("alpha", sorted.alsoOnMain[0]!, "main"), `run-queue: alpha: "both sides" in a.test.ts also fails on main; not the branch's`);
    assert.equal(droppedTestLine("alpha", sorted.passedOnRerun[0]!, "rerun"), `run-queue: alpha: "flaky" in c.test.ts passed on a rerun; not the branch's`);
    const issue = testIssue(null, "/b", sorted);
    assert.match(issue, /^the full `npm test` fails: ✖ branch only \/ .* \/ ✖ second in a \/ .*; the rerun's output is in `tmp\/logs\/test-last\.log`; left out as not the branch's: "flaky" in c\.test\.ts passed on a rerun; "both sides" in a\.test\.ts also fails on main$/);
    assert.doesNotMatch(issue.split("; left out")[0]!, /both sides|flaky/, "the issue quotes only the failures left");
  });

  it("words the gate's issues and the fix's file", () => {
    assert.equal(testIssue(null, "/r"), "the full `npm test` fails; its output is in `tmp/logs/test-last.log`");
    assert.match(verifyIssue(["a | b.md | c"]), /^`npm run verify -- --since main --reuse` has 1 new error\(s\) in closed files or naming no file: a \| b\.md \| c$/);
    assert.match(verifyIssue(Array.from({ length: 12 }, (_, i) => `k${i}`)), /k9 \(… 2 more: `npm run verify -- --last`\)$/);
    assert.match(verifyIssue(null), /holds no list of new errors/);
    assert.equal(gateRel("x", "2"), "tmp/state/full-runs/x-phase-2-gate.txt");
  });
});
