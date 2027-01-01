// What the truth check asks without `--full` (docs/meta/truth-check.md#truth-run): one definite question of each rule after each
// other, and after a pair only what neither of its rules shows alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { GRAMMAR_SOURCES } from "../grammar/index.js";
import { casesOf } from "./compare.js";
import { everydayCases, everydayPairs, everydayQuestions, SAMPLED } from "./everyday.js";
import { pairsOf, rowsInTextOrder } from "./pairs.js";
import { truthRules } from "./rules.js";
import { ab } from "../ageben-marks.js";

const RULES = truthRules(GRAMMAR_SOURCES);
const rule = (says: string) => RULES.find((one) => one.rule.says === says)!;
const pairs = (...says: string[]) => pairsOf(says.map(rule), rowsInTextOrder(GRAMMAR_SOURCES));
const none = () => 1;

/** The right answers of the questions asked every day after the pair of these rules that says the sentence. */
const answers = (said: string, ...says: string[]) => everydayQuestions(pairs(...says).sentences.find((pair) => pair.said === said)!, none).map(({ right }) => right.join());

test("of a rule's questions after another, one with an answer of its own is asked, and a sample of the rest", () => {
  const cases = [rule("{A} {P}."), rule(ab("{A} {B} zal {P}."))].flatMap((statement) => casesOf(statement, [rule("{A} {P}.")]));
  const asked = everydayCases(cases, none);
  assert.deepEqual(asked.map(({ statement, right }) => [statement.rule.says, right.verdict === "unknown"]), [["{A} {P}.", false], [ab("{A} {B} zal {P}."), false]]);
  const sampled = everydayCases(cases, () => SAMPLED).filter(({ right }) => right.verdict === "unknown");
  assert.deepEqual(sampled, cases.filter(({ first, right }) => first && right.verdict === "unknown"));
});

test("one rule inside another is asked one yes and one no, and a sentence that contradicts itself one question", () => {
  // All three walk, and nobody else.
  assert.deepEqual(answers(ab("zazozon zalazun zam zahelan zal vowurol."), ab("{A} {B} zal {P}."), ab("{A} {B} zam {P}.")), ["yes", "no"]);
  assert.deepEqual(answers(ab("zazozon vowurol. zazozon vowurol vul."), "{A} {P}.", ab("{A} {P} vul.")), ["clash"]);
});

test("two sentences are asked only what neither says alone", () => {
  // Nobody of the kind walks, and one person is all of the kind.
  assert.deepEqual(answers(ab("zul gebayol vowurol. zazozon godozexebayol."), ab("zul {K} {P}."), "{A} godozex{K:}."), ["no"]);
  const plain = pairs("{A} {P}.", ab("{A} {P} hual."));
  assert.ok(everydayPairs(plain, none).sentences.every(({ builds }) => builds.some(({ how }) => how === "inside")));
});
