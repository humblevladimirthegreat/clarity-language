import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog, readQuestion } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;

describe("translate: the sake row (sakes.md#met, for-a-sake.md#whose-stake)", () => {
  it("a sake word on /ɡ/ after a noun is sake(Thing, Who, Sake, Stance, Ending), the speaker's stake", async () => {
    const t = translate(logOf(ab("zohahal guwatham.")), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(isa\(nm\("t:0\.0",z\),ohaha\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(sake\(nm\("t:0\.0",z\),sp\("a"\),uwa,open,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([ab("zohahal guwatham.")], ab("zohahal guwatham.")), "yes");
  });

  it("the `bl-` word after the sake word is whose stake it is", async () => {
    const t = translate(logOf(ab("zohahal guwatham blazozon.")), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(nm\("t:0\.0",z\),azozo,uwa,open,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([ab("zohahal guwatham blazozon.")], ab("zohahal guwatham blazozon.")), "yes");
  });

  it("between two speakers, a noun's sake word is its speaker's noun and stake, and a *yes* or a short reply keeps the asker's", async () => {
    const [alazun, azozon] = [ab("alazun"), ab("azozon")];
    /** What the turns (`[speaker, text]`) answer when each of the two asks. */
    const both = async (turns: [string, string][], question: string): Promise<Record<string, string>> => {
      const log = buildLog([[alazun, ab("zahelan vozuyel.")], [azozon, ab("zahelan vozuyel.")], ...turns].map(([speaker, text], at) => ({ speaker: speaker!, at, text: text! })), tables);
      const asked = async (speaker: string, turn: number) => (await follows(log, readQuestion(log, question, tables, { speaker })[0]!, { lexicon: tables, asker: { turn } })).verdict;
      return { alazun: await asked(alazun, 0), azozon: await asked(azozon, 1) };
    };
    const [gift, mine] = [ab("zewal gawethal."), ab("zahelan gawethal.")];
    const cases: [[string, string][], string, string, string][] = [
      [[[azozon, gift]], ab("yel zewal gawethal."), "unknown", "yes"],
      [[[azozon, ab("zewal gawethul.")]], ab("yel zewal gawethul."), "unknown", "yes"],
      [[[azozon, mine]], ab("yel zahelan gawethal bluwen."), "unknown", "yes"],
      // The speaker's own name is the speaker, and the noun is the speaker's whoever's sake it serves.
      [[[azozon, mine]], ab("yel zahelan gawethal blazozon."), "unknown", "yes"],
      [[[azozon, ab("zahelan gawethal blazozon.")]], ab("yel zahelan gawethal."), "unknown", "yes"],
      [[[azozon, ab("zewal gawethal blahelan.")]], ab("yel zewal gawethal blahelan."), "unknown", "yes"],
      [[[azozon, ab("zahelan gawethal blalazun.")]], ab("yel zahelan gawethal."), "unknown", "unknown"],
      // What a reply carries from the question is the asker's.
      [[[alazun, ab("yel zahelan gawethal.")], [azozon, ab("yaol.")]], ab("yel zahelan gawethal."), "yes", "unknown"],
      [[[alazun, ab("yel zahelan gawethal.")], [azozon, ab("yuol.")]], ab("yel zahelan gawethal."), "no", "unknown"],
      [[[alazun, ab("yel zahelan gawethal.")], [azozon, ab("zalazun.")]], ab("yel zalazun gawethal."), "yes", "unknown"],
      // On the clause: a *should* is for its speaker's sake, and a met sake is a remark, which no question asks about.
      [[[azozon, ab("zahelan vowurol thobathem.")]], ab("yel zahelan vowurol thobathem."), "unknown", "yes"],
      [[[alazun, ab("yel zahelan vowurol thobathem.")], [azozon, ab("yaol.")]], ab("yel zahelan vowurol thobathem."), "yes", "unknown"],
      [[[azozon, ab("zahelan vowurol thobatham.")]], ab("yel zahelan vowurol thobatham."), "yes", "yes"],
      [[[azozon, ab("zahelan vowurol thobathum.")]], ab("yel zahelan vowurol thobathum."), "yes", "yes"],
    ];
    for (const [turns, question, ofAlazun, ofAzozon] of cases) assert.deepEqual(await both(turns, question), { alazun: ofAlazun, azozon: ofAzozon }, `${turns.map(([, text]) => text).join(" ")} ${question}`);
  });

  it("a sake word in a list stays left", () => {
    assert.deepEqual(translate(logOf(ab("zanal godethur guwathal gal.")), { lexicon: tables }).left.map((l) => l.key), ["lexReading:sake:adjective"]);
  });
});

describe("translate: a sake word on a word that goes back to a noun (rows 48 and 105)", () => {
  it("is said of that noun, as it is in a sentence that names it", async () => {
    const gift: [string, string] = [mia, ab("zazozon vanuvel dewal.")];
    assert.deepEqual(translate(logOf(gift[1], ab("zewar gawethal blazozon.")), { lexicon: tables }).left, []);
    const cases: [[string, string][], string, string][] = [
      [[gift, [mia, ab("zewar gawethal blazozon.")]], ab("zewal gawethal blazozon."), "yes"],
      [[gift, [mia, ab("zewar gawethal blazozon.")]], ab("zewal gawethal."), "unknown"],
      [[gift, [mia, ab("zewar gawethal blazozon.")]], ab("zewal guwethal blazozon."), "unknown"],
      [[gift, [mia, ab("zewar gawethal blazozon.")]], gift[1], "yes"],
      [[gift, [mia, ab("zewar gawethal.")]], ab("zewal gawethal."), "yes"],
      [[gift, [leo, ab("zewar gawethal.")]], ab("zewal gawethal."), "unknown"],
      [[gift, [mia, ab("zewar wawethal goyom.")]], ab("zewal wawethal goyom."), "yes"],
      [[gift, [mia, ab("zewar wawethal goyom.")]], ab("zewal wuwathal goyom."), "unknown"],
      [[gift, [mia, ab("zalazun vozuyel dewar gawethal.")]], ab("zewal gawethal."), "yes"],
      [[[mia, ab("zahelan vozuyel.")], [mia, ab("zahelar gawethal.")]], ab("zahelan gawethal."), "yes"],
    ];
    for (const [turns, asked, right] of cases) assert.equal(await askedBy(turns, mia, asked), right, `${turns.map(([, text]) => text).join(" ")} ${asked}`);
  });
});

/** What the turns (`[speaker, text]`) answer `question` when `speaker` asks it after them. */
const askedBy = async (turns: [string, string][], speaker: string, question: string): Promise<string> => {
  const log = buildLog([...turns, [speaker, ab("zahelan vozuyel.")]].map(([who, text], at) => ({ speaker: who!, at, text: text! })), tables);
  return (await follows(log, readQuestion(log, question, tables, { speaker })[0]!, { lexicon: tables, asker: { turn: turns.length } })).verdict;
};
const [mia, leo] = [ab("alazun"), ab("umiliyo")];

describe("translate: a sake word on a noun beside a verb (row 109, for-a-sake.md#attachment-sites, for-a-sake.md#whose-stake)", () => {
  const gift = ab("zazozon vanuvel dewal gawethal.");

  it("is row 48's term of the noun beside the act, and either is asked for as with an adjective", async () => {
    const t = translate(logOf(gift), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(nm\("t:0\.0",d\),sp\("a"\),awe,open,concrete\)\) :- on\("t:0\.0"\)\.$/m);
    const cases: [string, string, string][] = [
      [gift, ab("zazozon vanuvel dewal."), "yes"],
      [gift, gift, "yes"],
      [gift, ab("zewal gawethal."), "yes"],
      [gift, ab("zazozon vanuvel vul dewal gawethal."), "no"],
      [gift, ab("zazozon vanuvel dewal guwathal."), "unknown"],
      [gift, ab("zazozon vanuvel dewal guwethal."), "unknown"],
      [gift, ab("zazozon vanuvel dewal gawethal blahelan."), "unknown"],
      [gift, ab("zalazun vanuvel dewal gawethal."), "unknown"],
      [ab("zazozon vanuvel dewal."), gift, "unknown"],
      [ab("zazozon vanuvel dewal gawethal blahelan."), ab("zewal gawethal blahelan."), "yes"],
      [ab("zazozon vanuvel dewal gawethal blahelan."), gift, "unknown"],
      [ab("zazozon vanuvel dewal gawethal guwathal."), ab("zewal guwathal."), "yes"],
      // On a name it is said of whoever has it, as an adjective is.
      [ab("zazozon gawethal vowurol."), ab("zazozon vowurol."), "yes"],
      [ab("zazozon gawethal vowurol."), ab("zazozon gawethal."), "yes"],
      [ab("zazozon vowurol."), ab("zazozon gawethal vowurol."), "unknown"],
      // Two nouns each keep their own.
      [ab("zodozel gawethal vanuvel dewal guwathal."), ab("zodozel gawethal."), "yes"],
      [ab("zodozel gawethal vanuvel dewal guwathal."), ab("zodozel guwathal vanuvel dewal gawethal."), "unknown"],
      // A feeling word has more than the sake, and no row.
      [ab("zazozon vanuvel dewal gudathumum."), ab("zazozon vanuvel dewal."), "unknown"],
    ];
    for (const [said, asked, right] of cases) assert.equal(await askedBy([[mia, said]], mia, asked), right, `${said} ${asked}`);
  });

  it("two speakers' are two nouns, also where one is denied or a condition", async () => {
    const [no, when] = [ab("zazozon vanuvel vul dewal gawethal."), ab("zahelan vowurol thohem blarl zazozon vanuvel dewal gawethal.")];
    const cases: [[string, string][], string, string, string][] = [
      [[[mia, gift]], leo, gift, "unknown"],
      [[[mia, gift]], leo, ab("zewal gawethal."), "unknown"],
      [[[mia, gift], [leo, no]], mia, gift, "yes"],
      [[[mia, gift], [leo, no]], leo, gift, "no"],
      [[[mia, no]], mia, gift, "no"],
      [[[mia, no]], mia, ab("zazozon vanuvel dewal."), "unknown"],
      [[[mia, no]], mia, ab("zewal gawethal."), "unknown"],
      [[[mia, when], [mia, gift]], mia, ab("zahelan vowurol."), "yes"],
      [[[mia, when], [leo, gift]], mia, ab("zahelan vowurol."), "unknown"],
      [[[mia, when], [mia, ab("zazozon vanuvel dewal.")]], mia, ab("zahelan vowurol."), "unknown"],
      [[[mia, ab("yel zazozon vanuvel dewal gawethal.")], [leo, ab("yaol.")]], mia, ab("zewal gawethal."), "yes"],
    ];
    for (const [turns, speaker, asked, right] of cases) assert.equal(await askedBy(turns, speaker, asked), right, `${turns.map(([, text]) => text).join(" ")} ${asked}`);
  });

  it("under a holder the noun and the stake are the holder's (holder.md#what-the-holder-covers)", async () => {
    const held = ab("zazozon vanuvel dewal gawethal theyomazozon.");
    for (const speaker of [mia, leo]) assert.equal(await askedBy([[mia, held]], speaker, held), "yes");
    assert.equal(await askedBy([[mia, held]], leo, ab("zazozon vanuvel dewal gawethal blazozon theyomazozon.")), "yes");
    // The view goes on to what its speaker asks next, as with an adjective (`gadamul`).
    for (const [said, asked] of [[held, gift], [ab("zazozon vanuvel dewal gadamul theyomazozon."), ab("zazozon vanuvel dewal gadamul.")]]) assert.equal(await askedBy([[mia, said!]], mia, asked!), "yes", asked);
    for (const asked of [gift, ab("zewal gawethal."), ab("zazozon vanuvel dewal guwethal theyomazozon."), ab("zazozon vanuvel dewal gawethal blahelan theyomazozon.")]) assert.equal(await askedBy([[mia, held]], leo, asked), "unknown", asked);
  });
});

describe(ab("translate: a sake word before `goyom` (row 105, sakes.md#personal-possession, for-a-sake.md#attachment-sites)"), () => {
  it("is the sake row's term on a noun that is not yours, and the sake word, its stance, its ending and whose stake it is are asked for", async () => {
    const text = ab("zedudal wodetham goyom blazozon.");
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(nm\("t:0\.0",z\),azozo,ode,open,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    const answers: [string, string][] = [
      [text, "yes"],
      [ab("zedudal wodethum goyom blazozon."), "unknown"],
      [ab("zedudal wodethal goyom blazozon."), "unknown"],
      [ab("zedudal wobatham goyom blazozon."), "unknown"],
      [ab("zedudal wodetham goyom blalazun."), "unknown"],
      [ab("zewal wodetham goyom blazozon."), "unknown"],
      [ab("zedudal wodetham gohamul."), "unknown"],
    ];
    for (const [asked, right] of answers) assert.equal(await ask([text], asked), right, asked);
  });

  it("with no `bl-` it is the speaker's stake, so another person's question is about another stake", async () => {
    assert.equal(await own([ab("zewal wawethal goyom.")], ab("zewal wawethal goyom.")), "yes");
    assert.equal(await own([ab("zewal wawethal goyom blazozon.")], ab("zewal wawethal goyom.")), "unknown");
    const log = buildLog([{ speaker: "a", at: 0, text: ab("zewal wawethal goyom.") }, { speaker: "b", at: 1, text: ab("zahelan vozuyel.") }], tables);
    assert.equal((await follows(log, readQuestion(log, ab("zewal wawethal goyom."), tables, { speaker: "b" })[0]!, { lexicon: tables, asker: { turn: 1 } })).verdict, "unknown");
  });

  it("neither the noun that is yours nor the one that isn't answers for the other", async () => {
    const [mine, other] = [ab("zazozon gawethal blalazun."), ab("zazozon wawethal goyom blalazun.")];
    assert.equal(await ask([mine], mine), "yes");
    assert.equal(await ask([mine], other), "unknown");
    assert.equal(await ask([other], mine), "unknown");
    assert.equal(await ask([mine, other], mine), "yes");
    assert.equal(await ask([mine, other], other), "yes");
  });

  it("on a noun beside a verb (row 110) it says the same of that noun, and a denial or a condition keeps its sake and stake", async () => {
    const gift = ab("zazozon vanuvel dewal wawethal goyom.");
    const t = translate(logOf(gift), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(nm\("t:0\.0",d\),sp\("a"\),awe,open,concrete\)\) :- on\("t:0\.0"\)\.$/m);
    const no = ab("zazozon vanuvel vul dewal wawethal goyom.");
    const when = ab("zahelan vowurol thohem blarl zazozon vanuvel dewal wawethal goyom.");
    const two = ab("zodozel wawethal goyom vanuvel dewal wuwathal goyom.");
    const cases: [[string, string][], string, string, string][] = [
      [[[mia, gift]], mia, ab("zazozon vanuvel dewal."), "yes"],
      [[[mia, gift]], mia, gift, "yes"],
      [[[mia, gift]], mia, ab("zewal wawethal goyom."), "yes"],
      [[[mia, gift]], mia, ab("zazozon vanuvel dewal wuwathal goyom."), "unknown"],
      [[[mia, gift]], mia, ab("zazozon vanuvel dewal wawethal goyom blahelan."), "unknown"],
      [[[mia, gift]], mia, ab("zazozon vanuvel dewal gawethal."), "unknown"],
      [[[mia, gift]], leo, gift, "unknown"],
      [[[mia, gift]], leo, ab("zazozon vanuvel dewal wawethal goyom blalazun."), "yes"],
      [[[mia, ab("zazozon vanuvel dewal wawethal goyom blahelan.")]], leo, ab("zazozon vanuvel dewal wawethal goyom blahelan."), "yes"],
      [[[mia, no]], mia, gift, "no"],
      [[[mia, no]], mia, ab("zazozon vanuvel dewal wuwathal goyom."), "unknown"],
      [[[mia, gift], [leo, no]], mia, gift, "yes"],
      [[[mia, gift], [leo, no]], leo, gift, "no"],
      [[[mia, when], [mia, gift]], mia, ab("zahelan vowurol."), "yes"],
      [[[mia, when], [mia, ab("zazozon vanuvel dewal wuwathal goyom.")]], mia, ab("zahelan vowurol."), "unknown"],
      [[[mia, when], [leo, gift]], mia, ab("zahelan vowurol."), "unknown"],
      [[[mia, two]], mia, two, "yes"],
      [[[mia, two]], mia, ab("zodozel wuwathal goyom vanuvel dewal wawethal goyom."), "unknown"],
      [[[mia, ab("yel zazozon vanuvel dewal wawethal goyom.")], [leo, ab("yaol.")]], mia, ab("zewal wawethal goyom."), "yes"],
      [[[mia, ab("zazozon vowurol.")], [mia, ab("zazozon wawethal goyom.")]], mia, ab("zazozon wawethal goyom vowurol."), "yes"],
    ];
    for (const [turns, speaker, asked, right] of cases) assert.equal(await askedBy(turns, speaker, asked), right, `${turns.map(([, text]) => text).join(" ")} ${asked}`);
  });

  it(ab("`goyom` alone names no sake and stays left, as with two sake words, a degree or a denial"), () => {
    for (const text of [ab("zewal goyom."), ab("zewal wawethal wuwathal goyom."), ab("zewal welazem wawethal goyom."), ab("zewal wawethal goyom vul."), ab("zazozon vanuvel dewal goyom.")]) {
      assert.deepEqual(translate(logOf(text), { lexicon: tables }).left.map((l) => l.key), ["overlay:stimulus:adjective"], text);
    }
  });
});

describe("translate: a motive word on a clause (row 58, for-a-sake.md#sake-preference, holder.md#holder-plans-and-motives)", () => {
  it("alone: the act holds, with sake(T, Who, Sake, Stance, Ending) the speaker's, or the `bl-` party's", async () => {
    for (const [text, who, vowel] of [[ab("zazozon vezuyol thawethom."), 'sp\\("a"\\)', "back"], [ab("zazozon vezuyol thawethom blalazun."), "alazu", "back"], [ab("zazozon vezuyol thawetham."), 'sp\\("a"\\)', "open"]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, /^holds\(ezuyo\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
      assert.match(t.program, new RegExp(`^holds\\(sake\\(ezuyo\\(z\\(azozo\\)\\),${who},awe,${vowel},abstract\\)\\) :- on\\("t:0\\.0"\\)\\.$`, "m"), text);
      assert.equal(await ask([text], ab("zazozon vezuyol.")), "yes", text);
    }
  });

  it("under a holder: the act and the stake are in the holder's view, the stake the holder's", async () => {
    const text = ab("zazozon vezuyol thawethom theyomazozon.");
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(view\(azozo,sake\(ezuyo\(z\(azozo\)\),azozo,awe,back,abstract\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(ezuyo/m);
    assert.equal(await ask([text], ab("zazozon vezuyol.")), "unknown");
    assert.equal(await ask([text], ab("zazozon vezuyol theyomazozon.")), "yes");
  });

  it(ab("row 86: `hual` after it marks the motive *always*, not the act (for-a-sake.md#sake-preference)"), async () => {
    const text = ab("zazozon vezuyol thawethom hual.");
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(ezuyo\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(sake\(ezuyo\(z\(azozo\)\),sp\("a"\),awe,back,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^always\(sake\(ezuyo\(z\(azozo\)\),sp\("a"\),awe,back,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^always\(ezuyo/m);
    assert.equal(await ask([text], ab("zazozon vezuyol.")), "yes");
  });

  it("in a question a sake word stays the asker's: the answer is the act's (for-a-sake.md#whose-stake)", async () => {
    for (const sake of [ab("thawethom"), ab("thawethom hual"), ab("thawetham"), ab("thawethum blalazun")]) {
      assert.equal(await ask([ab("zazozon vowurol.")], ab(`zazozon vowurol ${sake}.`)), "yes", sake);
      assert.equal(await ask([ab("zazozon vowurol vul.")], ab(`zazozon vowurol ${sake}.`)), "no", sake);
      assert.equal(await ask([ab("zazozon vowurol.")], ab(`zazozon vozuyel ${sake}.`)), "unknown", sake);
    }
    assert.equal(await ask([ab("zazozon vowurol.")], ab("yel zazozon vowurol thobatham.")), "yes");
    assert.equal(await ask([ab("zazozon vowurol theyomalazun.")], ab("zazozon vowurol thawethom theyomalazun.")), "yes");
    assert.equal(await ask([ab("zazozon vowurol.")], ab("zazozon vowurol thawethom theyomalazun.")), "unknown");
    // *For whose sake?* asks for the sake itself.
    assert.equal(await ask([ab("zazozon vowurol.")], ab("yel zazozon vowurol thawethom blar.")), "beyond");
  });

  it(ab("row 86: `hual` before it covers the act and the motive (for-a-sake.md#sake-preference)"), async () => {
    for (const [text, word] of [[ab("zazozon vezuyol hual thawethom."), ab("thawethom")], [ab("zazozon hual vezuyol thawetham."), ab("thawetham")]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, /^always\(ezuyo\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m, word);
      assert.match(t.program, /^always\(sake\(ezuyo\(z\(azozo\)\),sp\("a"\),awe,\w+,abstract\)\) :- on\("t:0\.0"\)\.$/m, word);
      assert.equal(await ask([text], ab("zazozon vezuyol hual.")), "yes", word);
    }
    assert.equal(await ask([ab("zazozon vezuyol thawethom hual.")], ab("zazozon vezuyol hual.")), "unknown");
  });

  it("over a denied claim it is about what did not happen, and the denial stands (fill-ask-jobs.md#short-replies)", async () => {
    const t = translate(logOf(ab("zazozon thunathal vowurol vul.")), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(neg\(owuro\(z\(azozo\)\)\),sp\("a"\),una,open,concrete\)\) :- on\("t:0\.0"\)\.$/m);
    for (const said of [ab("zazozon thunathal vowurol vul."), ab("yel zazozon vowurol. yuol thunathal."), ab("yel zazozon vowurol. yuol thawethom.")]) assert.equal(await ask([said], ab("zazozon vowurol.")), "no", said);
    for (const said of [ab("yel zazozon vowurol. yaol thunathal."), ab("yel zazozon vowurol vul. yuol thunathal.")]) assert.equal(await ask([said], ab("zazozon vowurol.")), "yes", said);
    assert.equal(await ask([ab("zahelan gelazem gul thunathal.")], ab("zahelan gelazem.")), "no");
    // An order is no claim that a *yes* repeats.
    assert.equal(await ask([ab("yol vowurol. yaol thawetham.")], ab("zazozon vowurol.")), "unknown");
  });

  it("after a met word, MAY beside it, or a list claim stays left", () => {
    for (const text of [ab("zazozon vezuyol thawetham hual."), ab("zazozon thomam vezuyol thawethom."), ab("zazozon zalazun zal vezuyol thawethom.")]) {
      assert.deepEqual(translate(logOf(text), { lexicon: tables }).left.map((l) => l.key), ["lexReading:sake"], text);
    }
  });

  it("thanks-and-sorry.md: a lone met or unmet word is about the act before it, the `bl-` party's stake, else the speaker's", () => {
    const sake = (...texts: string[]) => translate(buildLog(texts.map((text, at) => ({ speaker: at % 2 ? "B" : "A", at, text })), tables), { lexicon: tables });
    const act = 'ayebe(z(alazu),d(nm("t:0.0",d)))';
    for (const [text, who, vowel] of [[ab("thawetham."), 'sp("B")', "open"], [ab("thawethum."), 'sp("B")', "close"], [ab("thawethum blawan."), 'sp("A")', "close"], [ab("thawethum blalazun."), "alazu", "close"], [ab("thawetham blalazun."), "alazu", "open"]] as const) {
      const t = sake(ab("zalazun dodozel vayebel."), text);
      assert.deepEqual(t.left, [], text);
      assert.ok(t.program.includes(`holds(sake(${act},${who},awe,${vowel},abstract)) :- on("t:0.1").`), text);
    }
    // What did not happen, and the act of another lone sake word.
    assert.ok(sake(ab("zalazun vowurol vul."), ab("thawetham.")).program.includes('holds(sake(neg(owuro(z(alazu))),sp("B"),awe,open,abstract)) :- on("t:0.1").'));
    assert.ok(sake(ab("zalazun vowurol."), ab("thawetham."), ab("thobatham.")).program.includes('holds(sake(owuro(z(alazu)),sp("A"),oba,open,abstract)) :- on("t:0.2").'));
  });

  it("opening a conversation, a lone sake word says that the sake is met or unmet (how-you-feel.md#feeling-word)", async () => {
    const alone = translate(logOf(ab("thawethum blawan.")), { lexicon: tables });
    assert.deepEqual([alone.left, alone.notes, alone.program.includes("sake(")], [[], [], false]);
    assert.match(alone.program, /^holds\(met\(.*,awe,close,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await own([ab("thawethal.")], ab("thawethal.")), "yes");
    assert.equal(await own([ab("thawethal.")], ab("thawethal bluwen.")), "yes");
    assert.equal(await own([ab("thawethal.")], ab("thawethul.")), "unknown");
    assert.equal(await own([ab("zalazun vowurol. thawethal.")], ab("thawethal.")), "yes");
  });
});

describe("translate: several sake words in one sentence (rows 58, 77 and 106, sakes.md#word-shape, for-a-sake.md#attachment-sites, word-reach.md#doubling)", () => {
  it("each is about the one act, in either order, and the act stands", async () => {
    for (const text of [ab("zalazun vowurol thunatham thodethar."), ab("zalazun vowurol thodethar thunatham.")]) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      for (const sake of ["una,open,abstract", "ode,open,resume"]) assert.ok(t.program.includes(`holds(sake(owuro(z(alazu)),sp("a"),${sake})) :- on("t:0.0").`), `${text} ${sake}`);
    }
    const answers: [string, string, string][] = [
      [ab("zalazun vowurol thunatham thodethar."), ab("zalazun vowurol."), "yes"],
      [ab("zalazun vowurol thunatham thodethar."), ab("zalazun vowurol vul."), "no"],
      [ab("zalazun vowurol thunatham thodethar."), ab("zalazun vozuyel."), "unknown"],
      [ab("zalazun vowurol thunatham thodethar."), ab("zalazun vowurol thunathem."), "unknown"],
      [ab("zuwen vezuyol thuwathal thawethom."), ab("zuwen vezuyol."), "yes"],
      [ab("zalazun vudurol vul thawetham thodethum."), ab("zalazun vudurol."), "no"],
      // A feeling word is one too: "Use two feeling words when you want to say both" (feelings.md#emotion-compose).
      [ab("zalazun vowurol thawethamam thudathumum."), ab("zalazun vowurol."), "yes"],
      [ab("zazozon vezuyol hual thawethom thodetham."), ab("zazozon vezuyol hual."), "yes"],
      [ab("zazozon vezuyol thawethom thodethom hual."), ab("zazozon vezuyol hual."), "unknown"],
      [ab("zazozon vowurol."), ab("zazozon vowurol thobatham thawethum."), "yes"],
    ];
    for (const [said, asked, right] of answers) assert.equal(await own([said], asked), right, `${said} ? ${asked}`);
    // Under a holder both are in the holder's view.
    const held = ab("zazozon vezuyol thawethom thodethom theyomalazun.");
    assert.equal(await ask([held], ab("zazozon vezuyol.")), "unknown");
    assert.equal(await ask([held], ab("zazozon vezuyol theyomalazun.")), "yes");
  });

  it("one that stays left alone leaves the sentence", () => {
    for (const text of [ab("zazozon vezuyol thawethom hual thodetham."), ab("zazozon thomam vowurol thawetham thodetham."), ab("zazozon thobathem vowurol thawetham thodetham theyomalazun.")]) {
      assert.deepEqual(translate(logOf(text), { lexicon: tables }).left.map((l) => l.key), ["lexReading:sake"], text);
    }
  });

  it("beside a *should* the act is still only what ought to happen, and each *should* is asked for", async () => {
    const answers: [string, string, string][] = [
      ...[ab("zazozon vowurol thobathem thawetham."), ab("zazozon vowurol thawetham thobathem."), ab("yel zazozon vowurol thobathem thawetham. yaol.")].flatMap((said): [string, string, string][] => [
        [said, ab("zazozon vowurol."), "unknown"],
        [said, ab("zazozon vowurol thobathem."), "yes"],
        [said, ab("zazozon vowurol thawethem."), "unknown"],
      ]),
      [ab("zazozon vowurol thobathem."), ab("zazozon vowurol thobathem thawetham."), "yes"],
      [ab("zazozon vowurol thobathem."), ab("zazozon vowurol thobathem thawethem."), "unknown"],
      [ab("zazozon vowurol thobathem thawethem."), ab("zazozon vowurol thawethem."), "yes"],
      [ab("zazozon vowurol thobathem thawethem."), ab("zazozon vowurol thawethel thobathel."), "yes"],
      [ab("zazozon vowurol thobathem thawethem."), ab("zazozon vowurol."), "unknown"],
      [ab("yel zazozon vowurol thobathem thawetham. yuol."), ab("zazozon vowurol thobathem."), "no"],
      // A *no* to two *shoulds* denies the two together, and neither by itself.
      [ab("yel zazozon vowurol thobathem thawethem. yuol."), ab("zazozon vowurol thobathem."), "unknown"],
      [ab("yel zazozon vowurol thobathem thawethem. yuol."), ab("zazozon vowurol."), "unknown"],
    ];
    for (const [said, asked, right] of answers) assert.equal(await own([said], asked), right, `${said} ? ${asked}`);
  });

  it("two alone are each met or unmet, and two feelings are told apart by one part only (say-reasons.md#mixed-feelings)", async () => {
    const torn = ab("thawethumem blazozon thawethumum blazozon.");
    for (const [asked, right] of [[ab("thawethumem blazozon."), "yes"], [ab("thawethumum blazozon."), "yes"], [ab("thawethumem blalazun."), "unknown"], [ab("thawethumoem blazozon."), "unknown"]] as const) assert.equal(await own([torn], asked), right, asked);
    assert.equal(await own([ab("thawethumem blazozon.")], torn), "unknown");
    assert.equal(await own([ab("zalazun vowurol. thawetham thodetham.")], ab("thodetham.")), "yes");
    for (const text of [ab("thawethumem blazozon thawethumum blalazun."), ab("thunathumem blazozon thawethumum blazozon.")]) assert.deepEqual(translate(logOf(text), { lexicon: tables }).left.map((l) => l.key), ["lexReading:sake"], text);
  });
});

/** What sentences of speaker `a` answer when `a` asks, so a sake word with no `bl-` in the question is about that speaker's sake. */
async function own(texts: string[], question: string): Promise<string> {
  const log = logOf(...texts);
  return (await follows(log, readQuestion(log, question, tables, { speaker: "a" })[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict;
}

describe("translate: a prescription on a clause (row 77, ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake, for-a-sake.md#whose-stake)", () => {
  it("is sake(T, Who, Sake, front, Ending), the speaker's stake or the `bl-` party's, and the act does not hold", async () => {
    for (const [text, act, who] of [[ab("zazozon vezuyol thawethem."), "ezuyo\\(z\\(azozo\\)\\)", 'sp\\("a"\\)'], [ab("zalazun vabuyol thawethem blazozon."), "abuyo\\(z\\(alazu\\)\\)", "azozo"], [ab("zahelan vozuyel thobathel blwuzor."), "ozuye\\(z\\(ahela\\)\\)", "ahela"]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, new RegExp(`^holds\\(sake\\(${act},${who},\\w+,front,(?:concrete|abstract|resume)\\)\\) :- on\\("t:0\\.0"\\)\\.$`, "m"), text);
      assert.doesNotMatch(t.program, new RegExp(`^holds\\(${act}\\)`, "m"), text);
    }
    assert.equal(await ask([ab("zalazun vabuyol thawethem blazozon.")], ab("zalazun vabuyol thawethem blazozon.")), "yes");
    assert.equal(await ask([ab("zalazun vabuyol thawethem blazozon.")], ab("zalazun vabuyol.")), "unknown");
  });

  it("a question asks for the *should*, and the act said alone does not answer it", async () => {
    assert.equal(await own([ab("zazozon vowurol.")], ab("zazozon vowurol thawethem.")), "unknown");
    assert.equal(await own([ab("zazozon vowurol thawethem.")], ab("zazozon vowurol thawethem.")), "yes");
    // A motive and a met sake are the asker's own remark, so the act answers them.
    assert.equal(await own([ab("zazozon vowurol.")], ab("zazozon vowurol thobathom.")), "yes");
    assert.equal(await own([ab("zazozon vowurol.")], ab("zazozon vowurol thobatham.")), "yes");
  });

  it(ab("the ending is a remark: `-l` answers `-m`, but a tryout, another stake or another sake answers neither", "-l", "-m"), async () => {
    const answers: [string, string, string][] = [
      [ab("zazozon vowurol thobathel."), ab("zazozon vowurol thobathem."), "yes"],
      [ab("zazozon vowurol thobathem."), ab("zazozon vowurol thobathel."), "yes"],
      [ab("zazozon vowurol thobather."), ab("zazozon vowurol thobathem."), "unknown"],
      [ab("zazozon vowurol thobathel."), ab("zazozon vowurol thobathem blwuzor."), "unknown"],
      [ab("zazozon vowurol thobathel."), ab("zazozon vowurol thawethel."), "unknown"],
    ];
    for (const [said, asked, right] of answers) assert.equal(await own([said], asked), right, `${said} ? ${asked}`);
  });

  it("a first mention in the act is its kind, not asserted", () => {
    const t = translate(logOf(ab("zazozon vezuyol dowal thawethem.")), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(sake\(ezuyo\(z\(azozo\),d\(owa\)\),sp\("a"\),awe,front,abstract\)\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(isa\(nm/m);
  });

  it("an *I* or a *you* in it is who says it or hears it, so *you should* answers *should I?*", async () => {
    const log = buildLog([{ speaker: "b", at: 0, text: ab("zahelan vozuyel.") }, { speaker: "a", at: 1, text: ab("zawan vowurol thobathem blawan.") }], tables);
    assert.deepEqual(translate(log, { lexicon: tables }).left, []);
    const asked = async (q: string) => (await follows(log, readQuestion(log, q, tables, { speaker: "b" })[0]!, { lexicon: tables, asker: { turn: 0 } })).verdict;
    assert.equal(await asked(ab("zuwen vowurol thobathel.")), "yes");
    assert.equal(await asked(ab("zuwen vowurol.")), "unknown");
    // *We* (me and others) is not *I*.
    assert.equal(await own([ab("zuwen vanuvel thawethem.")], ab("zuwenx vanuvel thawethem.")), "unknown");
  });

  it("covers a denial of the act wherever it stands: *ought not to walk* (say-tense.md#must-should, joins.md#negation-u)", async () => {
    for (const said of [ab("zazozon thawethem vowurol vul."), ab("zazozon vowurol vul thawethem."), ab("thawethem zazozon vowurol vul.")]) {
      const t = translate(logOf(said), { lexicon: tables });
      assert.deepEqual(t.left, [], said);
      assert.match(t.program, /^holds\(sake\(neg\(owuro\(z\(azozo\)\)\),sp\("a"\),awe,front,abstract\)\) :- on\("t:0\.0"\)\.$/m, said);
      const answers: [string, string][] = [
        [ab("zazozon thawethem vowurol vul."), "yes"],
        [ab("zazozon vowurol vul thawethel."), "yes"],
        // It says nothing of the act, and no page says that it rules out the *should* of the act.
        [ab("zazozon vowurol."), "unknown"],
        [ab("zazozon vowurol vul."), "unknown"],
        [ab("zazozon vowurol thawethem."), "unknown"],
        [ab("zazozon thobathem vowurol vul."), "unknown"],
        [ab("zazozon thawethem veruvol vul."), "unknown"],
      ];
      for (const [asked, right] of answers) assert.equal(await own([said], asked), right, `${said} ? ${asked}`);
    }
    assert.equal(await own([ab("zazozon vowurol thawethem.")], ab("zazozon thawethem vowurol vul.")), "unknown");
  });

  it("a *no* to *ought he not to?* denies the *should*, and says nothing of the act", async () => {
    const texts = [ab("yel zazozon thawethem blazozon vowurol vul. yuol.")];
    assert.equal(await ask(texts, ab("zazozon thawethem blazozon vowurol vul.")), "no");
    assert.equal(await ask(texts, ab("zazozon vowurol.")), "unknown");
  });

  it("a short reply carries the *should* its question asks about, and claims no act (fill-ask-jobs.md#short-replies)", async () => {
    const answers: [string, string, string][] = [
      [ab("yel zazozon vowurol thobathel. hanurul."), ab("zazozon vowurol hanurul."), "unknown"],
      [ab("yel zazozon vowurol thobathel. hanurul."), ab("zazozon vowurol hanurul thobathel."), "yes"],
      [ab("yel zazozon vowurol thobathel. vul."), ab("zazozon vowurol."), "unknown"],
      [ab("yel zazozon vowurol thobathel. vul."), ab("zazozon vowurol vul thobathel."), "yes"],
      // A chain of replies goes on with it, and a *should* of the reply's own takes its place.
      [ab("yel zazozon vowurol thobathel. hanurul. vul."), ab("zazozon hanurul vowurol vul thobathel."), "yes"],
      [ab("yel zazozon vowurol thobathel. hanurul thawethel."), ab("zazozon vowurol hanurul thawethel."), "yes"],
      [ab("yel zazozon vowurol thobathel. hanurul thawethel."), ab("zazozon vowurol hanurul thobathel."), "unknown"],
    ];
    for (const [said, asked, right] of answers) assert.equal(await own([said], asked), right, `${said} ? ${asked}`);
  });

  it("the sake of a *should* a reply carries is the asker's, through a reply that asks again (fill-ask-jobs.md#short-replies)", () => {
    const program = (...turns: [string, string][]): string => translate(buildLog(turns.map(([speaker, text], at) => ({ speaker, at, text })), tables), { lexicon: tables }).program;
    const asked: [string, string] = ["A", ab("yel zazozon vowurol thobathel.")];
    assert.ok(program(asked, ["B", ab("vul.")]).includes('holds(sake(neg(owuro(z(azozo))),sp("A"),oba,front,concrete)) :- on("t:1.0").'));
    assert.ok(program(asked, ["B", ab("hanurul thobathel.")]).includes(',sp("B"),oba,front,concrete)) :- on("t:1.0").'));
    const again = program(asked, ["B", ab("yel hanurul.")], ["C", ab("yaol.")]);
    assert.match(again, /^holds\(sake\(owuro\(.*\),sp\("A"\),oba,front,concrete\)\) :- on\("t:2\.0"\)\.$/m);
  });

  it("a sake met with nobody named is nobody else's (for-a-sake.md#whose-stake)", async () => {
    assert.equal(await ask([ab("zewal gawethal.")], ab("zewal gawethal blazozon.")), "unknown");
  });

  it("beside MAY, or with no claim, stays left, as does a *should* that is denied itself", () => {
    for (const text of [ab("zazozon thomam vezuyol thawethem."), ab("thawethem."), ab("zazozon thawethem vowurol vur.")]) {
      assert.deepEqual(translate(logOf(text), { lexicon: tables }).left.map((l) => l.key), ["lexReading:sake"], text);
    }
    assert.deepEqual(translate(logOf(ab("zazozon vowurol thawethem thul.")), { lexicon: tables }).left.map((l) => l.key), ["joinSeries:not"]);
  });
});
