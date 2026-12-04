import { test } from "node:test";
import assert from "node:assert/strict";
import { pairRule, type PairFrame } from "./translate-pairs.js";

const ref = (r: string, seam = false): PairFrame => ({ ref: r as PairFrame["ref"], seam });

test("the pairs among the holder, MAY, the say words and the hinges, by the rows", () => {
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
    [ref("hinge.if"), ref("say"), "rules"],
    [ref("hinge.iff"), ref("say"), "rules"],
    [ref("hinge.because"), ref("say"), "noRow"],
    [ref("hinge.only-if"), ref("hinge.because"), "rules"],
    [ref("hinge.if"), ref("hinge.because"), "noRow"],
    [ref("hinge.because"), ref("hinge.only-if"), "noRow"],
    [ref("stance.may", true), ref("hinge.if"), "noRow"],
    [ref("stance.may", true), ref("hinge.because"), "noRow"],
  ];
  for (const [o, u, want] of cases) assert.equal(pairRule(o, u), want, `${o.ref}${o.seam ? " (seam)" : ""} over ${u.ref}`);
});

test("the residue pairs, by the residue rows", () => {
  const cases: [PairFrame, PairFrame, string][] = [
    [ref("contrary"), ref("stance.may"), "composes"],
    [ref("stance.may"), ref("contrary"), "composes"],
    [ref("contrary"), ref("force"), "noRow"],
    [ref("contrary"), ref("stance.channel"), "noRow"],
    [ref("contrary"), ref("mirative"), "noRow"],
    [ref("mirative"), ref("force"), "noRow"],
    [ref("mirative"), ref("stance.may"), "noRow"],
    [ref("attitude"), ref("sake"), "noRow"],
    [ref("residue"), ref("holder"), "noRow"],
  ];
  for (const [o, u, want] of cases) assert.equal(pairRule(o, u), want, `${o.ref} over ${u.ref}`);
});
