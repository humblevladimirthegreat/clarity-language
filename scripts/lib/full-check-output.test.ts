import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";

import { compareLines, type SavedSet } from "../../src/forms/drill.ts";
import { checkEnd, checkRatchet } from "../../src/round-trip/round-trip.ts";
import { buildFailures, cheatSheetPrint, claimFailures, everyCase, formsDrill, grammarFailures, lawFailures, roundTripVariants, truthCheck, truthFailures } from "./full-check-output.ts";
import { type Failure, NotRun, type Ran, type Tree } from "./full-check-run.ts";

const root = mkdtempSync(join(tmpdir(), "full-check-output-"));
after(() => rmSync(root, { recursive: true, force: true }));

const TRUTH_LOG = [
  "== new differences: 1", "a. ? b?", "  the solver: yes; the count: no", "  rules: `{A} {P}.` (role.w), `{B}?` (role.y)", "",
  "== known differences: 1", "k. ? k?", "  rules: `k` (role.k), `k` (role.k)", "",
  "== pairs: differences: 2", "c. d. ? e?", "  the solver: no; the count: yes", "c. d. ? f?", "",
  "== pairs: questions of reach: 1", "q. ? q?", "",
  "== throws: 1", "g. ? h?", "  the solver throws", "  rules: `{A} {P}.` (role.v), `{B}?` (role.y)", "",
  "== pairs: throws: 1", "i. j.", "  the solver throws", "",
].join("\n");
const at: Tree["at"] = () => assert.fail("no check here asks for another checkout");
const cases = (failures: readonly Failure[]) => failures.map((one) => [one.case, one.named?.by, one.named?.values]);

