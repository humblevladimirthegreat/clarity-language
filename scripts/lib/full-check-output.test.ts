import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { buildFailures, cheatSheetPrint, claimFailures, grammarFailures, lawFailures, truthCheck, truthFailures } from "./full-check-output.ts";
import { type Failure, NotRun, type Ran, type Tree } from "./full-check-run.ts";

const root = mkdtempSync(join(tmpdir(), "full-check-output-"));
after(() => rmSync(root, { recursive: true, force: true }));

const TRUTH_LOG = [
  "== new differences: 1", "a. ? b?", "  the solver: yes; the count: no", "  rules: `{A} {P}.` (role.w), `{B}?` (role.y)", "",
  "== known differences: 1", "k. ? k?", "  rules: `k` (role.k), `k` (role.k)", "",
  "== pairs: differences: 2", "c. d. ? e?", "  the solver: no; the count: yes", "c. d. ? f?", "",
  "== pairs: questions of reach: 1", "q. ? q?", "",
].join("\n");
const cases = (failures: readonly Failure[]) => failures.map((one) => [one.case, one.named?.by, one.named?.values]);

describe("full-check: a check's output as failures", () => {
  it("takes the truth check's new differences by row and its pairs by sentence, and a mark to change by neither", () => {
    const failures = truthFailures(TRUTH_LOG, "`k`, said: 3 question(s) are answered yes for no, not 4: write `cases: 3` on its mark (src/truth-check/known.ts)\n");
    assert.deepEqual(cases(failures), [
      ["a. ? b?", "row", ["role.w"]],
      ["c. d. ? e?", "sentence", ["c. d."]],
      ["c. d. ? f?", "sentence", ["c. d."]],
      ["`k`, said: N question(s) are answered yes for no, not N: write `cases: N` on its mark (src/truth-check/known.ts)", undefined, undefined],
    ]);
    assert.equal(failures[1]!.text, "c. d. ? e?\n  the solver: no; the count: yes");
  });

  it("takes a law's break by its two statements, whatever page they stand on", () => {
    const log = "== new breaks: 1\nsame: a, (b). / c. (docs/x.md)\n  ? d  yes / no\n\n== known breaks: 1\nsame: e / f (x)\n";
    assert.deepEqual(cases(lawFailures(log, "an exception to differ covers nothing: why (src/solver-laws/lists.ts)\n")), [
      ["same: a, (b). / c.", "sentence", ["a, (b).", "c."]],
      ["an exception to differ covers nothing: why (src/solver-laws/lists.ts)", undefined, undefined],
    ]);
  });

  it("takes each kind of words that disagree, and each finding of the grammar check", () => {
    assert.deepEqual(claimFailures("src/grammar/x.ts page#id: two words of one kind disagree\n  one\n  other\nclaims --every-word: 1 claim(s)\n"), [
      { case: "src/grammar/x.ts page#id", text: "src/grammar/x.ts page#id: two words of one kind disagree\n  one\n  other" },
    ]);
    const json = {
      lr1: { decisions: [{ kind: "shift/reduce", lookaheads: ["G", "W"], reduces: ["a → b"], example: "x • G" }] },
      corpus: { unfaithful: ["p.md: `one two`  [A B]"], forks: [{ decision: "clause", branches: "a | b", examples: ["p.md: `three`  [A]"] }] },
      ambiguityReports: ["Ambiguous\n  alternatives"],
    };
    assert.deepEqual(grammarFailures(json, "\nFailed: 1 GATE / IGNORE_AMBIGUITIES sites; 1 LR(1) conflicts in 1 decisions\n").map((one) => one.case), [
      "N GATE / IGNORE_AMBIGUITIES sites",
      "shift/reduce: a → b",
      "no tree: one two",
      "two trees: three",
      "Ambiguous alternatives",
    ]);
  });

  it("marks a job and a test the caches would have skipped, and tells one that was ended from one that failed", () => {
    const test = ["✖ failing tests:", "", `test at ${root}/scripts/a.test.ts:3:1`, "✖ adds (1.2ms)", "  AssertionError: 1 !== 2", "✗ shard 1/2: 4/5 passed (3.0s)", "FATAL ERROR: heap", "✗ shard 2/2: ?/? passed (3.0s)", "job ended: exited 1"];
    const jobs = [
      { label: "lint anchors", ok: false, lines: ["docs/a.md:3  no such id", "job ended: exited 1"] },
      { label: "claims", ok: false, lines: ["job ended: killed by SIGKILL"] },
      { label: "eslint", ok: true, lines: [] },
      { label: "test", ok: false, lines: test },
    ];
    const { failures, ended } = buildFailures(jobs, root, { jobs: new Set(["lint anchors"]), tests: new Set(["scripts/a.test.ts"]) });
    const fault = " [the cache's fault: it would have skipped this]";
    assert.deepEqual(failures.map(({ text }) => text), [`lint anchors | docs/a.md | no such id${fault}`, `scripts/a.test.ts: adds: AssertionError: 1 !== 2${fault}`]);
    assert.deepEqual(ended, ["claims (job ended: killed by SIGKILL)", "test shard 2/2 (FATAL ERROR: heap)"]);
  });
});

describe("full-check: named cases", () => {
  const named = (by: string, value: string): Failure => ({ case: value, text: "", named: { by, values: [value] } });

  it("asks the truth check again without a row and a sentence an older commit does not know", async () => {
    const asked: string[] = [];
    const file = join(root, "tmp/logs/truth-check.txt");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, "== pairs: differences: 1\nc. d. ? e?\n");
    const npm: Tree["npm"] = async ([, , flag, ...values]): Promise<Ran> => {
      const given = flag === "--rows" ? values : readFileSync(values[0]!, "utf8").trim().split("\n");
      asked.push(`${flag} ${given.join("|")}`);
      const out = flag === "--rows" ? "truth-check: no truth rule is on role.new (see --help)\n" : given.includes("new.") ? "truth-check: no pair says `new.` (see --help)\n" : "pairs: 1 tried\n";
      return { code: out.startsWith("pairs") ? 1 : 2, signal: null, stdout: "", out };
    };
    const { failures } = await truthCheck({ root, npm }, [named("row", "role.new"), named("sentence", "new."), named("sentence", "c. d.")]);
    assert.deepEqual(failures.map((one) => one.case), ["c. d. ? e?"]);
    assert.deepEqual(asked, ["--rows role.new", "--sentences new.|c. d.", "--sentences c. d."]);
  });

  it("prints the sheets of the cases that exist, and does not count a run whose browser failed", async () => {
    const page = join(root, "docs/grammar/cheat-sheets/joins.md");
    mkdirSync(dirname(page), { recursive: true });
    writeFileSync(page, "");
    const tree = (code: number, stdout: string, asked: string[] = []): Tree => ({ root, npm: async (args) => (asked.push(args.join(" ")), { code, signal: null, stdout, out: stdout }) });
    const asked: string[] = [];
    const sheets = JSON.stringify([{ id: "joins", findings: [{ kind: "split-table", detail: "joins: a table" }] }]);
    const found = await cheatSheetPrint(tree(1, sheets, asked), [named("sheet", "joins"), named("sheet", "gone")]);
    assert.deepEqual(found.failures, [{ case: "joins: split-table", text: "split-table: joins: a table", named: { by: "sheet", values: ["joins"] } }]);
    assert.deepEqual(asked, ["lint:cheat-sheet-print -- --json joins"]);
    await assert.rejects(cheatSheetPrint(tree(1, "Error: no browser\n")), NotRun);
  });
});
