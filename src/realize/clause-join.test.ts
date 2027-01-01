/**
 * Clause joins (clause-join.ts): the join word between the clauses, a sequence join on **-n**, a group on the left, and
 * a join word that stands for a clause of its own.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { Ending } from "../parse/types.js";
import type { MeaningReading, MeaningTerm } from "./meaning.js";
import { readTurn } from "../round-trip/corpus.js";
import { clauseJoinGloss, clauseJoinLeaf, joinedBody } from "./clause-join.js";
import type { FrameSlots } from "./frames.js";
import { Unrealized } from "./gaps.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";
import { ab } from "../ageben-marks.js";
const clause = (id: string): MeaningTerm => ({
  kind: "clause",
  reading: { id, frames: [], order: [], unordered: [], claim: { roles: {}, predicate: [], details: [] }, links: [] } as MeaningReading,
});
const join = (members: MeaningTerm[], series: string, ending: Ending): MeaningTerm => ({
  kind: "list",
  members,
  parts: members.map((member) => ({ members: [member] })),
  shared: [],
  values: { series, ending },
});
const write = (reading: MeaningReading): string => `z-${reading.id} | v-walk`;
const tables = loadDefaultTables();

describe("clauseJoinLeaf", () => {
  it(ab("writes a sequence join on -n by its job (clause-sequence.md#clause-sequence), any other by its series' job", "-n"), () => {
    assert.deepEqual([clauseJoinLeaf({ series: "and", ending: "named" }, tables), clauseJoinLeaf({ series: "orExactlyOne", ending: "concrete" }, tables)], ["x-and-then", "x-or-exactly-one"]);
  });
  it("has no rule for a sequence join the page does not give", () => {
    assert.throws(() => clauseJoinLeaf({ series: "rankMore", ending: "named" }, tables), Unrealized);
  });
});

describe("clauseJoinGloss", () => {
  it("puts the join word between the clauses (joins.md#clause-joins)", () => {
    assert.equal(clauseJoinGloss(join([clause("A"), clause("B")], "and", ENDING.named), write, tables), "[z-A | v-walk | x-and-then | z-B | v-walk]");
  });
  it("keeps a group a different join closed as one unit on the left", () => {
    const group = join([clause("A"), clause("B")], "orExactlyOne", ENDING.concrete);
    assert.equal(clauseJoinGloss(join([group, clause("C")], "and", ENDING.concrete), write, tables), "[[z-A | v-walk | x-or-exactly-one | z-B | v-walk] | x-and | z-C | v-walk]");
  });
  it("writes a group after the first clause as an island of clauses (scope-islands.md#clause-groups)", () => {
    const group = join([clause("B"), clause("C")], "orExactlyOne", ENDING.concrete);
    assert.equal(clauseJoinGloss(join([clause("A"), group], "and", ENDING.named), write, tables), "[z-A | v-walk | x-and-then | SCOPE[z-B | v-walk | x-or-exactly-one | z-C | v-walk]]");
  });
  it("writes a join word with no clause before it as a clause of its own", () => {
    assert.equal(clauseJoinGloss(join([clause("A"), join([], "and", ENDING.resume)], "and", ENDING.abstract), write, tables), "[z-A | v-walk | x-and.open | x-something]");
    assert.equal(clauseJoinGloss(join([clause("A"), join([], "and", ENDING.concrete)], "orExactlyOne", ENDING.concrete), write, tables), "[z-A | v-walk | x-or-exactly-one | x-none]");
    assert.equal(clauseJoinGloss(join([], "and", ENDING.abstract), write, tables), "x-none.open");
    // On -r, every series by the glosser's label for a join on -r (joins.md#clause-joins).
    const unspecified = ["and", "not", "orExactlyOne", "rankMore"].map((series) => clauseJoinGloss(join([clause("A"), join([], series, ENDING.resume)], "and", ENDING.abstract), write, tables));
    assert.deepEqual(unspecified.map((gloss) => gloss.split(" | ").at(-1)), ["x-something]", "x-something-else]", "x-anything]", "x-whatever-ranks]"]);
  });
  it("has no rule for a member that is not a clause", () => {
    const thing: MeaningTerm = { kind: "thing", stem: [], named: false, values: {}, details: [] };
    assert.throws(() => clauseJoinGloss(join([clause("A"), thing], "and", ENDING.concrete), write, tables), Unrealized);
  });
});

describe("joinedBody", () => {
  it("writes a hook after a clause of its own, its hosted phrase opening the clause on its right (hooks.md#except)", () => {
    const azozon: MeaningTerm = { kind: "thing", stem: [], named: true, name: "azozo", values: { ending: "named" }, details: [] };
    const hook = { kind: "hook", key: "hookJob:clause", values: { series: "u", ending: "concrete", part: "subject" }, hosted: azozon };
    const claim = { verb: azozon, roles: {}, predicate: [], details: [hook], clauses: join([], "everythingBut", ENDING.concrete) };
    const view = { id: "t", frames: [], order: [], unordered: [], claim, links: [] } as MeaningReading;
    const slots = { says: [], zones: [], hinges: [], stanceList: [], restrictors: [], early: [], tables } as unknown as FrameSlots;
    const roles = (reading: MeaningReading): string => `${Object.keys(reading.claim.roles).join()} | ${reading.claim.details.length} details`;
    assert.deepEqual(joinedBody(view, slots, [], [], roles), ["x-everything", "except", "subject | 0 details"]);
  });
  it("writes the linker that denies the whole join once, by its link (sentence-linkers.md#continue-x), and leaves a verb the outer claim has of its own to the noRule gap", () => {
    for (const linker of [ab("xul"), ab("xum"), ab("xun")]) {
      const text = ab(`${linker} zalazun veruvol xel zahelan vezuvel.`);
      const [, view] = project(readTurn(ab(`zazozon vowurol. ${text}`), tables), tables);
      const out = realize(view!, tables);
      assert.equal("ageben" in out ? out.ageben : out.gap.detail, text);
      // A denial with no `from` is the claim's own word (`vul`), which the bracket has no place for.
      const verb = view!.claim.verb as Extract<MeaningTerm, { kind: "list" }>;
      const own = { ...verb, frames: verb.frames!.map(({ values: { from: _, ...values }, ...frame }) => ({ ...frame, values })) } as MeaningTerm;
      const gapped = realize({ ...view!, claim: { ...view!.claim, verb: own } }, tables);
      assert.equal("gap" in gapped && gapped.gap.kind, "noRule");
    }
  });
});
