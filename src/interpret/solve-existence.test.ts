/** Solver tests: existence with `vuzuvem` (predication.md#existence; row 14, row 9). */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { clashes, type SolveOptions } from "./solve.js";
import { couldBe, follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import type { Reading } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };
const named = (text: string, at: number) => ({ speaker: "a", at, text });
describe("solve: existence with vuzuvem (predication.md#existence)", () => {
  const said = (texts: string[]) => buildLog(texts.map((text, at) => named(text, at)), tables);
  const asked = "yel zodozel vuzuvem.";

  it("a new noun in any claim brings its thing in: there is a dog", async () => {
    for (const text of ["zodozel vuzuvem.", "zodozel gelazem."]) {
      const a = await follows(said([text]), q(asked), base);
      assert.deepEqual([a.verdict, a.because], ["yes", ["t:0.0"]], text);
    }
    assert.equal((await follows(said(["zogozel vuzuvem."]), q(asked), base)).verdict, "unknown");
    assert.equal((await follows(said([]), q(asked), base)).verdict, "unknown");
  });

  it("the question's own noun answers nothing: everyone walks, and there may be no dog", async () => {
    for (const text of ["zual vowurol.", "zual godozel vowurol."]) {
      for (const question of [asked, "yel zodozelx gradol vuzuvem."]) assert.equal((await follows(said([text]), q(question), base)).verdict, "unknown", `${text} ${question}`);
    }
  });

  it("nor does it through a condition on such a thing: rain if and only if there is cloud", async () => {
    const iff = "zerulal gohel blugalal.";
    for (const [texts, right] of [[[iff], "unknown"], [[iff, "zugalal vuzuvem."], "yes"], [[iff, "zul gugalal vuzuvem."], "no"], [[iff, "zugalal vuzuvem vul."], "unknown"]] as const) {
      assert.equal((await follows(said([...texts]), q("yel zerulal vuzuvem."), base)).verdict, right, texts.join(" "));
    }
    assert.equal((await couldBe(said([iff]), q("yel zerulal vuzuvem."), base)).verdict, "unknown");
  });

  it("any other question takes its new noun to be there, unless the talk leaves none (universals-domains.md#universals-domains-generics)", async () => {
    const police = "yel zebayol vowurol.";
    const verdict = async (texts: string[], question: string = police) => (await follows(said(texts), q(question), base)).verdict;
    for (const question of [police, "yel zebayolx gradol vowurol.", "yel zebayol zwal vowurol."]) {
      assert.equal(await verdict(["zual vowurol."], question), "yes", question);
      assert.equal(await verdict(["zual vowurol.", "zul gebayol vuzuvem."], question), "no", question);
    }
    assert.equal(await verdict(["zual gebayol vowurol."]), "yes");
    assert.equal(await verdict(["zual gebayol vowurol.", "zul gebayol vuzuvem."]), "no");
    // Everyone walks and no police officer does, so there is none.
    assert.equal(await verdict(["zual vowurol.", "zul gebayol vowurol."]), "no");
    const could = async (texts: string[]) => (await couldBe(said(texts), q(police), base)).verdict;
    assert.deepEqual([await could(["zual vowurol."]), await could(["zual vowurol.", "zul gebayol vuzuvem."])], ["yes", "no"]);
    // Talk that clashes about something else takes no *yes* away.
    assert.equal(await verdict(["zual vowurol.", "zalazun vozuyel.", "zalazun vozuyel vul."]), "yes");
  });

  it("the one it takes to be there may be the one an exception leaves out", async () => {
    const verdict = async (texts: string[], question: string) => (await follows(said(texts), q(question), base)).verdict;
    for (const texts of [["zazozon zual vowurol."], ["zual vowurol.", "ul zazozon."], ["zual gebayol vowurol.", "ul zazozon."]]) assert.equal(await verdict(texts, "yel zebayol vowurol."), "unknown", texts.join(" "));
    assert.equal(await verdict(["zalazun dazozon dual vayebel."], "yel zalazun debayol vayebel."), "unknown");
    assert.equal(await verdict(["zazozon zual vowurol."], "yel zalazun vowurol."), "yes");
    // The talk's own new noun is someone it has not named yet.
    assert.equal(await verdict(["zebayol vuzuvem.", "zazozon zual vowurol."], "yel zebayol vowurol."), "yes");
  });

  it("with a number, how many there are is not how many do something (numbers.md#counts)", async () => {
    const verdict = async (text: string, question: string) => (await follows(said([text]), q(question), base)).verdict;
    assert.equal(await verdict("zodozelx gradol vowurol.", "zodozelx gradol vuzuvem."), "unknown");
    assert.equal(await verdict("zodozelx gradol vowurol.", asked), "yes");
    assert.equal(await verdict("zodozelx gradol vuzuvem.", "zodozelx gradol vuzuvem."), "yes");
    assert.equal(await verdict("zodozelx gragel vuzuvem.", "zodozelx gradol vuzuvem."), "unknown");
  });

  it("someone who is one by another sentence answers for the kind", async () => {
    const verdict = async (text: string, question: string, options = base) => {
      const a = await follows(said([text]), q(question), options);
      return [a.verdict, ...a.because];
    };
    const police = "zalazun gebayol. zalazun vowurol.";
    assert.deepEqual(await verdict(police, "zebayol vowurol."), ["yes", "t:0.0", "t:0.1"]);
    assert.deepEqual(await verdict(police, "zebayol vuzuvem."), ["yes", "t:0.0"]);
    assert.deepEqual(await verdict("zalazun vowurol al blohahal. zalazun gebayol.", "zebayol vowurol."), ["yes", "t:0.0", "t:0.1"]);
    assert.deepEqual(await verdict("zazozon dalazun vayebel. zalazun gebayol.", "zazozon debayol vayebel."), ["yes", "t:0.0", "t:0.1"]);
    // Another officer may walk, and one is not some of them, nor two.
    for (const [text, question] of [["zalazun gebayol. zalazun vowurol vul.", "zebayol vowurol."], [police, "zebayolx vowurol."], [police, "zebayolx gradol vuzuvem."], ["zalazun gebayol. zazozon vowurol.", "zebayol vowurol."], ["zuan godozel gelazem.", "zodozel vuzuvem."]] as const) {
      assert.deepEqual(await verdict(text, question), ["unknown"], `${text} ${question}`);
    }
  });

  it("a question that denies something of a new noun takes it to be there too", async () => {
    const verdict = async (text: string, question: string) => (await follows(said([text]), q(question), base)).verdict;
    assert.equal(await verdict("zul gebayol vuzuvem.", "zebayol vowurol vul."), "no");
    assert.equal(await verdict("zul godozel vuzuvem.", "zazozon dodozel vayebel vul."), "no");
    assert.equal(await verdict("zul gebayol vowurol.", "zebayol vowurol vul."), "yes");
    // Whether there is none asks just that.
    assert.equal(await verdict("zodozel vowurol.", "zebayol vuzuvem vul."), "unknown");
  });

  it("a new noun is one thing in every part of the question (topic.md#topic-return)", async () => {
    const both = "zodozel vowurol vehohel vam.";
    const verdict = async (text: string, question: string = both) => (await follows(said([text]), q(question), base)).verdict;
    for (const text of ["zodozel vowurol. zodozel vehohel.", "zodozel vowurol. xodozel zalen vehohel.", "zalazun gebayol. zalazun vowurol. zazozon gebayol. zazozon vehohel."]) assert.equal(await verdict(text), "unknown", text);
    for (const text of ["zodozel vowurol. zodozer vehohel.", "zodozel vowurol. xodozer zalen vehohel.", "xodozel zalen vowurol. zalen vehohel.", "xodozel zalen vowurol. xahom zalazun veruvol. xodozer zalen vehohel.", "zual godozel vowurol. zodozel vehohel.", both]) {
      assert.equal(await verdict(text), "yes", text);
    }
    assert.equal(await verdict("zalazun gebayol. zalazun vowurol. zalazun vehohel.", "zebayol vowurol vehohel vam."), "yes");
    const pair = "zodozel zogozel zal vowurol vehohel vam.";
    assert.equal(await verdict("zodozel zogozel zal vowurol. zodozel zogozel zal vehohel.", pair), "unknown");
    assert.equal(await verdict("zodozel zogozel zal vowurol. zodozer zogozer zal vehohel.", pair), "yes");
    // In one world too: two dogs that each may do one thing are no dog that may do both.
    const could = async (text: string) => (await couldBe(said([text]), q(both), base)).verdict;
    assert.deepEqual([await could("zodozel thomam vowurol. zodozel thomam vehohel."), await could("zodozel thomam vowurol. zodozer thomam vehohel.")], ["unknown", "yes"]);
  });

  it("a return to a name makes that person the topic", async () => {
    assert.equal((await follows(said(["zazozon vowurol. xazozor zalen vehohel."]), q("zazozon vehohel."), base)).verdict, "yes");
  });

  it("a topic word's adjectives say what they say of any noun (topic.md#topic)", async () => {
    const answer = async (text: string, question: string) => {
      const log = said([text]);
      const { verdict, left } = await follows(log, readQuestion(log, question, tables, { speaker: "a" })[0]!, base);
      return [verdict, ...left.map((l) => `${l.reason} ${l.key}`)];
    };
    for (const text of ["xodozel gadamul zalen vezuvel.", "xodozel gadamul zalen vezuvel. zalen veruvol.", "zodozel gadamul vezuvel."]) {
      assert.deepEqual(await answer(text, "zodozel gadamul vezuvel."), ["yes"], text);
      assert.deepEqual(await answer(text, "zodozel gonumul vezuvel."), ["unknown"], text);
    }
    assert.deepEqual(await answer("xodozel gadamul zalazun vowurol. zalen veruvol.", "zodozel gadamul veruvol."), ["yes"]);
    assert.deepEqual(await answer("zodozel vezuvel.", "xodozel gadamul zalen vezuvel."), ["unknown"]);
    // On a return the solver has no row for them, and says so.
    assert.deepEqual(await answer("zodozel vowurol. zodozer vezuvel.", "xodozer gadamul zalen vezuvel."), ["yes", "dropped slot:adj"]);
  });

  it("a question asks a new adjective on a resumed noun or a name beside its claim (joins.md#negation-u)", async () => {
    const check = async (text: string, answers: Record<string, string>) => {
      const log = said([text]);
      for (const [question, verdict] of Object.entries(answers)) {
        const got = await follows(log, readQuestion(log, question, tables, { speaker: "a" })[0]!, base);
        assert.deepEqual([got.verdict, ...got.left], [verdict], `${text} ${question}`);
      }
    };
    const [asked, denied] = ["zodozer gadamul vezuvel.", "zodozer gadamul vezuvel vul."];
    await check("zodozel vezuvel. zodozer gadamul.", { [asked]: "yes", [denied]: "no", "zodozer gonumul vezuvel.": "unknown" });
    await check("zodozel vezuvel.", { [asked]: "unknown", [denied]: "no" });
    await check("zodozel vowurol. zodozer gadamul.", { [asked]: "unknown", [denied]: "unknown" });
    await check("zodozel vezuvel. zodozer gadamul gul.", { [asked]: "no" });
    await check("zodozel vowurol. zodozer vezuvel vul. zodozer gadamul.", { [asked]: "no", [denied]: "yes" });
    await check("zodozel vowurol. zodozer vezuvel vul. zodozer gadamul gul.", { [denied]: "no" });
    // The adjective a new noun came with, and one a denied sentence gives, say it too.
    await check("zodozel gadamul vowurol. zodozer vezuvel.", { [asked]: "yes", "zodozer gadamul.": "yes", "zodozer gadamul gul.": "no" });
    await check("zodozel vowurol. zodozer gadamul vezuvel vul.", { "zodozer gadamul.": "yes", [asked]: "no" });
    // One dog has to be both.
    await check("zodozel gadamul. zodozel vezuvel.", { [asked]: "unknown" });
    await check("zalazun vezuvel. zalazun gadamul.", { "zalazun gadamul vezuvel.": "yes", "zalazun gonumul vezuvel.": "unknown" });
  });

  it("at a place, exists says what is there says, both ways and denied (predication.md#existence)", async () => {
    const verdict = async (text: string, question: string) => (await follows(said([text]), q(question), base)).verdict;
    const [is, exists] = ["zazozon al blohahal.", "zazozon vuzuvem al blohahal."];
    const [isNot, existsNot] = ["zazozon al blohahal blul.", "zazozon vuzuvem vul al blohahal."];
    for (const text of [is, exists]) for (const [question, right] of [[is, "yes"], [exists, "yes"], [isNot, "no"], [existsNot, "no"]] as const) assert.equal(await verdict(text, question), right, `${text} ${question}`);
    for (const text of [isNot, existsNot]) for (const [question, right] of [[is, "no"], [exists, "no"], [isNot, "yes"], [existsNot, "yes"]] as const) assert.equal(await verdict(text, question), right, `${text} ${question}`);
    assert.equal((await clashes(said([is, existsNot]), base)).clashes.length, 1);
    // Being there says nothing of anywhere else, nor does *is here* follow from it.
    assert.equal(await verdict(is, "zazozon vuzuvem al bledohel."), "unknown");
    assert.equal(await verdict(is, "zazozon vuzuvem."), "unknown");
  });

  it("the no K fence denies it, as row 9's none(Id)", async () => {
    const a = await follows(said(["zul godozel vuzuvem."]), q(asked), base);
    assert.deepEqual([a.verdict, a.because], ["no", ["t:0.0"]]);
    // The fence clashes with any question's witness of the kind (*does a dog walk?*), but not inside a holder's view.
    assert.equal((await follows(said(["zul godozel vuzuvem."]), q("yel zodozel vowurol."), base)).verdict, "no");
    assert.equal((await follows(said(["zul godozel vuzuvem."]), q("zodozel theyomazozon vuzuvem."), base)).verdict, "unknown");
    assert.match(translate(said(["zul godozel vuzuvem."]), { lexicon: tables }).program, /^clash\(none\("t:0\.0"\)\) :- holds\(isa\(X,odoze\)\), on\("t:0\.0"\)\.$/m);
    for (const text of ["zodozel vuzuvem.", "zodozel gelazem."]) {
      assert.deepEqual((await clashes(said(["zul godozel vuzuvem.", text]), base)).clashes.map((c) => c.readings), [["t:0.0", "t:0.1"]], text);
    }
  });
});
