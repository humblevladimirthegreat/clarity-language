import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MEMBER_JOBS } from "../interpret/read-rows.js";
import { grammar as discourseHooks } from "./hooks/discourse.js";
import { citesOf, compareList, decisionAnchor, expandFiles, expandRows, firstSolve, rowSite, sideRefs, sideSeam, sideString, solvesOf } from "./expand.js";
import { GRAMMAR_FILES } from "./index.js";
import { GRAMMAR_SETS } from "./sets.generated.js";
import type { ConstructionRow, GrammarFile } from "./types.js";

const cite = { anchor: "fixture.md#ends", quote: "q" };

const setRow: ConstructionRow = {
  id: "hook",
  shape: "word",
  slots: [{ letters: ["z"] }, { set: "closed.discourseHook" }],
  eachMember: true,
  reads: { class: "link", edge: "edge:hook", job: "fromMember", classKey: "edge:hook" },
  status: "allowed",
  cite,
  accept: ["{member} zalazun vowurol.", "zazozon vowurol xam {member} zalazun vezuvel."],
  reject: ["{member} {member}.", { text: "yael {member}.", rejection: "polarOrder" }],
  same: [["{member} zalazun vowurol.", "{member} yal zalazun vowurol."]],
  differ: [["{member} zalazun vowurol.", "zalazun vowurol."]],
};

const plain: ConstructionRow = { id: "plain", shape: "word", slots: [{ set: "closed.discourseHook" }], status: "allowed", cite, accept: [], reject: [] };

describe("set rows", () => {
  it("leaves a list with no set row as it is: a set-naming row without eachMember is one row", () => {
    assert.deepEqual(expandRows([plain]), [plain]);
    const file: GrammarFile = { file: "src/grammar/fixture.ts", constructions: [plain] };
    assert.equal(expandFiles([file])[0], file);
  });

  it("gives the loaders each grammar file with no set row as it is, and rows with unique ids", () => {
    const expanded = expandFiles(GRAMMAR_FILES, MEMBER_JOBS);
    assert.equal(expanded.length, GRAMMAR_FILES.length);
    for (const [i, file] of GRAMMAR_FILES.entries()) {
      if (!file.constructions?.some((row) => row.eachMember)) assert.equal(expanded[i], file, file.file);
      const ids = (expanded[i]!.constructions ?? []).map((row) => row.id);
      assert.deepEqual(ids.filter((id, at) => ids.indexOf(id) !== at), [], file.file);
    }
  });

  it("writes one row per member, in the set's order and the set row's place", () => {
    const rows = expandRows([plain, setRow, { ...plain, id: "after" }], MEMBER_JOBS);
    const members = GRAMMAR_SETS["closed.discourseHook"].members;
    assert.deepEqual(rows.map((r) => r.id), ["plain", ...members.map((m) => `hook.${m}`), "after"]);
    const al = rows.find((r) => r.id === "hook.al")!;
    assert.equal(al.eachMember, undefined);
    assert.deepEqual(al.slots, [{ letters: ["z"] }, { set: "closed.discourseHook", root: "al" }]);
    assert.equal(al.reads?.job, "add");
    assert.deepEqual(al.accept, ["al zalazun vowurol.", "zazozon vowurol xam al zalazun vezuvel."]);
    assert.deepEqual(al.reject, ["al al.", { text: "yael al.", rejection: "polarOrder" }]);
    assert.deepEqual(al.same, [["al zalazun vowurol.", "al yal zalazun vowurol."]]);
    assert.deepEqual(al.differ, [["al zalazun vowurol.", "zalazun vowurol."]]);
    assert.deepEqual(al.cite, cite);
  });

  it("takes each member's job from the inventory: the jobs the sixteen hook rows of hooks/discourse.ts state", () => {
    const rows = expandRows([setRow], MEMBER_JOBS);
    const written: ConstructionRow[] = expandRows(discourseHooks.constructions, MEMBER_JOBS).filter((r: ConstructionRow) => r.slots?.[0]?.set === "closed.discourseHook" && r.slots[0].root);
    assert.equal(written.length, 16);
    for (const row of written) {
      const member = rows.find((r) => r.id === `hook.${row.slots![0]!.root}`);
      assert.equal(member?.reads?.job, row.reads?.job, row.id);
      assert.deepEqual(member?.slots?.[1], row.slots![0], row.id);
    }
  });

  it("keeps `fromMember` where no job table is given (the parser's loaders)", () => {
    assert.equal(expandRows([setRow])[0]!.reads?.job, "fromMember");
  });

  it("lets a row written out under a member row's id stand in place of the generated one", () => {
    const own: ConstructionRow = { ...plain, id: "hook.ul" };
    const rows = expandRows([setRow, own], MEMBER_JOBS);
    assert.equal(rows.filter((r) => r.id === "hook.ul").length, 1);
    assert.equal(rows.find((r) => r.id === "hook.ul"), own);
    assert.equal(rows.length, 16);
  });

  it("names member rows by the set row's memberId where it has one", () => {
    const rows = expandRows([{ ...setRow, memberId: "overlay.{member}.g" }, { ...plain, id: "overlay.ul.g" }]);
    assert.equal(rows.length, 16);
    assert.ok(rows.some((r) => r.id === "overlay.al.g"));
    assert.ok(rows.every((r) => r.memberId === undefined && !r.id.startsWith("hook")));
  });

  it("fills a set row's idKey for each member row, as its memberId is", () => {
    const reads = { class: "link", edge: "edge:hook", job: "fromMember" as const };
    const rows = expandRows([{ ...setRow, reads, idKey: "hookJob:{member}" }]);
    assert.equal(rows.find((r) => r.id === "hook.al")?.idKey, "hookJob:al");
    assert.ok(rows.every((r) => r.idKey === `hookJob:${r.id.slice("hook.".length)}`));
    const unset: ConstructionRow = { ...setRow, idKey: "unit:hook" };
    delete unset.eachMember;
    assert.equal(expandRows([unset])[0]!.idKey, "unit:hook");
  });

  it("fails on a set row with no set to expand", () => {
    assert.throws(() => expandRows([{ ...setRow, slots: [{ set: "closed.discourseHook", root: "al" }] }]), /no slot names a set/);
    const slotless: ConstructionRow = { ...setRow };
    delete slotless.slots;
    assert.throws(() => expandRows([slotless]), /no slot names a set/);
  });
});

