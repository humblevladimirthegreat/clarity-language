import assert from "node:assert/strict";
import { test } from "node:test";

import { Alternative, getLookaheadPaths, type IProduction, serializeProduction, type TokenType } from "chevrotain";

import { sentenceGrammar } from "../sentence-parser.js";
import { buildCallers, firstSet } from "./all-star-lookahead.js";
import { buildATNKey, createATN } from "./atn.js";
import { alternationFirstTokens, type OptionalKind, optionalFirstTokens, ReachableTokens, ruleSites } from "./fast-first.js";

const rules = Object.values(sentenceGrammar());

function names(alts: (TokenType | undefined)[][]): string {
  return alts.map((alt) => alt.map((t) => t?.name ?? "(end)").join(",")).join(" | ");
}

/** Each optional production in the sentence grammar, as (rule, kind, occurrence), with its body and what follows it. */
const sites = rules.flatMap((rule) =>
  [...ruleSites(rule).optionals].map(([key, { inside, after }]) => {
    const [, kind, occurrence] = /^([A-Za-z]+?)(\d+)$/.exec(key)!;
    return { rule, kind: kind as OptionalKind, occurrence: Number(occurrence), alternatives: [inside, after] };
  }),
);

/**
 * Chevrotain's lookahead at a decision, as names, computed once for each distinct list of alternatives and shared by
 * both comparisons. `getLookaheadPaths` reads an optional production as two alternatives (its body, then the rest of
 * the rule) and an OR as its own, and gives either to one function of the alternatives alone; the grammar's 2,000-odd
 * optional decisions have about 500 distinct lists, and computing them is nearly all of this file's time.
 */
const chevrotainNames = new Map<string, string>();
function expectedNames(alternatives: IProduction[][], options: Parameters<typeof getLookaheadPaths>[0]): string {
  const key = JSON.stringify(alternatives.map((definition) => serializeProduction(new Alternative({ definition }))));
  let known = chevrotainNames.get(key);
  if (known === undefined) {
    known = names(getLookaheadPaths(options).map((alt) => alt.map((path) => path[0])));
    chevrotainNames.set(key, known);
  }
  return known;
}

test("optional first tokens match chevrotain's getLookaheadPaths for every decision", () => {
  assert.ok(sites.length > 1000, `only ${sites.length} optional productions found`);
  const wrong: string[] = [];
  for (const { rule, kind, occurrence, alternatives } of sites) {
    const expected = expectedNames(alternatives, { maxLookahead: 1, occurrence, prodType: kind, rule });
    const actual = names(optionalFirstTokens(rule, occurrence, kind));
    if (actual !== expected) wrong.push(`${rule.name} ${kind}${occurrence}\n  chevrotain: ${expected}\n  memoized:   ${actual}`);
  }
  assert.deepEqual(wrong.slice(0, 5), [], `${wrong.length} decisions differ`);
});

test("alternation first tokens match chevrotain's getLookaheadPaths for every OR", () => {
  const wrong: string[] = [];
  let checked = 0;
  for (const rule of rules) {
    for (const [occurrence, alternatives] of ruleSites(rule).alternations) {
      const expected = expectedNames(
        alternatives.map((alt) => alt.definition),
        { maxLookahead: 1, occurrence, prodType: "Alternation", rule },
      );
      const actual = names(alternationFirstTokens(rule, occurrence));
      if (actual !== expected) wrong.push(`${rule.name} Alternation${occurrence}\n  chevrotain: ${expected}\n  memoized:   ${actual}`);
      checked++;
    }
  }
  assert.ok(checked > 100, `only ${checked} alternations found`);
  assert.deepEqual(wrong.slice(0, 5), [], `${wrong.length} alternations differ`);
});

test("reachable tokens match the strategy's firstSet for every optional decision", () => {
  const atn = createATN(rules);
  const callers = buildCallers(atn);
  const reachable = new ReachableTokens(callers);
  const sorted = (s: Set<number>) => [...s].sort((a, b) => a - b);
  let checked = 0;
  for (const { rule, kind, occurrence } of sites) {
    const state = atn.decisionMap[buildATNKey(rule, kind, occurrence)]!;
    for (const transition of state.transitions) {
      const where = `${rule.name} ${kind}${occurrence}`;
      assert.deepEqual(sorted(reachable.from(transition.target, false)), sorted(firstSet(transition.target)), where);
      assert.deepEqual(sorted(reachable.from(transition.target, true)), sorted(firstSet(transition.target, callers)), where);
      checked++;
    }
  }
  assert.ok(checked > 1000);
});

test("every ATN state has its own number, its place in the list", () => {
  const atn = createATN(rules);
  const numbers = atn.states.map((state) => state.stateNumber);
  assert.equal(new Set(numbers).size, atn.states.length);
  assert.ok(numbers.every((n, i) => n === i));
});