describe("full-check: a check's output as failures", () => {
  it("takes the truth check's new differences by row and its pairs by sentence, a throw as either, and a mark to change by neither", () => {
    const failures = truthFailures(TRUTH_LOG, "`k`, said: 3 question(s) are answered yes for no, not 4: write `cases: 3` on its mark (src/truth-check/known.ts)\n");
    assert.deepEqual(cases(failures), [
      ["a. ? b?", "row", ["role.w"]],
      ["g. ? h?", "row", ["role.v"]],
      ["c. d. ? e?", "sentence", ["c. d."]],
      ["c. d. ? f?", "sentence", ["c. d."]],
      ["i. j.", "sentence", ["i. j."]],
      ["`k`, said: N question(s) are answered yes for no, not N: write `cases: N` on its mark (src/truth-check/known.ts)", undefined, undefined],
    ]);
    assert.equal(failures[2]!.text, "c. d. ? e?\n  the solver: no; the count: yes");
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

  describe("the variants' round trip", () => {
    const stored = { ok: ["p 1 one", "p 2 two"], keys: { a: 3, b: 2, "d e": 1 }, accepted: { a: "2 → 3 (d0): a later gap" } };
    /** The check over what `round-trip --check` prints for the run `now`. */
    const checked = (now: Parameters<typeof checkRatchet>[1], more: Partial<Ran> = {}) => {
      const { lines, failed } = checkRatchet(stored, now);
      const out = [...lines, "", checkEnd(failed, "tmp/logs/x.log"), ""].join("\n");
      return roundTripVariants({ root, at, npm: async (args) => (assert.equal(args.join(" "), "round-trip -- --variants --check"), { code: failed ? 1 : 0, signal: null, stdout: out, out, ...more }) });
    };

    it("fails on a key that rose or is new, by the key, and on a listed trip no longer ok, by the trip", async () => {
      const rise = await checked({ ok: ["p 1 one", "p 2 two"], seen: ["p 1", "p 2"], keys: { a: 4, b: 2, "d e": 1 } });
      assert.deepEqual(rise, { failures: [{ case: "rose or new: a", text: "rose or new: a 3 → 4  (accepted: 2 → 3 (d0): a later gap)" }], note: undefined });
      const lost = await checked({ ok: ["p 2 two"], seen: ["p 1", "p 2"], keys: stored.keys });
      assert.deepEqual(lost.failures, [{ case: "no longer ok: p 1 one", text: "no longer ok: p 1 one" }]);
      const both = await checked({ ok: ["p 2 two"], seen: ["p 1", "p 2"], keys: { a: 3, b: 1, c: 2, "d e": 5 } });
      assert.deepEqual(both.failures.map((one) => one.case), ["no longer ok: p 1 one", "rose or new: d e", "rose or new: c"]);
    });

    it("passes on a fall, which its note counts, and is not run when the command crashed", async () => {
      assert.deepEqual(await checked({ ok: stored.ok, seen: ["p 1", "p 2"], keys: stored.keys }), { failures: [], note: undefined });
      const fell = await checked({ ok: [...stored.ok, "p 3 three"], seen: ["p 1", "p 2", "p 3"], keys: { a: 1, "d e": 1 } });
      assert.deepEqual(fell, { failures: [], note: "2 key(s) fell, ok list: 1 new, 0 gone; `npm run round-trip -- --variants --lower` records it" });
      await assert.rejects(checked({ ok: stored.ok, seen: ["p 1", "p 2"], keys: stored.keys }, { code: 1, stdout: "", out: "Error: no parser\n" }), NotRun);
    });
  });

  describe("the forms drill", () => {
    const set: SavedSet = { verdict: "row-driven", texts: 4, differ: 0, madeOf: "words 3/4", held: [] };
    const stored = { "closed.a": set, "form.b": set, "parser.C": set };
    /** What `forms -- --drill --compare` prints for a run that gives `now`, whose drill of each set of `threw` threw, and its end. */
    const printed = (now: Readonly<Record<string, SavedSet>>, threw: readonly string[] = [], was: Readonly<Record<string, SavedSet>> = stored): Ran => {
      const { moved, grown } = compareLines(was, now);
      const out = [
        ...Object.keys(now).map((name) => `${name}: row-driven (4 texts); made of words 3/4`),
        ...threw.map((name) => `${name}: throws no ${name}`),
        "Full report: tmp/logs/forms-drill.log",
        ...(moved.length ? ["against the baseline:", ...moved.map((line) => `  ${line}`)] : []),
        ...(grown.length ? [`${grown.length} ${grown.length === 1 ? "set has" : "sets have"} more texts than the baseline, results unchanged`] : []),
        ...(moved.length || grown.length ? [] : ["every set matches the baseline"]),
        "",
      ].join("\n");
      return { code: moved.length || threw.length ? 1 : 0, signal: null, stdout: out, out };
    };
    /** The check over `runs`, one a command, each command added to `asked`. */
    const checked = (runs: Ran[], cases?: readonly Failure[], asked: string[] = []) => formsDrill({ root, at, npm: async (args) => (asked.push(args.join(" ")), runs.shift()!) }, cases);
    const named = (name: string) => ({ by: "set", values: [name] });
    const differs: SavedSet = { ...set, verdict: "differs", differ: 2 };

    it("fails on each set whose result moved, by its name, and on one whose drill threw", async () => {
      const asked: string[] = [];
      const { failures } = await checked([printed({ "closed.a": differs, "form.b": set }, ["parser.C"])], undefined, asked);
      assert.deepEqual(failures, [
        { case: "closed.a", text: "closed.a: row-driven 0/4 → differs 2/4", named: named("closed.a") },
        { case: "parser.C", text: "parser.C: row-driven 0/4 → absent\nparser.C: throws no parser.C", named: named("parser.C") },
      ]);
      assert.deepEqual(asked, ["forms -- --drill --compare"]);
      // A set no baseline holds yet has nothing to move from.
      const unsaved = await checked([printed(stored, ["form.new"])]);
      assert.deepEqual(unsaved.failures, [{ case: "form.new", text: "form.new: throws no form.new", named: named("form.new") }]);
    });

    it("cannot ask alone for a set that only the baseline holds", async () => {
      const { failures } = await checked([printed({ "closed.a": set, "form.b": set })]);
      assert.deepEqual(failures, [{ case: "parser.C", text: "parser.C: row-driven 0/4 → absent" }]);
    });

    it("passes when no set moved, or some only have more texts, and is not run when the drill stopped before its compare", async () => {
      assert.deepEqual(await checked([printed(stored)]), { failures: [] });
      assert.deepEqual(await checked([printed({ ...stored, "form.b": { ...set, texts: 5 } })]), { failures: [] });
      const out = "closed.a: row-driven (4 texts); made of words 3/4\nError: a worker died\n";
      await assert.rejects(checked([{ code: 1, signal: null, stdout: out, out }]), NotRun);
    });

    it("drills the named sets alone, without one an older commit does not know", async () => {
      const asked: string[] = [];
      const refused = "forms: no set the drill trades is named form.b, form.new (see --help)\n";
      const cases = ["closed.a", "form.b", "form.new"].map((name) => ({ case: name, text: "", named: named(name) }));
      const { failures } = await checked([{ code: 2, signal: null, stdout: "", out: refused }, printed({ "closed.a": differs }, [], { "closed.a": set })], cases, asked);
      assert.deepEqual(failures.map((one) => one.case), ["closed.a"]);
      assert.deepEqual(asked, ["forms -- --drill closed.a form.b form.new --compare", "forms -- --drill closed.a --compare"]);
    });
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

describe("full-check: a test file that leaves cases to it", () => {
  const file = "src/a.test.ts";
  const run = (code: number, out: string, asked: unknown[] = []) => everyCase({ root, at, npm: async (args, env) => (asked.push(args.join(" "), env), { code, signal: null, stdout: out, out }) }, file);

  it("runs every case of the file, and names each test that fails", async () => {
    const asked: unknown[] = [];
    const out = ["✖ failing tests:", "", `test at ${root}/${file}:3:1`, "✖ adds (1.2ms)", "  AssertionError: 1 !== 2", "✗ shard 1/1: 4/5 passed (3.0s)", ""].join("\n");
    assert.deepEqual((await run(1, out, asked)).failures, [{ case: "test | adds", text: `${file}: adds: AssertionError: 1 !== 2`, named: { by: "test", values: [file] } }]);
    assert.deepEqual(asked, [`test -- ${file}`, { TEST_REPORT: "raw", TEST_NO_CACHE: "1", TEST_EVERY_CASE: "1" }]);
  });

  it("passes when every test does, and is not run when the file is gone", async () => {
    assert.deepEqual(await run(0, "✓ shard 1/1: 5/5 passed (3.0s)\n"), { failures: [] });
    await assert.rejects(run(2, `${file}: no such file\n`), NotRun);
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
    const { failures } = await truthCheck({ root, at, npm }, [named("row", "role.new"), named("sentence", "new."), named("sentence", "c. d.")]);
    assert.deepEqual(failures.map((one) => one.case), ["c. d. ? e?"]);
    assert.deepEqual(asked, ["--rows role.new", "--sentences new.|c. d.", "--sentences c. d."]);
  });

  it("prints the sheets of the cases that exist, and does not count a run whose browser failed", async () => {
    const page = join(root, "docs/grammar/cheat-sheets/joins.md");
    mkdirSync(dirname(page), { recursive: true });
    writeFileSync(page, "");
    const tree = (code: number, stdout: string, asked: string[] = []): Tree => ({ root, at, npm: async (args) => (asked.push(args.join(" ")), { code, signal: null, stdout, out: stdout }) });
    const asked: string[] = [];
    const sheets = JSON.stringify([{ id: "joins", findings: [{ kind: "split-table", detail: "joins: a table" }] }]);
    const found = await cheatSheetPrint(tree(1, sheets, asked), [named("sheet", "joins"), named("sheet", "gone")]);
    assert.deepEqual(found.failures, [{ case: "joins: split-table", text: "split-table: joins: a table", named: { by: "sheet", values: ["joins"] } }]);
    assert.deepEqual(asked, ["lint:cheat-sheet-print -- --json joins"]);
    await assert.rejects(cheatSheetPrint(tree(1, "Error: no browser\n")), NotRun);
  });
});
