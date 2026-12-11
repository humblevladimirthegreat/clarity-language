/** Tests for scripts/grammar-sets.ts: set naming, member and job extraction, rendering, and that the file is current. */

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { GRAMMAR_SETS, membersOf } from "../src/grammar/sets.generated.ts";
import { camelKind, collectRejectionIds, collectSets, IDS_OUTPUT, inventorySet, kindSets, OUTPUT, renderIds, renderSets, syncSets, typeBase } from "./grammar-sets.ts";

describe("grammar-sets", () => {
  it("names sets by source and camelCased kind, and type bases in PascalCase", () => {
    assert.equal(camelKind("discourse-hook"), "discourseHook");
    assert.equal(camelKind("join_relation"), "joinRelation");
    assert.equal(typeBase("closed.discourseHook"), "ClosedDiscourseHook");
    assert.equal(typeBase("parser.JOIN_SERIES"), "ParserJoinSeries");
  });

  it("groups data rows by kind, dedupes and sorts members, and keeps jobs only where rows carry them", () => {
    const sets = kindSets("overlay", [
      { kind: "join_relation", member: "en", job: "soleFor" },
      { kind: "join_relation", member: "an", job: "include" },
      { kind: "join_relation", member: "an", job: "include" },
      { kind: "want", member: "ab" },
    ]);
    assert.deepEqual(sets, [
      { name: "overlay.joinRelation", members: ["an", "en"], jobs: ["include", "soleFor"] },
      { name: "overlay.want", members: ["ab"], jobs: [] },
    ]);
  });

  it("reads sets, arrays (an object element gives its name) and record keys (with their job fields)", () => {
    assert.deepEqual(inventorySet("S", new Set(["b", "a"])).members, ["a", "b"]);
    assert.deepEqual(inventorySet("A", [{ name: "y" }, "x"]).members, ["x", "y"]);
    assert.deepEqual(inventorySet("R", { u: { job: "not" }, a: { job: "and" }, e: { summary: "s" } }), {
      name: "parser.R",
      members: ["a", "e", "u"],
      jobs: ["and", "not"],
    });
    assert.throws(() => inventorySet("N", 3), /not a set/);
  });

  it("renders unions, SetName, JobId and the map, sorted regardless of input order", () => {
    const text = renderSets([
      { name: "parser.B", members: ["x"], jobs: [] },
      { name: "closed.a", members: ["q", "p"], jobs: ["j"] },
    ]);
    assert.match(text, /export type ClosedAMember = "q" \| "p";/);
    assert.match(text, /export type ClosedAJob = "j";/);
    assert.doesNotMatch(text, /ParserBJob/);
    assert.match(text, /export type SetName = "closed.a" \| "parser.B";/);
    assert.match(text, /export type JobId = "j";/);
    assert.ok(text.indexOf('"closed.a": {') < text.indexOf('"parser.B": {'));
    assert.match(text, /} as const satisfies Record<SetName/);
  });

  it("writes only with write, and reports staleness", () => {
    const root = mkdtempSync(join(tmpdir(), "grammar-sets-"));
    try {
      mkdirSync(join(root, "src/grammar"), { recursive: true });
      assert.equal(syncSets(root, "a\n", false), false);
      assert.equal(syncSets(root, "a\n", true), false);
      assert.equal(readFileSync(join(root, OUTPUT), "utf8"), "a\n");
      assert.equal(syncSets(root, "a\n", false), true);
      assert.equal(syncSets(root, "b\n", false, IDS_OUTPUT), false);
      assert.equal(syncSets(root, "b\n", true, IDS_OUTPUT), false);
      assert.equal(readFileSync(join(root, IDS_OUTPUT), "utf8"), "b\n");
      assert.equal(readFileSync(join(root, OUTPUT), "utf8"), "a\n");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("the generated file is current (fix: npm run grammar-sets -- --write)", () => {
    const sets = collectSets();
    const hook = sets.find((set) => set.name === "closed.discourseHook");
    assert.ok(hook && hook.jobs.length > 0, "closed.discourseHook has jobs");
    assert.equal(readFileSync(join(import.meta.dirname, "..", OUTPUT), "utf8"), renderSets(sets));
  });

  it("renders the rejection ids as a sorted union and list, and never with none", () => {
    const text = renderIds(["sakeSlot", "barKind", "sakeSlot"]);
    assert.match(text, /export type RejectionId = "barKind" \| "sakeSlot";/);
    assert.match(text, /export const REJECTION_IDS = \["barKind", "sakeSlot"\] as const satisfies readonly RejectionId\[\];/);
    assert.match(renderIds([]), /export type RejectionId = never;\n[\s\S]*export const REJECTION_IDS = \[\] as const/);
  });

  it("the generated rejection ids are current (fix: npm run grammar-sets -- --write)", () => {
    assert.equal(readFileSync(join(import.meta.dirname, "..", IDS_OUTPUT), "utf8"), renderIds(collectRejectionIds()));
  });
});

describe("membersOf", () => {
  it("returns a set's members", () => {
    assert.equal(membersOf("closed.discourseHook"), GRAMMAR_SETS["closed.discourseHook"].members);
  });

  it("throws naming a set that does not exist, even one Object.prototype has", () => {
    assert.throws(() => membersOf("closed.nosuch"), /^Error: no grammar set closed\.nosuch$/);
    assert.throws(() => membersOf("toString"), /no grammar set toString/);
  });
});
