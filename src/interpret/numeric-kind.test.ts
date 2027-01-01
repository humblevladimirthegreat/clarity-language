import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bodyKeepsKind, keepsKind, prefixFits } from "./numeric-kind.js";
import { readText } from "./read.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
/** The values on the subject of a one-word-subject sentence (`zNUMxROOTl vayebel.`). */
const subject = (text: string): Record<string, string> | undefined => {
  const z = readText(text, tables)[0]!.claim.roles.subject;
  return z?.kind === "thing" ? z.values : undefined;
};

describe("numeric-kind: which bodies keep the kind (numeric-derivation.md#numeric-derivation)", () => {
  it("keeps the limits, multi-, counts, ranks, labels, hyperbole, thousands of, the privative and the residues; not void of, quasi-, de-, the wipes, the wiped rank, percent", () => {
    const bodies: [string, string, boolean][] = [
      ["essence", "+e", true],
      ["grain", "+e-", true],
      ["first form", "#e-", true],
      ["final form", "#e", true],
      ["multi-", "+", true],
      ["a part count", "+3", true],
      ["a part count, a decimal", "+1.1", true],
      ["a part count, digit groups", "+3,000", true],
      ["a part count, an exponent", "+5e-1", true],
      ["a rank", "#1", true],
      ["a rank from the end", "#-1", true],
      ["a label, code unnamed", "_", true],
      ["a label", "_1", true],
      ["a negative label", "_-1", true],
      ["hyperbole", "+1e", true],
      ["hyperbole, tiny", "+1e-", true],
      ["hyperbole, a rank", "#1e", true],
      ["hyperbole, minus", "-1e", true],
      ["thousands of", "+e3", true],
      ["the privative", "-1", true],
      ["a residue", "-0", true],
      ["a residue, huge", "-0e", true],
      ["a residue, tiny", "-0e-", true],
      ["a residue, at a scale", "-0e-1", true],
      ["a residue, at a precision", "-0e2", true],
      ["void of", "-e", false],
      ["quasi-", "-e-", false],
      ["quasi-N", "-e-1", false],
      ["de- / un-", "-", false],
      ["wiped", "+0", false],
      ["a zero × exponent wipe", "+0e", false],
      ["a zero × exponent wipe, tiny", "+0e-", false],
      ["a zero × exponent wipe, at a scale", "+0e-1", false],
      ["zero at a precision", "+0e2", false],
      ["the wiped rank", "#0e", false],
      ["percent", "+3yo", false],
    ];
    assert.deepEqual(
      bodies.map(([what, body]) => [what, body, bodyKeepsKind(body)]),
      bodies,
    );
  });

  it("reads the body from a prefixed term's values, and a bare term keeps nothing", () => {
    const texts = [ab("zragexezuyol"), ab("zruwuxahuyayel"), ab("zrumowaxaram"), ab("zramowaxaram"), ab("zezuyol")];
    assert.deepEqual(
      texts.map((t) => keepsKind(subject(ab(`${t} vayebel.`)))),
      [true, false, true, false, false],
    );
  });

  it("a prefix says what is asked with the same body and seam, or none, and an exact one says *about* too", () => {
    const pairs = [
      [ab("zragexezuyol"), ab("zragexezuyol")],
      [ab("zragexezuyol"), ab("zrazaxezuyol")],
      [ab("zragexezuyol"), ab("zragemxezuyol")],
      [ab("zragemxezuyol"), ab("zragexezuyol")],
      [ab("zragexezuyol"), ab("zezuyol")],
      [ab("zezuyol"), ab("zezuyol")],
    ];
    assert.deepEqual(
      pairs.map(([a, b]) => prefixFits(subject(ab(`${a} vayebel.`)), subject(ab(`${b} vayebel.`)))),
      [true, false, false, true, false, true],
    );
  });
});
