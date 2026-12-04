import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve.js";
import { translate } from "./translate.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "word-slots.csv"), "utf8"),
);
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const program = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;

describe("translate: a reported question (fill-ask-roles.md#blank-in-dependent)", () => {
  it("a blank under `derl` stays open in the content: `cl(owuro(z(blank)))`", async () => {
    const t = program("zazozon vanam derl zar vowurol.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ana\(z\(azozo\),d\(cl\(owuro\(z\(blank\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zazozon vanam derl zar vowurol."], "zazozon vanam derl zar vowurol."), "yes");
  });
});

describe("translate: a clause sequence (clause-sequence.md#clause-sequence)", () => {
  it("`xun` claims the first clause and denies the later one", async () => {
    const said = ["zazozon vehohel xun zazozor vowurol."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ehohe\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(neg\(owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zazozon vowurol."), "no");
    assert.equal(await ask(said, "zazozon vehohel."), "yes");
  });

  it("`xan` claims each clause, one step at a time", async () => {
    const said = ["zazozon vehohel xan zazozor vowurol xan zazozor veruvol."];
    assert.deepEqual(program(...said).left, []);
    assert.equal(await ask(said, "zazozon vowurol."), "yes");
    assert.equal(await ask(said, "zazozon veruvol."), "yes");
  });

  it("`xan` keeps the order as `then(E1, E2)`; `xun` keeps none", () => {
    assert.match(program("zazozon vehohel xan zazozor vowurol.").program, /^holds\(then\(ehohe\(z\(azozo\)\),owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(program("zazozon vehohel xun zazozor vowurol.").program, /then\(/);
  });

  it("a sequence question asks each clause and each `xan` step's order", async () => {
    const said = ["zazozon vehohel xan zazozor vowurol."];
    assert.equal(await ask(said, "zazozon vehohel xan zazozor vowurol."), "yes");
    assert.equal(await ask(said, "zazozon vowurol xan zazozor vehohel."), "unknown");
    assert.equal(await ask(["zazozon vehohel.", "zazozon vowurol."], "zazozon vehohel xan zazozor vowurol."), "unknown");
    assert.equal(await ask(["zazozon vehohel xun zazozor vowurol."], "zazozon vehohel xun zazozor vowurol."), "yes");
    assert.equal(await ask(["zazozon vehohel xun zazozor vowurol."], "zazozon vehohel xan zazozor vowurol."), "no");
  });

  it("`xen` and `xam` stay left", () => {
    assert.equal(program("zazozon vowurol xen zazozor veruvol.").left[0]?.construction, "clauseJoin");
    assert.equal(program("zazozon vehohel xam zalazun vowurol.").left[0]?.construction, "clauseJoin");
  });

  it("each member's first mentions are its own: `nm(Id/m0, d)`, `nm(Id/m1, d)`", async () => {
    const said = ["zazozon dodozel vayebel xan zalazun dabedal vayebel."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ayebe\(z\(azozo\),d\(nm\("t:0\.0\/m0",d\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(ayebe\(z\(alazu\),d\(nm\("t:0\.0\/m1",d\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zazozon dodozel vayebel."), "yes");
    assert.equal(await ask(said, "zalazun dabedal vayebel."), "yes");
  });

  it("a resume in the later member binds the earlier member's first mention", async () => {
    const said = ["zazozon dodozel vayebel xan zodozer veruvol."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(eruvo\(z\(nm\("t:0\.0\/m0",d\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zodozel veruvol."), "yes");
  });

  it("a `xun` member's first mention is denied by kind", async () => {
    const said = ["zazozon dodozel vayebel xun zalazun dabedal vayebel."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(neg\(ayebe\(z\(alazu\),d\(abeda\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zalazun dabedal vayebel."), "no");
    assert.equal(await ask(said, "zazozon dodozel vayebel."), "yes");
  });
});

describe("translate: a later clause's discourse hooks (discourse-hooks.md#discourse-placements)", () => {
  const notes = (...texts: string[]) => program(...texts).notes.map((n) => `${n.reading} ${n.frame.key}`);

  it("a kept hook goes to the notes, and each clause stands", async () => {
    const said = ["zazozon vowurol xan al zalazun vezuvel."];
    assert.deepEqual(program(...said).left, []);
    assert.deepEqual(notes(...said), ["t:0.0/m1 hookJob:discourse"]);
    assert.equal(await ask(said, "yel zalazun vezuvel."), "yes");
    assert.equal(await ask(said, "yel zazozon vowurol."), "yes");
  });

  it("a withdrawing hook links to the clause before it, which writes no rule and is no `then` step", async () => {
    const t = program("zazozon vowurol xan el zalazun vezuvel.");
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ezuve\(z\(alazu\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /owuro|then\(/);
    const said = ["zazozon vowurol xan al el zalazun vezuvel."];
    assert.deepEqual(notes(...said), ["t:0.0/m1 hookJob:discourse", "t:0.0/m1 hookJob:discourse"]);
    assert.equal(await ask(said, "yel zalazun vezuvel."), "yes");
    assert.equal(await ask(said, "yel zazozon vowurol."), "unknown");
  });

  it("an excepting hook skips its named member in the clause before it", async () => {
    const said = ["zazozon zalazun zal vewobol xan ul zalazun vewobol vul."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ewobo\(z\(X\)\)\) :- member\(ls\("t:0\.0\/m0",z\),X,G\), X!=alazu, on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "yel zalazun vewobol."), "no");
    assert.equal(await ask(said, "yel zazozon vewobol."), "yes");
    assert.equal(await ask(["zuvayal vowurol xan ul zalazun vowurol vul."], "yel zalazun vowurol."), "no");
  });

  it("after a linker, each hook of a run does its job", async () => {
    const said = ["zazozon vowurol. xahom al el zalazun vezuvel."];
    assert.deepEqual(program(...said).left, []);
    assert.equal(await ask(said, "yel zalazun vezuvel."), "yes");
    assert.equal(await ask(said, "yel zazozon vowurol."), "unknown");
  });
});

describe("translate: list ids, keyed by the reading that holds the list", () => {
  it("a list in a content clause is not the outer list", async () => {
    const said = ["zodozel zogozel zal vanam darl zar vowurol."];
    const t = program(...said);
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ana\(z\(ls\("t:0\.0",z\)\),d\(cl\(owuro\(z\(ls\("t:0\.0\/d",z\)\)\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(said, "zodozel vowurol."), "unknown");
  });
});
