// What a sentence says after its speaker's own *no*, who a short reply to a command is about, and whose *I* a pronoun reaches (translate-answers.ts).
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { clashes } from "./solve.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { translate } from "./translate.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
/** A log of turns, `a: …` or `b: …`, the speakers Azozon and Alazun. */
const read = (...turns: string[]) => buildLog(turns.map((turn, at) => ({ speaker: turn.startsWith("a:") ? "azozon" : turn.startsWith("b:") ? "alazun" : "ahelan", at, text: turn.slice(3) })), tables);
const check = async (turns: string[], answers: Record<string, string>, asker?: string): Promise<void> => {
  const log = read(...turns);
  for (const [asked, right] of Object.entries(answers)) assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables, ...(asker ? { asker } : {}) })).verdict, right, `${turns.join(" / ")} ? ${asked}`);
};
const clashed = async (...turns: string[]): Promise<boolean> => (await clashes(read(...turns), { lexicon: tables })).clashes.length > 0;

describe("translate: what holds instead after a *no* (row 34, polar-inventory.md#yes-no-and-not-that)", () => {
  it("a word more is what holds, and the *no* answers the claim as it was asked", async () => {
    const turns = ["a: yel zazozon vowurol.", "b: yuol hanurul."];
    await check(turns, { "zazozon vowurol.": "no", "zazozon hanurul vowurol.": "yes", "zazozon vowurol vul.": "yes", "zazozon dodozel vowurol.": "unknown", "zar vowurol.": "yes" });
    assert.equal(await clashed(...turns), false);
  });

  it("so is a place, a noun, a degree word (fill-ask-jobs.md#short-replies), and a sentence said in full", async () => {
    await check(["a: yel zazozon vowurol.", "b: yuol el blohahal."], { "zazozon vowurol.": "no", "zazozon el blohahal vowurol.": "yes" });
    await check(["a: yel zazozon vudurul.", "b: yuol dodozel."], { "zazozon vudurul.": "no", "zazozon dodozel vudurul.": "yes" });
    await check(["a: yel zodozel gelazem.", "b: yuol wamezem."], { "zodozel gelazem.": "no", "zodozel wamezem gelazem.": "yes" });
    await check(["a: yel zazozon vowurol.", "b: yuol zazozon hanurul vowurol."], { "zazozon vowurol.": "no", "zazozon hanurul vowurol.": "yes" });
  });

  it("a reply after a bare *no* is read the same way, and another speaker's is not", async () => {
    await check(["a: yel zazozon vowurol.", "b: yuol. hanurul."], { "zazozon vowurol.": "no", "zazozon hanurul vowurol.": "yes" });
    assert.equal(await clashed("a: yel zazozon vowurol.", "b: yuol. hanurul."), false);
    assert.equal(await clashed("a: yel zazozon vowurol.", "b: yuol.", "a: hanurul."), true);
  });

  it("a *yes* or *no* after a question word with no body answers what was said before it (questions.md#question)", async () => {
    await check(["a: yel zazozon vowurol.", "b: yel.", "a: yuol."], { "zazozon vowurol.": "no" });
    await check(["a: yel zazozon vowurol. yel yel. yem. yaol."], { "zazozon vowurol.": "yes" });
    await check(["a: zazozon vowurol. yel. yel yaol.", "b: yuol."], { "zazozon vowurol.": "both" });
    assert.equal(await clashed("a: zazozon vowurol. yel. yuol."), true);
    await check(["a: yel. yuol."], { "zazozon vowurol.": "unknown" });
    await check(["a: yel zar vowurol. yel. yuol."], { "zazozon vowurol.": "unknown" });
  });

  it("a *no* to a statement still clashes with it", async () => {
    assert.equal(await clashed("a: zazozon vowurol.", "b: yuol hanurul."), true);
    await check(["a: zazozon vowurol.", "b: yuol hanurul."], { "zazozon vowurol.": "both", "zazozon hanurul vowurol.": "yes" });
  });
});

