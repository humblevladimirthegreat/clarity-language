// A number body's fields against real stems (bodyMatches, number-body.ts). Each stem is the body of a
// `numeric.reserved.*` reject (src/grammar/numeric-prefixes.ts), read off its free twin `g…l`, which the word
// grammar parses with the same stem.

import assert from "node:assert/strict";
import { it } from "node:test";

import type { NumberBody } from "../grammar/types.js";
import { bodyDigitValue, bodyExponents, bodyMatches, bodyStem } from "./number-body.js";
import type { LexWord } from "../parse/types.js";
import { defaultFormInventory } from "./inventory.js";
import { parseWord } from "./word.js";

/** The free number word whose body is `body` (`rawuba` is `grawubal`). */
function twin(body: string): LexWord {
  return parseWord(`g${body}l`) as LexWord;
}

it("bodyExponents and bodyDigitValue read a group's exponent, a tail's, and the digits before or after one", () => {
  const read = (spoken: string) => {
    const stem = bodyStem(twin(spoken))!;
    return [spoken, bodyExponents(stem), bodyDigitValue(stem)];
  };
  assert.deepEqual(["rowageyage", "ruwubamo", "rawubayamo", "robawu", "robadowa", "rawamo"].map(read), [
    ["rowageyage", [{ sign: "+", digits: "3" }], 3],
    ["ruwubamo", [{ sign: "-", digits: "10" }], undefined],
    ["rawubayamo", [{ sign: "-", digits: "1" }], 0],
    ["robawu", [], 1],
    ["robadowa", [], 12],
    ["rawamo", [{ sign: "+", digits: "0" }], undefined],
  ]);
});

it("bodyMatches reads NumberBody.exponent and .digit", () => {
  const rows: [NumberBody, string, boolean][] = [
    [{ exponent: {} }, "rowage", true], // rankExponent: #e3
    [{ exponent: {} }, "robawu", false], // its accepted twin #1e-: a bare wu has no digits
    // sign: wa is +, wu is -
    [{ exponent: { sign: "+" } }, "rawamo", true], // onesBand: +e0
    [{ exponent: { sign: "+" } }, "rawumo", false], // onesBand: +e-0
    // value: the exponent's digits, without the sign, after a tail and in a group
    [{ exponent: { value: { min: 3 } } }, "ruwuza", true], // quasiMany: -e-5
    [{ exponent: { value: { min: 2 } } }, "rawubayamo", false], // zeroExponent: +0e-1
    [{ exponent: { value: { min: 2 } } }, "rawudoyamo", true], // zeroExponent: +0e-2
    [{ exponent: { sign: "-", value: { max: 0 } } }, "rawuba", false], // onesBand: +e-1
    // digits: how many exponent digit syllables
    [{ exponent: { digits: { min: 2 } } }, "ruwubamo", true], // quasiMany: -e-10
    [{ exponent: { digits: { min: 2 } } }, "ruwuge", false], // quasiMany: -e-3
    // digit: the digits after an exponent, or those a tail folds in
    [{ digit: { min: 1 } }, "rowageyage", true], // rankExponent: #3e3
    [{ digit: { min: 1 } }, "rawudoyamo", false], // zeroExponent: +0e-2
    [{ digit: { max: 0 } }, "ramowa", true], // zeroExponent: +0e
    [{ digit: { min: 1 } }, "ramowa", false],
    [{ digit: { min: 3, max: 3 } }, "ragewa", true], // a comic body: +3e
    // digit fails on a body with no digits, a point or a percent, as value does
    [{ digit: { min: 0 } }, "rawuba", false], // onesBand: +e-1
    [{ digit: { min: 1 } }, "rawamoyage", true], // scaleAssert: +3e0
    [{ digit: { min: 1 } }, "rawamoyabayeza", false], // +1.5e0, a numeric prefix's body
    [{ digit: { min: 1 } }, "rawamoyageyo", false], // +3e0%, a numeric prefix's body
  ];
  assert.deepEqual(
    rows.map(([body, spoken]) => bodyMatches(body, twin(spoken), defaultFormInventory())),
    rows.map((row) => row[2]),
  );
});

it("bodyMatches reads groups, decimal, percent and percentPoints as had, on a number and on a numeric prefix's body", () => {
  const rows: [NumberBody, string, boolean][] = [
    [{ decimal: true }, "grabayebal", true], // +1.1
    [{ decimal: true }, "grabal", false],
    [{ percent: true }, "grageyol", true], // +3%
    [{ percent: true }, "grageyul", false], // +3%*: points are no percent
    [{ percentPoints: true }, "grageyul", true],
    [{ groups: true }, "gragethemomomol", true], // +3,000
    [{ groups: true }, "gragel", false],
    // `percentGroups` counts the groups with `yo` or `yu`: +3%,000% has two, +3,000% one, +3,000 none.
    [{ percentGroups: { min: 2 } }, "grageyothemomomoyol", true],
    [{ percentGroups: { min: 2 } }, "grageyuthemomomoyol", true],
    [{ percentGroups: { min: 2 } }, "gragethemomomoyol", false],
    [{ percentGroups: { max: 0 } }, "gragethemomomol", true],
    [{ percentGroups: { max: 0 } }, "grageyol", false],
    // `percentNotLast`: a group before the last has `yo` or `yu`, as +3%,000 and +3%*,000 do; +3,000% and +3% do not.
    [{ percentNotLast: true }, "grageyothemomomol", true],
    [{ percentNotLast: true }, "grageyuthemomomol", true],
    [{ percentNotLast: true }, "gragethemomomoyol", false],
    [{ percentNotLast: true }, "grageyol", false],
    // A slot that names none of the four takes a body with any of them.
    [{ markers: ["ra"] }, "grabayebal", true],
    // A date is a label: `re` picks it out with every label, `roe` it alone.
    [{ markers: ["roe"] }, "groedodol", true], // _#22
    [{ markers: ["re"] }, "groedodol", true],
    [{ markers: ["roe"] }, "gredodol", false], // _22
    [{ markers: ["roe"], special: true }, "groewal", true],
    // A numeric prefix's body before its `x`, as its free twin's.
    [{ decimal: true }, "zrabayebaxezuyol", true],
    [{ decimal: true }, "zragexezuyol", false],
    [{ groups: true }, "zragethemomomoxezuyol", true],
    [{ percent: true }, "zrageyoxezuyol", true],
    [{ markers: ["ruo"], tails: ["bawa"] }, "zruobawaxobewom", true],
  ];
  assert.deepEqual(
    rows.map(([body, word]) => bodyMatches(body, parseWord(word) as LexWord, defaultFormInventory())),
    rows.map((row) => row[2]),
  );
});
