import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { MEMBER_JOBS } from "../interpret/read-rows.js";
import { grammar as discourseHooks } from "./hooks/discourse.js";
import { citesOf, compareList, decisionAnchor, expandFiles, expandRows, firstSolve, rowSite, sideString, solvesOf } from "./expand.js";
import { GRAMMAR_FILES } from "./index.js";
import { GRAMMAR_SETS } from "./sets.generated.js";
import { memberCode, memberOfCode } from "../parse/set-jobs.js";
import type { ConstructionRow, GrammarFile } from "./types.js";
import { asCode } from "../forms/spelling.js";

const cite = { anchor: "fixture.md#ends", quote: "q" };

const setRow: ConstructionRow = {
  id: "hook",
  shape: "word",
  slots: [{ roles: ["subject"] }, { set: "closed.discourseHook" }],
  eachMember: true,
  reads: { class: "link", edge: "edge:hook", job: "fromMember", classKey: "edge:hook" },
  status: "allowed",
  cite,
  accept: ["{member} zalazun vowurol.", "zazozon vowurol xam {member} zalazun vezuvel."],
  reject: ["{member} {member}.", { text: "yael {member}.", rejection: "polarOrder" }],
  same: [["{member} zalazun vowurol.", "{member} yal zalazun vowurol."]],
  differ: [["{member} zalazun vowurol.", "zalazun vowurol."]],
};

/** The discourse hooks' jobs in the set's order: the member rows' keys (closed.discourseHook is keyed by job). */
const HOOK_JOBS = GRAMMAR_SETS["closed.discourseHook"].members.map((m) => memberOfCode("closed.discourseHook", asCode(m)));

const plain: ConstructionRow = { id: "plain", shape: "word", slots: [{ set: "closed.discourseHook" }], status: "allowed", cite, accept: [], reject: [] };