describe("translate: a `/th/` word after a *no* is about the *no*", () => {
  it("an attitude and a channel leave the claim denied", async () => {
    for (const word of ["tholezem", "thebam", "thugem"]) {
      for (const said of [`b: yuol ${word}.`, `b: yuol. ${word}.`]) {
        await check(["a: yel zazozon vowurol.", said], { "zazozon vowurol.": "no" });
        assert.equal(await clashed("a: yel zazozon vowurol.", said), false, said);
      }
    }
  });

  it("*because* gives the reason he doesn't", async () => {
    const turns = ["a: yel zazozon vowurol.", "b: yuol thahum blerulal."];
    await check(turns, { "zazozon vowurol.": "no", "zazozon vowurol vul thahum blerulal.": "yes", "zazozon vowurol thahum blerulal.": "no" });
    assert.equal(await clashed(...turns), false);
  });

  it("after a negative question the *no* says he does, with every part read", async () => {
    const turns = ["a: yel zazozon vowurol vul.", "b: yuol tholezem."];
    await check(turns, { "zazozon vowurol.": "yes" });
    assert.deepEqual(translate(read(...turns), { lexicon: tables }).left.map((l) => l.key), ["edge:force"]);
  });

  it("a holder's view is of the *no*, and a word added after the reply finds it denied", async () => {
    await check(["a: yel zazozon vowurol.", "b: yuol theyomalazun."], { "zazozon vowurol.": "no", "zazozon theyomalazun vowurol vul.": "yes", "zazozon theyomalazun vowurol.": "no" });
    const turns = ["a: yel zazozon vowurol.", "b: yuol tholezem. hanurul."];
    await check(turns, { "zazozon vowurol.": "no", "zazozon hanurul vowurol.": "no" });
    assert.equal(await clashed(...turns), false);
  });

  it("*not yet* says its own *not*, and *every* and *never* leave the answer open, as a bare *no* does", async () => {
    await check(["a: yel zazozon vowurol.", "b: yuol thelom."], { "zazozon vowurol.": "no" });
    await check(["a: yel zual vowurol.", "b: yuol tholezem."], { "zazozon vowurol.": "unknown" });
    await check(["a: yel zazozon vowurol hal.", "b: yuol tholezem."], { "zazozon vowurol.": "unknown" });
  });

  it("a claim said in full after a *no* still clashes with it", async () => {
    assert.equal(await clashed("a: yel zazozon vowurol.", "b: yuol zazozon tholezem vowurol."), true);
  });
});

describe("translate: an answer stays in the view its sentence is said in (row 34, word-reach.md#past-the-period)", () => {
  it("a *yes* claims nothing outright of what a view or an imagined scene covers", async () => {
    for (const covered of ["theyum", "theyomalazun", "thebamalazun thugem"]) {
      await check([`a: zazozon vowurol ${covered}. zazozon vowurol. yaol.`], { "zazozon vowurol.": "unknown" });
      await check([`a: zazozon vowurol ${covered}. zazozon vowurol vul. yaol.`], { "zazozon vowurol.": "unknown" });
    }
    await check(["a: zazozon vowurol theyomalazun. zalazun vozuyel. yaol."], { "zalazun vozuyel.": "unknown", "zalazun vozuyel theyomalazun.": "yes" });
  });

  it("a *no* denies it there, and a statement word or another speaker ends the view", async () => {
    await check(["a: zazozon vowurol theyomalazun. zalazun vozuyel.", "b: yuol."], { "zalazun vozuyel.": "unknown", "zalazun vozuyel theyomalazun.": "both" });
    await check(["a: zazozon vowurol theyomalazun. yal zazozon vowurol. yaol."], { "zazozon vowurol.": "yes" });
    await check(["a: zazozon vowurol theyomalazun.", "b: zazozon vowurol. yaol."], { "zazozon vowurol.": "yes" });
  });
});

describe("translate: whose turn a person is", () => {
  it("a reply to a command is about the one it was for (speech-moves.md#speech-act)", async () => {
    await check(["a: yom vowurol.", "b: thelom."], { "zalazun vowurol.": "no", "zazozon vowurol.": "unknown" });
    await check(["a: yom vowurol.", "b: vul."], { "zalazun vowurol.": "no", "zazozon vowurol.": "unknown" });
    await check(["a: yahelan yom vowurol.", "b: thelom."], { "zahelan vowurol.": "no", "zalazun vowurol.": "unknown", "zazozon vowurol.": "unknown" });
  });

  it("*you* with no one called is the other of two people, who answers (speech-moves.md#vocative)", async () => {
    for (const reply of ["vul.", "yuol."]) await check(["a: yel zawan vowurol.", `b: ${reply}`], { "zalazun vowurol.": "no", "zazozon vowurol.": "unknown" });
    await check(["a: yel zawan vowurol.", "b: yaol."], { "zalazun vowurol.": "yes", "zazozon vowurol.": "unknown" });
    await check(["a: yahelan yel zawan vowurol.", "b: vul."], { "zahelan vowurol.": "no", "zalazun vowurol.": "unknown" });
    await check(["c: vozuyel.", "a: yel zawan vowurol.", "b: vul."], { "zalazun vowurol.": "unknown", "zazozon vowurol.": "unknown" });
  });

  it("a pronoun that reaches another turn's *I* is that turn's speaker (here-there.md#deixis)", async () => {
    for (const word of ["zwuzer", "zuwer"]) await check(["a: zuwen vowurol.", `b: ${word} vezuvel.`], { "zazozon vezuvel.": "yes", "zalazun vezuvel.": "unknown" });
  });
});

