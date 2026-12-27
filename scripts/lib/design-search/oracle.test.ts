/**
 * Tests for the oracle. The closed-form retie leaves this file as it is (`FORMS_SOURCE_SKIP`), since it holds sentences
 * on both sides of a trade: `written` gives each as the tree spells it, so a trade committed to the tree changes no test.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { drillContext } from "../../../src/forms/drill.js";
import { memberText } from "../../../src/forms/set-jobs.js";
import { twoWayCompounds, written, type JobTrade } from "../../../src/forms/test-spelling.js";
import { onEnding } from "../../../src/forms/word-endings.js";
import { ENDING } from "../../../src/grammar/jobs.generated.js";
import { recordUnder } from "../../engine-diff.js";
import { treeDesign } from "./cost.js";
import { failures, judgeCandidate, oracleLines, verdictOf, type Judged, type OracleReport } from "./oracle.js";

/** `concrete` and `named` of the word endings trade places: as `written` takes it, by its jobs, and as a candidate. */
const TRADE: JobTrade = ["parser.WORD_ENDING_CONSTRUCTIONS", "concrete", "named"];
const [CONCRETE, NAMED] = [onEnding("", ENDING.concrete), onEnding("", ENDING.named)];
const endings = { name: "trade concrete and named", trade: { "parser.WORD_ENDING_CONSTRUCTIONS": { concrete: NAMED, named: CONCRETE } } };
const [STATEMENT, QUESTION] = [memberText("closed.turn", "statement"), memberText("closed.turn", "question")];

const claim = written("zazozon vowurol.");
const examples = [`${STATEMENT} ${claim}`, claim, `${QUESTION} ${claim}`];
const ctx = drillContext(examples.map((text, i) => ({ kind: "doc" as const, text, page: "p.md", line: i + 1 })));
const verdicts = { "closed.turn": { verdict: "row-driven" } };

