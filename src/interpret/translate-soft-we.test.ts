/** Row 95: soft `zayam` claims the speaker's own part and leaves the listener's open (translate-soft-we.ts). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { ownProgram, translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: ab("ahelan"), at, text })), tables);
const ask = async (text: string, question: string) => {
  const log = logOf(text);
  return (await follows(log, readQuestion(log, question, tables, { speaker: ab("ahelan") })[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict;
};
const held = (text: string) => ownProgram(translate(logOf(text), { lexicon: tables }).program).split("\n").filter((l) => /^\{? ?holds\(/.test(l));

describe("translate: soft *we* (row 95, collectives.md#addressing-several-people)", () => {
  it("claims the act of the speaker, and leaves open whether the listener shares it", async () => {
    assert.deepEqual(held(ab("yazozon zayam vowurol.")), ['holds(may(owuro(z(we(ahela,azozo))))) :- on("t:0.0").', 'holds(owuro(z(ahela))) :- on("t:0.0").']);
    assert.equal(await ask(ab("yazozon zayam vowurol."), ab("yel zahelan vowurol.")), "yes");
    assert.equal(await ask(ab("yazozon zayam vowurol."), ab("yel zuwen vowurol.")), "yes");
    assert.equal(await ask(ab("yazozon zayam vowurol."), ab("yel zayan vowurol.")), "unknown");
    assert.equal(await ask(ab("zayam vowurol xal zazozon veruvol."), ab("yel zahelan vowurol.")), "yes");
    // So does whoever a pointer finds for the act's unsaid part (row 96).
    assert.equal(await ask(ab("yazozon zayam vowurol. zwudur vozuyel."), ab("yel zahelan vowurol.")), "yes");
    assert.equal(await ask(ab("yazozon zayan vowurol."), ab("yel zayan vowurol.")), "yes");
  });

  it("denies the act of the speaker, in any role, and clashes with the speaker's own claim", async () => {
    assert.equal(await ask(ab("yazozon zayam vowurol vul."), ab("yel zahelan vowurol.")), "no");
    assert.equal(await ask(ab("yazozon zalazun dayam vayebel."), ab("yel zalazun dahelan vayebel.")), "yes");
    assert.deepEqual((await clashes(logOf(ab("yazozon zayam vowurol."), ab("zuwen vowurol vul.")), { lexicon: tables })).clashes.map((c) => c.readings), [["t:0.0", "t:0.1"]]);
  });

  it("asked, is so where everyone does it, and not where I do not", async () => {
    for (const [said, right] of [[ab("zual vowurol."), "yes"], [ab("zal vowurol."), "no"], [ab("zuwen vowurol vul."), "no"], [ab("zazozon zal vowurol."), "no"], [ab("zuwen vowurol."), "unknown"], [ab("zayam vowurol."), "unknown"], [ab("zazozon zalazun zal vowurol vul."), "yes"], [ab("zazozon zalazun zam vowurol vul."), "unknown"], [ab("zazozon zuwen zal vowurol vul."), "no"]] as const) assert.equal(await ask(said, ab("zayam vowurol.")), right, said);
    assert.equal(await ask(ab("zayam vowurol."), ab("zazozon zal vowurol.")), "no");
    assert.equal(await ask(ab("zayam vowurol."), ab("zahelan zal vowurol.")), "unknown");
  });

  it("asks about both in a question, and is left where the hedge has no row", async () => {
    assert.equal(await ask(ab("yazozon zayan vowurol."), ab("yel zayam vowurol.")), "yes");
    for (const text of [ab("zayam vowurol hual."), ab("zazozon vezuyol darl zayam vowurol."), ab("zayam vowurol xel zazozon veruvol.")]) {
      assert.deepEqual(translate(logOf(text), { lexicon: tables }).left.map((l) => l.key), ["word:softWe"], text);
    }
  });
});