describe("translate: a *yes* or *no* with a word of its own, or to a question with one", () => {
  it("*maybe* on the answer leaves it open (knowing.md#may), and a word more of the event does not", async () => {
    await check(["a: yel zazozon vowurol.", "b: yaol thomam."], { "zazozon vowurol.": "unknown", "yel zazozon vowurol thomam.": "yes" });
    await check(["a: yel zazozon vowurol.", "b: yuol thomam."], { "zazozon vowurol.": "unknown", "zazozon vowurol vul.": "unknown" });
    await check(["a: yel zazozon vowurol.", "b: yaol th+87."], { "zazozon vowurol.": "unknown" });
    await check(["a: yel zazozon vowurol.", "b: yaol thomam hanurul."], { "zazozon vowurol.": "yes" });
  });

  it("the asker's own remarks are no part of what is answered (word-reach.md#boxes, for-a-sake.md#whose-stake)", async () => {
    for (const asked of ["yel zazozon vowurol thobatham.", "yel theguyom vowurol zazozon.", "yel themem vowurol zazozon.", "yel zazozon vowurol uom thagom."]) {
      await check([`a: ${asked}`, "b: yaol."], { "zazozon vowurol.": "yes" });
      await check([`a: ${asked}`, "b: yuol."], { "zazozon vowurol.": "no" });
    }
    await check(["a: yel zazozon vowurol thobatham.", "b: yaol hanurul."], { "zazozon hanurul vowurol.": "yes" });
  });

  it("a *should* is what the question asks (ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake)", async () => {
    await check(["a: yel zazozon vowurol thobathel.", "b: yaol."], { "zazozon vowurol thobathel.": "yes", "zazozon vowurol thobathem.": "yes", "zazozon vowurol.": "unknown" }, "azozon");
    // The sake is the asker's own, not the one's who answers.
    await check(["a: yel zazozon vowurol thobathel.", "b: yaol."], { "zazozon vowurol thobathel.": "unknown" }, "alazun");
    await check(["a: yel zazozon vowurol thobathel.", "b: yuol."], { "zazozon vowurol thobathel.": "no", "zazozon vowurol.": "unknown" }, "azozon");
  });

  it("a *yes* or *no* before a body answers the *should*, and the body is a claim of its own (polar-inventory.md#yes-no-and-not-that)", async () => {
    const should = "a: yel zazozon vowurol thobathel.";
    await check([should, "b: yaol zazozor vowurol."], { "zazozon vowurol.": "yes", "zazozon vowurol thobathel.": "yes" }, "azozon");
    await check([should, "b: yaol zalazun vehohel."], { "zalazun vehohel.": "yes", "zazozon vowurol.": "unknown", "zalazun vehohel thobathel.": "unknown" }, "azozon");
    await check([should, "b: yaol zazozor vowurol vul."], { "zazozon vowurol.": "no", "zazozon vowurol thobathel.": "yes" }, "azozon");
    await check([should, "b: yuol zazozor vowurol vul."], { "zazozon vowurol.": "no", "zazozon vowurol thobathel.": "no" }, "azozon");
    // A short reply says the sentence again without the asker's `/th/` words (fill-ask-jobs.md#short-replies).
    await check([should, "b: yaol hanurul."], { "zazozon hanurul vowurol.": "yes", "zazozon vowurol thobathel.": "yes", "zazozon hanurul vowurol thobathel.": "unknown" }, "azozon");
    await check(["a: yel zazozon dodozel vayebel thobathel.", "b: yaol dalazun."], { "zazozon dalazun vayebel.": "yes", "zazozon dodozel vayebel.": "unknown", "zazozon dodozel vayebel thobathel.": "yes", "zazozon dalazun vayebel thobathel.": "unknown" }, "azozon");
    // A remark on the answer, or *maybe*, says nothing of the walk.
    for (const word of ["tholezem", "thomam"]) await check([should, `b: yaol ${word}.`], { "zazozon vowurol.": "unknown" }, "azozon");
  });

  it("so does one before a body after MAY or *never*, and one before a *should*; every part is read", async () => {
    await check(["a: yel zazozon vowurol thomam.", "b: yaol zazozor vowurol."], { "zazozon vowurol.": "yes" });
    await check(["a: yel zazozon vowurol thomam.", "b: yaol zalazun vehohel."], { "yel zazozon vowurol thomam.": "yes", "zazozon vowurol.": "unknown", "zalazun vehohel.": "yes" });
    await check(["a: yel zazozon vowurol hal.", "b: yaol zalazun vehohel."], { "zazozon vowurol hal.": "yes", "zalazun vehohel.": "yes" });
    await check(["a: yel zazozon vowurol.", "b: yaol thawethem blazozon."], { "zazozon vowurol.": "yes", "zazozon vowurol thawethem blazozon.": "yes" });
    await check(["a: yel zazozon vowurol.", "b: yuol zazozor vowurol thawethem blazozon."], { "zazozon vowurol.": "no", "zazozon vowurol thawethem blazozon.": "yes" });
    // A *should* alone after your own *no* is about the *no* (fill-ask-jobs.md#short-replies).
    const [ought, oughtNot] = ["zazozon vowurol thawethem blazozon.", "zazozon thawethem blazozon vowurol vul."];
    await check(["a: yel zazozon vowurol.", "b: yuol thawethem blazozon."], { "zazozon vowurol.": "no", [oughtNot]: "yes", [ought]: "unknown" });
    await check(["a: yel zazozon vowurol vul.", "b: yuol thawethem blazozon."], { "zazozon vowurol.": "yes", [ought]: "yes", [oughtNot]: "unknown" });
    for (const said of ["b: yaol zazozor vowurol.", "b: yaol hanurul."]) assert.deepEqual(translate(read("a: yel zazozon vowurol thobathel.", said), { lexicon: tables }).left.map((l) => l.reading), ["t:0.0"], said);
  });

  it("a *should* that is stated is answered as one that is asked", async () => {
    await check(["a: zazozon vowurol thobathel.", "b: yaol."], { "zazozon vowurol thobathel.": "yes", "zazozon vowurol.": "unknown" }, "azozon");
    assert.equal(await clashed("a: zazozon vowurol thobathel.", "b: yuol."), true);
    assert.equal(await clashed("a: zazozon vowurol thobathel.", "b: yaol zazozor vowurol vul."), false);
  });

  it("so are MAY, a channel and a holder; a *no* to MAY or a channel denies the claim (knowing.md#may, evidentiality.md#forecast)", async () => {
    await check(["a: yel zazozon vowurol thomam.", "b: yaol."], { "yel zazozon vowurol thomam.": "yes", "zazozon vowurol.": "unknown" });
    await check(["a: yel zazozon vowurol thomam.", "b: yuol."], { "zazozon vowurol.": "no" });
    await check(["a: yel zazozon theyom vowurol.", "b: yaol."], { "zazozon theyom vowurol.": "yes", "zazozon vowurol.": "yes" });
    await check(["a: yel zazozon theyom vowurol.", "b: yuol."], { "zazozon vowurol.": "no" });
    await check(["a: yel zalazun vowurol theyomazozon.", "b: yaol."], { "zalazun vowurol theyomazozon.": "yes", "zalazun vowurol.": "unknown" });
  });

  it("an *I* in the sentence a *yes* says again stays the asker's", async () => {
    await check(["a: yel zuwen theyom vowurol.", "b: yaol."], { "zazozon vowurol.": "yes", "zalazun vowurol.": "unknown" });
  });
});

