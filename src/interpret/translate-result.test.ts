import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { ownProgram, translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const rule = (head: string) => new RegExp(`^holds\\(${head.replace(/[()]/g, "\\$&")}\\) :- on\\("t:0\\.0"\\)\\.$`, "m");

describe(ab("translate: row 79, the result hinge `hahom` (more-hinges.md#result-hinge)"), () => {
  it(ab("claims the event, the result after `blarl`, and the link cause(Event, Result)"), async () => {
    const t = translate(logOf(ab("zazozon vowurol hahom blarl zalazun veruvol.")), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["owuro(z(azozo))", "eruvo(z(alazu))", "cause(owuro(z(azozo)),eruvo(z(alazu)))"]) assert.match(t.program, rule(head));
    assert.equal(await ask([ab("zazozon vowurol hahom blarl zalazun veruvol.")], ab("zalazun veruvol.")), "yes");
  });

  it("with a degree word the result is still claimed", async () => {
    assert.equal(await ask([ab("zazozon welazem hadurom vowurol hahom blarl zalazun veruvol.")], ab("zalazun veruvol.")), "yes");
  });

  it("the degree word says how the event led there, so the event led there without it, and only where its own sentence says so", async () => {
    const tired = ab("zazozon welazem gadamul hahom blarl zalazun veruvol.");
    for (const right of [tired, ab("zazozon gadamul hahom blarl zalazun veruvol.")]) assert.equal(await ask([tired], right), "yes", right);
    // That he is very tired is said apart from what his being tired led to.
    assert.equal(await ask([ab("zazozon welazem gadamul. zazozon gadamul hahom blarl zalazun veruvol.")], tired), "unknown");
    assert.equal(await ask([ab("zazozon gadamul hahom blarl zalazun veruvol.")], tired), "unknown");
  });

  it("the event led there, however it went", async () => {
    for (const said of [ab("zazozon vowurol welazem hadurom hahom blarl zalazun veruvol."), ab("zazozon welazem hadurom vowurol hahom blarl zalazun veruvol.")]) {
      for (const right of [ab("zazozon vowurol hahom blarl zalazun veruvol."), ab("zazozon hadurom vowurol hahom blarl zalazun veruvol."), said]) assert.equal(await ask([said], right), "yes", right);
    }
    assert.equal(await ask([ab("zazozon vowurol hahom blarl zalazun veruvol.")], ab("zazozon hadurom vowurol hahom blarl zalazun veruvol.")), "unknown");
    // *Because* names the reason as it was given: the haste may be the whole of it.
    assert.equal(await ask([ab("zalazun veruvol thahum blarl zazozon hadurom vowurol.")], ab("zalazun veruvol thahum blarl zazozon vowurol.")), "unknown");
  });

  it("a `bl-` noun names the result as its kind", () => {
    const t = translate(logOf(ab("zazozon welazem gadamul hahom blezuvel.")), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["ezuve", ab('cause(isa(azozo,kd(adamu,w(dt("slot:nextDescriber","welazem")))),ezuve)', "welazem")]) assert.match(t.program, rule(head));
  });

  it("a front stance word over the hinge stays left, by the stance's own lack of a row", () => {
    const t = translate(logOf(ab("thevemem zazozon vowurol hahom blarl zalazun veruvol.")), { lexicon: tables });
    assert.deepEqual(t.left.map((l) => l.key), ["slot:stance"]);
  });
});

describe(ab("translate: row 90, *so that* `thovam` (dependents.md#so-that)"), () => {
  it("claims the event and your aim for the outcome, not the outcome", async () => {
    const text = ab("zazozon vowurol thovam blarl zalazun vehohel.");
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    for (const head of ["owuro(z(azozo))", "aim(owuro(z(azozo)),ehohe(z(alazu)))"]) assert.match(t.program, rule(head));
    assert.doesNotMatch(t.program, rule("ehohe(z(alazu))"));
    // "Unlike `thahum`, it does not claim the outcome happened."
    assert.equal(await ask([text], ab("zalazun vehohel.")), "unknown");
    assert.equal(await ask([text], ab("zazozon vowurol.")), "yes");
  });

  it(ab("a `bl-` word in place of `blarl` stays left"), () => {
    assert.deepEqual(translate(logOf(ab("zazozon vowurol thovam blalazun.")), { lexicon: tables }).left.map((l) => l.key), ["overlay:clause_hinge:stance"]);
  });
});

describe(ab("translate: row 91, *whereas* `hezem` (dependents.md#hinges)"), () => {
  it("claims both facts, with no marker", async () => {
    const text = ab("zazozon vowurol hezem blarl zalazun vezuvel.");
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.deepEqual(ownProgram(t.program).split("\n").filter((l) => /^holds\(/.test(l)), ['holds(owuro(z(azozo))) :- on("t:0.0").', 'holds(ezuve(z(alazu))) :- on("t:0.0").']);
    assert.equal(await ask([text], ab("zalazun vezuvel.")), "yes");
    assert.equal(await ask([text], ab("zazozon vowurol.")), "yes");
  });

  it("follows from its two facts, however they were said, and *although*, *because* and *result* do not", async () => {
    for (const text of [ab("zazozon vowurol xan zalazun vezuvel."), ab("zazozon vowurol. zalazun vezuvel.")]) {
      assert.equal(await ask([text], ab("zazozon vowurol hezem blarl zalazun vezuvel.")), "yes", text);
      for (const hinge of [ab("thezem"), ab("thahum"), ab("hahom")]) assert.equal(await ask([text], ab(`zazozon vowurol ${hinge} blarl zalazun vezuvel.`)), "unknown", `${text} ${hinge}`);
    }
    assert.equal(await ask([ab("zazozon vowurol.")], ab("zazozon vowurol hezem blarl zalazun vezuvel.")), "unknown");
  });
});

describe("translate: *therefore* claims the link of *because* and *result* (sentence-linkers.md#sentence-linkers)", () => {
  it("answers both hinges, the one way round", async () => {
    const said = [ab("zazozon vowurol. xahom zalazun vezuvel.")];
    for (const right of [ab("zalazun vezuvel thahum blarl zazozon vowurol."), ab("zalazun vezuvel thomam thahum blarl zazozon vowurol."), ab("zazozon vowurol hahom blarl zalazun vezuvel.")]) assert.equal(await ask(said, right), "yes", right);
    for (const turned of [ab("zazozon vowurol thahum blarl zalazun vezuvel."), ab("zalazun vezuvel hahom blarl zazozon vowurol.")]) assert.equal(await ask(said, turned), "unknown", turned);
  });
});
