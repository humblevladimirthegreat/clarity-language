// A number body's fields against real stems (bodyMatches, number-body.ts). Each stem is the body of a
// `numeric.reserved.*` reject (src/grammar/numeric-prefixes.ts), read off its free twin `g…l`, which the word
// grammar parses with the same stem.

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { NumberBody } from "../grammar/types.js";
import { bodyDigitValue, bodyExponents, bodyMatches, bodyStem } from "./number-body.js";
import type { LexWord } from "./types.js";
import { parseWord } from "./word.js";

/** The free number word whose body is `body` (`rawuba` is `grawubal`). */
function twin(body: string): LexWord {
  return parseWord(`g${body}l`) as LexWord;
}

function holds(body: NumberBody, spoken: string): boolean {
  return bodyMatches(body, twin(spoken));
}

describe("bodyExponents and bodyDigitValue", () => {
  it("read a group's exponent, a tail's, and the digits before or after one", () => {
    const stem = (spoken: string) => bodyStem(twin(spoken))!;
    assert.deepEqual(bodyExponents(stem("rowageyage")), [{ sign: "+", digits: "3" }]);
    assert.deepEqual(bodyExponents(stem("ruwubamo")), [{ sign: "-", digits: "10" }]);
    assert.deepEqual(bodyExponents(stem("rawubayamo")), [{ sign: "-", digits: "1" }]);
    assert.deepEqual(bodyExponents(stem("robawu")), []);
    assert.equal(bodyDigitValue(stem("rowageyage")), 3);
    assert.equal(bodyDigitValue(stem("rawubayamo")), 0);
    assert.equal(bodyDigitValue(stem("robadowa")), 12);
    assert.equal(bodyDigitValue(stem("rawamo")), undefined);
  });
});

describe("NumberBody.exponent", () => {
  it("is present: an exponent with its own digits", () => {
    assert.equal(holds({ exponent: {} }, "rowage"), true); // rankExponent: #e3
    assert.equal(holds({ exponent: {} }, "robawu"), false); // its accepted twin #1e-: a bare wu has no digits
  });
  it("sign: wa is +, wu is -", () => {
    assert.equal(holds({ exponent: { sign: "+" } }, "rawamo"), true); // onesBand: +e0
    assert.equal(holds({ exponent: { sign: "+" } }, "rawumo"), false); // onesBand: +e-0
  });
  it("value: the exponent's digits, without the sign", () => {
    assert.equal(holds({ exponent: { value: { min: 3 } } }, "ruwuza"), true); // quasiMany: -e-5
    assert.equal(holds({ exponent: { value: { min: 2 } } }, "rawubayamo"), false); // zeroExponent: +0e-1
  });
  it("value reads the digits after a tail and in a group", () => {
    assert.equal(holds({ exponent: { value: { min: 2 } } }, "rawudoyamo"), true); // zeroExponent: +0e-2
    assert.equal(holds({ exponent: { sign: "-", value: { max: 0 } } }, "rawuba"), false); // onesBand: +e-1
  });
  it("digits: how many exponent digit syllables", () => {
    assert.equal(holds({ exponent: { digits: { min: 2 } } }, "ruwubamo"), true); // quasiMany: -e-10
    assert.equal(holds({ exponent: { digits: { min: 2 } } }, "ruwuge"), false); // quasiMany: -e-3
  });
});

describe("NumberBody.digit", () => {
  it("reads the digits after an exponent", () => {
    assert.equal(holds({ digit: { min: 1 } }, "rowageyage"), true); // rankExponent: #3e3
    assert.equal(holds({ digit: { min: 1 } }, "rawudoyamo"), false); // zeroExponent: +0e-2
  });
  it("reads the digits a tail folds in", () => {
    assert.equal(holds({ digit: { max: 0 } }, "ramowa"), true); // zeroExponent: +0e
    assert.equal(holds({ digit: { min: 1 } }, "ramowa"), false);
    assert.equal(holds({ digit: { min: 3, max: 3 } }, "ragewa"), true); // a comic body: +3e
  });
  it("fails on a body with no digits", () => {
    assert.equal(holds({ digit: { min: 0 } }, "rawuba"), false); // onesBand: +e-1
    assert.equal(holds({ digit: { min: 0 } }, "rowageyage"), true);
  });
  it("fails on a point or a percent, as value does", () => {
    assert.equal(holds({ digit: { min: 1 } }, "rawamoyage"), true); // scaleAssert: +3e0
    assert.equal(holds({ digit: { min: 1 } }, "rawamoyabayeza"), false); // +1.5e0, a numeric prefix's body
    assert.equal(holds({ digit: { min: 1 } }, "rawamoyageyo"), false); // +3e0%, a numeric prefix's body
  });
});
