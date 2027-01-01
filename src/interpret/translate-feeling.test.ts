import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { couldBe, follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (text: string) => buildLog([{ speaker: "a", at: 0, text }], tables);
const program = (text: string) => translate(logOf(text), { lexicon: tables });

/** What sentences of speaker `a` answer when `a` asks, so a feeling word in the question is about that speaker's sake. */
async function own(text: string, question: string, ask: typeof follows | typeof couldBe = follows): Promise<string> {
  const log = logOf(text);
  return (await ask(log, readQuestion(log, question, tables, { speaker: "a" })[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict;
}

async function answers(rows: [said: string, asked: string, right: string][]): Promise<void> {
  for (const [said, asked, right] of rows) assert.equal(await own(said, asked), right, `${said} ? ${asked}`);
}

describe("translate: a feeling word alone (row 106, how-you-feel.md#feeling-word)", () => {
  it("says what its sake word says, with the urge as a mark", () => {
    const t = program(ab("thudathumum."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(met\(sp\("a"\),uda,close,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^mark\("t:0\.0",urge\(sp\("a"\),close\)\) :- on\("t:0\.0"\)\.$/m);
    // It is about nothing you can point to, so not about the sentence before (#feeling-no-object).
    const after = program(ab("zalazun vowurol. thudathumum."));
    assert.deepEqual([after.left, after.program.includes("sake(")], [[], false]);
  });

  it("answers its sake word, which does not give it back, nor one urge another", () =>
    answers([
      [ab("thudathumum."), ab("thudathum."), "yes"],
      [ab("thudathumum."), ab("thudathumum."), "yes"],
      [ab("thudathum."), ab("thudathumum."), "unknown"],
      [ab("thudathumum."), ab("thudathumam."), "unknown"],
      [ab("thudathumum."), ab("thunathumum."), "unknown"],
      [ab("thudathumum."), ab("thudathulum."), "unknown"],
    ]));

  it(ab("how long it lasts (feelings.md#feeling-duration): `-l` and `-r` answer the middle `-m`, which gives neither", "-l", "-r", "-m"), () =>
    answers([
      [ab("thudathumul."), ab("thudathumum."), "yes"],
      [ab("thudathumum."), ab("thudathumul."), "unknown"],
      [ab("thudathumul."), ab("thudathumur."), "unknown"],
    ]));

  it("the `bl-` word is the landmark of a directed urge (#urge-landmark), else whose stake it is (feelings.md#feeling-whose-stake)", () =>
    answers([
      [ab("thunathumem blalazun."), ab("thunathumem."), "yes"],
      [ab("thunathumem blalazun."), ab("thunathum."), "yes"],
      [ab("thunathumem."), ab("thunathumem blalazun."), "unknown"],
      [ab("thunathumem blalazun."), ab("thunathumem blazozon."), "unknown"],
      [ab("thunathumem blalazun."), ab("thunathum blalazun."), "unknown"],
      [ab("thunathulam blazozon."), ab("thunathul blazozon."), "yes"],
      [ab("thunathulam blazozon."), ab("thunathul."), "unknown"],
      [ab("thunathumem blalazun."), ab("thunathumem blar."), "beyond"],
    ]));

  it("a degree word says how strong it is (feelings.md#feeling-strength)", () =>
    answers([
      [ab("wohalal thawethumoem."), ab("thawethumoem."), "yes"],
      [ab("wohalal thawethumoem."), ab("wohalal thawethumoem."), "yes"],
      [ab("thawethumoem."), ab("wohalal thawethumoem."), "unknown"],
      [ab("wohalal thawethumoem."), ab("wamezem thawethumoem."), "unknown"],
    ]));
});

describe("translate: a feeling word on a clause (row 106, how-you-feel.md#feeling-no-object)", () => {
  it("the event holds, and the feeling is about it, or about what did not happen", async () => {
    const t = program(ab("zalazun vowurol thawethamam."));
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(owuro\(z\(alazu\)\),sp\("a"\),awe,open,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^mark\("t:0\.0",urge\(sp\("a"\),open\)\) :- on\("t:0\.0"\)\.$/m);
    assert.ok(program(ab("zalazun vowurol vul thudathumum.")).program.includes('holds(sake(neg(owuro(z(alazu))),sp("a"),uda,close,abstract))'));
    await answers([
      [ab("zalazun vowurol thawethamam."), ab("zalazun vowurol."), "yes"],
      [ab("zalazun vowurol vul thudathumum."), ab("zalazun vowurol."), "no"],
      [ab("zalazun vuzuvem thudathumum."), ab("zalazun vuzuvem."), "yes"],
    ]);
  });

  it("in a question it is the asker's own, unless its `bl-` word is asked", () =>
    answers([
      [ab("zalazun vowurol."), ab("zalazun vowurol thunathumem blazozon."), "yes"],
      [ab("zalazun vowurol."), ab("zalazun vowurol wohalal thunathumem."), "yes"],
      [ab("zalazun vowurol vul."), ab("zalazun vowurol thawethamam."), "no"],
      [ab("zalazun vowurol."), ab("zalazun vozuyel thawethamam."), "unknown"],
      [ab("zalazun vowurol."), ab("zalazun vowurol thunathumem blar."), "beyond"],
    ]));

  it("is the holder's under a seam word in its sentence, and yours under one carried there (holder.md#what-the-holder-covers)", () => {
    const held = program(ab("zalazun vowurol thudathumum theyomazozon."));
    assert.deepEqual(held.left, []);
    assert.ok(held.program.includes("holds(view(azozo,sake(owuro(z(alazu)),azozo,uda,close,abstract)))"));
    assert.ok(held.program.includes('mark("t:0.0",urge(azozo,close))'));
    const carried = program(ab("zazozon vowurol theyomalazun. zahelan vozuyel thudathumum."));
    assert.deepEqual(carried.left, []);
    assert.ok(carried.program.includes('holds(sake(ozuye(z(ahela)),sp("a"),uda,close,abstract))'));
    assert.ok(carried.program.includes('mark("t:0.1",urge(sp("a"),close))'));
  });

  it("in an imagined scene, beside another sake word or MAY, or on a noun it stays left", () => {
    for (const text of [ab("zalazun theyum vudurul thawethumam."), ab("zalazun vowurol thawethamam thudathumum."), ab("zalazun vowurol thomam thudathumum.")]) assert.deepEqual(program(text).left.map((l) => l.key), ["lexReading:sake"], text);
    assert.deepEqual(program(ab("zalazun theyum vowurol. zazozon vozuyel thudathumum.")).left.map((l) => l.reading), ["t:0.1"]);
    assert.deepEqual(program(ab("zobewom guwathamam.")).left.map((l) => l.key), ["lexReading:sake:adjective"]);
  });
});

describe("translate: a lone feeling word under MAY or a holder (row 107)", () => {
  it("with MAY the need is only what may be (how-you-feel.md#predicted-feeling)", async () => {
    await answers([[ab("thomam thobathumum."), ab("thobathum."), "unknown"], [ab("thobathumum."), ab("thobathum."), "yes"]]);
    assert.equal(await own(ab("thomam thobathumum."), ab("thobathumum."), couldBe), "yes");
    assert.equal(await own(ab("thomam thobathumum."), ab("thobathumam."), couldBe), "unknown");
    assert.match(program(ab("thomam thobathumum.")).program, /^mark\("t:0\.0",urge\(sp\("a"\),close\)\) :- on\("t:0\.0"\)\.$/m);
  });

  it("a holder makes it someone else's feeling (holder.md#what-the-holder-covers)", async () => {
    await answers([
      [ab("thunathumum theyomazozon."), ab("thunathumum theyomazozon."), "yes"],
      [ab("thunathumum theyomazozon."), ab("thunathumum."), "unknown"],
      [ab("thunathumum theyomazozon."), ab("thunathumam theyomazozon."), "unknown"],
      [ab("zazozon vowurol theyomalazun. thunathumum."), ab("thunathumum."), "yes"],
    ]);
    const t = program(ab("thomam thuwathumuem theyomalazun."));
    assert.deepEqual(t.left, []);
    assert.ok(t.program.includes("holds(view(alazu,may(met(alazu,uwa,close,abstract))))"));
  });
});
