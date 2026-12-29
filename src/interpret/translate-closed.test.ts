// Closed lists and everyone (translate-closed.ts): who a list shuts out, said and asked.
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { warmSolver } from "./solve-warm.js";
import { fill } from "./solve.js";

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
    await check(["zazozon zalazun zal vowurol."], { "zahelan vowurol.": "no", "zazozon vowurol.": "yes", "zalazun zazozon zal vowurol.": "yes", "zazozon zalazun zam vowurol.": "yes" });
    await check(["zazozon zalazun zel vowurol."], { "zahelan vowurol.": "no", "zazozon vowurol.": "unknown", "zazozon zalazun zal zul vowurol.": "yes" });
    await check(["zazozon zalazun zael vowurol."], { "zahelan vowurol.": "no", "zazozon zalazun zaem vowurol.": "yes" });
    await check(["zazozon zalazun zam vowurol."], { "zahelan vowurol.": "unknown", "zazozon zalazun zal vowurol.": "unknown" });
  });

  it("of one item, *just X* (joins.md#standalone-phrase)", async () => {
    await check(["zazozon zal vowurol."], { "zalazun vowurol.": "no", "zazozon zalazun zel vowurol.": "yes" });
    await check(["zazozon vowurol."], { "zazozon zal vowurol.": "unknown", "zalazun zahelan zal vowurol.": "no" });
  });

  it("what is chosen as the one choice is chosen together (list-verbs.md#list-verbs)", async () => {
    await check(["zazozon duwedal dogudal dal ven."], { "zazozon duwedal ven.": "unknown", "zazozon dogudal ven.": "unknown", "zazozon duwedal dogudal dal ven.": "yes" });
    await check(["zazozon zalazun zal duwedal ven."], { "zazozon duwedal ven.": "yes" });
    await check(["zazozon duwedal dogudal dal vaen."], { "zazozon duwedal vaen.": "yes" });
  });

  it("on verbs, every other act of the log (joins.md#and-lists-a)", async () => {
    await check(["zazozon vowurol val."], { "zazozon vozuyel.": "no", "zalazun vozuyel.": "unknown", "zazozon vowurol vozuyel vel.": "yes" });
    await check(["zazozon vowurol vozuyel vam."], { "zazozon vezuvel.": "unknown", "zazozon vowurol vozuyel vel vul.": "yes" });
  });

  it("on verbs, an act with a reach too, since a verb with one is still the verb (label-seams.md#reach-vowels)", async () => {
    await check(["zazozon vowurol val."], { "zazozon vozuyethul.": "no", "zazozon vowurothul.": "unknown", "zalazun vozuyethul.": "unknown" });
    await check(["zazozon vowurothul."], { "zazozon vozuyel val.": "no", "zazozon vowurol val.": "unknown", "zalazun vozuyel val.": "unknown" });
  });

  it("to a set of more than it lets in, whoever they are (numbers.md#counts)", async () => {
    await check(["zazozon zal vowurol."], { "zebayolx gradol vowurol.": "no", "zebayol vowurol.": "unknown", "zebayolx gradol vozuyel.": "unknown" });
    await check(["zazozon zalazun zal vowurol."], { "zebayolx gradol vowurol.": "unknown", "zebayolx gragel vowurol.": "no" });
    await check(["zazozon zalazun zel vowurol."], { "zebayolx gradol vowurol.": "no" });
    await check(["zazozonx zal vowurol."], { "zebayolx gradol vowurol.": "unknown" });
    await check(["zebayolx gradol vowurol."], { "zazozon zal vowurol.": "no", "zazozon zalazun zal vowurol.": "unknown", "zazozon zalazun zel vowurol.": "no" });
  });

  it("so a set of as many as an *and/or* list names is all of them (joins.md#join-endings)", async () => {
    for (const said of [["zazozon zalazun zael vowurol.", "zebayolx gradol vowurol."], ["zebayolx gradol vowurol.", "zazozon zalazun zael vowurol."]]) await check(said, { "zazozon vowurol.": "yes", "zalazun vowurol.": "yes", "zahelan vowurol.": "no" });
    await check(["zebayolx gradol vowurol.", "zazozon zalazun zaem vowurol."], { "zazozon vowurol.": "unknown" });
    await check(["zebayolx gradol vowurol.", "zazozon zalazun zahelan zael vowurol."], { "zazozon vowurol.": "unknown" });
    await check(["zebayolx gradol vozuyel.", "zazozon zalazun zael vowurol."], { "zazozon vowurol.": "unknown" });
  });

  it("in each clause of a *because*, which claims both (because-and-iff.md#choosing-a-hinge)", async () => {
    await check(["zazozon vowurol thahum blarl zalazun zal vozuyel."], { "zazozon vozuyel.": "no", "zalazun vozuyel.": "yes", "zalazun vowurol.": "unknown" });
    await check(["zazozon zalazun zael vowurol thahum blarl zahelan vozuyel."], { "zalon vowurol.": "no", "zazozon vowurol.": "unknown", "zahelan vowurol.": "no" });
    await check(["zazozon vowurol. zalazun vozuyel vezuvel vel thahum blarth."], { "zalazun vowurol.": "no", "zalazun vozuyel.": "unknown" });
    await check(["zazozon vowurol thahum blarl zalazun zam vozuyel."], { "zazozon vozuyel.": "unknown" });
    // MAY over the whole, and *not because*, claim no condition.
    await check(["thomam zazozon vowurol thahum blarl zalazun zal vozuyel."], { "zazozon vozuyel.": "unknown" });
    await check(["zazozon vowurol thahum thul blarl zalazun zal vozuyel."], { "zazozon vozuyel.": "unknown" });
  });

  it("the reason of a *because* about a kind holds with no member said (because-and-iff.md#choosing-a-hinge)", async () => {
    await check(["zul gebayol vowurol thahum blarl zazozon vozuyel."], { "zazozon vozuyel.": "yes", "zazozon vowurol.": "unknown" });
    await check(["zual gebayol vowurol thahum blarl zazozon vozuyel."], { "zazozon vozuyel.": "yes", "zazozon vowurol.": "unknown" });
    await check(["zual gebayol vowurol thohem blarl zazozon vozuyel."], { "zazozon vozuyel.": "unknown" });
  });

  it("only among the named, since a dog may be anyone, and then the closing is still asked", async () => {
    await check(["zodozel zogozel zal vowurol."], { "zazozon vowurol.": "unknown", "zodozel zogozel zal vowurol.": "yes" });
    await check(["zodozel zogozel zam vowurol."], { "zodozel zogozel zal vowurol.": "unknown" });
  });
});

