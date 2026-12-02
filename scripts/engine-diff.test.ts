import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { runEngines } from "./engine-diff.js";
import {
  compact,
  diffRecords,
  differenceClass,
  fromSaved,
  parseOnly,
  parseValue,
  sentenceKey,
  substitutions,
  summarize,
  textValue,
  toSaved,
  type EngineRecords,
} from "./lib/engine-diff-record.js";

const records = (kind: "parse" | "read", entries: Record<string, string>): EngineRecords => ({ [kind]: new Map(Object.entries(entries)) });

describe("engine-diff records", () => {
  it("keeps short values and hashes long ones", () => {
    assert.equal(compact("z-dog"), "z-dog");
    const long = "x".repeat(41);
    assert.match(compact(long), /^#[0-9a-f]{12}$/);
    assert.equal(compact(long), compact(long));
    assert.equal(parseValue({ gloss: "z-dog" }), "accept z-dog");
    assert.equal(parseValue({ rejection: "sentenceEndMark" }), "reject sentenceEndMark");
    assert.equal(textValue({ error: "boom" }), "error boom");
  });

  it("classes each difference by kind", () => {
    assert.equal(differenceClass("parse", "accept a", "reject b"), "parse: accept to reject");
    assert.equal(differenceClass("sub", "reject a", "reject b"), "sub: rejection changed");
    assert.equal(differenceClass("parse", "accept a", "accept b"), "parse: gloss changed");
    assert.equal(differenceClass("read", "a", "error b"), "read: output to error");
    assert.equal(differenceClass("solve", "a", "b"), "solve: output changed");
    assert.equal(differenceClass("read", undefined, "b"), "read: added");
    assert.equal(differenceClass("read", "a", undefined), "read: removed");
  });

  it("finds no difference between equal runs, and each one between different runs", () => {
    const a = records("parse", { k1: "accept a", k2: "reject x" });
    assert.deepEqual(diffRecords(a, records("parse", { k2: "reject x", k1: "accept a" })), []);
    const b = records("parse", { k1: "reject y", k3: "accept c" });
    const found = diffRecords(a, b, new Map([["k1", "one"]]));
    assert.deepEqual(
      found.map((d) => [d.cls, d.text ?? d.key]),
      [
        ["parse: accept to reject", "one"],
        ["parse: removed", "k2"],
        ["parse: added", "k3"],
      ],
    );
    // Kinds the new run did not make are not compared.
    assert.deepEqual(diffRecords({ ...a, ...records("read", { k1: "r" }) }, a), []);
    const lines = summarize(found, 1);
    assert.equal(lines[0], "3 differences");
    assert.equal(lines.length, 1 + 3 * 2);
  });

  it("round-trips a saved run and keeps the kinds an --only save did not make", () => {
    const first = toSaved({ ...records("parse", { b: "1", a: "2" }), ...records("read", { a: "r" }) });
    const second = toSaved(records("parse", { a: "3" }), first);
    assert.deepEqual(second.kinds, { parse: { a: "3" }, read: { a: "r" } });
    assert.deepEqual(fromSaved(first).parse, new Map([["a", "2"], ["b", "1"]]));
  });

  it("reads --only and refuses an unknown kind", () => {
    assert.deepEqual(parseOnly(undefined), ["parse", "sub", "read", "solve"]);
    assert.deepEqual(parseOnly("parse,solve"), ["parse", "solve"]);
    assert.throws(() => parseOnly("parse,gloss"), /unknown kind "gloss"/);
  });

  it("substitutes each group form at each open position, once per sentence", () => {
    const groups = new Map([["v", ["vela", "vemo"]], ["-", ["al", "el"]]]);
    assert.deepEqual(substitutions(["za", "vela", "el"], [{ at: 1, group: "v" }, { at: 2, group: "-" }], groups), ["za vemo el", "za vela al"]);
  });
});

describe("engine-diff run", () => {
  it("records accept with the gloss, reject with the rejection id, and the reading", async () => {
    const ok = "zazozon vehohel el bedohel.";
    const bad = "zazozon vehohel el bedohel?";
    const run = await runEngines(["parse", "read"], [ok, bad]);
    assert.equal(run.records.parse!.get(sentenceKey(ok)), "accept z-Azozon | v-sit | [at | b-table]");
    assert.equal(run.records.parse!.get(sentenceKey(bad)), "reject sentenceEndMark");
    assert.match(run.records.read!.get(sentenceKey(ok))!, /^#[0-9a-f]{12}$/);
    assert.match(run.records.read!.get(sentenceKey(bad))!, /^error /);
    assert.equal(run.texts.get(sentenceKey(ok)), ok);
  });
});
