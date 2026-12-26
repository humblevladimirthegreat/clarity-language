// What the truth check asks without `--full` (docs/meta/solver.md#truth-run): the questions with an answer of their own, the
// first way of filling each pattern, and the pairs whose faults show in neither rule alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { GRAMMAR_SOURCES } from "../grammar/index.js";
import { casesOf } from "./compare.js";
import { isEverydayCase, isEverydayPair, SAMPLED } from "./everyday.js";
import { pairsOf, rowsInTextOrder } from "./pairs.js";
import { truthRules } from "./rules.js";

const RULES = truthRules(GRAMMAR_SOURCES);
const rule = (says: string) => RULES.find((one) => one.rule.says === says)!;
const pairs = (...says: string[]) => pairsOf(says.map(rule), rowsInTextOrder(GRAMMAR_SOURCES));
/** The pairs asked every day when no draw takes one. */
const undrawn = (...says: string[]) => pairs(...says).sentences.filter((pair) => isEverydayPair(pair, () => 1)).map(({ said }) => said);

test("of a rule's questions, those with an answer of their own are asked, and the first way of filling the rest", () => {
  const cases = casesOf(rule("{A} {P}."), [rule("{A} {P}.")]);
  const left = cases.filter((one) => !isEverydayCase(one));
  assert.ok(left.length > 0);
  assert.ok(left.every(({ first, right }) => !first && right.verdict === "unknown"));
  assert.equal(cases.filter(({ first }) => first).length, 1);
});

test("a pair of one rule inside the other is always asked, and a plain pair of sentences only when drawn", () => {
  const all = pairs("{A} {P}.", "{A} {B} zal {P}.");
  const asked = undrawn("{A} {P}.", "{A} {B} zal {P}.");
  const inside = all.sentences.filter(({ builds }) => builds.some(({ how }) => how === "inside")).map(({ said }) => said);
  assert.ok(inside.every((said) => asked.includes(said)));
  assert.ok(asked.length < all.sentences.length);
  assert.ok(all.sentences.every((pair) => isEverydayPair(pair, () => SAMPLED)));
});

test("two sentences that together give an answer neither gives alone are always asked", () => {
  assert.ok(undrawn("{A} {P}.", "{A} {P} vul.").includes("zazozon vowurol. zazozon vowurol vul."), "a contradiction");
  // Nobody of the kind walks, and one person is all of the kind.
  assert.ok(undrawn("zul {K} {P}.", "{A} godozex{K:}.").includes("zul gebayol vowurol. zazozon godozexebayol."), "what follows from the two");
});
