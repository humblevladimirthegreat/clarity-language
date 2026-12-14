import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bodyKeepsKind, keepsKind, samePrefix } from "./numeric-kind.js";
import { readText } from "./read.js";
import { loadDefaultTables } from "../parse/default-tables.js";

const tables = loadDefaultTables();
/** The values on the subject of a one-word-subject sentence (`zNUMxROOTl vayebel.`). */
const subject = (text: string): Record<string, string> | undefined => {
  const z = readText(text, tables)[0]!.claim.roles.z;
  return z?.kind === "thing" ? z.values : undefined;
};

describe("numeric-kind: which bodies keep the kind (numeric-derivation.md#numeric-derivation)", () => {
  it("keeps: the limits, multi-, counts, ranks, labels, hyperbole, thousands of, the privative and the residues", () => {
    const keeps = [
      ["essence", "+e"],
      ["grain", "+e-"],
      ["first form", "#e-"],
      ["final form", "#e"],
      ["multi-", "+"],
      ["a part count", "+3"],
      ["a part count, two digits", "+33"],
      ["a part count, a decimal", "+1.1"],
      ["a part count, digit groups", "+3,000"],
      ["a part count, an exponent", "+5e-1"],
      ["a rank", "#1"],
      ["a rank, two digits", "#12"],
      ["a rank from the end", "#-1"],
      ["a label, code unnamed", "_"],
      ["a label", "_1"],
      ["a label, groups", "_12,3"],
      ["a negative label", "_-1"],
      ["hyperbole", "+1e"],
      ["hyperbole, tiny", "+1e-"],
      ["hyperbole, a rank", "#1e"],
      ["hyperbole, minus", "-1e"],
      ["thousands of", "+e3"],
      ["the privative", "-1"],
      ["a residue", "-0"],
      ["a residue, huge", "-0e"],
      ["a residue, tiny", "-0e-"],
      ["a residue, at a scale", "-0e-1"],
      ["a residue, at a precision", "-0e2"],
      ["a residue, at a precision, tiny", "-0e-3"],
    ];
    for (const [what, body] of keeps) assert.equal(bodyKeepsKind(body!), true, `${what} ${body}`);
  });

  it("does not keep: void of, quasi-, de-, the wipes, the wiped rank, percent", () => {
    const loses = [
      ["void of", "-e"],
      ["quasi-", "-e-"],
      ["quasi-N", "-e-1"],
      ["quasi-N", "-e-2"],
      ["de- / un-", "-"],
      ["wiped", "+0"],
      ["a zero × exponent wipe", "+0e"],
      ["a zero × exponent wipe, tiny", "+0e-"],
      ["a zero × exponent wipe, at a scale", "+0e-1"],
      ["zero at a precision", "+0e2"],
      ["zero at a precision, tiny", "+0e-3"],
      ["the wiped rank", "#0e"],
      ["percent", "+3yo"],
    ];
    for (const [what, body] of loses) assert.equal(bodyKeepsKind(body!), false, `${what} ${body}`);
  });

  it("reads the body from a prefixed term's values, and a bare term keeps nothing", () => {
    assert.equal(keepsKind(subject("zragexezuyol vayebel.")), true);
    assert.equal(keepsKind(subject("zruwuxahuyayel vayebel.")), false);
    assert.equal(keepsKind(subject("zrumowaxaram vayebel.")), true);
    assert.equal(keepsKind(subject("zramowaxaram vayebel.")), false);
    assert.equal(keepsKind(subject("zezuyol vayebel.")), false);
  });

  it("two terms agree on the prefix only with the same body and seam, or with none", () => {
    assert.equal(samePrefix(subject("zragexezuyol vayebel."), subject("zragexezuyol vayebel.")), true);
    assert.equal(samePrefix(subject("zragexezuyol vayebel."), subject("zrazaxezuyol vayebel.")), false);
    assert.equal(samePrefix(subject("zragexezuyol vayebel."), subject("zragemxezuyol vayebel.")), false);
    assert.equal(samePrefix(subject("zragexezuyol vayebel."), subject("zezuyol vayebel.")), false);
    assert.equal(samePrefix(subject("zezuyol vayebel."), subject("zezuyol vayebel.")), true);
  });
});
