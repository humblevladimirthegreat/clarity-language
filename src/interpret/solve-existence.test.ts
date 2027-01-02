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
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const q = (text: string): Reading => readText(text, tables)[0]!;
const base: SolveOptions = { lexicon: tables };
const named = (text: string, at: number) => ({ speaker: "a", at, text });
describe(ab("solve: existence with vuzuvem (predication.md#existence)", "vuzuvem"), () => {
  const said = (texts: string[]) => buildLog(texts.map((text, at) => named(text, at)), tables);
  const asked = ab("yel zodozel vuzuvem.");

  it("a new noun in any claim brings its thing in: there is a dog", async () => {
    for (const text of [ab("zodozel vuzuvem."), ab("zodozel gelazem.")]) {
      const a = await follows(said([text]), q(asked), base);
      assert.deepEqual([a.verdict, a.because], ["yes", ["t:0.0"]], text);
    }
    assert.equal((await follows(said([ab("zogozel vuzuvem.")]), q(asked), base)).verdict, "unknown");
    assert.equal((await follows(said([]), q(asked), base)).verdict, "unknown");
  });

  it("the question's own noun answers nothing: everyone walks, and there may be no dog", async () => {
    for (const text of [ab("zual vowurol."), ab("zual godozel vowurol.")]) {
      for (const question of [asked, ab("yel zodozelx gradol vuzuvem.")]) assert.equal((await follows(said([text]), q(question), base)).verdict, "unknown", `${text} ${question}`);
    }
  });

  it("nor does it through a condition on such a thing: rain if and only if there is cloud", async () => {
    const iff = ab("zerulal gohel blugalal.");
    for (const [texts, right] of [[[iff], "unknown"], [[iff, ab("zugalal vuzuvem.")], "yes"], [[iff, ab("zul gugalal vuzuvem.")], "no"], [[iff, ab("zugalal vuzuvem vul.")], "unknown"]] as const) {
      assert.equal((await follows(said([...texts]), q(ab("yel zerulal vuzuvem.")), base)).verdict, right, texts.join(" "));
    }
    assert.equal((await couldBe(said([iff]), q(ab("yel zerulal vuzuvem.")), base)).verdict, "unknown");
  });

  it("any other question takes its new noun to be there, unless the talk leaves none (universals-domains.md#universals-domains-generics)", async () => {
    const police = ab("yel zebayol vowurol.");
    const verdict = async (texts: string[], question: string = police) => (await follows(said(texts), q(question), base)).verdict;
    for (const question of [police, ab("yel zebayolx gradol vowurol."), ab("yel zebayol zwal vowurol.")]) {
      assert.equal(await verdict([ab("zual vowurol.")], question), "yes", question);
      assert.equal(await verdict([ab("zual vowurol."), ab("zul gebayol vuzuvem.")], question), "no", question);
    }
    assert.equal(await verdict([ab("zual gebayol vowurol.")]), "yes");
    assert.equal(await verdict([ab("zual gebayol vowurol."), ab("zul gebayol vuzuvem.")]), "no");
    // Everyone walks and no police officer does, so there is none.
    assert.equal(await verdict([ab("zual vowurol."), ab("zul gebayol vowurol.")]), "no");
    const could = async (texts: string[]) => (await couldBe(said(texts), q(police), base)).verdict;
    assert.deepEqual([await could([ab("zual vowurol.")]), await could([ab("zual vowurol."), ab("zul gebayol vuzuvem.")])], ["yes", "no"]);
    // Talk that clashes about something else takes no *yes* away.
    assert.equal(await verdict([ab("zual vowurol."), ab("zalazun vozuyel."), ab("zalazun vozuyel vul.")]), "yes");
  });

  it("the one it takes to be there may be the one an exception leaves out", async () => {
    const verdict = async (texts: string[], question: string) => (await follows(said(texts), q(question), base)).verdict;
    for (const texts of [[ab("zazozon zual vowurol.")], [ab("zual vowurol."), ab("ul zazozon.")], [ab("zual gebayol vowurol."), ab("ul zazozon.")]]) assert.equal(await verdict(texts, ab("yel zebayol vowurol.")), "unknown", texts.join(" "));
    assert.equal(await verdict([ab("zalazun dazozon dual vayebel.")], ab("yel zalazun debayol vayebel.")), "unknown");
    assert.equal(await verdict([ab("zazozon zual vowurol.")], ab("yel zalazun vowurol.")), "yes");
    // The talk's own new noun is someone it has not named yet.
    assert.equal(await verdict([ab("zebayol vuzuvem."), ab("zazozon zual vowurol.")], ab("yel zebayol vowurol.")), "yes");
  });

  it("with a number, how many there are is not how many do something (numbers.md#counts)", async () => {
    const verdict = async (text: string, question: string) => (await follows(said([text]), q(question), base)).verdict;
    assert.equal(await verdict(ab("zodozelx gradol vowurol."), ab("zodozelx gradol vuzuvem.")), "unknown");
    assert.equal(await verdict(ab("zodozelx gradol vowurol."), asked), "yes");
    assert.equal(await verdict(ab("zodozelx gradol vuzuvem."), ab("zodozelx gradol vuzuvem.")), "yes");
    assert.equal(await verdict(ab("zodozelx gragel vuzuvem."), ab("zodozelx gradol vuzuvem.")), "unknown");
  });

  it("someone who is one by another sentence answers for the kind", async () => {
    const verdict = async (text: string, question: string, options = base) => {
      const a = await follows(said([text]), q(question), options);
      return [a.verdict, ...a.because];
    };
    const police = ab("zalazun gebayol. zalazun vowurol.");
    assert.deepEqual(await verdict(police, ab("zebayol vowurol.")), ["yes", "t:0.0", "t:0.1"]);
    assert.deepEqual(await verdict(police, ab("zebayol vuzuvem.")), ["yes", "t:0.0"]);
    assert.deepEqual(await verdict(ab("zalazun vowurol al blohahal. zalazun gebayol."), ab("zebayol vowurol.")), ["yes", "t:0.0", "t:0.1"]);
    assert.deepEqual(await verdict(ab("zazozon dalazun vayebel. zalazun gebayol."), ab("zazozon debayol vayebel.")), ["yes", "t:0.0", "t:0.1"]);
    // Another officer may walk, and one is not some of them, nor two.
    for (const [text, question] of [[ab("zalazun gebayol. zalazun vowurol vul."), ab("zebayol vowurol.")], [police, ab("zebayolx vowurol.")], [police, ab("zebayolx gradol vuzuvem.")], [ab("zalazun gebayol. zazozon vowurol."), ab("zebayol vowurol.")], [ab("zuan godozel gelazem."), ab("zodozel vuzuvem.")]] as const) {
      assert.deepEqual(await verdict(text, question), ["unknown"], `${text} ${question}`);
    }
  });

  it("a question that denies something of a new noun takes it to be there too", async () => {
    const verdict = async (text: string, question: string) => (await follows(said([text]), q(question), base)).verdict;
    assert.equal(await verdict(ab("zul gebayol vuzuvem."), ab("zebayol vowurol vul.")), "no");
    assert.equal(await verdict(ab("zul godozel vuzuvem."), ab("zazozon dodozel vayebel vul.")), "no");
    assert.equal(await verdict(ab("zul gebayol vowurol."), ab("zebayol vowurol vul.")), "yes");
    // Whether there is none asks just that.
    assert.equal(await verdict(ab("zodozel vowurol."), ab("zebayol vuzuvem vul.")), "unknown");
  });

  it("a new noun is one thing in every part of the question (topic.md#topic-return)", async () => {
    const both = ab("zodozel vowurol vehohel vam.");
    const verdict = async (text: string, question: string = both) => (await follows(said([text]), q(question), base)).verdict;
    for (const text of [ab("zodozel vowurol. zodozel vehohel."), ab("zodozel vowurol. xodozel zalen vehohel."), ab("zalazun gebayol. zalazun vowurol. zazozon gebayol. zazozon vehohel.")]) assert.equal(await verdict(text), "unknown", text);
    for (const text of [ab("zodozel vowurol. zodozer vehohel."), ab("zodozel vowurol. xodozer zalen vehohel."), ab("xodozel zalen vowurol. zalen vehohel."), ab("xodozel zalen vowurol. xahom zalazun veruvol. xodozer zalen vehohel."), ab("zual godozel vowurol. zodozel vehohel."), both]) {
      assert.equal(await verdict(text), "yes", text);
    }
    assert.equal(await verdict(ab("zalazun gebayol. zalazun vowurol. zalazun vehohel."), ab("zebayol vowurol vehohel vam.")), "yes");
    const pair = ab("zodozel zogozel zal vowurol vehohel vam.");
    assert.equal(await verdict(ab("zodozel zogozel zal vowurol. zodozel zogozel zal vehohel."), pair), "unknown");
    assert.equal(await verdict(ab("zodozel zogozel zal vowurol. zodozer zogozer zal vehohel."), pair), "yes");
    // In one world too: two dogs that each may do one thing are no dog that may do both.
    const could = async (text: string) => (await couldBe(said([text]), q(both), base)).verdict;
    assert.deepEqual([await could(ab("zodozel thomam vowurol. zodozel thomam vehohel.")), await could(ab("zodozel thomam vowurol. zodozer thomam vehohel."))], ["unknown", "yes"]);
  });

  it("a return to a name makes that person the topic", async () => {
    assert.equal((await follows(said([ab("zazozon vowurol. xazozor zalen vehohel.")]), q(ab("zazozon vehohel.")), base)).verdict, "yes");
  });

  it("a topic word's adjectives say what they say of any noun (topic.md#topic)", async () => {
    const answer = async (text: string, question: string) => {
      const log = said([text]);
      const { verdict, left } = await follows(log, readQuestion(log, question, tables, { speaker: "a" })[0]!, base);
      return [verdict, ...left.map((l) => `${l.reason} ${l.key}`)];
    };
    for (const text of [ab("xodozel gadamul zalen vezuvel."), ab("xodozel gadamul zalen vezuvel. zalen veruvol."), ab("zodozel gadamul vezuvel.")]) {
      assert.deepEqual(await answer(text, ab("zodozel gadamul vezuvel.")), ["yes"], text);
      assert.deepEqual(await answer(text, ab("zodozel gonumul vezuvel.")), ["unknown"], text);
    }
    assert.deepEqual(await answer(ab("xodozel gadamul zalazun vowurol. zalen veruvol."), ab("zodozel gadamul veruvol.")), ["yes"]);
    assert.deepEqual(await answer(ab("zodozel vezuvel."), ab("xodozel gadamul zalen vezuvel.")), ["unknown"]);
  });

  it("what describes a return or a name on a topic word is said of that thing, outside the clause (topic.md#topic, resume-sense.md)", async () => {
    const [tired, sleeps, back] = [ab("zodozer gadamul."), ab("zodozer vezuvel."), ab("xodozer gadamul zalen vezuvel.")];
    const users = [ab("xodozer om blazozon zalen vezuvel."), ab("xodozer om blalazun zalen vezuvel.")] as const;
    const cases: [log: string, answers: Record<string, string>][] = [
      [ab("zodozel vowurol. xodozer gadamul zalen vezuvel."), { [tired]: "yes", [ab("zodozer gadamul gul.")]: "no", [sleeps]: "yes", [ab("zodozer gonumul.")]: "unknown", [ab("zalazun gadamul.")]: "unknown", [back]: "yes" }],
      [ab("zodozel vowurol. xodozer gadamul zalen vezuvel vul."), { [tired]: "yes", [sleeps]: "no" }],
      [ab("zodozel vowurol. xodozer gadamul zalen thomam vezuvel."), { [tired]: "yes", [sleeps]: "unknown" }],
      // The clause need not name the topic.
      [ab("zodozel vowurol. xodozer gadamul zalazun vezuvel."), { [tired]: "yes", [ab("zalazun gadamul.")]: "unknown" }],
      [ab("zazozon vowurol. xazozor gadamul zalen vezuvel."), { [ab("zazozon gadamul.")]: "yes" }],
      [ab("xazozon gadamul zalazun vezuvel."), { [ab("zazozon gadamul.")]: "yes", [ab("zalazun gadamul.")]: "unknown" }],
      // Whose it is.
      [ab("zodozel vowurol. xodozer om blazozon zalen vezuvel."), { [ab("zodozel om blazozon vowurol.")]: "yes", [ab("zodozel om blalazun vowurol.")]: "unknown", [users[0]]: "yes", [users[1]]: "unknown" }],
      [ab("zodozel om blazozon vowurol. zodozer vezuvel."), { [users[0]]: "yes", [users[1]]: "unknown" }],
      // A question asks it beside its claim, and of the latest dog.
      [ab("zodozel vowurol. zodozer vezuvel."), { [back]: "unknown", [ab("xodozer zalen vezuvel.")]: "yes", [users[0]]: "unknown" }],
      [ab("zodozel vowurol. zodozer vezuvel. zodozer gadamul."), { [back]: "yes", [ab("xodozer gonumul zalen vezuvel.")]: "unknown", [ab("xodozer gadamul zalen vezuvel vul.")]: "no" }],
      [ab("zodozel gadamul vezuvel. zodozel vowurol."), { [back]: "unknown" }],
    ];
    for (const [text, answers] of cases) {
      const log = said([text]);
      for (const [question, verdict] of Object.entries(answers)) {
        const got = await follows(log, readQuestion(log, question, tables, { speaker: "a" })[0]!, base);
        assert.deepEqual([got.verdict, ...got.left], [verdict], `${text} ${question}`);
      }
    }
  });

  it("a question asks a new adjective on a resumed noun or a name beside its claim (joins.md#negation-u)", async () => {
    const check = async (text: string, answers: Record<string, string>) => {
      const log = said([text]);
      for (const [question, verdict] of Object.entries(answers)) {
        const got = await follows(log, readQuestion(log, question, tables, { speaker: "a" })[0]!, base);
        assert.deepEqual([got.verdict, ...got.left], [verdict], `${text} ${question}`);
      }
    };
    const [asked, denied] = [ab("zodozer gadamul vezuvel."), ab("zodozer gadamul vezuvel vul.")];
    await check(ab("zodozel vezuvel. zodozer gadamul."), { [asked]: "yes", [denied]: "no", [ab("zodozer gonumul vezuvel.")]: "unknown" });
    await check(ab("zodozel vezuvel."), { [asked]: "unknown", [denied]: "no" });
    await check(ab("zodozel vowurol. zodozer gadamul."), { [asked]: "unknown", [denied]: "unknown" });
    await check(ab("zodozel vezuvel. zodozer gadamul gul."), { [asked]: "no" });
    await check(ab("zodozel vowurol. zodozer vezuvel vul. zodozer gadamul."), { [asked]: "no", [denied]: "yes" });
    await check(ab("zodozel vowurol. zodozer vezuvel vul. zodozer gadamul gul."), { [denied]: "no" });
    // The adjective a new noun came with, and one a denied sentence gives, say it too.
    await check(ab("zodozel gadamul vowurol. zodozer vezuvel."), { [asked]: "yes", [ab("zodozer gadamul.")]: "yes", [ab("zodozer gadamul gul.")]: "no" });
    await check(ab("zodozel vowurol. zodozer gadamul vezuvel vul."), { [ab("zodozer gadamul.")]: "yes", [asked]: "no" });
    // One dog has to be both.
    await check(ab("zodozel gadamul. zodozel vezuvel."), { [asked]: "unknown" });
    await check(ab("zalazun vezuvel. zalazun gadamul."), { [ab("zalazun gadamul vezuvel.")]: "yes", [ab("zalazun gonumul vezuvel.")]: "unknown" });
  });

  it("a resume is the latest of its kind and no other one (pronouns.md#resume-r)", async () => {
    const [sleeps, tired, walks] = [ab("zodozer vezuvel."), ab("zodozer gadamul."), ab("zodozer vowurol.")];
    const twoDogs = ab("zodozel vezuvel. zodozel gadamul.");
    const cases: [log: string, clash: boolean, answers: Record<string, string>][] = [
      [twoDogs, false, { [sleeps]: "unknown", [tired]: "yes", [ab("zodozel vezuvel.")]: "yes", [ab("zwuzer vezuvel.")]: "unknown", [ab("zwuzar vezuvel.")]: "yes" }],
      [ab("zodozel vezuvel. zodozer gadamul."), false, { [sleeps]: "yes", [tired]: "yes" }],
      [ab("zazozon dodozel vayebel. zalazun dodozel vabuvul."), false, { [ab("zazozon dodozer vayebel.")]: "unknown", [ab("zalazun dodozer vabuvul.")]: "yes" }],
      [ab("zodozelx vezuvel."), false, { [ab("zodozerx vezuvel.")]: "yes" }],
      // What is denied of the second dog says nothing of the first.
      [`${twoDogs} ${ab("zodozer vezuvel vul.")}`, false, { [sleeps]: "no" }],
      [ab("zodozel vezuvel. zodozer vezuvel vul."), true, { [sleeps]: "both" }],
      // The adjective a dog comes with is said of it, so its denial clashes.
      [ab("zodozel gadamul vowurol. zodozer gadamul gul."), true, { [tired]: "both", [walks]: "yes" }],
      [ab("zodozel gadamul vowurol. zul godozel gadamul."), true, {}],
      [ab("zodozel gadamul vowurol. zodozel vezuvel. zodozer gadamul gul."), false, { [tired]: "no" }],
      [ab("zodozel gadamul vowurol. zodozer gelazem gul."), false, { [tired]: "yes" }],
    ];
    for (const [text, clash, answers] of cases) {
      const log = said([text]);
      assert.equal((await clashes(log, base)).clashes.length > 0, clash, text);
      for (const [question, verdict] of Object.entries(answers)) assert.equal((await follows(log, readQuestion(log, question, tables)[0]!, base)).verdict, verdict, `${text} ? ${question}`);
    }
  });

  it("at a place, exists says what is there says, both ways and denied (predication.md#existence)", async () => {
    const verdict = async (text: string, question: string) => (await follows(said([text]), q(question), base)).verdict;
    const [is, exists] = [ab("zazozon al blohahal."), ab("zazozon vuzuvem al blohahal.")];
    const [isNot, existsNot] = [ab("zazozon al blohahal blul."), ab("zazozon vuzuvem vul al blohahal.")];
    for (const text of [is, exists]) for (const [question, right] of [[is, "yes"], [exists, "yes"], [isNot, "no"], [existsNot, "no"]] as const) assert.equal(await verdict(text, question), right, `${text} ${question}`);
    for (const text of [isNot, existsNot]) for (const [question, right] of [[is, "no"], [exists, "no"], [isNot, "yes"], [existsNot, "yes"]] as const) assert.equal(await verdict(text, question), right, `${text} ${question}`);
    assert.equal((await clashes(said([is, existsNot]), base)).clashes.length, 1);
    // Being there says nothing of anywhere else, nor does *is here* follow from it.
    assert.equal(await verdict(is, ab("zazozon vuzuvem al bledohel.")), "unknown");
    assert.equal(await verdict(is, ab("zazozon vuzuvem.")), "unknown");
  });

  it("the no K fence denies it, as row 9's none(Id)", async () => {
    const a = await follows(said([ab("zul godozel vuzuvem.")]), q(asked), base);
    assert.deepEqual([a.verdict, a.because], ["no", ["t:0.0"]]);
    // The fence clashes with any question's witness of the kind (*does a dog walk?*), but not inside a holder's view.
    assert.equal((await follows(said([ab("zul godozel vuzuvem.")]), q(ab("yel zodozel vowurol.")), base)).verdict, "no");
    assert.equal((await follows(said([ab("zul godozel vuzuvem.")]), q(ab("zodozel theyomazozon vuzuvem.")), base)).verdict, "unknown");
    assert.match(translate(said([ab("zul godozel vuzuvem.")]), { lexicon: tables }).program, /^clash\(none\("t:0\.0"\)\) :- holds\(isa\(X,odoze\)\), on\("t:0\.0"\)\.$/m);
    for (const text of [ab("zodozel vuzuvem."), ab("zodozel gelazem.")]) {
      assert.deepEqual((await clashes(said([ab("zul godozel vuzuvem."), text]), base)).clashes.map((c) => c.readings), [["t:0.0", "t:0.1"]], text);
    }
  });
});
