import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const tr = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
/** The program's row 78 rules: each derived term. */
const derived = (program: string) => [...program.matchAll(/^holds\((.*)\) :- holds\((.*)\), on\("t:0\.0"\)\.$/gm)].map((m) => m[1]);

describe("translate: each other (row 78, collectives.md#reciprocal)", () => {
  it("`hewul` gives every ordered pair of distinct members, and no member to itself", async () => {
    const text = "zazozon zalazun zahelan zal vayebel hewul.";
    const t = tr(text);
    assert.deepEqual(t.left, []);
    const pair = (a: string, b: string) => `ayebe(z(${a}),d(${b}))`;
    assert.deepEqual(derived(t.program), [
      pair("azozo", "alazu"),
      pair("azozo", "ahela"),
      pair("alazu", "azozo"),
      pair("alazu", "ahela"),
      pair("ahela", "azozo"),
      pair("ahela", "alazu"),
    ]);
    assert.equal(await ask([text], "zahelan dazozon vayebel."), "yes");
    assert.equal(await ask([text], "zazozon dazozon vayebel."), "unknown");
  });

  it("`hewum` goes both ways: each to the other for two members, no pair for three", async () => {
    assert.deepEqual(derived(tr("zazozon zalazun zal vayebel hewum.").program), ["ayebe(z(azozo),d(alazu))", "ayebe(z(alazu),d(azozo))"]);
    assert.equal(await ask(["zazozon zalazun zal vayebel hewum."], "zalazun dazozon vayebel."), "yes");
    assert.deepEqual(derived(tr("zazozon zalazun zahelan zal vayebel hewum.").program), []);
    assert.equal(await ask(["zazozon zalazun zahelan zal vayebel hewum."], "zazozon dalazun vayebel."), "unknown");
  });

  it("strictly pairwise gives both ways in general, and not the other way round", async () => {
    for (const people of ["zazozon zalazun zam", "zazozon zalazun zahelan zam"]) {
      assert.equal(await ask([`${people} vayebel hewul.`], `${people} vayebel hewum.`), "yes");
      assert.equal(await ask([`${people} vayebel hewum.`], `${people} vayebel hewul.`), "unknown");
    }
  });

  it("a closed list denies the strict claim of everyone else, which says nothing of both ways in general", async () => {
    assert.equal(await ask(["zazozon zalazun zal vayebel hewul."], "zazozon zalazun zal vayebel hewum."), "unknown");
  });

  it("derives nothing with one subject or with an object", () => {
    assert.deepEqual(derived(tr("zazozon vayebel hewul.").program), []);
    assert.deepEqual(derived(tr("zazozon zalazun zal dodozel vayebel hewul.").program), []);
  });
});
