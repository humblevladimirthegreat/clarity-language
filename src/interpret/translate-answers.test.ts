// What a sentence says after its speaker's own *no*, who a short reply to a command is about, and whose *I* a pronoun reaches (translate-answers.ts).
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes, stands } from "./solve.js";
import { follows } from "./solve-questions.js";
import { sayStands } from "./solve-say.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
/** A log of turns, `a: …` or `b: …`, the speakers Azozon and Alazun. */
const read = (...turns: string[]) => buildLog(turns.map((turn, at) => ({ speaker: turn.startsWith("a:") ? ab("azozon") : turn.startsWith("b:") ? ab("alazun") : ab("ahelan"), at, text: turn.slice(3) })), tables);
const check = async (turns: string[], answers: Record<string, string>, asker?: string): Promise<void> => {
  const log = read(...turns);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables, ...(asker ? { asker } : {}) })).verdict, right, `${turns.join(" / ")} ? ${asked}`);
};
const clashed = async (...turns: string[]): Promise<boolean> => (await clashes(read(...turns), { lexicon: tables })).clashes.length > 0;

describe("translate: what holds instead after a *no* (row 34, polar-inventory.md#yes-no-and-not-that)", () => {
  it("a word more is what holds, and the *no* answers the claim as it was asked", async () => {
    const turns = [ab("a: yel zazozon vowurol."), ab("b: yuol hanurul.")];
    await check(turns, { [ab("zazozon vowurol.")]: "no", [ab("zazozon hanurul vowurol.")]: "yes", [ab("zazozon vowurol vul.")]: "yes", [ab("zazozon dodozel vowurol.")]: "unknown", [ab("zar vowurol.")]: "yes" });
    assert.equal(await clashed(...turns), false);
  });

  it("so is a place, a noun, a degree word (fill-ask-jobs.md#short-replies), and a sentence said in full", async () => {
    await check([ab("a: yel zazozon vowurol."), ab("b: yuol el blohahal.")], { [ab("zazozon vowurol.")]: "no", [ab("zazozon el blohahal vowurol.")]: "yes" });
    await check([ab("a: yel zazozon vudurul."), ab("b: yuol dodozel.")], { [ab("zazozon vudurul.")]: "no", [ab("zazozon dodozel vudurul.")]: "yes" });
    await check([ab("a: yel zodozel gelazem."), ab("b: yuol wamezem.")], { [ab("zodozel gelazem.")]: "no", [ab("zodozel wamezem gelazem.")]: "yes" });
    await check([ab("a: yel zazozon vowurol."), ab("b: yuol zazozon hanurul vowurol.")], { [ab("zazozon vowurol.")]: "no", [ab("zazozon hanurul vowurol.")]: "yes" });
  });

  it("a reply after a bare *no* is read the same way, and another speaker's is not", async () => {
    await check([ab("a: yel zazozon vowurol."), ab("b: yuol. hanurul.")], { [ab("zazozon vowurol.")]: "no", [ab("zazozon hanurul vowurol.")]: "yes" });
    assert.equal(await clashed(ab("a: yel zazozon vowurol."), ab("b: yuol. hanurul.")), false);
    assert.equal(await clashed(ab("a: yel zazozon vowurol."), ab("b: yuol."), ab("a: hanurul.")), true);
  });

  it("a *yes* or *no* after a question word with no body answers what was said before it (questions.md#question)", async () => {
    await check([ab("a: yel zazozon vowurol."), ab("b: yel."), ab("a: yuol.")], { [ab("zazozon vowurol.")]: "no" });
    await check([ab("a: yel zazozon vowurol. yel yel. yem. yaol.")], { [ab("zazozon vowurol.")]: "yes" });
    await check([ab("a: zazozon vowurol. yel. yel yaol."), ab("b: yuol.")], { [ab("zazozon vowurol.")]: "both" });
    assert.equal(await clashed(ab("a: zazozon vowurol. yel. yuol.")), true);
    await check([ab("a: yel. yuol.")], { [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("a: yel zar vowurol. yel. yuol.")], { [ab("zazozon vowurol.")]: "unknown" });
  });

  it("a *no* to a statement still clashes with it", async () => {
    assert.equal(await clashed(ab("a: zazozon vowurol."), ab("b: yuol hanurul.")), true);
    await check([ab("a: zazozon vowurol."), ab("b: yuol hanurul.")], { [ab("zazozon vowurol.")]: "both", [ab("zazozon hanurul vowurol.")]: "yes" });
  });
});

describe("translate: a `/th/` word after a *no* is about the *no*", () => {
  it("an attitude and a channel leave the claim denied", async () => {
    for (const word of [ab("tholezem"), ab("thebam"), ab("thugem")]) {
      for (const said of [ab(`b: yuol ${word}.`), ab(`b: yuol. ${word}.`)]) {
        await check([ab("a: yel zazozon vowurol."), said], { [ab("zazozon vowurol.")]: "no" });
        assert.equal(await clashed(ab("a: yel zazozon vowurol."), said), false, said);
      }
    }
  });

  it("*because* gives the reason he doesn't", async () => {
    const turns = [ab("a: yel zazozon vowurol."), ab("b: yuol thahum blerulal.")];
    await check(turns, { [ab("zazozon vowurol.")]: "no", [ab("zazozon vowurol vul thahum blerulal.")]: "yes", [ab("zazozon vowurol thahum blerulal.")]: "no" });
    assert.equal(await clashed(...turns), false);
  });

  it("after a negative question the *no* says he does, with every part read", async () => {
    const turns = [ab("a: yel zazozon vowurol vul."), ab("b: yuol tholezem.")];
    await check(turns, { [ab("zazozon vowurol.")]: "yes" });
    assert.deepEqual(translate(read(...turns), { lexicon: tables }).left.map((l) => l.key), ["edge:force"]);
  });

  it("a holder's view is of the *no*, and a word added after the reply finds it denied", async () => {
    await check([ab("a: yel zazozon vowurol."), ab("b: yuol theyomalazun.")], { [ab("zazozon vowurol.")]: "no", [ab("zazozon theyomalazun vowurol vul.")]: "yes", [ab("zazozon theyomalazun vowurol.")]: "no" });
    const turns = [ab("a: yel zazozon vowurol."), ab("b: yuol tholezem. hanurul.")];
    await check(turns, { [ab("zazozon vowurol.")]: "no", [ab("zazozon hanurul vowurol.")]: "no" });
    assert.equal(await clashed(...turns), false);
  });

  it("*not yet* says its own *not*, and *every* and *never* leave the answer open, as a bare *no* does", async () => {
    await check([ab("a: yel zazozon vowurol."), ab("b: yuol thelom.")], { [ab("zazozon vowurol.")]: "no" });
    await check([ab("a: yel zual vowurol."), ab("b: yuol tholezem.")], { [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("a: yel zazozon vowurol hal."), ab("b: yuol tholezem.")], { [ab("zazozon vowurol.")]: "unknown" });
  });

  it("a claim said in full after a *no* still clashes with it", async () => {
    assert.equal(await clashed(ab("a: yel zazozon vowurol."), ab("b: yuol zazozon tholezem vowurol.")), true);
  });
});

describe("translate: an answer stays in the view its sentence is said in (row 34, word-reach.md#past-the-period)", () => {
  it("a *yes* claims nothing outright of what a view or an imagined scene covers", async () => {
    for (const covered of [ab("theyum"), ab("theyomalazun"), ab("thebamalazun thugem")]) {
      await check([ab(`a: zazozon vowurol ${covered}. zazozon vowurol. yaol.`)], { [ab("zazozon vowurol.")]: "unknown" });
      await check([ab(`a: zazozon vowurol ${covered}. zazozon vowurol vul. yaol.`)], { [ab("zazozon vowurol.")]: "unknown" });
    }
    await check([ab("a: zazozon vowurol theyomalazun. zalazun vozuyel. yaol.")], { [ab("zalazun vozuyel.")]: "unknown", [ab("zalazun vozuyel theyomalazun.")]: "yes" });
  });

  it("a *no* denies it there, and a statement word or another speaker ends the view", async () => {
    await check([ab("a: zazozon vowurol theyomalazun. zalazun vozuyel."), ab("b: yuol.")], { [ab("zalazun vozuyel.")]: "unknown", [ab("zalazun vozuyel theyomalazun.")]: "both" });
    await check([ab("a: zazozon vowurol theyomalazun. yal zazozon vowurol. yaol.")], { [ab("zazozon vowurol.")]: "yes" });
    await check([ab("a: zazozon vowurol theyomalazun."), ab("b: zazozon vowurol. yaol.")], { [ab("zazozon vowurol.")]: "yes" });
  });
});

describe("translate: whose turn a person is", () => {
  it("a reply to a command is about the one it was for (speech-moves.md#speech-act)", async () => {
    await check([ab("a: yom vowurol."), ab("b: thelom.")], { [ab("zalazun vowurol.")]: "no", [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("a: yom vowurol."), ab("b: vul.")], { [ab("zalazun vowurol.")]: "no", [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("a: yahelan yom vowurol."), ab("b: thelom.")], { [ab("zahelan vowurol.")]: "no", [ab("zalazun vowurol.")]: "unknown", [ab("zazozon vowurol.")]: "unknown" });
  });

  it("*you* with no one called is the other of two people, who answers (speech-moves.md#vocative)", async () => {
    for (const reply of [ab("vul."), ab("yuol.")]) await check([ab("a: yel zawan vowurol."), `b: ${reply}`], { [ab("zalazun vowurol.")]: "no", [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("a: yel zawan vowurol."), ab("b: yaol.")], { [ab("zalazun vowurol.")]: "yes", [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("a: yahelan yel zawan vowurol."), ab("b: vul.")], { [ab("zahelan vowurol.")]: "no", [ab("zalazun vowurol.")]: "unknown" });
    await check([ab("c: vozuyel.", "vozuyel"), ab("a: yel zawan vowurol."), ab("b: vul.")], { [ab("zalazun vowurol.")]: "unknown", [ab("zazozon vowurol.")]: "unknown" });
  });

  it("a pronoun that reaches another turn's *I* is that turn's speaker (here-there.md#deixis)", async () => {
    for (const word of [ab("zwuzer"), ab("zuwer")]) await check([ab("a: zuwen vowurol."), ab(`b: ${word} vezuvel.`)], { [ab("zazozon vezuvel.")]: "yes", [ab("zalazun vezuvel.")]: "unknown" });
  });
});

describe("translate: a *yes* or *no* with a word of its own, or to a question with one", () => {
  it("*maybe* on the answer leaves it open (knowing.md#may), and a word more of the event does not", async () => {
    await check([ab("a: yel zazozon vowurol."), ab("b: yaol thomam.")], { [ab("zazozon vowurol.")]: "unknown", [ab("yel zazozon vowurol thomam.")]: "yes" });
    await check([ab("a: yel zazozon vowurol."), ab("b: yuol thomam.")], { [ab("zazozon vowurol.")]: "unknown", [ab("zazozon vowurol vul.")]: "unknown" });
    await check([ab("a: yel zazozon vowurol."), ab("b: yaol th+87.")], { [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("a: yel zazozon vowurol."), ab("b: yaol thomam hanurul.")], { [ab("zazozon vowurol.")]: "yes" });
  });

  it("the asker's own remarks are no part of what is answered (word-reach.md#boxes, for-a-sake.md#whose-stake)", async () => {
    for (const asked of [ab("yel zazozon vowurol thobatham."), ab("yel theguyom vowurol zazozon."), ab("yel themem vowurol zazozon."), ab("yel zazozon vowurol uom thagom.")]) {
      await check([`a: ${asked}`, ab("b: yaol.")], { [ab("zazozon vowurol.")]: "yes" });
      await check([`a: ${asked}`, ab("b: yuol.")], { [ab("zazozon vowurol.")]: "no" });
    }
    await check([ab("a: yel zazozon vowurol thobatham."), ab("b: yaol hanurul.")], { [ab("zazozon hanurul vowurol.")]: "yes" });
  });

  it("a *should* is what the question asks (ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake)", async () => {
    await check([ab("a: yel zazozon vowurol thobathel."), ab("b: yaol.")], { [ab("zazozon vowurol thobathel.")]: "yes", [ab("zazozon vowurol thobathem.")]: "yes", [ab("zazozon vowurol.")]: "unknown" }, ab("azozon"));
    // The sake is the asker's own, not the one's who answers.
    await check([ab("a: yel zazozon vowurol thobathel."), ab("b: yaol.")], { [ab("zazozon vowurol thobathel.")]: "unknown" }, ab("alazun"));
    await check([ab("a: yel zazozon vowurol thobathel."), ab("b: yuol.")], { [ab("zazozon vowurol thobathel.")]: "no", [ab("zazozon vowurol.")]: "unknown" }, ab("azozon"));
  });

  it("a stated *should* is answered as an asked one is, for the sake of whoever said it, and a *no* clashes with it (polar-inventory.md#the-six-polar-words)", async () => {
    const [should, mine, theirs] = [ab("a: zahelan vowurol thobathel."), ab("zahelan vowurol thobathel blazozon."), ab("zahelan vowurol thobathel blalazun.")];
    const rows: [turns: string[], answers: Record<string, string>, clash?: true][] = [
      [[should, ab("b: yaol.")], { [mine]: "yes", [theirs]: "unknown", [ab("zahelan vowurol.")]: "unknown" }],
      [[should, ab("b: yuol.")], { [mine]: "both", [theirs]: "unknown", [ab("zahelan vowurol.")]: "unknown" }, true],
      [[ab("a: zahelan vowurol thobathel blalazun."), ab("b: yuol.")], { [theirs]: "both", [mine]: "unknown" }, true],
      [[ab("a: zahelan vowurol vul thobathel."), ab("b: yuol.")], { [ab("zahelan vowurol vul thobathel blazozon.")]: "both", [mine]: "unknown" }, true],
      // The speaker's remark is no part of what is answered, an attitude about something still open claims nothing, and a *no* to two *shoulds* denies neither by itself.
      [[ab("a: zahelan vowurol thobathel tholezem."), ab("b: yaol.")], { [mine]: "yes" }],
      [[ab("a: zahelan vowurol thobathel theguyom."), ab("b: yaol.")], { [mine]: "unknown" }],
      [[ab("a: zahelan vowurol thobathel thawethem."), ab("b: yuol.")], { [mine]: "yes" }],
      [[should, ab("b: yuol zahelar vehohel.")], { [mine]: "both", [ab("zahelan vehohel.")]: "yes" }, true],
      // A command states nothing.
      [[ab("a: yol vowurol zahelan thobathel."), ab("b: yuol.")], { [mine]: "unknown" }],
    ];
    for (const [turns, answers, clash] of rows) {
      await check(turns, answers);
      assert.equal(await clashed(...turns), !!clash, turns.join(" / "));
    }
  });

  it("a *yes* to a stated MAY or holder says it again, and one to a stated channel is left out (evidentiality.md#carry-forward)", async () => {
    const left = (...turns: string[]) => translate(read(...turns), { lexicon: tables }).left.map((l) => l.reading);
    for (const [said, asked] of [[ab("zazozon vowurol thomam."), ab("yel zazozon vowurol thomam.")], [ab("zazozon vowurol theyomalazun."), ab("zazozon vowurol theyomalazun.")]] as const) {
      await check([`a: ${said}`, ab("c: yaol.")], { [asked]: "yes", [ab("zazozon vowurol.")]: "unknown" });
      assert.deepEqual(left(`a: ${said}`, ab("c: yaol.")), []);
    }
    assert.deepEqual(left(ab("a: zazozon theyom vowurol."), ab("c: yaol.")), ["t:1.0"]);
  });

  it("a *yes* or *no* before a body answers the *should*, and the body is a claim of its own (polar-inventory.md#yes-no-and-not-that)", async () => {
    const should = ab("a: yel zazozon vowurol thobathel.");
    await check([should, ab("b: yaol zazozor vowurol.")], { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vowurol thobathel.")]: "yes" }, ab("azozon"));
    await check([should, ab("b: yaol zalazun vehohel.")], { [ab("zalazun vehohel.")]: "yes", [ab("zazozon vowurol.")]: "unknown", [ab("zalazun vehohel thobathel.")]: "unknown" }, ab("azozon"));
    await check([should, ab("b: yaol zazozor vowurol vul.")], { [ab("zazozon vowurol.")]: "no", [ab("zazozon vowurol thobathel.")]: "yes" }, ab("azozon"));
    await check([should, ab("b: yuol zazozor vowurol vul.")], { [ab("zazozon vowurol.")]: "no", [ab("zazozon vowurol thobathel.")]: "no" }, ab("azozon"));
    // A short reply says the sentence again with the *should* it asks about (fill-ask-jobs.md#short-replies).
    await check([should, ab("b: yaol hanurul.")], { [ab("zazozon hanurul vowurol.")]: "unknown", [ab("zazozon vowurol thobathel.")]: "yes", [ab("zazozon hanurul vowurol thobathel.")]: "yes" }, ab("azozon"));
    await check([ab("a: yel zazozon dodozel vayebel thobathel."), ab("b: yaol dalazun.")], { [ab("zazozon dalazun vayebel.")]: "unknown", [ab("zazozon dodozel vayebel.")]: "unknown", [ab("zazozon dodozel vayebel thobathel.")]: "yes", [ab("zazozon dalazun vayebel thobathel.")]: "yes" }, ab("azozon"));
    // A remark on the answer, or *maybe*, says nothing of the walk.
    for (const word of [ab("tholezem"), ab("thomam")]) await check([should, ab(`b: yaol ${word}.`)], { [ab("zazozon vowurol.")]: "unknown" }, ab("azozon"));
  });

  it("so does one before a body after MAY or *never*, and one before a *should*; every part is read", async () => {
    await check([ab("a: yel zazozon vowurol thomam."), ab("b: yaol zazozor vowurol.")], { [ab("zazozon vowurol.")]: "yes" });
    await check([ab("a: yel zazozon vowurol thomam."), ab("b: yaol zalazun vehohel.")], { [ab("yel zazozon vowurol thomam.")]: "yes", [ab("zazozon vowurol.")]: "unknown", [ab("zalazun vehohel.")]: "yes" });
    await check([ab("a: yel zazozon vowurol hal."), ab("b: yaol zalazun vehohel.")], { [ab("zazozon vowurol hal.")]: "yes", [ab("zalazun vehohel.")]: "yes" });
    await check([ab("a: yel zazozon vowurol."), ab("b: yaol thawethem blazozon.")], { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vowurol thawethem blazozon.")]: "yes" });
    await check([ab("a: yel zazozon vowurol."), ab("b: yuol zazozor vowurol thawethem blazozon.")], { [ab("zazozon vowurol.")]: "no", [ab("zazozon vowurol thawethem blazozon.")]: "yes" });
    // A *should* alone after your own *no* is about the *no* (fill-ask-jobs.md#short-replies).
    const [ought, oughtNot] = [ab("zazozon vowurol thawethem blazozon."), ab("zazozon thawethem blazozon vowurol vul.")];
    await check([ab("a: yel zazozon vowurol."), ab("b: yuol thawethem blazozon.")], { [ab("zazozon vowurol.")]: "no", [oughtNot]: "yes", [ought]: "unknown" });
    await check([ab("a: yel zazozon vowurol vul."), ab("b: yuol thawethem blazozon.")], { [ab("zazozon vowurol.")]: "yes", [ought]: "yes", [oughtNot]: "unknown" });
    for (const said of [ab("b: yaol zazozor vowurol."), ab("b: yaol hanurul.")]) assert.deepEqual(translate(read(ab("a: yel zazozon vowurol thobathel."), said), { lexicon: tables }).left.map((l) => l.reading), ["t:0.0"], said);
  });

  it("the answer before a body and the body keep their own channel, holder, time, condition and nouns", async () => {
    const sees = ab("a: yel zazozon theyom vowurol.");
    const walkedBefore = ab("a: yel zazozon thevum vowurol.");
    const ifSits = ab("a: yel zazozon vowurol thohem blarl zalazun vehohel.");
    const cases: [turns: string[], answers: Record<string, string>][] = [
      [[sees, ab("b: yaol zazozor vowurol.")], { [ab("zazozon vowurol.")]: "yes", [ab("zazozon theyom vowurol.")]: "yes", [ab("zazozon thebam vowurol.")]: "unknown" }],
      [[sees, ab("b: yaol zahelan thebam vehohel.")], { [ab("zazozon theyom vowurol.")]: "yes", [ab("zazozon thebam vowurol.")]: "unknown", [ab("zahelan thebam vehohel.")]: "yes", [ab("zahelan theyom vehohel.")]: "unknown" }],
      [[sees, ab("b: yuol zahelan vehohel.")], { [ab("zazozon vowurol.")]: "no", [ab("zahelan vehohel.")]: "yes", [ab("zahelan theyom vehohel.")]: "unknown" }],
      [[ab("a: yel zalazun vowurol theyomazozon."), ab("b: yaol zahelan vehohel.")], { [ab("zalazun vowurol theyomazozon.")]: "yes", [ab("zalazun vowurol.")]: "unknown", [ab("zahelan vehohel.")]: "yes", [ab("zahelan vehohel theyomazozon.")]: "unknown" }],
      [[walkedBefore, ab("b: yaol zazozor thugem vowurol vul.")], { [ab("zazozon thevum vowurol.")]: "yes", [ab("zazozon thugem vowurol.")]: "no" }],
      // A body that denies restates the *no*, and its *now* is its own.
      [[walkedBefore, ab("b: yuol zazozor thugem vowurol vul.")], { [ab("zazozon thevum vowurol.")]: "no", [ab("zazozon thugem vowurol.")]: "no" }],
      [[ab("a: yel zazozon vowurol."), ab("b: yaol zahelan thebam vehohel.")], { [ab("zazozon vowurol.")]: "yes", [ab("zazozon thebam vowurol.")]: "unknown" }],
      // Each *if* has its own condition.
      [[ifSits, ab("b: yaol zahelan vowurol thohem blarl zalazun veruvol. zalazur veruvol.")], { [ab("zazozon vowurol.")]: "unknown", [ab("zahelan vowurol.")]: "yes" }],
      // The dog that walks is not the cat that sits.
      [[ab("a: yel zodozel vowurol."), ab("b: yaol zogozel vehohel.")], { [ab("zodozel vowurol.")]: "yes", [ab("zogozel vehohel.")]: "yes", [ab("zodozel vehohel.")]: "unknown", [ab("zogozel vowurol.")]: "unknown" }],
    ];
    for (const [turns, answers] of cases) await check(turns, answers);
  });

  it("*because*, a clash, what stands and who allows name the sentence the answer is in", async () => {
    const log = read(ab("c: zazozon vowurol vul."), ab("a: yel zazozon theyom vowurol."), ab("b: yaol zalazun vehohel."));
    const said = log.readings.at(-1)!.id;
    const options = { lexicon: tables };
    assert.deepEqual((await follows(log, readText(ab("zazozon theyom vowurol."), tables)[0]!, options)).because, [log.readings[0]!.id, said]);
    assert.deepEqual((await clashes(log, options)).clashes.map((c) => c.readings), [[log.readings[0]!.id, said]]);
    const { stands: each, attacks } = await stands(log, options);
    assert.deepEqual(each.map((s) => s.reading), [log.readings[0]!.id, said]);
    assert.deepEqual(attacks, [[log.readings[0]!.id, said], [said, log.readings[0]!.id]]);
    const granted = read(ab("a: yel zazozon vowurol hwuvam."), ab("b: yaol zalazun vehohel."));
    const standing = await sayStands(granted, readText(ab("zazozon vowurol."), tables)[0]!, options);
    assert.deepEqual([standing.verdict, standing.readings], ["allowed", [granted.readings.at(-1)!.id]]);
    assert.deepEqual(translate(log, options).left.map((l) => l.reading), [log.readings[1]!.id]);
    // A check-back has no body, so it is left out with nothing said of its answer.
    assert.deepEqual(translate(read(ab("a: zazozon vowurol. yel yaol.")), options).notes, []);
  });

  it("so are MAY, a channel and a holder; a *no* to MAY or a channel denies the claim (knowing.md#may, evidentiality.md#forecast)", async () => {
    await check([ab("a: yel zazozon vowurol thomam."), ab("b: yaol.")], { [ab("yel zazozon vowurol thomam.")]: "yes", [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("a: yel zazozon vowurol thomam."), ab("b: yuol.")], { [ab("zazozon vowurol.")]: "no" });
    await check([ab("a: yel zazozon theyom vowurol."), ab("b: yaol.")], { [ab("zazozon theyom vowurol.")]: "yes", [ab("zazozon vowurol.")]: "yes" });
    await check([ab("a: yel zazozon theyom vowurol."), ab("b: yuol.")], { [ab("zazozon vowurol.")]: "no" });
    await check([ab("a: yel zalazun vowurol theyomazozon."), ab("b: yaol.")], { [ab("zalazun vowurol theyomazozon.")]: "yes", [ab("zalazun vowurol.")]: "unknown" });
  });

  it("MAY does not carry into a reply that names the time: whoever names it knows of the walk (fill-ask-jobs.md#short-replies)", async () => {
    await check([ab("a: yel zazozon thomam vowurol."), ab("b: hanurul.")], { [ab("zazozon vowurol hanurul.")]: "yes" });
    await check([ab("a: yel zazozon thomam vowurol."), ab("b: hanurul thomam.")], { [ab("zazozon vowurol hanurul.")]: "unknown" });
  });

  it("an *I* in the sentence a *yes* says again stays the asker's", async () => {
    await check([ab("a: yel zuwen theyom vowurol."), ab("b: yaol.")], { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "unknown" });
  });
});

describe(ab("translate: *on the contrary* (`xugohul`, sentence-linkers.md#sentence-linkers)"), () => {
  it("takes back the statement before it and answers it with *no*, whoever said it", async () => {
    await check([ab("c: zalazun vezuvel. xugohul zalazun veruvol.", "zalazun vezuvel. xugohul zalazun veruvol")], { [ab("zalazun vezuvel.")]: "no", [ab("zalazun veruvol.")]: "yes" });
    await check([ab("a: zahelan vezuvel."), ab("b: xugohul zahelan veruvol.")], { [ab("zahelan vezuvel.")]: "no", [ab("zahelan veruvol.")]: "yes" });
    assert.equal(await clashed(ab("c: zalazun vezuvel. xugohul zalazun veruvol.", "zalazun vezuvel. xugohul zalazun veruvol")), false);
  });

  it("leaves a denial as it is, takes back a hedged or a joined claim whole, and *but* takes back nothing", async () => {
    await check([ab("c: zalazun vezuvel vul. xugohul zalazun veruvol.", "zalazun vezuvel vul. xugohul zalazun veruvol")], { [ab("zalazun vezuvel.")]: "no" });
    await check([ab("a: yel zalazun vezuvel."), ab("b: yuol. xugohul zalazun veruvol.")], { [ab("zalazun vezuvel.")]: "no" });
    await check([ab("c: zalazun vezuvel thomam. xugohul zalazun veruvol.", "zalazun vezuvel thomam. xugohul zalazun veruvol")], { [ab("zalazun vezuvel.")]: "unknown" });
    await check([ab("c: zalazun vezuvel xal zazozon vowurol. xugohul zalazun veruvol.", "zalazun vezuvel xal zazozon vowurol. xugohul zalazun veruvol")], { [ab("zalazun vezuvel.")]: "unknown", [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("c: zual vezuvel vul. xugohul zual veruvol.", "zual vezuvel vul. xugohul zual veruvol")], { [ab("zalazun vezuvel.")]: "no", [ab("zalazun veruvol.")]: "yes" });
    await check([ab("c: zual vezuvel. xugohul zual veruvol.", "zual vezuvel. xugohul zual veruvol")], { [ab("zalazun vezuvel.")]: "unknown", [ab("zalazun veruvol.")]: "yes" });
    for (const remark of [ab("thul"), ab("tholezem"), ab("thawethom"), ab("thobatham")]) await check([ab(`c: zalazun vezuvel ${remark}. xugohul zalazun veruvol.`, "zalazun vezuvel", ". xugohul zalazun veruvol.")], { [ab("zalazun vezuvel.")]: "no" });
    await check([ab("c: zalazun vezuvel theguyom. xugohul zalazun veruvol.", "zalazun vezuvel theguyom. xugohul zalazun veruvol")], { [ab("zalazun vezuvel.")]: "unknown" });
    await check([ab("c: zalazun vezuvel. xugohum zalazun veruvol.", "zalazun vezuvel. xugohum zalazun veruvol")], { [ab("zalazun vezuvel.")]: "yes" });
  });
});
