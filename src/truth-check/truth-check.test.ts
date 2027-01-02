// The truth check (docs/meta/truth-check.md#truth-check): its counting, what the row check refuses, the solver asked, and that the
// checker is built from nothing of the solver.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { before, test } from "node:test";
import { scanGraph, scanImports } from "../../scripts/lib/test-imports.js";
import { parserOutcome } from "../grammar/claims.js";
import { warmSolver } from "../interpret/solve-warm.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { REPO_ROOT } from "../repo-paths.js";
import { askSolver } from "./ask.js";
import { casesOf, checkCases, compare, foundText } from "./compare.js";
import type { GrammarFile } from "../grammar/types.js";
import { FACTS } from "./facts.js";
import { lineFindings, truthFindings } from "./row-check.js";
import { FIRST_SEATS, fillPattern, questionSeats, type FiledRule, ruleProblems } from "./rules.js";
import type { Truth, TruthRule } from "./truth.js";
import { rightAnswer } from "./world.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const tables = loadDefaultTables();
const cite = { anchor: "clause.md#who-acts-and-the-action", quote: "A period ends the statement, so these two words are already a whole sentence." };
const filed = (says: string, truth: Truth): FiledRule => ({ file: "x.ts", row: "x", rule: { cite, says, truth } });
const AP: Truth = { does: "P", who: "A" };
const BP: Truth = { does: "P", who: "B" };
const PLAIN = filed("{A} {P}.", AP);

test("the truth type refuses a member no world has", () => {
  const good: TruthRule = { cite, says: ab("{A} zual {P}."), truth: { every: "X", of: "people", but: ["A"], holds: { does: "P", who: "X" } } };
  const bad: Truth[] = [
    // @ts-expect-error a world has no third named person
    { does: "P", who: "C" },
    // @ts-expect-error a person is no act
    { does: "A", who: "A" },
    // @ts-expect-error no such time
    { does: "P", who: "A", when: "yesterday" },
    // @ts-expect-error a time is not left out of a range of people
    { every: "X", of: "people", but: ["T"], holds: AP },
    // @ts-expect-error an act does not range over times
    { any: "Y", of: "times", holds: AP },
    // @ts-expect-error no such named fact
    { fact: "glad", who: "A" },
    // @ts-expect-error a fact without one of its parts
    { fact: "says", who: "A" },
  ];
  assert.equal([good.truth, ...bad].length, 8);
});

test("the row check refuses a gap or a variable one side lacks, a pattern that does not parse, an empty truth and a part of a sentence", () => {
  const markdown = `# Clause\n\n### Who acts\n<a id="who-acts-and-the-action"></a>\n\nFirst. ${cite.quote}\n`;
  const findings = (...rules: FiledRule[]) => truthFindings(rules, parserOutcome(tables), () => markdown).map((line) => line.replace(/^x\.ts x /, ""));
  assert.deepEqual(findings(filed("{A} {P}.", AP), filed(ab("{A} {P}. el {B} {P}."), { all: [BP, { open: AP }] })), []);
  assert.deepEqual(findings(filed(ab("{A} {B} zal {P}."), AP)), [ab("`{A} {B} zal {P}.`: the truth says nothing of {B}")]);
  assert.deepEqual(findings(filed("{A} {P}.", { all: [AP, BP] })), ["`{A} {P}.`: the truth names B, a gap the pattern lacks"]);
  assert.match(findings(filed("{C} {P}.", { does: "P", who: "X" }))[0]!, /\{C\} is no gap/);
  assert.match(findings(filed(ab("zual {P}."), { does: "P", who: "X" }))[0]!, /names X outside/);
  assert.match(findings(filed(ab("{A} {P} zal zal."), AP))[0]!, ab(/`zazozon vowurol zal zal\.` does not parse/));
  assert.match(findings(filed("{A} {P}.", { some: [AP, { not: AP }] }))[0]!, /holds in every world/);
  assert.match(findings({ ...filed("{A} {P}.", AP), rule: { cite: { ...cite, quote: "A period ends the statement" }, says: "{A} {P}.", truth: AP } })[0]!, /whole sentences/);
  assert.match(findings(filed("{A} {P}.", AP), filed("{A} {P}.", AP))[0]!, /a rule for the same pattern/);
});

