/**
 * Clause joins (clause-join.ts): the join word between the clauses, a sequence join on **-n**, a group on the left, and
 * a join word that stands for a clause of its own.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { MeaningReading, MeaningTerm } from "./meaning.js";
import { clauseJoinGloss, clauseJoinLeaf } from "./clause-join.js";
import { Unrealized } from "./gaps.js";

const clause = (id: string): MeaningTerm => ({
  kind: "clause",
  reading: { id, frames: [], order: [], unordered: [], claim: { roles: {}, predicate: [], details: [] }, links: [] } as MeaningReading,
});
const join = (members: MeaningTerm[], series: string, ending: string): MeaningTerm => ({
  kind: "list",
  members,
  parts: members.map((member) => ({ members: [member] })),
  shared: [],
  values: { series, ending },
});
const write = (reading: MeaningReading): string => `z-${reading.id} | v-walk`;

describe("clauseJoinLeaf", () => {
  it("writes a sequence join on -n by its job (clause-sequence.md#clause-sequence)", () => {
    assert.equal(clauseJoinLeaf({ series: "a", ending: "n" }), "x-and-then");
    assert.equal(clauseJoinLeaf({ series: "e", ending: "n" }), "x-or-else");
    assert.equal(clauseJoinLeaf({ series: "u", ending: "n" }), "x-and-then-not");
  });
  it("writes any other clause join by its series' job", () => {
    assert.equal(clauseJoinLeaf({ series: "a", ending: "m" }), "x-and.open");
    assert.equal(clauseJoinLeaf({ series: "e", ending: "l" }), "x-or-exactly-one");
  });
  it("has no rule for a sequence join the page does not give", () => {
    assert.throws(() => clauseJoinLeaf({ series: "o", ending: "n" }), Unrealized);
  });
});

describe("clauseJoinGloss", () => {
  it("puts the join word between the clauses (joins.md#clause-joins)", () => {
    assert.equal(clauseJoinGloss(join([clause("A"), clause("B")], "a", "n"), write), "[z-A | v-walk | x-and-then | z-B | v-walk]");
  });
  it("keeps a group a different join closed as one unit on the left", () => {
    const group = join([clause("A"), clause("B")], "e", "l");
    assert.equal(clauseJoinGloss(join([group, clause("C")], "a", "l"), write), "[[z-A | v-walk | x-or-exactly-one | z-B | v-walk] | x-and | z-C | v-walk]");
  });
  it("writes a group after the first clause as an island of clauses (scope-islands.md#clause-groups)", () => {
    const group = join([clause("B"), clause("C")], "e", "l");
    assert.equal(clauseJoinGloss(join([clause("A"), group], "a", "n"), write), "[z-A | v-walk | x-and-then | SCOPE[z-B | v-walk | x-or-exactly-one | z-C | v-walk]]");
  });
  it("writes a join word with no clause before it as a clause of its own", () => {
    assert.equal(clauseJoinGloss(join([clause("A"), join([], "a", "r")], "a", "m"), write), "[z-A | v-walk | x-and.open | x-something]");
    assert.equal(clauseJoinGloss(join([clause("A"), join([], "a", "l")], "e", "l"), write), "[z-A | v-walk | x-or-exactly-one | x-none]");
    assert.equal(clauseJoinGloss(join([], "a", "m"), write), "x-none.open");
  });
  it("has no rule for a member that is not a clause", () => {
    const thing: MeaningTerm = { kind: "thing", stem: [], named: false, values: {}, details: [] };
    assert.throws(() => clauseJoinGloss(join([clause("A"), thing], "a", "l"), write), Unrealized);
  });
});
