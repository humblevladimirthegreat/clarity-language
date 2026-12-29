// A join's vowel and ending where it names nobody (translate-unnamed.ts), and the other join endings a claim is read with.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { couldBe, follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { clashes } from "./solve.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
/** Each question's answer, with nothing reported left out of it or of the log. */
const check = async (said: string[], answers: Record<string, string>): Promise<void> => {
  const log = read(...said);
  for (const [asked, right] of Object.entries(answers)) {
    const answer = await follows(log, readText(asked, tables)[0]!, { lexicon: tables });
    assert.deepEqual([answer.verdict, answer.left], [right, []], `${said.join(" ")} ? ${asked}`);
  }
};
const clash = async (...said: string[]): Promise<number> => (await clashes(read(...said), { lexicon: tables })).clashes.length;

describe("someone a join leaves unnamed (joins.md#unspecified-member-r-phrase)", () => {
  it("*one of these* names neither, and is held by any one of them", async () => {
    await check(["zazozon zalazun zar vowurol."], { "zazozon vowurol.": "unknown", "zazozon zalazun zar vowurol.": "yes", "zar vowurol.": "yes", "zahelan zur vowurol.": "yes", "zazozon zur vowurol.": "unknown" });
    await check(["zazozon zalazun zar vowurol.", "zazozon vowurol vul."], { "zalazun vowurol.": "yes" });
    await check(["zazozon vowurol."], { "zazozon zalazun zar vowurol.": "yes", "zar vowurol.": "yes", "zalazun zur vowurol.": "yes", "zazozon zur vowurol.": "unknown" });
    await check(["zazozon zalazun zem vowurol."], { "zar vowurol.": "unknown" });
  });

  it("*something else* denies nothing of the ones it is none of", async () => {
    await check(["zazozon vowurol vur."], { "zazozon vowurol vul.": "unknown", "zazozon vowurol.": "unknown", "zazozon var.": "yes", "zazozon vowurol val.": "no" });
    for (const other of ["zur", "zurx"]) await check([`zazozon zalazun ${other} vowurol.`], { "zazozon vowurol.": "unknown", "zalazun vowurol.": "unknown", "zar vowurol.": "yes", [`zazozon zalazun ${other} vowurol.`]: "yes" });
    // One other is not *some others*.
    await check(["zahelan vowurol."], { "zazozon zalazun zur vowurol.": "yes", "zazozon zalazun zurx vowurol.": "unknown" });
    await check(["zazozon dalazun dur vayebel."], { "zazozon dalazun vayebel.": "unknown", "zazozon dar vayebel.": "yes", "zazozon dalazun dal vayebel.": "no" });
  });

  it("clashes with a list closed to everyone else, and not with one more denial", async () => {
    assert.equal(await clash("zazozon zal vowurol.", "zazozon zur vowurol."), 1);
    assert.equal(await clash("zazozon vowurol val.", "zazozon vowurol vur."), 1);
    assert.equal(await clash("zazozon zam vowurol.", "zazozon zur vowurol."), 0);
    assert.equal(await clash("zazozon zur vowurol.", "zalazun vowurol vul."), 0);
  });

  it("a blank asks the question of its own vowel (fill-ask-roles.md#fill-ask-arity)", async () => {
    await check(["zazozon vanam derl zar vowurol."], { "zazozon vanam derl zur vowurol.": "unknown", "zazozon vanam derl zar vowurol.": "yes" });
  });
});

describe("nobody and nothing (joins.md#standalone-phrase)", () => {
  it("deny the act of everyone, and *something* contradicts them", async () => {
    await check(["zazozon dal vayebel."], { "zazozon dar vayebel.": "no", "zazozon dalazun vayebel.": "no", "zazozon dal vayebel.": "yes" });
    await check(["zazozon dar vayebel."], { "zazozon dal vayebel.": "no", "zazozon dalazun vayebel.": "unknown" });
    await check(["zal vowurol."], { "zazozon vowurol.": "no", "zar vowurol.": "no" });
    await check(["zazozon val."], { "zazozon vowurol.": "no", "zalazun vowurol.": "unknown" });
    assert.equal(await clash("zal vowurol.", "zar vowurol."), 1);
  });
});

