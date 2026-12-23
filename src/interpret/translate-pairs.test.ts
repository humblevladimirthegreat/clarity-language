import { test } from "node:test";
import assert from "node:assert/strict";
import { pairRule, sayOutcomeRules, type PairFrame } from "./translate-pairs.js";
import { rowRules } from "./translate-rows.js";

const ref = (r: string, seam = false): PairFrame => ({ ref: r as PairFrame["ref"], seam });

test("the pairs among the holder, MAY, the say words and the hinges, and the residue pairs, by their rows", () => {
  const cases: [PairFrame, PairFrame, string][] = [
    [ref("holder"), ref("say"), "composes"],
    [ref("holder"), ref("hinge.if"), "composes"],
    [ref("holder"), ref("hinge.because"), "composes"],
    [ref("holder"), ref("stance.may"), "rules"],
    [ref("holder"), ref("stance.may", true), "rules"],
    [ref("stance.may"), ref("holder"), "noRow"],
    [ref("holder"), ref("holder"), "noRow"],
    [ref("stance.may"), ref("say"), "composes"],
    [ref("say"), ref("stance.may"), "data"],
    [ref("stance.may"), ref("hinge.if"), "composes"],
    [ref("hinge.if"), ref("stance.may"), "rules"],
    [ref("hinge.only-if"), ref("stance.may"), "rules"],
    [ref("hinge.iff"), ref("stance.may"), "rules"],
    [ref("stance.may"), ref("hinge.because"), "rules"],
    [ref("hinge.because"), ref("stance.may"), "composes"],
    [ref("say"), ref("hinge.if"), "data"],
    [ref("say"), ref("hinge.because"), "data"],
    [ref("say"), ref("hinge.although"), "data"],
    [ref("hinge.although"), ref("say"), "noRow"],
    [ref("hinge.if"), ref("say"), "rules"],
    [ref("hinge.iff"), ref("say"), "rules"],
    [ref("hinge.because"), ref("say"), "noRow"],
    [ref("hinge.only-if"), ref("hinge.because"), "rules"],
    [ref("hinge.if"), ref("hinge.because"), "noRow"],
    [ref("hinge.because"), ref("hinge.only-if"), "noRow"],
    [ref("stance.may", true), ref("hinge.if"), "noRow"],
    [ref("stance.may", true), ref("hinge.because"), "noRow"],
    [ref("contrary"), ref("stance.may"), "composes"],
    [ref("stance.may"), ref("contrary"), "composes"],
    [ref("contrary"), ref("force"), "composes"],
    [ref("contrary"), ref("stance.channel"), "composes"],
    [ref("contrary"), ref("intention"), "composes"],
    [ref("attitude"), ref("contrary"), "composes"],
    [ref("contrary"), ref("sake"), "composes"],
    [ref("contrary"), ref("mirative"), "composes"],
    [ref("contrary"), ref("holder"), "noRow"],
    [ref("mirative"), ref("force"), "composes"],
    [ref("mirative"), ref("stance.channel"), "composes"],
    [ref("mirative"), ref("attitude"), "composes"],
    [ref("sake"), ref("mirative"), "composes"],
    [ref("mirative"), ref("stance.may"), "noRow"],
    [ref("attitude"), ref("sake"), "data"],
    [ref("residue"), ref("holder"), "noRow"],
  ];
  const name = ([o, u]: [PairFrame, PairFrame, string]) => `${o.ref}${o.seam ? " (seam)" : ""} over ${u.ref}`;
  assert.deepEqual(
    cases.map((c) => `${name(c)}: ${pairRule(c[0], c[1])}`),
    cases.map((c) => `${name(c)}: ${c[2]}`),
  );
});

test("a hinge over a say word: the pair's texts are rows 5 to 7's rules less the conditional term, the say term taken off the outcome's slot", () => {
  const rows: [string, number][] = [["hinge.if", 5], ["hinge.only-if", 6], ["hinge.iff", 7]];
  for (const [hinge, row] of rows) {
    // The row's rules that have a premise, each without its first literal, the conditional term.
    const plain = rowRules(row).filter((r) => r.body.length > 1).map((r) => ({ ...r, body: r.body.slice(1) }));
    assert.deepEqual(sayOutcomeRules(ref(hinge), ref("say")), plain, hinge);
  }
  // *because* over a say word has no row, and a pair with no exception has no rules.
  assert.equal(sayOutcomeRules(ref("hinge.because"), ref("say")), undefined);
  assert.equal(sayOutcomeRules(ref("hinge.although"), ref("say")), undefined);
});