describe("set row fields", () => {
  const members = expandRows([setRow]).map((row) => row.id.slice("hook.".length));

  it("writes a pair that names {other} once for each member after the row's own, so each two members meet once", () => {
    const differ: [string, string][] = [
      ["{member} zalazun vowurol.", "{other} zalazun vowurol."],
      ["{member} zalazun vowurol.", "zalazun vowurol."],
    ];
    const rows = expandRows([{ ...setRow, differ }]);
    assert.deepEqual(rows[0]!.differ![0], [`${members[0]} zalazun vowurol.`, `${members[1]} zalazun vowurol.`]);
    assert.equal(rows[0]!.differ!.length, members.length);
    assert.deepEqual(rows.at(-1)!.differ, [[`${members.at(-1)} zalazun vowurol.`, "zalazun vowurol."]]);
    assert.equal(rows.flatMap((row) => row.differ!).length, (members.length * (members.length - 1)) / 2 + members.length);
    assert.equal(rows.some((row) => JSON.stringify(row).includes("{other}")), false);
  });

  it("gives a member row its own `to`, else the set row's, and drops the map", () => {
    const first = members[0]!;
    const rows = expandRows([{ ...setRow, reads: { ...setRow.reads!, to: "sentenceBefore", toByMember: { [first]: "topic" } } }]);
    assert.equal(rows[0]!.reads!.to, "topic");
    assert.equal(rows[1]!.reads!.to, "sentenceBefore");
    assert.equal(rows.some((row) => "toByMember" in row.reads!), false);
    const some = expandRows([{ ...setRow, reads: { ...setRow.reads!, toByMember: { [first]: "topic" } } }]);
    assert.equal(some[0]!.reads!.to, "topic");
    assert.equal("to" in some[1]!.reads!, false);
  });

  it("places a row with no cite at its site, before its decision", () => {
    assert.equal(rowSite({ site: "fixture.md#other" }), "fixture.md#other");
    assert.equal(rowSite({ site: "fixture.md#other", decision: "hook-prefixes" }), "fixture.md#other");
    assert.equal(rowSite({ cite, site: "fixture.md#other" }), "fixture.md#ends");
  });
});

describe("row shapes", () => {
  it("reads a cite or a list of cites as a list", () => {
    assert.deepEqual(citesOf(undefined), []);
    assert.deepEqual(citesOf(cite), [cite]);
    assert.deepEqual(citesOf([cite, { anchor: "fixture.md#other" }]), [cite, { anchor: "fixture.md#other" }]);
  });

  it("reads a solve field or a list of them as a list, and the solver reads the first", () => {
    const kept = { takes: ["x"], rules: [], noRule: true as const };
    const fn = { fn: "excepted", takes: ["x"] };
    assert.deepEqual(solvesOf({}), []);
    assert.deepEqual(solvesOf({ solve: kept }), [kept]);
    assert.deepEqual(solvesOf({ solve: [fn, kept] }), [fn, kept]);
    assert.equal(firstSolve({ solve: [fn, kept] }), fn);
    assert.equal(firstSolve({ solve: kept }), kept);
    assert.equal(firstSolve({}), undefined);
  });

  it("places a row at its first cite, else at its decision", () => {
    assert.equal(rowSite({ cite: [cite, { anchor: "fixture.md#other" }], decision: "hook-prefixes" }), "fixture.md#ends");
    assert.equal(rowSite({ decision: "hook-prefixes" }), "design-decisions.md#hook-prefixes");
    assert.equal(rowSite({}), undefined);
    assert.equal(decisionAnchor("#hook-prefixes"), "design-decisions.md#hook-prefixes");
    assert.equal(decisionAnchor("design-decisions.md#hook-prefixes"), "design-decisions.md#hook-prefixes");
  });

  it("reads a pair side as its frame refs", () => {
    assert.deepEqual(sideRefs("stance.may"), ["stance.may"]);
    assert.deepEqual(sideRefs({ anyOf: ["stance.may", "stance.channel"], seam: true }), ["stance.may", "stance.channel"]);
    assert.equal(sideSeam("holder"), false);
    assert.equal(sideString("holder"), "holder");
    assert.equal(sideString({ anyOf: ["stance.may", "stance.channel"], seam: true }), "stance.may|stance.channel (seam)");
  });

  it("reads a compare or an ordered list of compares as a list", () => {
    assert.deepEqual(compareList(undefined), []);
    assert.deepEqual(compareList("byRoot"), ["byRoot"]);
    assert.deepEqual(compareList(["byReferent", "byRoot"]), ["byReferent", "byRoot"]);
  });
});