test("the right answer is a count of the worlds where the statement is true", () => {
  const others: Truth = { every: "X", of: "people", but: ["A", "B"], holds: { not: { does: "P", who: "X" } } };
  const answer = (statement: Truth, question: Truth, seats = FIRST_SEATS) => rightAnswer({ truth: statement, seats: FIRST_SEATS }, { truth: question, seats }).verdict;
  // A closed list shuts the third person out, an open one leaves them open.
  assert.equal(answer({ all: [AP, BP, others] }, AP, { A: 2, P: 0 }), "no");
  assert.equal(answer({ all: [AP, BP] }, AP, { A: 2, P: 0 }), "unknown");
  assert.equal(answer({ oneOf: [AP, BP] }, { all: [AP, BP] }), "no");
  assert.equal(answer({ all: [AP, { not: AP }] }, AP), "clash");
  // The plain time may be the named time or another; *always* covers both.
  const always: Truth = { every: "W", of: "times", holds: { does: "P", who: "A", when: "W" } };
  assert.equal(answer({ does: "P", who: "A", when: "T" }, AP), "unknown");
  assert.equal(answer(always, AP), "yes");
  // A kind may have no member.
  const everyK: Truth = { every: "X", of: "K", holds: { does: "P", who: "X" } };
  assert.equal(answer(everyK, { any: "X", of: "K", holds: { does: "P", who: "X" } }), "unknown");
  assert.equal(answer({ all: [everyK, { isA: "K", who: "B" }] }, BP), "yes");
});

test("the worlds hold what whoever asks takes for granted, unless the statement says otherwise", () => {
  const someK: Truth = { any: "X", of: "K", holds: { does: "P", who: "X" } };
  const granted: Truth = { any: "X", of: "K", holds: { isA: "K", who: "X" } };
  const everyone: Truth = { every: "X", of: "people", holds: { does: "P", who: "X" } };
  const answer = (statement: Truth) => rightAnswer({ truth: statement, seats: FIRST_SEATS }, { truth: someK, seats: FIRST_SEATS, granted }).verdict;
  assert.deepEqual([answer(everyone), answer({ all: [everyone, { not: granted }] }), answer({ not: granted })], ["yes", "no", "no"]);
  assert.equal(answer({ every: "X", of: "people", but: ["A"], holds: { does: "P", who: "X" } }), "unknown");
  assert.equal(answer({ all: [AP, { not: AP }] }), "clash");
  const rule = { cite: { anchor: "clause.md#clause" as const, quote: "" }, says: "{K:z} {P}.", truth: someK };
  const problems = (truth: Truth, says = rule.says) => ruleProblems({ ...rule, says, granted: { cite: rule.cite, truth } }, () => undefined);
  assert.deepEqual([problems(granted), problems(BP), problems({ all: [] })], [[], ["what it takes for granted names B, a gap the pattern lacks"], ["what it takes for granted holds in every world"]]);
  assert.deepEqual(problems(granted, ab("yal {K:z} {P}.")), ["no question is asked of this pattern, so `granted` says nothing"]);
});

test("the right answer counts the ways things may be, an earlier time, amounts, numbers and named facts", () => {
  const answer = (statement: Truth, question: Truth, seats = FIRST_SEATS) => rightAnswer({ truth: statement, seats: FIRST_SEATS }, { truth: question, seats }).verdict;
  // A reason is from its claims together, in any order.
  const reason = (...who: ("A" | "B")[]): Truth => ({ fact: "reason", from: { all: who.map((one) => ({ not: { does: "Q", who: one } })) }, claim: { does: "P", who: "S" } });
  assert.deepEqual([answer(reason("A", "B"), reason("B", "A")), answer(reason("A", "B"), reason("A"))], ["yes", "unknown"]);
  const BQ: Truth = { does: "Q", who: "B" };
  // A condition is claimed in neither part, what is so may be so, and two things that each may be need not be so together.
  const ifBQ: Truth = { if: BQ, then: AP };
  assert.deepEqual([answer(ifBQ, AP), answer({ all: [ifBQ, BQ] }, AP), answer({ all: [AP, BQ] }, ifBQ), answer({ not: ifBQ }, AP)], ["unknown", "yes", "unknown", "unknown"]);
  assert.deepEqual([answer({ may: AP }, AP), answer(AP, { may: AP }), answer({ all: [{ may: AP }, { may: BP }] }, { may: { all: [AP, BP] } })], ["unknown", "yes", "unknown"]);
  // Earlier is no plain time, and *always* covers it, unless the named time is left out of the range.
  const earlier: Truth = { does: "P", who: "A", when: "earlier" };
  assert.deepEqual([answer(earlier, AP), answer({ every: "W", of: "times", holds: { does: "P", who: "A", when: "W" } }, earlier)], ["unknown", "yes"]);
  assert.equal(answer({ every: "W", of: "times", but: ["T"], holds: { not: { does: "P", who: "A", when: "W" } } }, earlier), "unknown");
  // Two people have the same of the scale when neither has more, and who has more than everyone has more than each.
  const more: Truth = { more: "A", than: "B" };
  assert.deepEqual([answer(more, { more: "B", than: "A" }), answer({ every: "X", of: "people", but: ["A"], holds: { more: "A", than: "X" } }, more), answer(more, { more: "A", than: "B", thanWhen: "earlier" })], ["no", "yes", "unknown"]);
  // A number is of the people who do it, the speaker among them.
  const two: Truth = { count: "X", of: "people", is: { exactly: 2 }, holds: { does: "P", who: "X" } };
  assert.deepEqual([answer({ all: [AP, BP] }, two), answer({ all: [AP, BP, two] }, { does: "P", who: "S" }), answer({ all: [AP, BP] }, { ...two, is: { atLeast: 2 } })], ["unknown", "no", "yes"]);
  // What is done to someone is done, and a named fact follows from the same fact alone, whichever gaps name its members.
  assert.deepEqual([answer({ does: "P", who: "A", to: "B" }, AP), answer(AP, { does: "P", who: "A", to: "B" })], ["yes", "unknown"]);
  const says = (who: "A" | "B", claim: Truth): Truth => ({ fact: "says", who, claim });
  assert.deepEqual([answer(says("A", BP), BP), answer(says("A", BP), says("B", AP), { A: 1, B: 0, P: 0 }), answer(says("A", BP), says("A", BQ))], ["unknown", "yes", "unknown"]);
  // To say something is an act, so whoever does one act alone says nothing; a view is none.
  const onlyP: Truth = { all: [AP, { every: "Y", of: "acts", but: ["P"], holds: { not: { does: "Y", who: "A" } } }] };
  assert.deepEqual([answer(onlyP, says("A", BP)), answer(says("A", BP), onlyP), answer(onlyP, { fact: "holds", who: "A", claim: BP })], ["no", "no", "unknown"]);
  assert.ok(Object.values(FACTS).every((fact) => fact.says && fact.of.length));
});