describe("a list denied as a whole (set-joins.md#and-or-and-denying-a-whole-list)", () => {
  it("whoever filled an unsaid part did it, so *nobody* is false and each named one stays open (pronouns.md#whoever-it-was)", async () => {
    await check(["dazozon vowurol. zwuzur vozuyel."], { "zal vowurol.": "no", "zal vozuyel.": "no", "zalazun zal vowurol.": "unknown", "zalazun vowurol.": "unknown", "zal vezuvel.": "unknown" });
    await check(["zazozon vowurol. zwudur vozuyel."], { "zal vozuyel.": "no", "zalazun zal vozuyel.": "unknown", "zalazun vozuyel.": "unknown" });
  });

  it("whoever filled an unsaid part is the one a closed list lets do it (joins.md#join-endings)", async () => {
    await check(["zazozon zal vowurol. dazozon vowurol. zwuzur vozuyel."], { "zazozon vozuyel.": "yes", "zalazun vozuyel.": "unknown" });
    await check(["dazozon vowurol. zwuzur vozuyel. zazozon zal vowurol."], { "zazozon vozuyel.": "yes" });
    await check(["zazozon zal vowurol. dazozon vowurol. zwuzur vozuyel vul."], { "zazozon vozuyel.": "no" });
    for (const said of ["zazozon zam vowurol.", "zazozon zalazun zal vowurol.", "zazozon zal vezuvel."]) await check([`${said} dazozon vowurol. zwuzur vozuyel.`], { "zazozon vozuyel.": "unknown" });
  });

  it("*not just X* leaves X open, and only X alone cannot be", async () => {
    await check(["zazozon vowurol val vul."], { "zazozon vowurol.": "unknown", "zazozon vozuyel.": "unknown", "zazozon vowurol val.": "no" });
    await check(["zahelan zal zul vozuyel."], { "zahelan vozuyel.": "unknown", "zahelan zal vozuyel.": "no" });
    await check(["zodozel gelazem gal gul."], { "zodozel gelazem.": "unknown" });
    await check(["zazozon zalazun zam vowurol."], { "zazozon zal zul vowurol.": "yes" });
    assert.equal(await clash("zazozon dalazun dal dul vayebel.", "zazozon dalazun dal vayebel."), 1);
  });

  it("*not neither* is one of them at least, which *not both* does not say", async () => {
    await check(["zalazun dedal dehedel dal dul vozedal."], { "zalazun dedal dehedel dul dul vozedal.": "unknown", "zalazun dedal vozedal.": "unknown" });
    await check(["zalazun dedal dehedel dul dul vozedal."], { "zalazun dedal dehedel dal dul vozedal.": "unknown" });
    await check(["zazozon vowurol vozuyel vul vul."], { "zazozon vozuyel vowurol vaem.": "yes", "zazozon vowurol.": "unknown" });
  });

  it("a denied list inside an *and* list denies its own items (list-structure.md#fence-nesting)", async () => {
    await check(["zazedal gerulol gamezem gul gelazem gal."], { "zazedal gelazem.": "yes", "zazedal gerulol.": "no", "zazedal gamezem.": "no" });
    await check(["zazozon zalazun zul zahelan zal vowurol."], { "zahelan vowurol.": "yes", "zazozon vowurol.": "no", "zalazun vowurol.": "no", "zalon vowurol.": "no" });
    await check(["zazozon zul zal vowurol."], { "zazozon vowurol.": "no", "zalazun vowurol.": "no", "zazozon zul zal vowurol.": "yes" });
    await check(["zazozon vowurol vozuyel vul vam."], { "zazozon vozuyel.": "no", "zazozon veruvol.": "unknown" });
  });

  it("a list inside a list is an item of the list around it (list-structure.md#fence-nesting)", async () => {
    await check(["zazozon zalazun zel zahelan zal vowurol."], { "zahelan vowurol.": "yes", "zazozon vowurol.": "unknown", "zalon vowurol.": "no", "zazozon zalazun zel zahelan zal vowurol.": "yes" });
    await check(["zazozon zalazun zal zahelan zel vowurol.", "zahelan vowurol vul."], { "zazozon vowurol.": "yes", "zalazun vowurol.": "yes" });
    await check(["zazozon zalazun zal zahelan zul vowurol."], { "zahelan vowurol.": "no", "zazozon vowurol.": "unknown", "zazozon zalazun zal zul vowurol.": "yes" });
    await check(["zazozon zul zalazun zul vowurol."], { "zazozon vowurol.": "yes", "zalazun vowurol.": "no" });
    await check(["zazozon vowurol vozuyel vul veruvol vael."], { "zazozon vowurol.": "unknown", "zazozon veruvol.": "unknown" });
    assert.equal(await clash("zazozon zalazun zal zahelan zel vowurol.", "zalazun vowurol vul.", "zahelan vowurol vul."), 1);
  });
});

describe("what an ending adds to a list, asked by a question with it", () => {
  it("a fixed phrase, a free choice, and a closed list no rule closes", async () => {
    await check(["zalazun zahelan zan dedal vozedal."], { "zalazun zahelan zal dedal vozedal.": "unknown", "zalazun dedal vozedal.": "yes", "zalazun zahelan zam dedal vozedal.": "yes" });
    await check(["zazozon vowurol vul."], { "zazozon vowurol vuel.": "unknown" });
    await check(["zazozon vowurol vuel."], { "zazozon vowurol vul.": "yes" });
    await check(["zazozon vowurol xam zalazun veruvol."], { "zazozon vowurol xal zalazun veruvol.": "unknown", "zalazun veruvol.": "yes" });
    await check(["zazozon vowurol xal zalazun veruvol."], { "zazozon vowurol xam zalazun veruvol.": "yes" });
  });

  it("a closing is no part of what could be, nor of what is ruled out", async () => {
    const could = async (said: string, asked: string) => (await couldBe(read(said), readText(asked, tables)[0]!, { lexicon: tables })).verdict;
    assert.equal(await could("zazozon zalazun zael vowurol.", "zazozon vowurol xal zalazun vowurol."), "yes");
    assert.equal(await could("zazozon zalazun zel vowurol.", "zazozon vowurol xal zalazun vowurol."), "no");
  });
});