describe("*everyone* reaches each person (joins.md#everything-ua)", () => {
  it("named or not, and the one left out stays open", async () => {
    await check(["zual vowurol."], { "zazozon vowurol.": "yes", "zazozon zual vowurol.": "yes", "zazozon zal vowurol.": "no", "zual gebayol vowurol.": "yes" });
    await check(["zazozon zual vowurol."], { "zalazun vowurol.": "yes", "zazozon vowurol.": "unknown", "zual vowurol.": "unknown" });
    await check(["zazozon zual vowurol.", "zazozon vowurol."], { "zual vowurol.": "yes" });
    await check(["zazozon vowurol vul."], { "zual vowurol.": "no" });
  });

  it("no *we* once someone is left out, since a *we* may take them in (hooks.md#discourse-hooks, pronouns.md#special-pronouns)", async () => {
    await check(["zual vowurol. ul zuwen vowurol vul."], { "zayan vowurol.": "unknown", "zuwen vowurol.": "no", "zalazun vowurol.": "yes" }, "a");
    await check(["zual vowurol. ul zawan vowurol vul."], { "zayan vowurol.": "unknown", "zuwen vowurol.": "yes" }, "a");
    await check(["zual vowurol. ul zalazun vowurol vul."], { "zayan vowurol.": "unknown", "zalazun vowurol.": "no", "zazozon vowurol.": "yes" }, "a");
    await check(["zazozon zual vowurol."], { "zayan vowurol.": "unknown", "zayam vowurol.": "yes" }, "a");
  });

  it("the one who speaks too, when the question names who asks", async () => {
    await check(["zual vowurol."], { "zuwen vowurol.": "yes", "zuwen vozuyel.": "unknown", "zayan vowurol.": "yes" }, "a");
    await check(["zal vowurol."], { "zuwen vowurol.": "no", "zayan vowurol.": "no" }, "a");
    await check(["zuwen vowurol."], { "zal vowurol.": "no", "zual vowurol.": "unknown" }, "a");
    await check(["zuwen vowurol vul."], { "zual vowurol.": "no" }, "a");
    // With no one named, *I* is no one the log knows (solver-jobs.md#how-a-question-is-answered).
    await check(["zual vowurol."], { "zuwen vowurol.": "unknown" });
    // The speaker of no name may be Azozon; one of another name is not.
    await check(["zazozon zal vowurol."], { "zuwen vowurol.": "unknown" }, "a");
    await check(["zazozon zal vowurol."], { "zuwen vowurol.": "no" }, "ahelan");
    await check(["zazozon zal vowurol."], { "zuwen vowurol.": "yes" }, "azozon");
  });

  it("fills no blank with someone the log does not name", async () => {
    const log = read("zazozon zalazun zal vowurol.", "zual vezuvel.");
    const filled = await fill(log, readText("yel zar vezuvel.", tables)[0]!);
    assert.deepEqual((filled.fillers ?? []).map((f) => f.term.join()).sort(), ["zalazun", "zazozon"]);
  });
});

describe("a list of people beside a list of acts, and beside *instead*", () => {
  it("shuts everyone else out of each act (joins.md#join-endings)", async () => {
    assert.equal(await ask(["zazozon zal vowurol vozuyel vam."], "zalazun vowurol."), "no");
    assert.equal(await ask(["zazozon zal vowurol vozuyel vam."], "zalazun vozuyel."), "no");
  });
  it("says that each person does each act (verb-and-stance-joins.md#vp-clause-forms), and of two lists of people and things nothing (list-structure.md#respectively)", async () => {
    assert.equal(await ask(["zazozon zalazun zal vowurol vozuyel val."], "zalazun vozuyel."), "yes");
    assert.equal(await ask(["zazozon zalazun zal dogozel dodozel dal vayebel."], "zazozon dogozel vayebel."), "unknown");
  });
  it("loses each person to *instead* (hooks.md#instead-el), which leaves open what *not yet* says nothing of", async () => {
    assert.equal(await ask(["zazozon zalazun zal el zahelan vowurol."], "zazozon vowurol."), "no");
    assert.equal(await ask(["zazozon zalazun zel el zahelan vowurol."], "zazozon vowurol."), "unknown");
    assert.equal(await ask(["zazozon el zalazun vowurol thelom."], "zalazun vowurol."), "no");
    assert.equal(await ask(["zazozon el zalazun vowurol thelom."], "zazozon vowurol."), "unknown");
    // No row reads *not yet* over a list, in *instead*'s B too.
    assert.equal(await ask(["zazozon el zalazun zam vowurol thelom."], "zalazun vowurol."), "unknown");
  });
});