test("a gap may give its word another role and ending", () => {
  assert.equal(fillPattern("{K:z} {P}. {K:z:r} {Q} bl{A:}. gugalax{K:}.", FIRST_SEATS), ab("zebayol vowurol. zebayor vozuyel blazozon. gugalaxebayol."));
});

test("each line a row's solve gives has a rule or a reason, and a row says which line where it gives several", () => {
  const table = (row: number) => ({ row, title: "", keys: "", anchors: "", program: "" });
  const rule = (says: string, line?: number): TruthRule => ({ ...PLAIN.rule, says, ...(line === undefined ? {} : { line }) });
  const file = (row: object): GrammarFile => ({ file: "x.ts", constructions: [{ id: "x", ...row }] }) as unknown as GrammarFile;
  const one = { fn: "f", table: table(1) };
  assert.deepEqual(lineFindings([file({ solve: one })]), ["x.ts x: row 1 of the table has neither a truth rule nor a reason it has none (`truth`, `noTruth`)"]);
  const every = { file: "x.ts", everyProgram: [{ id: "p", rule: { kind: "clash" }, table: table(9) }] } as unknown as GrammarFile;
  assert.match(lineFindings([every])[0]!, /^x\.ts p \(clash\): row 9 of the table has neither/);
  assert.deepEqual(lineFindings([file({ solve: one, truth: [rule("a")] }), file({ solve: one, noTruth: [{ why: "w" }] }), file({ truth: [rule("a")] })]), []);
  const two = [one, { fn: "f", table: table(2) }];
  assert.deepEqual(lineFindings([file({ solve: two, truth: [rule("a", 1)], noTruth: [{ why: "w", line: 2 }] })]), []);
  const wrong = lineFindings([file({ solve: two, truth: [rule("a"), rule("b", 3), rule("c", 1)], noTruth: [{ why: "w", line: 1 }] })]);
  assert.match(wrong.join("\n"), /`a`: the row gives 2 rows .*\n.*`b`: the row does not give row 3 .*\n.*row 1 of the table has a truth rule and a reason.*\n.*row 2 of the table has neither/);
  assert.match(lineFindings([file({ noTruth: [{ why: "w" }] })])[0]!, /no `solve`/);
});

test("a question asks of the members the statement names, and of one of each it does not", () => {
  const asked = (question: string, statement: string) => questionSeats(question, statement).map((seats) => fillPattern(question, seats));
  assert.deepEqual(asked("{A} {P}.", "{A} {P}."), [ab("zazozon vowurol."), ab("zazozon vozuyel."), ab("zalazun vowurol."), ab("zalazun vozuyel.")]);
  assert.deepEqual(asked(ab("{A} {B} zal {P}."), "{A} {K}."), [ab("zazozon zalazun zal vowurol."), ab("zalazun zazozon zal vowurol."), ab("zalazun zahelan zal vowurol.")]);
  assert.deepEqual(asked(ab("zual {K} {P}."), ab("zual {P}.")), [ab("zual gebayol vowurol."), ab("zual gebayol vozuyel.")]);
  // A text of two sentences is said, never asked.
  assert.deepEqual(casesOf(PLAIN, [filed(ab("{A} {P}. el {B} {P}."), BP)]), []);
});

