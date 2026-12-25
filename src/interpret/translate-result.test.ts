import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { ownProgram, translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const rule = (head: string) => new RegExp(`^holds\\(${head.replace(/[()]/g, "\\$&")}\\) :- on\\("t:0\\.0"\\)\\.$`, "m");

describe("translate: row 79, the result hinge `hahom` (more-hinges.md#result-hinge)", () => {
  it("claims the event, the result after `blarl`, and the link cause(Event, Result)", async () => {
    const t = translate(logOf("zazozon vowurol hahom blarl zalazun veruvol."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["owuro(z(azozo))", "eruvo(z(alazu))", "cause(owuro(z(azozo)),eruvo(z(alazu)))"]) assert.match(t.program, rule(head));
    assert.equal(await ask(["zazozon vowurol hahom blarl zalazun veruvol."], "zalazun veruvol."), "yes");
  });

  it("with a degree word the result is still claimed", async () => {
    assert.equal(await ask(["zazozon welazem hadurom vowurol hahom blarl zalazun veruvol."], "zalazun veruvol."), "yes");
  });

  it("a `bl-` noun names the result as its kind", () => {
    const t = translate(logOf("zazozon welazem gadamul hahom blezuvel."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["ezuve", "cause(isa(azozo,adamu),ezuve)"]) assert.match(t.program, rule(head));
  });

  it("a front stance word over the hinge stays left, by the stance's own lack of a row", () => {
    const t = translate(logOf("thevemem zazozon vowurol hahom blarl zalazun veruvol."), { lexicon: tables });
    assert.deepEqual(t.left.map((l) => l.key), ["slot:stance"]);
  });
});

describe("translate: row 90, *so that* `thovam` (dependents.md#so-that)", () => {
  it("claims the event and your aim for the outcome, not the outcome", async () => {
    const text = "zazozon vowurol thovam blarl zalazun vehohel.";
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["owuro(z(azozo))", "aim(owuro(z(azozo)),ehohe(z(alazu)))"]) assert.match(t.program, rule(head));
    assert.doesNotMatch(t.program, rule("ehohe(z(alazu))"));
    // "Unlike `thahum`, it does not claim the outcome happened."
    assert.equal(await ask([text], "zalazun vehohel."), "unknown");
    assert.equal(await ask([text], "zazozon vowurol."), "yes");
  });

  it("a `bl-` word in place of `blarl` stays left", () => {
    assert.deepEqual(translate(logOf("zazozon vowurol thovam blalazun."), { lexicon: tables }).left.map((l) => l.key), ["overlay:clause_hinge:stance"]);
  });
});

describe("translate: row 91, *whereas* `hezem` (dependents.md#hinges)", () => {
  it("claims both facts, with no marker", async () => {
    const text = "zazozon vowurol hezem blarl zalazun vezuvel.";
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.deepEqual(ownProgram(t.program).split("\n").filter((l) => /^holds\(/.test(l)), ['holds(owuro(z(azozo))) :- on("t:0.0").', 'holds(ezuve(z(alazu))) :- on("t:0.0").']);
    assert.equal(await ask([text], "zalazun vezuvel."), "yes");
    assert.equal(await ask([text], "zazozon vowurol."), "yes");
  });

  it("follows from its two facts, however they were said, and *although*, *because* and *result* do not", async () => {
    for (const text of ["zazozon vowurol xan zalazun vezuvel.", "zazozon vowurol. zalazun vezuvel."]) {
      assert.equal(await ask([text], "zazozon vowurol hezem blarl zalazun vezuvel."), "yes", text);
      for (const hinge of ["thezem", "thahum", "hahom"]) assert.equal(await ask([text], `zazozon vowurol ${hinge} blarl zalazun vezuvel.`), "unknown", `${text} ${hinge}`);
    }
    assert.equal(await ask(["zazozon vowurol."], "zazozon vowurol hezem blarl zalazun vezuvel."), "unknown");
  });
});

describe("translate: *therefore* claims the link of *because* and *result* (sentence-linkers.md#sentence-linkers)", () => {
  it("answers both hinges, the one way round", async () => {
    const said = ["zazozon vowurol. xahom zalazun vezuvel."];
    for (const right of ["zalazun vezuvel thahum blarl zazozon vowurol.", "zalazun vezuvel thomam thahum blarl zazozon vowurol.", "zazozon vowurol hahom blarl zalazun vezuvel."]) assert.equal(await ask(said, right), "yes", right);
    for (const turned of ["zazozon vowurol thahum blarl zalazun vezuvel.", "zalazun vezuvel hahom blarl zazozon vowurol."]) assert.equal(await ask(said, turned), "unknown", turned);
  });
});
