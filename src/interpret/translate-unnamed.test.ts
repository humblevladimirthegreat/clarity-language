// A join's vowel and ending where it names nobody (translate-unnamed.ts), and the other join endings a claim is read with.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { couldBe, follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { clashes } from "./solve.js";
import { ab } from "../ageben-marks.js";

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
    await check([ab("zazozon zalazun zar vowurol.")], { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon zalazun zar vowurol.")]: "yes", [ab("zar vowurol.")]: "yes", [ab("zahelan zur vowurol.")]: "yes", [ab("zazozon zur vowurol.")]: "unknown" });
    await check([ab("zazozon zalazun zar vowurol."), ab("zazozon vowurol vul.")], { [ab("zalazun vowurol.")]: "yes" });
    await check([ab("zazozon vowurol.")], { [ab("zazozon zalazun zar vowurol.")]: "yes", [ab("zar vowurol.")]: "yes", [ab("zalazun zur vowurol.")]: "yes", [ab("zazozon zur vowurol.")]: "unknown" });
    await check([ab("zazozon zalazun zem vowurol.")], { [ab("zar vowurol.")]: "unknown" });
  });

  it("*something else* denies nothing of the ones it is none of", async () => {
    await check([ab("zazozon vowurol vur.")], { [ab("zazozon vowurol vul.")]: "unknown", [ab("zazozon vowurol.")]: "unknown", [ab("zazozon var.")]: "yes", [ab("zazozon vowurol val.")]: "no" });
    for (const other of [ab("zur"), ab("zurx")]) await check([ab(`zazozon zalazun ${other} vowurol.`)], { [ab("zazozon vowurol.")]: "unknown", [ab("zalazun vowurol.")]: "unknown", [ab("zar vowurol.")]: "yes", [ab(`zazozon zalazun ${other} vowurol.`)]: "yes" });
    // One other is not *some others*.
    await check([ab("zahelan vowurol.")], { [ab("zazozon zalazun zur vowurol.")]: "yes", [ab("zazozon zalazun zurx vowurol.")]: "unknown" });
    await check([ab("zazozon dalazun dur vayebel.")], { [ab("zazozon dalazun vayebel.")]: "unknown", [ab("zazozon dar vayebel.")]: "yes", [ab("zazozon dalazun dal vayebel.")]: "no" });
  });

  it("clashes with a list closed to everyone else, and not with one more denial", async () => {
    assert.equal(await clash(ab("zazozon zal vowurol."), ab("zazozon zur vowurol.")), 1);
    assert.equal(await clash(ab("zazozon vowurol val."), ab("zazozon vowurol vur.")), 1);
    assert.equal(await clash(ab("zazozon zam vowurol."), ab("zazozon zur vowurol.")), 0);
    assert.equal(await clash(ab("zazozon zur vowurol."), ab("zalazun vowurol vul.")), 0);
  });

  it("a blank asks the question of its own vowel (fill-ask-roles.md#fill-ask-arity)", async () => {
    await check([ab("zazozon vanam derl zar vowurol.")], { [ab("zazozon vanam derl zur vowurol.")]: "unknown", [ab("zazozon vanam derl zar vowurol.")]: "yes" });
  });
});

describe("nobody and nothing (joins.md#standalone-phrase)", () => {
  it("deny the act of everyone, and *something* contradicts them", async () => {
    await check([ab("zazozon dal vayebel.")], { [ab("zazozon dar vayebel.")]: "no", [ab("zazozon dalazun vayebel.")]: "no", [ab("zazozon dal vayebel.")]: "yes" });
    await check([ab("zazozon dar vayebel.")], { [ab("zazozon dal vayebel.")]: "no", [ab("zazozon dalazun vayebel.")]: "unknown" });
    await check([ab("zal vowurol.")], { [ab("zazozon vowurol.")]: "no", [ab("zar vowurol.")]: "no" });
    await check([ab("zazozon val.")], { [ab("zazozon vowurol.")]: "no", [ab("zalazun vowurol.")]: "unknown" });
    assert.equal(await clash(ab("zal vowurol."), ab("zar vowurol.")), 1);
  });
});

