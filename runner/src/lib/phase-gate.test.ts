import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { droppedLine, type Failed, failedIssue, failedName, failuresIn, failuresIssue, gateRel, resultIssues, sortFailures } from "./phase-gate.ts";
import { checkResultSchema } from "./project-checks.ts";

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

const issuesOf = (errors: { message: string; files?: string[]; always?: boolean; later?: boolean }[], last = false) => resultIssues("a check", checkResultSchema.parse({ errors }), handoff, last);

describe("phase gate", () => {
  it("fails on an error in a closed file (or under a closed folder, or at a path relative to a folder below it) or naming no file, never on one in a file a cluster left names", () => {
    const errors = [
      { message: "one", files: ["scripts/a.ts", "scripts/c.ts"] },
      { message: "two", files: ["docs/meta/procedures/queues.md"] },
      { message: "three", files: ["beginner/clause.md"] },
      { message: "four" },
      { message: "closed, then reopened by a cluster", files: ["scripts/reopened.ts"] },
      { message: "left", files: ["scripts/c.ts"] },
    ];
    assert.deepEqual(issuesOf(errors), { issues: ["`a check` has 4 new error(s) in closed files or naming no file: one; two; three; four"], held: 2 });
    const many = issuesOf(Array.from({ length: 12 }, (_, i) => ({ message: `k${i}` })));
    assert.match(many.issues[0]!, /has 12 new .*; k9 \(… 2 more\)$/);
  });

  it("fails on an error that counts always, whoever owns the file, and on a result that names none", () => {
    assert.deepEqual(issuesOf([{ message: "no record", files: ["scripts/c.ts"], always: true }, { message: "left", files: ["scripts/c.ts"] }]), { issues: ["`a check` fails: no record"], held: 1 });
    assert.deepEqual(issuesOf([]), { issues: ["`a check` failed, and its result names no error"], held: 0 });
  });

  it("leaves an error marked later to the gate's next command, and counts it after the last", () => {
    const errors = [{ message: "a failed test", later: true }];
    assert.deepEqual(issuesOf(errors), { issues: [], held: 0 });
    assert.equal(issuesOf(errors, true).issues.length, 1);
  });

  it("reads what failed one a line: a file, or a file and a test's name", () => {
    assert.deepEqual(failuresIn("a.test.ts\tit breaks: a\tb\r\n\nsrc/b c.py\n"), [{ file: "a.test.ts", name: "it breaks: a\tb" }, { file: "src/b c.py", name: null }]);
  });

  const at = (...tests: string[]): Failed[] => tests.map((test) => ({ file: test.split(":")[0]!, name: test.split(":")[1]! }));

  it("drops a failure that passes on a rerun or fails on main too, and keeps one only the branch has, also beside a test of its file that fails on main", () => {
    const branch = at("a:both sides", "b:branch only", "a:second in a", "c:flaky");
    const rerun = { passed: false, failures: at("a:both sides", "b:branch only", "a:second in a") };
    const sorted = sortFailures(branch, rerun, { passed: false, failures: at("a:both sides", "a:another") });
    const names = (fs: Failed[]) => fs.map((f) => f.name);
    assert.deepEqual([names(sorted.kept), names(sorted.passedOnRerun), names(sorted.alsoOnMain)], [["branch only", "second in a"], ["flaky"], ["both sides"]]);
    assert.deepEqual(names(sortFailures(branch, { passed: true, failures: [] }, null).passedOnRerun), names(branch), "a rerun that passed");
    assert.deepEqual(names(sortFailures(branch, { passed: false, failures: [] }, null).kept), names(branch), "a rerun that failed with no list vouches for none");
    assert.deepEqual(names(sortFailures(branch, null, null).kept), names(branch), "no rerun");
    assert.deepEqual(names(sortFailures(branch, rerun, { passed: true, failures: [] }).kept), ["both sides", "branch only", "second in a"], "main passed");
    assert.equal(failuresIssue("a check", "tmp/x.log", sorted), '`a check` fails: "branch only" in b, "second in a" in a; the output is in `tmp/x.log`; left out as not the branch\'s: "flaky" in c passed on a rerun; "both sides" in a also fails on main');
  });

  it("words the gate's lines, a failure nothing lists, and the fix's file", () => {
    assert.equal(droppedLine("alpha", failedName({ file: "a", name: "both sides" }), "there-too"), `run-queue: alpha: "both sides" in a also fails on main; not the branch's`);
    assert.equal(droppedLine("alpha", failedName({ file: "a", name: null }), "rerun"), "run-queue: alpha: a passed on a rerun; not the branch's");
    assert.equal(failedIssue("a check", "tmp/x.log", null), "`a check` fails; its output is in `tmp/x.log`");
    assert.equal(failedIssue("a check", "tmp/x.log", `${Array.from({ length: 20 }, (_, i) => `l${i}`).join("\n")}\n\n`), `\`a check\` fails: ${Array.from({ length: 15 }, (_, i) => `l${i + 5}`).join(" / ")}; its output is in \`tmp/x.log\``);
    assert.equal(gateRel("x", "2"), "tmp/state/full-runs/x-phase-2-gate.txt");
  });
});