describe("translate: *on the contrary* (`xugohul`, sentence-linkers.md#sentence-linkers)", () => {
  it("takes back the statement before it and answers it with *no*, whoever said it", async () => {
    await check(["c: zalazun vezuvel. xugohul zalazun veruvol."], { "zalazun vezuvel.": "no", "zalazun veruvol.": "yes" });
    await check(["a: zahelan vezuvel.", "b: xugohul zahelan veruvol."], { "zahelan vezuvel.": "no", "zahelan veruvol.": "yes" });
    assert.equal(await clashed("c: zalazun vezuvel. xugohul zalazun veruvol."), false);
  });

  it("leaves a denial as it is, takes back a hedged or a joined claim whole, and *but* takes back nothing", async () => {
    await check(["c: zalazun vezuvel vul. xugohul zalazun veruvol."], { "zalazun vezuvel.": "no" });
    await check(["a: yel zalazun vezuvel.", "b: yuol. xugohul zalazun veruvol."], { "zalazun vezuvel.": "no" });
    await check(["c: zalazun vezuvel thomam. xugohul zalazun veruvol."], { "zalazun vezuvel.": "unknown" });
    await check(["c: zalazun vezuvel xal zazozon vowurol. xugohul zalazun veruvol."], { "zalazun vezuvel.": "unknown", "zazozon vowurol.": "unknown" });
    await check(["c: zual vezuvel vul. xugohul zual veruvol."], { "zalazun vezuvel.": "no", "zalazun veruvol.": "yes" });
    await check(["c: zual vezuvel. xugohul zual veruvol."], { "zalazun vezuvel.": "unknown", "zalazun veruvol.": "yes" });
    for (const remark of ["thul", "tholezem", "thawethom", "thobatham"]) await check([`c: zalazun vezuvel ${remark}. xugohul zalazun veruvol.`], { "zalazun vezuvel.": "no" });
    await check(["c: zalazun vezuvel theguyom. xugohul zalazun veruvol."], { "zalazun vezuvel.": "unknown" });
    await check(["c: zalazun vezuvel. xugohum zalazun veruvol."], { "zalazun vezuvel.": "yes" });
  });
});
