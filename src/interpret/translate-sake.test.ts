import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;

describe("translate: the sake row (sakes.md#met, for-a-sake.md#whose-stake)", () => {
  it("a sake word on /ɡ/ after a noun is sake(Thing, Who, Sake, Stance, Ending), the speaker's stake", async () => {
    const t = translate(logOf("zohahal guwatham."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(isa\(nm\("t:0\.0",z\),ohaha\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(sake\(nm\("t:0\.0",z\),sp\("a"\),uwa,open,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zohahal guwatham."], "zohahal guwatham."), "yes");
  });

  it("the `bl-` word after the sake word is whose stake it is", async () => {
    const t = translate(logOf("zohahal guwatham blazozon."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(nm\("t:0\.0",z\),azozo,uwa,open,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zohahal guwatham blazozon."], "zohahal guwatham blazozon."), "yes");
  });

  it("a sake word in a list stays left", () => {
    assert.deepEqual(translate(logOf("zanal godethur guwathal gal."), { lexicon: tables }).left.map((l) => l.key), ["lexReading:sake:adjective"]);
  });
});

describe("translate: a motive word on a clause (row 58, for-a-sake.md#sake-preference, holder.md#holder-plans-and-motives)", () => {
  it("alone: the act holds, with sake(T, Who, Sake, Stance, Ending) the speaker's, or the `bl-` party's", async () => {
    for (const [text, who, vowel] of [["zazozon vezuyol thawethom.", 'sp\\("a"\\)', "back"], ["zazozon vezuyol thawethom blalazun.", "alazu", "back"], ["zazozon vezuyol thawetham.", 'sp\\("a"\\)', "open"]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, /^holds\(ezuyo\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
      assert.match(t.program, new RegExp(`^holds\\(sake\\(ezuyo\\(z\\(azozo\\)\\),${who},awe,${vowel},abstract\\)\\) :- on\\("t:0\\.0"\\)\\.$`, "m"), text);
      assert.equal(await ask([text], "zazozon vezuyol."), "yes", text);
    }
  });

  it("under a holder: the act and the stake are in the holder's view, the stake the holder's", async () => {
    const text = "zazozon vezuyol thawethom theyomazozon.";
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(view\(azozo,sake\(ezuyo\(z\(azozo\)\),azozo,awe,back,abstract\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(ezuyo/m);
    assert.equal(await ask([text], "zazozon vezuyol."), "unknown");
    assert.equal(await ask([text], "zazozon vezuyol theyomazozon."), "yes");
  });

  it("row 86: `hual` after it marks the motive *always*, not the act (for-a-sake.md#sake-preference)", async () => {
    const text = "zazozon vezuyol thawethom hual.";
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ezuyo\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(sake\(ezuyo\(z\(azozo\)\),sp\("a"\),awe,back,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^always\(sake\(ezuyo\(z\(azozo\)\),sp\("a"\),awe,back,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^always\(ezuyo/m);
    assert.equal(await ask([text], "zazozon vezuyol."), "yes");
  });

  it("in a question a sake word stays the asker's: the answer is the act's (for-a-sake.md#whose-stake)", async () => {
    for (const sake of ["thawethom", "thawethom hual", "thawetham", "thawethum blalazun"]) {
      assert.equal(await ask(["zazozon vowurol."], `zazozon vowurol ${sake}.`), "yes", sake);
      assert.equal(await ask(["zazozon vowurol vul."], `zazozon vowurol ${sake}.`), "no", sake);
      assert.equal(await ask(["zazozon vowurol."], `zazozon vozuyel ${sake}.`), "unknown", sake);
    }
    assert.equal(await ask(["zazozon vowurol."], "yel zazozon vowurol thobatham."), "yes");
    assert.equal(await ask(["zazozon vowurol theyomalazun."], "zazozon vowurol thawethom theyomalazun."), "yes");
    assert.equal(await ask(["zazozon vowurol."], "zazozon vowurol thawethom theyomalazun."), "unknown");
    // *For whose sake?* asks for the sake itself.
    assert.equal(await ask(["zazozon vowurol."], "yel zazozon vowurol thawethom blar."), "beyond");
  });

  it("row 86: `hual` before it covers the act and the motive (for-a-sake.md#sake-preference)", async () => {
    for (const [text, word] of [["zazozon vezuyol hual thawethom.", "thawethom"], ["zazozon hual vezuyol thawetham.", "thawetham"]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, /^always\(ezuyo\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m, word);
      assert.match(t.program, /^always\(sake\(ezuyo\(z\(azozo\)\),sp\("a"\),awe,\w+,abstract\)\) :- on\("t:0\.0"\)\.$/m, word);
      assert.equal(await ask([text], "zazozon vezuyol hual."), "yes", word);
    }
    assert.equal(await ask(["zazozon vezuyol thawethom hual."], "zazozon vezuyol hual."), "unknown");
  });

  it("over a denied claim it is about what did not happen, and the denial stands (fill-ask-jobs.md#short-replies)", async () => {
    const t = translate(logOf("zazozon thunathal vowurol vul."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(neg\(owuro\(z\(azozo\)\)\),sp\("a"\),una,open,concrete\)\) :- on\("t:0\.0"\)\.$/m);
    for (const said of ["zazozon thunathal vowurol vul.", "yel zazozon vowurol. yuol thunathal.", "yel zazozon vowurol. yuol thawethom."]) assert.equal(await ask([said], "zazozon vowurol."), "no", said);
    for (const said of ["yel zazozon vowurol. yaol thunathal.", "yel zazozon vowurol vul. yuol thunathal."]) assert.equal(await ask([said], "zazozon vowurol."), "yes", said);
    assert.equal(await ask(["zahelan gelazem gul thunathal."], "zahelan gelazem."), "no");
    // An order is no claim that a *yes* repeats.
    assert.equal(await ask(["yol vowurol. yaol thawetham."], "zazozon vowurol."), "unknown");
  });

  it("after a met word, MAY beside it, or a list claim stays left", () => {
    for (const text of ["zazozon vezuyol thawetham hual.", "zazozon thomam vezuyol thawethom.", "zazozon zalazun zal vezuyol thawethom."]) {
      assert.deepEqual(translate(logOf(text), { lexicon: tables }).left.map((l) => l.key), ["lexReading:sake"], text);
    }
  });

  it("thanks-and-sorry.md: a lone met or unmet word is about the act before it, the `bl-` party's stake, else the speaker's", () => {
    const sake = (...texts: string[]) => translate(buildLog(texts.map((text, at) => ({ speaker: at % 2 ? "B" : "A", at, text })), tables), { lexicon: tables });
    const act = 'ayebe(z(alazu),d(nm("t:0.0",d)))';
    for (const [text, who, vowel] of [["thawetham.", 'sp("B")', "open"], ["thawethum.", 'sp("B")', "close"], ["thawethum blawan.", 'sp("A")', "close"], ["thawethum blalazun.", "alazu", "close"], ["thawetham blalazun.", "alazu", "open"]] as const) {
      const t = sake("zalazun dodozel vayebel.", text);
      assert.deepEqual(t.left, [], text);
      assert.ok(t.program.includes(`holds(sake(${act},${who},awe,${vowel},abstract)) :- on("t:0.1").`), text);
    }
    // What did not happen, and the act of another lone sake word.
    assert.ok(sake("zalazun vowurol vul.", "thawetham.").program.includes('holds(sake(neg(owuro(z(alazu))),sp("B"),awe,open,abstract)) :- on("t:0.1").'));
    assert.ok(sake("zalazun vowurol.", "thawetham.", "thobatham.").program.includes('holds(sake(owuro(z(alazu)),sp("A"),oba,open,abstract)) :- on("t:0.2").'));
  });

  it("opening a conversation, a lone sake word says that the sake is met or unmet (how-you-feel.md#feeling-word)", async () => {
    const alone = translate(logOf("thawethum blawan."), { lexicon: tables });
    assert.deepEqual([alone.left, alone.notes, alone.program.includes("sake(")], [[], [], false]);
    assert.match(alone.program, /^holds\(met\(.*,awe,close,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await own(["thawethal."], "thawethal."), "yes");
    assert.equal(await own(["thawethal."], "thawethal bluwen."), "yes");
    assert.equal(await own(["thawethal."], "thawethul."), "unknown");
    assert.equal(await own(["zalazun vowurol. thawethal."], "thawethal."), "yes");
  });
});

/** What sentences of speaker `a` answer when `a` asks, so a sake word with no `bl-` in the question is about that speaker's sake. */
async function own(texts: string[], question: string): Promise<string> {
  const log = logOf(...texts);
  return (await follows(log, readQuestion(log, question, tables, { speaker: "a" })[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict;
}

describe("translate: a prescription on a clause (row 77, ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake, for-a-sake.md#whose-stake)", () => {
  it("is sake(T, Who, Sake, front, Ending), the speaker's stake or the `bl-` party's, and the act does not hold", async () => {
    for (const [text, act, who] of [["zazozon vezuyol thawethem.", "ezuyo\\(z\\(azozo\\)\\)", 'sp\\("a"\\)'], ["zalazun vabuyol thawethem blazozon.", "abuyo\\(z\\(alazu\\)\\)", "azozo"], ["zahelan vozuyel thobathel blwuzor.", "ozuye\\(z\\(ahela\\)\\)", "ahela"]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, new RegExp(`^holds\\(sake\\(${act},${who},\\w+,front,(?:concrete|abstract|resume)\\)\\) :- on\\("t:0\\.0"\\)\\.$`, "m"), text);
      assert.doesNotMatch(t.program, new RegExp(`^holds\\(${act}\\)`, "m"), text);
    }
    assert.equal(await ask(["zalazun vabuyol thawethem blazozon."], "zalazun vabuyol thawethem blazozon."), "yes");
    assert.equal(await ask(["zalazun vabuyol thawethem blazozon."], "zalazun vabuyol."), "unknown");
  });

  it("a question asks for the *should*, and the act said alone does not answer it", async () => {
    assert.equal(await own(["zazozon vowurol."], "zazozon vowurol thawethem."), "unknown");
    assert.equal(await own(["zazozon vowurol thawethem."], "zazozon vowurol thawethem."), "yes");
    // A motive and a met sake are the asker's own remark, so the act answers them.
    assert.equal(await own(["zazozon vowurol."], "zazozon vowurol thobathom."), "yes");
    assert.equal(await own(["zazozon vowurol."], "zazozon vowurol thobatham."), "yes");
  });

  it("the ending is a remark: `-l` answers `-m`, but a tryout, another stake or another sake answers neither", async () => {
    const answers: [string, string, string][] = [
      ["zazozon vowurol thobathel.", "zazozon vowurol thobathem.", "yes"],
      ["zazozon vowurol thobathem.", "zazozon vowurol thobathel.", "yes"],
      ["zazozon vowurol thobather.", "zazozon vowurol thobathem.", "unknown"],
      ["zazozon vowurol thobathel.", "zazozon vowurol thobathem blwuzor.", "unknown"],
      ["zazozon vowurol thobathel.", "zazozon vowurol thawethel.", "unknown"],
    ];
    for (const [said, asked, right] of answers) assert.equal(await own([said], asked), right, `${said} ? ${asked}`);
  });

  it("a first mention in the act is its kind, not asserted", () => {
    const t = translate(logOf("zazozon vezuyol dowal thawethem."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(ezuyo\(z\(azozo\),d\(owa\)\),sp\("a"\),awe,front,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(isa\(nm/m);
  });

  it("an *I* or a *you* in it is who says it or hears it, so *you should* answers *should I?*", async () => {
    const log = buildLog([{ speaker: "b", at: 0, text: "zahelan vozuyel." }, { speaker: "a", at: 1, text: "zawan vowurol thobathem blawan." }], tables);
    assert.deepEqual(translate(log, { lexicon: tables }).left, []);
    const asked = async (q: string) => (await follows(log, readQuestion(log, q, tables, { speaker: "b" })[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict;
    assert.equal(await asked("zuwen vowurol thobathel."), "yes");
    assert.equal(await asked("zuwen vowurol."), "unknown");
    // *We* (me and others) is not *I*.
    assert.equal(await own(["zuwen vanuvel thawethem."], "zuwenx vanuvel thawethem."), "unknown");
  });

  it("beside MAY, or with no claim, stays left", () => {
    for (const text of ["zazozon thomam vezuyol thawethem.", "thawethem."]) {
      assert.deepEqual(translate(logOf(text), { lexicon: tables }).left.map((l) => l.key), ["lexReading:sake"], text);
    }
  });
});
