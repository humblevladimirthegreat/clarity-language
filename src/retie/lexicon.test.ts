import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { CompoundRow } from "../lexicon-compounds.js";
import { compoundPartDrift, retieSenseForm, rowMatchesOnly } from "./lexicon.js";

describe("retieSenseForm", () => {
  it("moves a plain root, a role compound's root and a bare same-role word; leaves a root that stays; null when the form lacks it", () => {
    const cases: [form: string, pos: string, oldRoot: string, newRoot: string, expected: string | null][] = [
      ["egega", "th", "egega", "ababa", "ababa"],
      ["wazuduyel", "g", "uduye", "ababa", "wazababal"],
      ["egega", "th", "egega", "egega", "egega"],
      ["egega", "th", "", "ababa", "egega"],
      ["egegam", "cite", "egega", "ababa", "ababam"],
      ["egega", "th", "ozozo", "ababa", null],
    ];
    assert.deepEqual(
      cases.map(([form, pos, oldRoot, newRoot]) => [form, pos, oldRoot, newRoot, retieSenseForm(form, pos, oldRoot, newRoot)]),
      cases,
    );
  });
});

describe("rowMatchesOnly", () => {
  it("matches every row when no filter is given, else by concrete label, emoji or root", () => {
    const row = { emoji: "👓", concrete: "glasses", root: "agaza" };
    const cases: [string[], boolean][] = [
      [[], true],
      [["glasses"], true],
      [["👓"], true],
      [["agaza"], true],
      [["sunglasses", "ababa"], false],
    ];
    assert.deepEqual(
      cases.map(([only]) => [only, rowMatchesOnly(row, only)]),
      cases,
    );
  });
});

describe("compoundPartDrift", () => {
  const compound = (left: string, right: string): CompoundRow =>
    ({ emoji: "🛏️", stem: `${left}l${right}`, left, join: "concrete", right, concrete: "bedroom", abstract: "", mnemonic: "" }) as CompoundRow;
  const published = [
    { emoji: "🛏", root: "ubudu" },
    { emoji: "🏠", root: "ahaza" },
  ];
  const emojiByOldRoot = new Map([
    ["ebeda", "🛏"],
    ["ahaza", "🏠"],
  ]);

  it("passes parts that follow their emoji's new root", () => {
    assert.deepEqual(compoundPartDrift([compound("ebeda", "ahaza")], [compound("ubudu", "ahaza")], emojiByOldRoot, published), []);
  });

  it("flags a part that moved to another row's root", () => {
    const errors = compoundPartDrift([compound("ebeda", "ahaza")], [compound("ebeda", "ahaza")], emojiByOldRoot, published);
    assert.deepEqual(
      errors.map((e) => [e.row, e.reason]),
      [[2, "left ebeda (🛏) became ebeda, expected ubudu"]],
    );
  });
});