describe("set rows", () => {
  it("leaves a list with no set row as it is: a set-naming row without eachMember is one row", () => {
    assert.deepEqual(expandRows([plain]), [plain]);
    const file: GrammarFile = { file: "src/grammar/fixture.ts", constructions: [plain] };
    assert.equal(expandFiles([file])[0], file);
  });

  it("gives the loaders each grammar file with no set row as it is, and rows with unique ids", () => {
    const expanded = expandFiles(GRAMMAR_FILES, MEMBER_JOBS);
    for (const [i, file] of GRAMMAR_FILES.entries()) {
      if (!file.constructions?.some((row) => row.eachMember)) assert.equal(expanded[i], file, file.file);
      const ids = (expanded[i]!.constructions ?? []).map((row) => row.id);
      assert.deepEqual(ids.filter((id, at) => ids.indexOf(id) !== at), [], file.file);
    }
  });

  it("writes one row per member, in the set's order and the set row's place", () => {
    const rows = expandRows([plain, setRow, { ...plain, id: "after" }], MEMBER_JOBS);
    assert.deepEqual(rows.map((r) => r.id), ["plain", ...HOOK_JOBS.map((m) => `hook.${m}`), "after"]);
    assert.deepEqual(rows.find((r) => r.id === "hook.add"), {
      id: "hook.add",
      shape: "word",
      slots: [{ roles: ["subject"] }, { set: "closed.discourseHook", root: "add" }],
      reads: { ...setRow.reads!, job: "add" },
      status: "allowed",
      cite,
      accept: ["al zalazun vowurol.", "zazozon vowurol xam al zalazun vezuvel."],
      reject: ["al al.", { text: "yael al.", rejection: "polarOrder" }],
      same: [["al zalazun vowurol.", "al yal zalazun vowurol."]],
      differ: [["al zalazun vowurol.", "zalazun vowurol."]],
    });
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
    const own: ConstructionRow = { ...plain, id: "hook.except" };
    const rows = expandRows([setRow, own], MEMBER_JOBS);
    const members = HOOK_JOBS.filter((m) => m !== "except");
    assert.deepEqual(rows.map((r) => r.id), [...members.map((m) => `hook.${m}`), "hook.except"]);
    assert.equal(rows.at(-1), own);
  });

  it("names member rows by the set row's memberId where it has one", () => {
    const rows = expandRows([{ ...setRow, memberId: "overlay.{member}.adjective" }, { ...plain, id: "overlay.except.adjective" }]);
    const members = HOOK_JOBS.filter((m) => m !== "except");
    assert.deepEqual(
      rows.map((r) => [r.id, r.memberId]),
      [...members.map((m) => [`overlay.${m}.adjective`, undefined]), ["overlay.except.adjective", undefined]],
    );
  });

  it("fills a set row's idKey for each member row, as its memberId is", () => {
    const reads = { class: "link", edge: "edge:hook", job: "fromMember" as const };
    const rows = expandRows([{ ...setRow, reads, idKey: "hookJob:{member}" }]);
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
  // The member rows' keys are jobs; their witnesses spell each member.
  const jobs = expandRows([setRow]).map((row) => row.id.slice("hook.".length));
  const members = jobs.map((job) => memberCode("closed.discourseHook", job as never));

  it("writes a pair that names {other} once for each member after the row's own, so each two members meet once", () => {
    const differ: [string, string][] = [
      ["{member} zalazun vowurol.", "{other} zalazun vowurol."],
      ["{member} zalazun vowurol.", "zalazun vowurol."],
    ];
    const rows = expandRows([{ ...setRow, differ }]);
    // Each member's pairs: one with each member after it, then the row's own second pair.
    assert.deepEqual(
      rows.map((row) => row.differ),
      members.map((m, i) => [...members.slice(i + 1).map((o) => [`${m} zalazun vowurol.`, `${o} zalazun vowurol.`]), [`${m} zalazun vowurol.`, "zalazun vowurol."]]),
    );
  });

  it("gives a member row its own `to`, else the set row's, and drops the map", () => {
    const first = jobs[0]!;
    const rows = expandRows([{ ...setRow, reads: { ...setRow.reads!, to: "sentenceBefore", toByMember: { [first]: "topic" } } }]);
    assert.deepEqual(rows.slice(0, 2).map((row) => row.reads), [{ ...setRow.reads!, to: "topic" }, { ...setRow.reads!, to: "sentenceBefore" }]);
    const some = expandRows([{ ...setRow, reads: { ...setRow.reads!, toByMember: { [first]: "topic" } } }]);
    assert.deepEqual(some.slice(0, 2).map((row) => row.reads), [{ ...setRow.reads!, to: "topic" }, setRow.reads]);
  });

  it("places a row with no cite at its site, before its decision", () => {
    assert.equal(rowSite({ site: "fixture.md#other", decision: "hook-prefixes" }), "fixture.md#other");
    assert.equal(rowSite({ cite, site: "fixture.md#other" }), "fixture.md#ends");
  });
});

describe("word-kind traits", () => {
  const kind: ConstructionRow = { id: "kindSlot", shape: "word", rejection: "pointerSlot", status: "allowed", cite, accept: [], reject: [] };
  const seat: ConstructionRow = { ...kind, seats: ["subject", "object", "extraNoun"] };
  const turn: ConstructionRow = { id: "reserved.kindSlot.turn", shape: "word", complementOf: "kindSlot", slots: [{ roles: ["act", "joiner"] }], slotsList: "rejected", status: "closed", decision: "D-24", accept: [], reject: [] };
  const rest: ConstructionRow = { id: "reserved.kindSlot", shape: "word", complementOf: "kindSlot", status: "open", note: "n", accept: [], reject: [] };

  it("writes seats and endings as the slots an allowed list names", () => {
    const [seated, ending] = expandRows([seat, { ...kind, id: "kindEnding", endings: ["concrete", "abstract"] }]);
    assert.deepEqual(seated!.slots, [{ roles: ["subject", "object", "extraNoun"] }]);
    assert.equal(seated!.slotsList, "allowed");
    assert.equal("seats" in seated!, false);
    assert.deepEqual(ending!.slots, [{ endings: ["concrete", "abstract"] }]);
  });

  it("gives a complement its twin's rejection, and the letters the twin and the other complements leave over, in place", () => {
    const rows = expandRows([seat, rest, turn]);
    assert.deepEqual(rows.map((row) => row.id), ["kindSlot", "reserved.kindSlot", "reserved.kindSlot.turn"]);
    assert.deepEqual(rows[1], { id: "reserved.kindSlot", shape: "word", status: "open", note: "n", accept: [], reject: [], rejection: "pointerSlot", slots: [{ roles: ["verb", "adjective", "adverb", "nextDescriber", "stance"] }], slotsList: "rejected" });
    assert.equal(rows[2]!.rejection, "pointerSlot");
    assert.deepEqual(rows[2]!.slots, [{ roles: ["act", "joiner"] }]);
  });

  it("gives a complement of a twin whose slots are not an allowed list the twin's slots", () => {
    const twin: ConstructionRow = { ...kind, slots: [{ roles: ["stance"], endings: ["concrete"] }], slotsList: "rejected" };
    const [, comp] = expandRows([twin, rest]);
    assert.deepEqual(comp!.slots, twin.slots);
    assert.equal(comp!.slotsList, "rejected");
  });

  it("writes a retired row's rejection id, slots and message from the list, and slotsList unless a predicate runs it", () => {
    const retired: ConstructionRow = { id: "retiredNotYet", shape: "word", retired: true, status: "closed", decision: "D-76", accept: [], reject: [] };
    const [row] = expandRows([retired]);
    assert.equal(row!.rejection, "retiredNotYet");
    assert.deepEqual(row!.slots, [{ roles: ["adverb"], root: "elo", notEndings: ["named"] }]);
    assert.match(row!.message!, /NOT YET/);
    assert.equal(row!.slotsList, "rejected");
    assert.equal(expandRows([{ ...retired, predicate: "retiredNotYet" }])[0]!.slotsList, undefined);
  });

  it("fails on a twin it cannot find, a complement with its own rejection, two complements with no slots, and no letter left", () => {
    assert.throws(() => expandRows([rest]), /no row of its file/);
    assert.throws(() => expandRows([seat, { ...rest, rejection: "pointerSlot" }]), /states its rejection/);
    assert.throws(() => expandRows([seat, rest, { ...rest, id: "reserved.kindSlot.two" }]), /leave out their slots/);
    assert.throws(() => expandRows([{ ...seat, seats: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "nextDescriber", "stance", "joiner", "act"] }, rest]), /no role is left over/);
    assert.throws(() => expandRows([{ ...kind, id: "retiredNone", retired: true }]), /no entry/);
  });

  it("gives the readers of GRAMMAR_FILES no trait left to write", () => {
    for (const file of GRAMMAR_FILES)
      for (const row of file.constructions ?? []) {
        assert.equal(row.seats ?? row.endings ?? row.complementOf ?? row.retired ?? row.members ?? row.anaphor ?? row.sharedAfter ?? row.partner?.offset, undefined, row.id);
        assert.equal(row.partner?.except?.some((pair) => pair.offset), row.partner?.except ? false : undefined, row.id);
      }
  });
});

describe("shared tables", () => {
  const link: ConstructionRow = { id: "resolve.content.bound", shape: "binding", anaphor: { kind: "content", side: "bound" }, reads: { class: "link", classNote: "n" }, status: "allowed", cite, accept: [], reject: [] };

  it("writes an anaphor row's dependsOn, class and key from its kind, and a rejected unbound row's rejection and bind", () => {
    const [bound, open, rejected, word] = expandRows([
      link,
      { ...link, id: "resolve.content.unbound", anaphor: { kind: "content", side: "unbound" }, reads: { class: "link" } },
      { id: "topicUnbound", shape: "predicate", anaphor: { kind: "topic", side: "unbound" }, status: "allowed", cite, accept: [], reject: [] },
      { ...link, id: "resolve.pointer.bound", shape: "word", anaphor: { kind: "pointer", side: "bound" }, reads: { class: "link" } },
    ]);
    assert.deepEqual([bound!.dependsOn, bound!.reads], ["antecedent", { class: "link", classKey: "anaphor:content", classNote: "n" }]);
    assert.deepEqual([open!.dependsOn, open!.reads?.classKey], ["none", "anaphor:content"]);
    assert.deepEqual([rejected!.rejection, rejected!.bind, rejected!.dependsOn, "anaphor" in rejected!], ["topicUnbound", { kind: "topic", state: "unbound" }, undefined, false]);
    assert.deepEqual([word!.dependsOn, word!.reads?.classKey], [undefined, "anaphor:pointer"]);
    assert.throws(() => expandRows([{ ...link, dependsOn: "antecedent" }]), /states the dependsOn/);
    assert.throws(() => expandRows([{ ...link, anaphor: { kind: "group", side: "unbound" } }]), /no unbound row/);
  });

  it("writes a shared item's partner and position from its series, and an offset's amount from its partner", () => {
    const [shared] = expandRows([{ id: "shared.kind", shape: "partner", slots: [{ roles: ["adjective"] }], sharedAfter: { series: "parser.JOIN_SERIES", root: "and" }, status: "allowed", cite, accept: [], reject: [] }]);
    assert.deepEqual([shared!.partner, shared!.at], [{ side: "before", need: "required", adjacent: true, slot: { set: "parser.JOIN_SERIES", root: "and" } }, ["afterListJoin"]]);
    const number = { family: ["number" as const], body: { sign: ["+" as const] } };
    const host = { roles: ["stance" as const] };
    const [offset] = expandRows([
      { id: "offsetSign", shape: "partner", partner: { side: "after", need: "forbidden", adjacent: true, slot: number, offset: true, except: [{ host, partner: number, offset: true }] }, status: "allowed", cite, accept: [], reject: [] },
    ]);
    assert.deepEqual(offset!.partner, { side: "after", need: "forbidden", adjacent: true, slot: number, amount: number, except: [{ host, partner: number, amount: number }] });
  });

  it("writes a members row as its member rows in key order, each member's lists after the row's", () => {
    const group: ConstructionRow = {
      id: "overlay.phasal.adverb",
      memberId: "overlay.{member}.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.phasal" }],
      status: "allowed",
      cite: [cite],
      accept: ["h{member} zalazun."],
      reject: [],
      members: { alreadyForNow: { cite: [{ anchor: "fixture.md#r", quote: "r" }], accept: ["zalazun haver."] }, alreadyLasting: { reader: "note" } },
    };
    const rows = expandRows([group]);
    assert.deepEqual(rows.map((row) => row.id), ["overlay.alreadyForNow.adverb", "overlay.alreadyLasting.adverb"]);
    assert.deepEqual(rows[0], { id: "overlay.alreadyForNow.adverb", shape: "word", slots: [{ roles: ["adverb"], set: "overlay.phasal", root: "alreadyForNow" }], status: "allowed", cite: [cite, { anchor: "fixture.md#r", quote: "r" }], accept: ["haver zalazun.", "zalazun haver."], reject: [] });
    assert.deepEqual([rows[1]!.reader, rows[1]!.cite], ["note", [cite]]);
    const { memberId: _memberId, ...noId } = group;
    assert.throws(() => expandRows([noId]), /needs a memberId/);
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
  });

  it("places a row at its first cite, else at its decision", () => {
    assert.equal(rowSite({ cite: [cite, { anchor: "fixture.md#other" }], decision: "hook-prefixes" }), "fixture.md#ends");
    assert.equal(rowSite({ decision: "hook-prefixes" }), "design-decisions.md#hook-prefixes");
    assert.equal(rowSite({}), undefined);
    assert.equal(decisionAnchor("#hook-prefixes"), "design-decisions.md#hook-prefixes");
    assert.equal(decisionAnchor("design-decisions.md#hook-prefixes"), "design-decisions.md#hook-prefixes");
  });

  it("writes a pair side as its frame refs, with its seam", () => {
    assert.equal(sideString("holder"), "holder");
    assert.equal(sideString({ anyOf: ["stance.may", "stance.channel"], seam: true }), "stance.may|stance.channel (seam)");
  });

  it("reads a compare or an ordered list of compares as a list", () => {
    assert.deepEqual(compareList(undefined), []);
    assert.deepEqual(compareList("byRoot"), ["byRoot"]);
    assert.deepEqual(compareList(["byReferent", "byRoot"]), ["byReferent", "byRoot"]);
  });
});
