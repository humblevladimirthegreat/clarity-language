// Closed lists and everyone (translate-closed.ts): who a list shuts out, said and asked.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { fill } from "./solve.js";
import { translate } from "./translate.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const read = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const ask = async (said: string[], asked: string, asker?: string): Promise<string> => {
  const log = read(...said);
  return (await follows(log, readText(asked, tables)[0]!, asker === undefined ? {} : { asker })).verdict;
};
const check = async (said: string[], answers: Record<string, string>, asker?: string): Promise<void> => {
  for (const [asked, right] of Object.entries(answers)) assert.equal(await ask(said, asked, asker), right, `${said.join(" ")} ? ${asked}`);
};

describe("a closed list shuts out everyone it does not name", () => {
  it("in a role: *and*, *exactly one* and *and/or* (joins.md#join-endings)", async () => {
    await check([ab("zazozon zalazun zal vowurol.")], { [ab("zahelan vowurol.")]: "no", [ab("zazozon vowurol.")]: "yes", [ab("zalazun zazozon zal vowurol.")]: "yes", [ab("zazozon zalazun zam vowurol.")]: "yes" });
    await check([ab("zazozon zalazun zel vowurol.")], { [ab("zahelan vowurol.")]: "no", [ab("zazozon vowurol.")]: "unknown", [ab("zazozon zalazun zal zul vowurol.")]: "yes" });
    await check([ab("zazozon zalazun zael vowurol.")], { [ab("zahelan vowurol.")]: "no", [ab("zazozon zalazun zaem vowurol.")]: "yes" });
    await check([ab("zazozon zalazun zam vowurol.")], { [ab("zahelan vowurol.")]: "unknown", [ab("zazozon zalazun zal vowurol.")]: "unknown" });
  });

  it("of one item, *just X* (joins.md#standalone-phrase)", async () => {
    await check([ab("zazozon zal vowurol.")], { [ab("zalazun vowurol.")]: "no", [ab("zazozon zalazun zel vowurol.")]: "yes" });
    await check([ab("zazozon vowurol.")], { [ab("zazozon zal vowurol.")]: "unknown", [ab("zalazun zahelan zal vowurol.")]: "no" });
  });

  it("of a denial, the ones it is denied of: everyone else has the claim (joins.md#join-endings)", async () => {
    const [A, B, C] = [ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan vowurol.")];
    const neither = { [ab("zazozon zalazun zam vowurol vul.")]: "yes", [ab("zalazun zazozon zul vowurol.")]: "yes", [ab("zazozon zalazun zam vowurol.")]: "no", [ab("zazozon vozuyel.")]: "unknown" };
    await check([ab("zazozon zalazun zal vowurol vul.")], { [A]: "no", [B]: "no", [C]: "yes", [ab("zazozon zalazun zal vowurol vul.")]: "yes", ...neither, [ab("zazozon zahelan zam vowurol vul.")]: "no" });
    await check([ab("zazozon zalazun zam vowurol vul.")], { [A]: "no", [B]: "no", [C]: "unknown", [ab("zazozon zalazun zal vowurol vul.")]: "unknown", ...neither });
    await check([ab("zazozon zal vowurol vul.")], { [A]: "no", [B]: "yes" });
    await check([ab("zahelan dazozon dalazun dal vayebel vul.")], { [ab("zahelan dazozon vayebel.")]: "no", [ab("zahelan dalon vayebel.")]: "yes", [ab("zalon dazozon vayebel.")]: "unknown" });
    await check([ab("zazozon vowurol vul. zalazun vowurol vul.")], { [ab("zazozon zalazun zam vowurol vul.")]: "yes", [ab("zazozon zalazun zal vowurol vul.")]: "unknown" });
    // *And not* before the clause denies as a denial after its verb does (clause-sequence.md#clause-sequence).
    const sings = (end: string): Record<string, string> => ({ [ab("zazozon vozuyel.")]: end, [ab("zalazun vozuyel.")]: "no", [ab("zahelan vozuyel.")]: "no", [A]: "yes" });
    for (const said of [ab("zazozon vowurol xun zalazun zahelan zal vozuyel."), ab("zazozon vowurol xan zalazun zahelan zal vozuyel vul.")]) await check([said], sings("yes"));
    await check([ab("zazozon vowurol xun zalazun zahelan zam vozuyel.")], sings("unknown"));
    await check([ab("zazozon vowurol xun zalazun zal vozuyel.")], { [ab("zalazun vozuyel.")]: "no", [ab("zahelan vozuyel.")]: "yes" });
    // Of two denied acts, someone else does one at least, and the sentence doesn't say which.
    await check([ab("zazozon zalazun zal vowurol vozuyel vul.")], { [A]: "no", [ab("zalazun vozuyel.")]: "no", [C]: "unknown", [ab("zazozon zalazun zal vowurol vozuyel vul.")]: "yes" });
    // *Respectively* denies each pair, and *not both* has a form of its own (set-joins.md#and-or-and-denying-a-whole-list).
    await check([ab("zazozon zalazun zam dahelan dalon wubam dam vayebel vul.")], { [ab("zazozon dahelan vayebel.")]: "no", [ab("zalazun dalon vayebel.")]: "no", [ab("zazozon dalon vayebel.")]: "unknown" });
    await check([ab("zazozon zalazun zal zul vowurol.")], { [A]: "unknown", [ab("zazozon zalazun zam vowurol vul.")]: "unknown" });
  });

  it("a denied list with a new noun, or a closed one with a member no name tells apart, is left out", async () => {
    for (const said of [[ab("zodozel zogozel zam vowurol vul.")], [ab("zodozel vehohel."), ab("zodozer zazozon zal vowurol vul.")]]) {
      assert.deepEqual(translate(read(...said), { lexicon: tables }).left.map((l) => `${l.reason} ${l.key}`), ["unused joinSeries:and"]);
      assert.equal(await ask(said, ab("zazozon vowurol.")), "unknown");
    }
    await check([ab("zodozel vehohel."), ab("zodozer zazozon zam vowurol vul.")], { [ab("zazozon vowurol.")]: "no" });
  });

  it("what is chosen as the one choice is chosen together (list-verbs.md#list-verbs)", async () => {
    await check([ab("zazozon duwedal dogudal dal ven.")], { [ab("zazozon duwedal ven.")]: "unknown", [ab("zazozon dogudal ven.")]: "unknown", [ab("zazozon duwedal dogudal dal ven.")]: "yes" });
    await check([ab("zazozon zalazun zal duwedal ven.")], { [ab("zazozon duwedal ven.")]: "yes" });
    await check([ab("zazozon duwedal dogudal dal vaen.")], { [ab("zazozon duwedal vaen.")]: "yes" });
  });

  it("on verbs, every other act of the log (joins.md#and-lists-a)", async () => {
    await check([ab("zazozon vowurol val.")], { [ab("zazozon vozuyel.")]: "no", [ab("zalazun vozuyel.")]: "unknown", [ab("zazozon vowurol vozuyel vel.")]: "yes" });
    await check([ab("zazozon vowurol vozuyel vam.")], { [ab("zazozon vezuvel.")]: "unknown", [ab("zazozon vowurol vozuyel vel vul.")]: "yes" });
  });

  it("on verbs with a word they share, every other act with that word, and of the plain act nothing (list-structure.md#a-word-for-the-whole-list)", async () => {
    const [plain, almost] = [ab("zazozon vezuvel."), ab("zazozon vezuvel hruwul.")];
    for (const list of [ab("vowurol vozuyel val"), ab("vowurol vozuyel vel"), ab("vowurol vozuyel vael")]) {
      await check([ab(`zazozon ${list}.`)], { [plain]: "no" });
      await check([ab(`zazozon ${list} hruwul.`)], { [plain]: "unknown", [almost]: "no", [ab("zalazun vezuvel hruwul.")]: "unknown" });
      await check([ab(`zazozon ${list} hrawul.`)], { [plain]: "unknown" });
      await check([ab(`zazozon ${list} han.`)], { [plain]: "unknown", [ab("zazozon vezuvel han.")]: "no" });
    }
    await check([ab("zazozon vowurol vozuyel vel hruwul.")], { [ab("zazozon vowurol hruwul.")]: "unknown" });
    await check([ab("zazozon vowurol vozuyel vem hruwul.")], { [plain]: "unknown", [almost]: "unknown" });
    await check([ab("zazozon vowurol vozuyel vel hruwul."), plain], { [plain]: "yes" });
    await check([ab("zazozon vowurol vozuyel vel hruwul thahum blarl zahelan vehohel.")], { [plain]: "unknown", [almost]: "no" });
  });

  it("on verbs, an act with a reach too, since a verb with one is still the verb (label-seams.md#reach-vowels)", async () => {
    await check([ab("zazozon vowurol val.")], { [ab("zazozon vozuyethul.")]: "no", [ab("zazozon vowurothul.")]: "unknown", [ab("zalazun vozuyethul.")]: "unknown" });
    await check([ab("zazozon vowurothul.")], { [ab("zazozon vozuyel val.")]: "no", [ab("zazozon vowurol val.")]: "unknown", [ab("zalazun vozuyel val.")]: "unknown" });
  });

  it("to a set of more than it lets in, whoever they are (numbers.md#counts)", async () => {
    await check([ab("zazozon zal vowurol.")], { [ab("zebayolx gradol vowurol.")]: "no", [ab("zebayol vowurol.")]: "unknown", [ab("zebayolx gradol vozuyel.")]: "unknown" });
    await check([ab("zazozon zalazun zal vowurol.")], { [ab("zebayolx gradol vowurol.")]: "unknown", [ab("zebayolx gragel vowurol.")]: "no" });
    await check([ab("zazozon zalazun zel vowurol.")], { [ab("zebayolx gradol vowurol.")]: "no" });
    await check([ab("zazozonx zal vowurol.")], { [ab("zebayolx gradol vowurol.")]: "unknown" });
    await check([ab("zebayolx gradol vowurol.")], { [ab("zazozon zal vowurol.")]: "no", [ab("zazozon zalazun zal vowurol.")]: "unknown", [ab("zazozon zalazun zel vowurol.")]: "no" });
  });

  it("so a set of as many as an *and/or* list names is all of them (joins.md#join-endings)", async () => {
    for (const said of [[ab("zazozon zalazun zael vowurol."), ab("zebayolx gradol vowurol.")], [ab("zebayolx gradol vowurol."), ab("zazozon zalazun zael vowurol.")]]) await check(said, { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "yes", [ab("zahelan vowurol.")]: "no" });
    await check([ab("zebayolx gradol vowurol."), ab("zazozon zalazun zaem vowurol.")], { [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("zebayolx gradol vowurol."), ab("zazozon zalazun zahelan zael vowurol.")], { [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("zebayolx gradol vozuyel."), ab("zazozon zalazun zael vowurol.")], { [ab("zazozon vowurol.")]: "unknown" });
  });

  it("so what the log says of a set of as many as a closed list names, it says of each (joins.md#join-endings)", async () => {
    const two = ab("zebayolx gradol vowurol.");
    const [A, B, C] = [ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan vowurol.")];
    for (const list of [ab("zazozon zalazun zal gebayol."), ab("zazozon zalazun zael gebayol.")]) for (const said of [[list, two], [two, list]]) await check(said, { [A]: "yes", [B]: "yes", [C]: "unknown" });
    await check([ab("zazozon zalazun zael gebayol."), two, ab("zebayorx vehohel.")], { [ab("zazozon vehohel.")]: "yes" });
    await check([ab("zazozon zalazun zael gebayol."), ab("zahelan debayolx gradol vayebel.")], { [ab("zahelan dalazun vayebel.")]: "yes" });
    await check([ab("zazozon zal gebayol."), ab("zebayol vowurol.")], { [A]: "yes", [B]: "unknown" });
    // One of two, a list that may go on, more names than the set, and one act together.
    for (const said of [[ab("zazozon zalazun zal gebayol."), ab("zebayol vowurol.")], [ab("zazozon zalazun zam gebayol."), two], [ab("zazozon zalazun zahelan zael gebayol."), two], [ab("zazozon zalazun zal gebayol."), ab("zebayolx gradol vowurolx.")]]) await check(said, { [A]: "unknown" });
    // Who does an act is of people: two police who walk are the two, and two dogs are not.
    for (const [said, asked, right] of [[two, ab("zazozon gebayol."), "yes"], [ab("zodozelx gradol vowurol."), ab("zazozon godozel."), "unknown"]] as const) {
      const log = read(ab("zazozon zalazun zael vowurol."), said);
      assert.equal((await follows(log, readText(asked, tables)[0]!, { lexicon: tables })).verdict, right, said);
    }
  });

  it("in each clause of a *because*, which claims both (because-and-iff.md#choosing-a-hinge)", async () => {
    await check([ab("zazozon vowurol thahum blarl zalazun zal vozuyel.")], { [ab("zazozon vozuyel.")]: "no", [ab("zalazun vozuyel.")]: "yes", [ab("zalazun vowurol.")]: "unknown" });
    await check([ab("zazozon zalazun zael vowurol thahum blarl zahelan vozuyel.")], { [ab("zalon vowurol.")]: "no", [ab("zazozon vowurol.")]: "unknown", [ab("zahelan vowurol.")]: "no" });
    await check([ab("zazozon vowurol. zalazun vozuyel vezuvel vel thahum blarth.")], { [ab("zalazun vowurol.")]: "no", [ab("zalazun vozuyel.")]: "unknown" });
    await check([ab("zazozon vowurol thahum blarl zalazun zam vozuyel.")], { [ab("zazozon vozuyel.")]: "unknown" });
    // MAY over the whole, and *not because*, claim no condition.
    await check([ab("thomam zazozon vowurol thahum blarl zalazun zal vozuyel.")], { [ab("zazozon vozuyel.")]: "unknown" });
    await check([ab("zazozon vowurol thahum thul blarl zalazun zal vozuyel.")], { [ab("zazozon vozuyel.")]: "unknown" });
  });

  it("the reason of a *because* about a kind holds with no member said (because-and-iff.md#choosing-a-hinge)", async () => {
    await check([ab("zul gebayol vowurol thahum blarl zazozon vozuyel.")], { [ab("zazozon vozuyel.")]: "yes", [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("zual gebayol vowurol thahum blarl zazozon vozuyel.")], { [ab("zazozon vozuyel.")]: "yes", [ab("zazozon vowurol.")]: "unknown" });
    await check([ab("zual gebayol vowurol thohem blarl zazozon vozuyel.")], { [ab("zazozon vozuyel.")]: "unknown" });
  });

  it("only among the named, since a dog may be anyone, and then the closing is still asked", async () => {
    await check([ab("zodozel zogozel zal vowurol.")], { [ab("zazozon vowurol.")]: "unknown", [ab("zodozel zogozel zal vowurol.")]: "yes" });
    await check([ab("zodozel zogozel zam vowurol.")], { [ab("zodozel zogozel zal vowurol.")]: "unknown" });
  });
});

describe("*everyone* reaches each person (joins.md#everything-ua)", () => {
  it("named or not, and the one left out stays open", async () => {
    await check([ab("zual vowurol.")], { [ab("zazozon vowurol.")]: "yes", [ab("zazozon zual vowurol.")]: "yes", [ab("zazozon zal vowurol.")]: "no", [ab("zual gebayol vowurol.")]: "yes" });
    await check([ab("zazozon zual vowurol.")], { [ab("zalazun vowurol.")]: "yes", [ab("zazozon vowurol.")]: "unknown", [ab("zual vowurol.")]: "unknown" });
    await check([ab("zazozon zual vowurol."), ab("zazozon vowurol.")], { [ab("zual vowurol.")]: "yes" });
    await check([ab("zazozon vowurol vul.")], { [ab("zual vowurol.")]: "no" });
  });

  it("no *we* once someone is left out, since a *we* may take them in (hooks.md#discourse-hooks, pronouns.md#special-pronouns)", async () => {
    await check([ab("zual vowurol. ul zuwen vowurol vul.")], { [ab("zayan vowurol.")]: "unknown", [ab("zuwen vowurol.")]: "no", [ab("zalazun vowurol.")]: "yes" }, "a");
    await check([ab("zual vowurol. ul zawan vowurol vul.")], { [ab("zayan vowurol.")]: "unknown", [ab("zuwen vowurol.")]: "yes" }, "a");
    await check([ab("zual vowurol. ul zalazun vowurol vul.")], { [ab("zayan vowurol.")]: "unknown", [ab("zalazun vowurol.")]: "no", [ab("zazozon vowurol.")]: "yes" }, "a");
    await check([ab("zazozon zual vowurol.")], { [ab("zayan vowurol.")]: "unknown", [ab("zayam vowurol.")]: "yes" }, "a");
  });

  it("the one who speaks too, when the question names who asks", async () => {
    await check([ab("zual vowurol.")], { [ab("zuwen vowurol.")]: "yes", [ab("zuwen vozuyel.")]: "unknown", [ab("zayan vowurol.")]: "yes" }, "a");
    await check([ab("zal vowurol.")], { [ab("zuwen vowurol.")]: "no", [ab("zayan vowurol.")]: "no" }, "a");
    await check([ab("zuwen vowurol.")], { [ab("zal vowurol.")]: "no", [ab("zual vowurol.")]: "unknown" }, "a");
    await check([ab("zuwen vowurol vul.")], { [ab("zual vowurol.")]: "no" }, "a");
    // With no one named, *I* is no one the log knows (solver-jobs.md#how-a-question-is-answered).
    await check([ab("zual vowurol.")], { [ab("zuwen vowurol.")]: "unknown" });
    // The speaker of no name may be Azozon; one of another name is not.
    await check([ab("zazozon zal vowurol.")], { [ab("zuwen vowurol.")]: "unknown" }, "a");
    await check([ab("zazozon zal vowurol.")], { [ab("zuwen vowurol.")]: "no" }, ab("ahelan"));
    await check([ab("zazozon zal vowurol.")], { [ab("zuwen vowurol.")]: "yes" }, ab("azozon"));
  });

  it("fills no blank with someone the log does not name", async () => {
    const log = read(ab("zazozon zalazun zal vowurol."), ab("zual vezuvel."));
    const filled = await fill(log, readText(ab("yel zar vezuvel."), tables)[0]!);
    assert.deepEqual((filled.fillers ?? []).map((f) => f.term.join()).sort(), [ab("zalazun"), ab("zazozon")]);
  });
});

describe("a list of people beside a list of acts, and beside *instead*", () => {
  it("shuts everyone else out of each act (joins.md#join-endings)", async () => {
    assert.equal(await ask([ab("zazozon zal vowurol vozuyel vam.")], ab("zalazun vowurol.")), "no");
    assert.equal(await ask([ab("zazozon zal vowurol vozuyel vam.")], ab("zalazun vozuyel.")), "no");
  });
  it("says that each person does each act (verb-and-stance-joins.md#vp-clause-forms), and of two lists of people and things nothing (list-structure.md#respectively)", async () => {
    assert.equal(await ask([ab("zazozon zalazun zal vowurol vozuyel val.")], ab("zalazun vozuyel.")), "yes");
    assert.equal(await ask([ab("zazozon zalazun zal dogozel dodozel dal vayebel.")], ab("zazozon dogozel vayebel.")), "unknown");
  });
  it("loses each person to *instead* (hooks.md#instead-el), which leaves open what *not yet* says nothing of", async () => {
    assert.equal(await ask([ab("zazozon zalazun zal el zahelan vowurol.")], ab("zazozon vowurol.")), "no");
    assert.equal(await ask([ab("zazozon zalazun zel el zahelan vowurol.")], ab("zazozon vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon el zalazun vowurol thelom.")], ab("zalazun vowurol.")), "no");
    assert.equal(await ask([ab("zazozon el zalazun vowurol thelom.")], ab("zazozon vowurol.")), "unknown");
    // No row reads *not yet* over a list, in *instead*'s B too.
    assert.equal(await ask([ab("zazozon el zalazun zam vowurol thelom.")], ab("zalazun vowurol.")), "unknown");
  });
});
