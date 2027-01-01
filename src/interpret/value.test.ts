import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { readText } from "./read.js";
import type { Term } from "./types.js";
import { compareValues, measureValue, numberValue, sameLiteral, sameNumberWord, termNumber, termValue, type NumberValue } from "./value.js";
import { STOCK_UNIT_ROOTS } from "../parse/stock-units.js";
import { sectionLines } from "../grammar/stamp.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { grammarFile } from "../repo-paths.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
/** The value of the one number in `zogozel <number>.` (a count on *cat*). */
const count = (number: string): NumberValue | undefined => {
  const term = readText(ab(`zogozel ${number}.`), tables)[0]!.claim.predicate[0]!;
  return termValue(term);
};

describe("numberValue", () => {
  it("digitless-exponents.md#exponents: mantissa times ten to the exponent; a decimal point", () => {
    assert.deepEqual(count("g+27e12"), { kind: "scalar", value: 27e12 });
    assert.deepEqual(count(ab("grawabadoyadorel")), { kind: "scalar", value: 27e12 });
    assert.deepEqual(count("g+5.2"), { kind: "scalar", value: 5.2 });
    assert.deepEqual(count(ab("grudol")), { kind: "scalar", value: -2 });
  });

  it("digitless-exponents.md#group-separator: a scalar is the sum of its groups; a rank, ranks within ranks", () => {
    assert.deepEqual(count("g+5e3,860"), { kind: "scalar", value: 5860 });
    assert.deepEqual(count(ab("grawageyazatheluvomol")), { kind: "scalar", value: 5860 });
    // A group with no exponent that is not the last counts in thousands, as an English comma does.
    assert.deepEqual(count("g+5,860"), { kind: "scalar", value: 5860 });
    assert.deepEqual(count(ab("grazatheluvomol")), { kind: "scalar", value: 5860 });
    assert.deepEqual(count("g+12,345,678"), { kind: "scalar", value: 12345678 });
    assert.deepEqual(count("g#2,3"), { kind: "rank", ranks: [2, 3] });
  });

  it("number-markers.md#marker-vowel-referential-identity: a rank, a rank from the end, a code, a percent", () => {
    assert.deepEqual(count(ab("grodol")), { kind: "rank", ranks: [2] });
    assert.deepEqual(count(ab("gruodol")), { kind: "rank", ranks: [2], fromEnd: true });
    assert.deepEqual(count("g_12"), { kind: "code", fields: ["12"] });
    assert.deepEqual(count("g+25%"), { kind: "scalar", value: 25, percent: "percent" });
  });

  it("a digitless word has no value", () => {
    assert.equal(numberValue({ marker: "+", groups: [] }), undefined);
  });

  it("special-values.md#zero-exponent: `-0eK` is a residue with no value; `+0eK` is zero", () => {
    assert.equal(count("g-0e-3"), undefined);
    assert.equal(count("g-0e2"), undefined);
    assert.deepEqual(count("g+0e-3"), { kind: "scalar", value: 0 });
    assert.deepEqual(count("g+0e2"), { kind: "scalar", value: 0 });
  });

  it("compareValues orders scalars and ranks, never codes or mixed kinds", () => {
    assert.equal(compareValues(count(ab("gragel"))!, count("g+20")!), -1);
    assert.equal(compareValues(count("g#2")!, count("g#2")!), 0);
    assert.equal(compareValues(count("g_12")!, count("g_13")!), undefined);
    assert.equal(compareValues(count("g+25%")!, count("g+25")!), undefined);
  });
});

describe("measureValue", () => {
  it("measures-and-percent.md#measure-phrases: the unit's root and the amount", () => {
    const meter = readText(ab("zazozon bozerom gradol vowurol."), tables)[0]!.claim.roles.extraNoun!;
    assert.deepEqual(measureValue(meter), { unit: "ozero", amount: { kind: "scalar", value: 2 } });
    assert.equal(measureValue(readText(ab("zazozon bozerom vowurol."), tables)[0]!.claim.roles.extraNoun!), undefined);
  });

  it("measures-and-percent.md#measure-phrases: a `/ɡ/` unit on a noun is the measure, not the noun", () => {
    const dog = readText(ab("zazozon dodozel gozerom g+2 vayebel."), tables)[0]!.claim.roles.object!;
    assert.equal(measureValue(dog), undefined);
    const meter = dog.kind === "thing" ? dog.details[0]! : undefined;
    assert.deepEqual(measureValue(meter!), { unit: "ozero", amount: { kind: "scalar", value: 2 } });
  });

  it("measures-and-percent.md#stock-units: the stock-unit roots are the page table's unit roots", () => {
    const lines = sectionLines(readFileSync(grammarFile("measures-and-percent.md"), "utf8"), "stock-units");
    // Each table row's second cell is the unit root in backticks: | meter | `ozero` *meter* | …
    const roots = lines!.flatMap((line) => /^\|[^|]*\|\s*`([a-z]+)`/.exec(line)?.slice(1) ?? []);
    assert.deepEqual([...STOCK_UNIT_ROOTS].sort(), roots.sort());
  });
});

describe("sameLiteral", () => {
  it("a literal matches only its own payload", () => {
    const literal = (payload: string): Term => ({ kind: "literal", word: { raw: payload, family: { kind: "foreign", payload }, reading: "foreign" } as never, payload });
    assert.ok(sameLiteral(literal("Ana"), literal("Ana")));
    assert.ok(!sameLiteral(literal("Ana"), literal("ana")));
  });
});

describe("sameNumberWord", () => {
  it("equal values match; a word with a value never matches one without; two digitless words compare by stem", () => {
    const word = (number: string) => termNumber(readText(ab(`zogozel ${number}.`), tables)[0]!.claim.predicate[0]!)!;
    const pairs = [["g+5", ab("grazal")], [ab("grawal"), ab("grazal")], [ab("grawal"), ab("grawal")]] as const;
    assert.deepEqual(pairs.map(([a, b]) => sameNumberWord(word(a), word(b))), [true, false, true]);
  });
});