describe("a list denied as a whole (set-joins.md#and-or-and-denying-a-whole-list)", () => {
  it("whoever filled an unsaid part did it, so *nobody* is false and each named one stays open (pronouns.md#whoever-it-was)", async () => {
    await check([ab("dazozon vowurol. zwuzur vozuyel.")], { [ab("zal vowurol.")]: "no", [ab("zal vozuyel.")]: "no", [ab("zalazun zal vowurol.")]: "unknown", [ab("zalazun vowurol.")]: "unknown", [ab("zal vezuvel.")]: "unknown" });
    await check([ab("zazozon vowurol. zwudur vozuyel.")], { [ab("zal vozuyel.")]: "no", [ab("zalazun zal vozuyel.")]: "unknown", [ab("zalazun vozuyel.")]: "unknown" });
  });

  it("whoever filled an unsaid part is the one a closed list lets do it (joins.md#join-endings)", async () => {
    await check([ab("zazozon zal vowurol. dazozon vowurol. zwuzur vozuyel.")], { [ab("zazozon vozuyel.")]: "yes", [ab("zalazun vozuyel.")]: "unknown" });
    await check([ab("dazozon vowurol. zwuzur vozuyel. zazozon zal vowurol.")], { [ab("zazozon vozuyel.")]: "yes" });
    await check([ab("zazozon zal vowurol. dazozon vowurol. zwuzur vozuyel vul.")], { [ab("zazozon vozuyel.")]: "no" });
    for (const said of [ab("zazozon zam vowurol."), ab("zazozon zalazun zal vowurol."), ab("zazozon zal vezuvel.")]) await check([ab(`${said} dazozon vowurol. zwuzur vozuyel.`)], { [ab("zazozon vozuyel.")]: "unknown" });
  });

  it("*not just X* leaves X open, and only X alone cannot be", async () => {
    await check([ab("zazozon vowurol val vul.")], { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon vozuyel.")]: "unknown", [ab("zazozon vowurol val.")]: "no" });
    await check([ab("zahelan zal zul vozuyel.")], { [ab("zahelan vozuyel.")]: "unknown", [ab("zahelan zal vozuyel.")]: "no" });
    await check([ab("zodozel gelazem gal gul.")], { [ab("zodozel gelazem.")]: "unknown" });
    await check([ab("zazozon zalazun zam vowurol.")], { [ab("zazozon zal zul vowurol.")]: "yes" });
    assert.equal(await clash(ab("zazozon dalazun dal dul vayebel."), ab("zazozon dalazun dal vayebel.")), 1);
  });

  it("*not neither* is one of them at least, which *not both* does not say", async () => {
    await check([ab("zalazun dedal dehedel dal dul vozedal.")], { [ab("zalazun dedal dehedel dul dul vozedal.")]: "unknown", [ab("zalazun dedal vozedal.")]: "unknown" });
    await check([ab("zalazun dedal dehedel dul dul vozedal.")], { [ab("zalazun dedal dehedel dal dul vozedal.")]: "unknown" });
    await check([ab("zazozon vowurol vozuyel vul vul.")], { [ab("zazozon vozuyel vowurol vaem.")]: "yes", [ab("zazozon vowurol.")]: "unknown" });
  });

  it("a denied list inside an *and* list denies its own items (list-structure.md#fence-nesting)", async () => {
    await check([ab("zazedal gerulol gamezem gul gelazem gal.")], { [ab("zazedal gelazem.")]: "yes", [ab("zazedal gerulol.")]: "no", [ab("zazedal gamezem.")]: "no" });
    await check([ab("zazozon zalazun zul zahelan zal vowurol.")], { [ab("zahelan vowurol.")]: "yes", [ab("zazozon vowurol.")]: "no", [ab("zalazun vowurol.")]: "no", [ab("zalon vowurol.")]: "no" });
    await check([ab("zazozon zul zal vowurol.")], { [ab("zazozon vowurol.")]: "no", [ab("zalazun vowurol.")]: "no", [ab("zazozon zul zal vowurol.")]: "yes" });
    await check([ab("zazozon vowurol vozuyel vul vam.")], { [ab("zazozon vozuyel.")]: "no", [ab("zazozon veruvol.")]: "unknown" });
  });

  it("a list inside a list is an item of the list around it (list-structure.md#fence-nesting)", async () => {
    await check([ab("zazozon zalazun zel zahelan zal vowurol.")], { [ab("zahelan vowurol.")]: "yes", [ab("zazozon vowurol.")]: "unknown", [ab("zalon vowurol.")]: "no", [ab("zazozon zalazun zel zahelan zal vowurol.")]: "yes" });
    await check([ab("zazozon zalazun zal zahelan zel vowurol."), ab("zahelan vowurol vul.")], { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "yes" });
    await check([ab("zazozon zalazun zal zahelan zul vowurol.")], { [ab("zahelan vowurol.")]: "no", [ab("zazozon vowurol.")]: "unknown", [ab("zazozon zalazun zal zul vowurol.")]: "yes" });
    await check([ab("zazozon zul zalazun zul vowurol.")], { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "no" });
    await check([ab("zazozon vowurol vozuyel vul veruvol vael.")], { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon veruvol.")]: "unknown" });
    assert.equal(await clash(ab("zazozon zalazun zal zahelan zel vowurol."), ab("zalazun vowurol vul."), ab("zahelan vowurol vul.")), 1);
  });
});

describe("what an ending adds to a list, asked by a question with it", () => {
  it("a fixed phrase, a free choice, and a closed list no rule closes", async () => {
    await check([ab("zalazun zahelan zan dedal vozedal.")], { [ab("zalazun zahelan zal dedal vozedal.")]: "unknown", [ab("zalazun dedal vozedal.")]: "yes", [ab("zalazun zahelan zam dedal vozedal.")]: "yes" });
    await check([ab("zazozon vowurol vul.")], { [ab("zazozon vowurol vuel.")]: "unknown" });
    await check([ab("zazozon vowurol vuel.")], { [ab("zazozon vowurol vul.")]: "yes" });
    await check([ab("zazozon vowurol xam zalazun veruvol.")], { [ab("zazozon vowurol xal zalazun veruvol.")]: "unknown", [ab("zalazun veruvol.")]: "yes" });
    await check([ab("zazozon vowurol xal zalazun veruvol.")], { [ab("zazozon vowurol xam zalazun veruvol.")]: "yes" });
  });

  it("a closing is no part of what could be, nor of what is ruled out", async () => {
    const could = async (said: string, asked: string) => (await couldBe(read(said), readText(asked, tables)[0]!, { lexicon: tables })).verdict;
    assert.equal(await could(ab("zazozon zalazun zael vowurol."), ab("zazozon vowurol xal zalazun vowurol.")), "yes");
    assert.equal(await could(ab("zazozon zalazun zel vowurol."), ab("zazozon vowurol xal zalazun vowurol.")), "no");
  });
});