describe("the oracle", () => {
  it("builds and judges a cell swap in one process: every respelled sentence reads as its record did", async () => {
    const swap = { name: "swap the statement and question words", trade: { "closed.turn": { statement: QUESTION, question: STATEMENT } } };
    const report = await judgeCandidate(swap, ctx, { kinds: ["parse", "read", "realize"], examples, realize: examples.slice(0, 1) }, recordUnder, { verdicts });
    assert.deepEqual(failures(report), []);
    assert.ok(report.judged.some((j) => j.source === "parse" && j.text === `${STATEMENT} ${claim}` && j.respelled === `${QUESTION} ${claim}` && j.verdict === "same"));
    assert.equal(oracleLines(report).at(-1), "oracle: swap the statement and question words passes");
  });

  it("sweeps a swap of two polar words through the witnesses of the families naming their set", async () => {
    const [yes, no] = [memberText("closed.polar", "yes"), memberText("closed.polar", "no")];
    const polar = [`${yes}.`, `${no}.`];
    const polarCtx = drillContext(polar.map((text, i) => ({ kind: "doc" as const, text, page: "p.md", line: i + 1 })));
    const swap = { name: "swap yes and no", trade: { "closed.polar": { yes: no, no: yes } } };
    const report = await judgeCandidate(swap, polarCtx, { kinds: ["parse"], examples: polar, realize: [] }, recordUnder, { verdicts: { "closed.polar": { verdict: "row-driven" } }, design: treeDesign(), budget: 3 });
    assert.deepEqual(failures(report).map((j) => `${j.source}: ${j.text}: ${j.expected} / ${j.got}`), []);
    assert.ok(report.sweep && report.sweep.ran > 0, "the sweep judged the swap in the rows' witnesses");
  });

  it("judges a trade of word endings the same where a gloss label is spelled as a traded hook (`on.it`)", async () => {
    const hooks = ["zazozon vehohel on blehohel. zalazun vehohel aer."].map((text) => written(text));
    const hooksCtx = drillContext(hooks.map((text, i) => ({ kind: "doc" as const, text, page: "p.md", line: i + 1 })));
    const report = await judgeCandidate(endings, hooksCtx, { kinds: ["parse", "realize"], examples: hooks, realize: hooks }, recordUnder);
    assert.deepEqual(failures(report).map((j) => `${j.source}: ${j.expected} / ${j.got}`), []);
    assert.ok(report.judged.some((j) => j.source === "parse" && j.respelled.includes(` ${written("ol", TRADE)} `) && j.expected.endsWith("on.it")));
  });

  it("judges a trade of word endings the same where a holder's host keeps its own ending inside the word", async () => {
    // The channel's three grades, a resumed holder, a holder on a category, a MAY host, and a tag in the holder slot, which no word takes.
    const holders = [
      "zazozon thebalazozon blogoron thagom vezuyol.",
      "zalazun theyomazozon vudurul.",
      "zazozon vowurol. zalazun thebarazozor vudurul.",
      "zalazun theyomeyel vudurul.",
      "zalazun thomalazozon vudurul.",
      "zalazun theyomwar vudurul.",
    ].map((text) => written(text));
    const holdersCtx = drillContext(holders.map((text, i) => ({ kind: "doc" as const, text, page: "p.md", line: i + 1 })));
    const report = await judgeCandidate(endings, holdersCtx, { kinds: ["parse", "read", "solve", "realize"], examples: holders, realize: holders.slice(0, -1) }, recordUnder);
    assert.deepEqual(failures(report).map((j) => `${j.source}: ${j.text}: ${j.expected} / ${j.got}`), []);
    const parse = report.judged.filter((j) => j.source === "parse");
    assert.ok(parse.some((j) => j.respelled.includes(written("thebanazozol", TRADE)) && j.expected.startsWith("accept")));
    assert.ok(parse.some((j) => j.text.includes("theyomwar") && j.expected.includes("holderSeamW")));
  });

  // The respeller moves each of these words by a rule of its own, which the candidate's tables must move by too: a kind
  // of word that gets such a rule gets a sentence here.
  it("judges a trade of word endings the same on each kind of word the respeller moves by its own rule, and names the stems that then split two ways", async () => {
    const respellings = ([
      ["zazozon vanalayebel.", "zazozol vananayeben."], // a name and a dictionary compound
      ["zazozon dezahol vowurolul.", "zazozol dezahon vowuronun."], // a hook compound
      ["zalazun guoxowurolul.", "zalazul guoxowuronun."], // a hook prefix on one
      ["zalazun theyomazozon vudurul.", "zalazul theyomazozol vudurun."], // a holder
      ["zexual blohahal vezuvel.", "zexuan blohahan vezuven."], // a hooked join
    ] as const).map(([before, after]) => [written(before), written(after, TRADE)] as const);
    const texts = respellings.map(([text]) => text);
    const treeCtx = drillContext(texts.map((text, i) => ({ kind: "doc" as const, text, page: "p.md", line: i + 1 })));
    // The dictionary's own stems that split are `ahuloraho` and `urolonona` until the tree makes this trade, then none: one more row splits on either tree.
    const twoWay = twoWayCompounds(CONCRETE, NAMED);
    const added = twoWay.find(({ stem }) => treeCtx.compounds.every((row) => row.stem !== stem))!;
    const compounds = [...treeCtx.compounds, { ...added, concrete: "two-way", abstract: "", mnemonic: "", core: "" }];
    const kindsCtx = { ...treeCtx, compounds };
    const report = await judgeCandidate(endings, kindsCtx, { kinds: ["parse", "read", "solve", "realize"], examples: texts, realize: texts }, recordUnder);
    assert.deepEqual(failures(report).map((j) => `${j.source}: ${j.text}: ${j.expected} / ${j.got}`), []);
    const parsed = report.judged.filter((j) => j.source === "parse" && j.expected.startsWith("accept"));
    assert.deepEqual(respellings.map(([text]) => [text, parsed.find((j) => j.text === text)?.respelled]), respellings.map((pair) => [...pair]));
    assert.deepEqual(report.splits.map(({ from, to }) => [from, to]), compounds.filter((row) => twoWay.some(({ stem }) => stem === row.stem)).map(({ stem, left, right }) => [stem, `${left}${NAMED}${right}`]));
  });

  it("gives a parse its verdict: gained, lost, changed or same", () => {
    assert.equal(verdictOf("parse", "reject a", "accept b"), "gained");
    assert.equal(verdictOf("sub", "accept a", "reject b"), "lost");
    assert.equal(verdictOf("sweep", "accept a", "accept b"), "changed");
    assert.equal(verdictOf("read", "a", "error b"), "changed");
    assert.equal(verdictOf("solve", "a", "a"), "same");
  });

  it("counts each verdict, shows five examples of each failure, and reports a declared change apart", () => {
    const line = (verdict: Judged["verdict"], i: number, declared = false): Judged => ({ source: "parse", text: `t${i}`, respelled: `t${i}`, verdict, expected: "accept a", got: "reject b", declared });
    const report: OracleReport = { candidate: "c", skipped: 2, splits: [{ from: "s", to: "u", splits: ["v + l + w"] }], judged: [...[0, 1, 2, 3, 4, 5].map((i) => line("lost", i)), line("changed", 6, true), line("same", 7)] };
    const lines = oracleLines(report);
    assert.equal(lines[0], "oracle: c: same 1, changed 1, lost 6, gained 0; 2 skipped (a word the base parser rejects)");
    assert.deepEqual(lines.slice(1, 4), ["1 stem splits two ways (s as u):", "  s as u also splits as v + l + w", "lost (6, the first 5):"]);
    assert.equal(lines.filter((l) => l.startsWith("  parse: t")).length, 6, "five lost lines and the declared one");
    assert.ok(lines.includes("declared (1, apart from the failures):"));
    assert.equal(lines.at(-1), "oracle: c fails: 6 undeclared");
  });
});