test("a question asks what its rule says it asks, where that is not all the sentence claims", () => {
  const surprise: Truth = { fact: "unexpected", claim: AP };
  const rule = (asks?: Truth): FiledRule => ({ ...PLAIN, rule: { cite, says: ab("{A} {P} themem."), truth: { all: [AP, surprise] }, ...(asks ? { asks: { cite, truth: asks } } : {}) } });
  assert.deepEqual([rule(), rule(AP)].map((question) => casesOf(PLAIN, [question])[0]!.right.verdict), ["unknown", "yes"]);
  const problems = (asks: Truth) => ruleProblems(rule(asks).rule, () => undefined);
  assert.deepEqual([problems(AP), problems(BP), problems({ all: [] })], [[], ["what it asks names B, a gap the pattern lacks"], ["what it asks holds in every world"]]);
  assert.deepEqual(ruleProblems({ ...rule(AP).rule, says: ab("yal {A} {P}.") }, () => undefined), ["no question is asked of this pattern, so `asks` says nothing"]);
});

test("no answer is a gap when a part is reported left out, and a difference when none is", () => {
  assert.equal(compare("yes", { verdict: "unknown", left: ["joinSeries:everythingBut: noRow"] }), "gap");
  assert.equal(compare("yes", { verdict: "unknown", left: [] }), "differs");
  assert.equal(compare("unknown", { verdict: "unknown", left: [] }), "agrees");
  // A wrong yes stays wrong when a part is reported.
  assert.equal(compare("no", { verdict: "yes", left: ["joinSeries:everythingBut: noRow"] }), "differs");
});

test("the solver agrees with a true rule, and a rule wrong on purpose is printed", async () => {
  const ask = askSolver(tables);
  assert.deepEqual(await checkCases(casesOf(filed(ab("{A} {P} vul."), { not: AP }), [PLAIN]), ask), { asked: 4, differences: [], gaps: [] });
  const wrong = await checkCases(casesOf(filed(ab("{A} {P} vul."), AP), [PLAIN]), ask);
  assert.deepEqual(wrong.differences.map(foundText), [
    [
      ab("zazozon vowurol vul. ? zazozon vowurol."),
      "  the solver: no; the count: yes",
      ab("  a world of the statement: zazozon vowurol", "zazozon vowurol"),
      ab("  rules: `{A} {P} vul.` (x), `{A} {P}.` (x)"),
    ].join("\n"),
  ]);
  assert.deepEqual(wrong.gaps, []);
});

test("the speaker is none of the people a pattern names, and a compound's kind is stated", async () => {
  const ask = askSolver(tables);
  assert.equal((await ask(ab("zazozon zal vowurol."), ab("zuwen vowurol."))).verdict, "no");
  assert.equal((await ask(ab("zazozon vowurol."), ab("zuwen vowurol."))).verdict, "unknown");
  assert.equal((await ask(ab("zazozon gragexebayol."), ab("zazozon gebayol."))).verdict, "yes");
});

test("the checker is built from nothing of the solver but its two calls", () => {
  const read = (path: string) => readFileSync(join(REPO_ROOT, path), "utf8");
  const reach = (entries: string[]) => [...scanGraph(entries, (path) => scanImports(read(path)), (path) => existsSync(join(REPO_ROOT, path))).keys()];
  const solver = (path: string) => /^src\/interpret\/(?:translate|solve)/.test(path);
  const files = readdirSync(join(REPO_ROOT, "src/truth-check")).filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts")).map((name) => `src/truth-check/${name}`);
  const checker = files.filter((path) => path !== "src/truth-check/ask.ts");
  assert.ok(checker.length >= 5, checker.join(", "));
  assert.deepEqual(reach(checker).filter(solver), []);
  // The calls' own file imports what follows and what clashes, and no other file of the check imports it.
  const named = [...read("src/truth-check/ask.ts").matchAll(/^import (.*) from "(.*)";$/gm)].filter((m) => solver(`src/interpret/${m[2]!.split("/").pop()!}`));
  assert.deepEqual(named.map((m) => m[1]), ["{ clashes }", "{ follows }"]);
  // Type imports too, which the graph leaves out.
  for (const path of checker) assert.doesNotMatch(read(path), /from "\.\.\/interpret\/(?:translate|solve)|from "\.\/ask/, path);
});
