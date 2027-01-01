/** The slot half of the row check (check-slots.ts): accept witnesses held to their row's slots, and the body rules. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { parseWithTables } from "../parse/parse-core.js";
import { sharedWitnesses, slotMiss, slotRuleProblems } from "./check-slots.js";
import type { ConstructionRow, Slot } from "./types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const row = (slots: Slot[], more: Partial<ConstructionRow> = {}): ConstructionRow => ({ id: "testRow", shape: "word", slots, status: "allowed", accept: [], reject: [], ...more });
const miss = (r: ConstructionRow, text: string, shared = false) => slotMiss(r, text, parseWithTables(text, tables, { constructions: true }), tables, shared);

describe("check-slots: slotMiss", () => {
  it("holds a witness to a word one of the row's slots picks out", () => {
    const channel = row([{ roles: ["stance"], set: "overlay.evidential" }]);
    assert.equal(miss(channel, ab("zazozon thugem vowurol.")), undefined);
    assert.match(miss(channel, ab("zazozon vowurol.")) ?? "", /holds no word/);
  });

  it("reads a construction group through the witness's construction trace", () => {
    const sake = row([{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "sake" }]);
    assert.equal(miss(sake, ab("zuwen vudurol thunatham.")), undefined);
    assert.match(miss(sake, ab("zazozon vowurol.")) ?? "", /holds no word/);
  });

  it("reads the act kind on the turn's act word", () => {
    const soft = row([{ roles: ["act"], kind: "act", endings: ["abstract"] }]);
    assert.equal(miss(soft, ab("yem zazozon vowurol.")), undefined);
    assert.match(miss(soft, ab("yol vowurol.")) ?? "", /holds no word/);
  });

  it("leaves a rule's near misses alone: a row with a rejection", () => {
    assert.equal(miss(row([{ roles: ["stance"], set: "overlay.evidential" }], { rejection: "standInSeries" }), ab("zazozon vowurol.")), undefined);
  });

  it("reads a witness a member row shares with its set row as any member", () => {
    const member = row([{ roles: ["stance"], set: "overlay.evidential", root: "intuitionStrong" }]);
    assert.match(miss(member, ab("zazozon thugem vowurol.")) ?? "", /holds no word/);
    assert.equal(miss(member, ab("zazozon thugem vowurol."), true), undefined);
  });
});

describe("check-slots: sharedWitnesses", () => {
  it("gives each member row its set row's witnesses with no {member}, but a member row written out", () => {
    const set = row([{ set: "closed.pronoun" }], { id: "pro", eachMember: true, accept: [ab("z{member} vezuvel."), ab("zawan vezuvel.")] });
    const shared = sharedWitnesses([set, row([{ set: "closed.pronoun", root: "topic" }], { id: "pro.topic" })]);
    assert.deepEqual([...(shared.get("pro.listener") ?? [])], [ab("zawan vezuvel.")]);
    assert.equal(shared.has("pro.topic"), false);
  });
});

describe("check-slots: slotRuleProblems", () => {
  const file = "numeric.ts";
  const body = { markers: ["ro"] };
  it("asks a slot with a body for its family, in the row's own slots and its partner's", () => {
    const problems = slotRuleProblems([
      { file: "a.ts", row: row([{ body }], { id: "bare" }) },
      { file: "a.ts", row: row([{ body, family: ["number"] }], { id: "said" }) },
      { file: "a.ts", row: row([], { id: "partnered", partner: { side: "after", need: "required", adjacent: true, slot: { body } } }) },
      { file: "a.ts", row: row([], { id: "shaped", wordShape: { parts: [{ name: "NUM", body }] } }) },
      { file: "a.ts", row: row([], { id: "placed", placement: { scope: "word", positions: [{ name: "NUM", body, min: 1, max: 1 }] } }) },
    ], file);
    assert.deepEqual(problems.map((p) => p.row), ["bare", "partnered"]);
  });

  it("holds a prefixTwin to a row of the prefix file with the same bodies", () => {
    const twin = { file, row: row([{ body, family: ["x"] }], { id: "numeric.twin" }) };
    const problems = slotRuleProblems([
      twin,
      { file: "a.ts", row: row([{ body, family: ["number"] }], { id: "good", prefixTwin: "numeric.twin" }) },
      { file: "a.ts", row: row([{ body: { markers: ["ra"] }, family: ["number"] }], { id: "other", prefixTwin: "numeric.twin" }) },
      { file: "a.ts", row: row([{ body, family: ["number"] }], { id: "lost", prefixTwin: "good" }) },
    ], file);
    assert.deepEqual(problems.map((p) => p.row), ["other", "lost"]);
  });
});
