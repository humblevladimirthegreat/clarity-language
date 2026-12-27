import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { clashes } from "./solve.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
/** The keys, or else the constructions, of what a text's translation leaves out. */
const left = (text: string) => translate(logOf(text), { lexicon: tables }).left.map((l) => l.key ?? l.construction);

describe("translate: another channel inside a holder's view (row 53, holder.md#what-the-holder-covers)", () => {
  it("the view and the seam word's `via`, the other channel in the notes", async () => {
    const t = translate(logOf("zalazun theyomazozon thugem vudurul."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(view\(azozo,uduru\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^via\("t:0\.0",clues\) :- on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, /^holds\(uduru/m);
    assert.deepEqual(t.notes.map((n) => n.frame.key), ["overlay:evidential:stance"]);
    assert.equal(await ask(["zalazun theyomazozon thugem vudurul."], "zalazun theyomazozon vudurul."), "yes");
    assert.equal(await ask(["zalazun theyomazozon thugem vudurul."], "zalazun vudurul."), "unknown");
  });

  it("MAY as the seam word over another channel, or a stance number beside it, stays left", () => {
    assert.deepEqual(left("zalazun thomamazozon thugem vudurul."), ["overlay:evidential:stance"]);
    assert.deepEqual(left("zalazun theyomazozon thebam throgel vudurul."), ["frameCombination"]);
  });
});

describe("translate: grounds on a holder's seam word (row 87, holder.md#what-the-holder-covers)", () => {
  it("the grounds are yours and asserted, grounds for the holder's view", async () => {
    const text = "zalazun vabuvul theyomazozon blarl zahelan vozumul.";
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(view\(azozo,abuvu\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(ozumu\(z\(ahela\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(grounds\(ozumu\(z\(ahela\)\),view\(azozo,abuvu\(z\(alazu\)\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([text], "zahelan vozumul."), "yes");
    assert.equal(await ask([text], "zalazun vabuvul."), "unknown");
  });

  it("grounds after another channel under the holder stay left, and the holder's", async () => {
    const text = "zalazun vabuvul thebamazozon theyom blarl zahelan vozumul.";
    assert.deepEqual(left(text), ["overlay:evidential:stance"]);
    assert.equal(await ask([text], "zahelan vozumul."), "unknown");
  });
});

describe("translate: an attitude or speech manner (rows 54 and 55, feelings.md#speaker-attitude, tone-marks.md#speech-manner)", () => {
  it("on your claim: row 1, the attitude in the notes", async () => {
    for (const text of ["zazozon tholezem vowurol.", "thagebem zazozon vowurol.", "zazozon thewemum vowurol.", "zazozon thevemel vowurol."]) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, []);
      assert.match(t.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
      assert.deepEqual(t.notes.map((n) => n.frame.key), ["slot:stance"]);
      assert.equal(await ask([text], "zazozon vowurol."), "yes");
    }
  });

  it("about something still open: `feels(Root, T)`, so the sentence claims nothing", async () => {
    const answers: [says: string[], asks: string, verdict: string][] = [
      [["zazozon theguyom vowurol."], "zazozon vowurol.", "unknown"],
      [["zazozon thevemem vowurol."], "zazozon vowurol.", "unknown"],
      [["zazozon tholezem vowurol."], "zazozon vowurol.", "yes"],
      [["zazozon theguyom vowurol vul."], "zazozon vowurol.", "unknown"],
      [["zazozon theguyom vowurol.", "zazozon vowurol vul."], "zazozon vowurol.", "no"],
      [["zazozon vowurol."], "yel theguyom vowurol zazozon.", "yes"],
      // The dog before the doubt is there; the one after it is doubted too (clause.md#which-covers-which).
      [["zodozel thevemem vowurol."], "zodozel vuzuvem.", "yes"],
      [["zodozel thevemem vowurol."], "zodozel vowurol.", "unknown"],
      [["thevemem zodozel vowurol."], "zodozel vuzuvem.", "unknown"],
      // A hope takes no channel of an earlier sentence (evidentiality.md#carry-forward).
      [["zalazun thebam vudurul.", "zazozon theguyom vowurol."], "zazozon vowurol.", "unknown"],
    ];
    for (const [says, asks, verdict] of answers) assert.equal(await ask(says, asks), verdict, `${says.join(" ")} ? ${asks}`);
    const t = translate(logOf("zalazun thebam vudurul.", "zazozon theguyom vowurol."), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(feels\(eguyo,owuro\(z\(azozo\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.deepEqual((await clashes(logOf("zazozon theguyom vowurol.", "zazozon vowurol vul."), { lexicon: tables })).clashes, []);
    assert.equal((await clashes(logOf("zazozon tholezem vowurol.", "zazozon vowurol vul."), { lexicon: tables })).clashes.length, 1);
  });

  it("on a short reply, about its own *yes* or *no*, which then claims nothing either", async () => {
    for (const [reply, verdict] of [["theguyom.", "unknown"], ["yaol theguyom.", "unknown"], ["yuol theguyom.", "unknown"], ["yaol tholezem.", "yes"], ["yuol tholezem.", "no"], ["yuol. theguyom.", "no"]] as const) {
      const log = buildLog([{ speaker: "a", at: 0, text: "yel zazozon vowurol." }, { speaker: "b", at: 1, text: reply }], tables);
      assert.equal((await follows(log, readText("zazozon vowurol.", tables)[0]!, { lexicon: tables })).verdict, verdict, reply);
    }
    // After *no* the feeling is about the *no*: you hope he isn't walking, and nothing says you hope he is.
    const [walks, not] = ["owuro(z(azozo))", "neg(owuro(z(azozo)))"];
    for (const [asked, reply, root, felt] of [
      ["yel zazozon vowurol.", "yuol theguyom.", "eguyo", not],
      ["yel zazozon vowurol.", "yuol. theguyom.", "eguyo", not],
      ["yel zazozon vowurol.", "yuol thevemem.", "eveme", not],
      ["yel zazozon vowurol.", "yaol theguyom.", "eguyo", walks],
      ["yel zazozon vowurol vul.", "yuol theguyom.", "eguyo", walks],
    ] as const) {
      const { program } = translate(logOf(asked, reply), { lexicon: tables });
      const terms = [...program.matchAll(/^holds\(feels\((\w+),(.*)\)\) :- /gm)].map((m) => `${m[1]} ${m[2]}`);
      assert.deepEqual([...new Set(terms)], [`${root} ${felt}`], `${asked} ${reply}`);
    }
  });

  it("over a holder, in either word order: the holder's view, your attitude in the notes", async () => {
    for (const text of ["zalazun theguyom theyomazozon vudurul.", "zalazun theyomazozon theguyom vudurul."]) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, []);
      assert.match(t.program, /^holds\(view\(azozo,uduru\(z\(alazu\)\)\)\) :- on\("t:0\.0"\)\.$/m);
      assert.deepEqual(t.notes.map((n) => n.frame.key), ["slot:stance"]);
      assert.equal(await ask([text], "zalazun theyomazozon vudurul."), "yes");
      assert.equal(await ask([text], "zalazun vudurul."), "unknown");
    }
  });

  it("beside your own motive word: row 58's term, the attitude in the notes", async () => {
    const text = "zazozon tholezem vowurol thudathum blalazun.";
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, []);
    assert.match(t.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(sake\(owuro\(z\(azozo\)\),alazu,/m);
    assert.deepEqual(t.notes.map((n) => n.frame.key), ["slot:stance"]);
    assert.equal(await ask([text], "zazozon vowurol."), "yes");
  });

  it("beside another frame, a carried channel, or another channel under a holder, it stays left", () => {
    for (const text of ["zalazun theguyom thomam vudurul.", "zalazun theguyom theyomazozon thugem vudurul.", "zazozon thugem theguyom vowurol thudathum."]) {
      assert.deepEqual(left(text), [text.includes("thudathum") ? "overlay:evidential:stance" : "slot:stance"], text);
    }
    assert.deepEqual(translate(logOf("zalazun thebam vudurul.", "zazozon tholezem vowurol."), { lexicon: tables }).left.map((l) => l.key), ["slot:stance"]);
  });
});

describe("translate: MIRATIVE (row 71, mirative.md#mirative)", () => {
  const notes = (...texts: string[]) => {
    const t = translate(logOf(...texts), { lexicon: tables });
    assert.deepEqual(t.left, [], texts.join(" "));
    return { program: t.program, keys: t.notes.map((n) => n.frame.key) };
  };

  it("on your claim: row 1, the surprise in the notes, whatever the ending", async () => {
    for (const text of ["zalazun themem vudurul.", "zalazun themel vudurul.", "zalazun themer vudurul."]) {
      const t = notes(text);
      assert.match(t.program, /^holds\(uduru\(z\(alazu\)\)\) :- on\("t:0\.0"\)\.$/m, text);
      assert.deepEqual(t.keys, ["overlay:mirative:stance"], text);
      assert.equal(await ask([text], "zalazun vudurul."), "yes", text);
      assert.equal(await ask([text], "zalazun vowurol."), "unknown", text);
    }
  });

  it("beside your own channel, stated or carried: the channel's row, both in the notes", async () => {
    const stated = notes("zalazun thugem themel vowurol.");
    assert.match(stated.program, /^holds\(owuro\(z\(alazu\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.deepEqual(stated.keys.sort(), ["overlay:evidential:stance", "overlay:mirative:stance"]);
    assert.equal(await ask(["zalazun thugem themel vowurol."], "zalazun vowurol."), "yes");
    const carried = notes("zalazun thebam vudurul.", "zazozon themem vowurol.");
    assert.match(carried.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.deepEqual(carried.keys, ["overlay:evidential:stance", "overlay:mirative:stance"]);
  });

  it("beside an attitude or your own motive word: their rows, the surprise in the notes", async () => {
    const hoped = notes("zazozon tholezem themem vowurol.");
    assert.match(hoped.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.deepEqual(hoped.keys, ["slot:stance", "overlay:mirative:stance"]);
    assert.equal(await ask(["zazozon tholezem themem vowurol."], "zazozon vowurol."), "yes");
    assert.equal(await ask(["zazozon theguyom themem vowurol."], "zazozon vowurol."), "unknown");
    const motive = notes("zazozon themem vowurol thudathum blalazun.");
    assert.match(motive.program, /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(motive.program, /^holds\(sake\(owuro\(z\(azozo\)\),alazu,/m);
    assert.deepEqual(motive.keys, ["overlay:mirative:stance"]);
    assert.equal(await ask(["zazozon themem vowurol thudathum blalazun."], "zazozon vowurol."), "yes");
  });

  it("in a question the surprise stays the asker's: it asks only about the claim", async () => {
    assert.equal(await ask(["zazozon vowurol."], "yel themem vowurol zazozon."), "yes");
    assert.equal(await ask(["zazozon themem vowurol."], "yel themem vowurol zazozon."), "yes");
    assert.equal(await ask(["zazozon themem vowurol."], "yel themel vowurol zalazun."), "unknown");
  });

  it("with a holder, stated or carried, or beside any other frame, it stays left", () => {
    for (const text of ["zalazun themem theyomazozon vudurul.", "zazozon themem thomam vowurol.", "zazozon themem hual vowurol.", "zazozon haram themem vowurol.", "zazozon theyum themem vowurol.", "zazozon themem themel vowurol."]) {
      assert.deepEqual(left(text), ["overlay:mirative:stance"], text);
    }
    assert.deepEqual(left("zazozon thugem themem vowurol thudathum."), ["overlay:evidential:stance"]);
    assert.deepEqual(translate(logOf("zalazun theyomazozon vudurul.", "zazozon themem vowurol."), { lexicon: tables }).left.map((l) => l.key), ["overlay:mirative:stance"]);
  });
});

describe("translate: \`uom\` and its stance beside another word of yours (row 63, contrary-to.md#contrary-to-stance)", () => {
  const read = (...texts: string[]) => {
    const t = translate(logOf(...texts), { lexicon: tables });
    assert.deepEqual(t.left, [], texts.join(" "));
    return { program: t.program, keys: t.notes.map((n) => n.frame.key) };
  };
  const walk = /^holds\(owuro\(z\(azozo\)\)\) :- on\("t:0\.0"\)\.$/m;
  const againstPlan = /^holds\(against\(owuro\(z\(azozo\)\),plan\(sp\("a"\)\)\)\) :- on\("t:0\.0"\)\.$/m;

  it("beside your own channel, stated or carried: the claim and its mark, the channel in the notes (item 15)", async () => {
    const stated = read("zazozon vowurol uom thagom thebam.");
    assert.match(stated.program, walk);
    assert.match(stated.program, againstPlan);
    assert.deepEqual(stated.keys, ["overlay:evidential:stance"]);
    assert.equal(await ask(["zazozon vowurol uom thagom thebam."], "zazozon vowurol."), "yes");
    const carried = read("zalazun thebam vudurul.", "zazozon vowurol uom thagom.");
    assert.match(carried.program, /^holds\(against\(owuro\(z\(azozo\)\),plan\(sp\("a"\)\)\)\) :- on\("t:0\.1"\)\.$/m);
  });

  it("beside your own intention: no act claimed, so the mark needs the act, as beside MAY (item 16)", async () => {
    const text = "zazozon vowurol uom thebam thagom.";
    const t = read(text);
    assert.match(t.program, /^holds\(plan\(owuro\(z\(azozo\)\)\)\) :- on\("t:0\.0"\)\.$/m);
    assert.match(t.program, /^holds\(against\(owuro\(z\(azozo\)\),channel\(reported,sp\("a"\)\)\)\) :- holds\(owuro\(z\(azozo\)\)\), on\("t:0\.0"\)\.$/m);
    assert.doesNotMatch(t.program, walk);
    assert.deepEqual(t.keys, ["overlay:plan:stance"]);
    assert.equal(await ask([text], "zazozon vowurol."), "unknown");
    assert.equal(await ask([text], "zazozon thagom vowurol."), "yes");
    assert.equal(await ask([text], text), "yes");
  });

  it("beside an attitude, your own motive word or MIRATIVE: each read as it is without the pair (items 17 to 19)", async () => {
    for (const [text, keys] of [["zazozon tholezem vowurol uom thagom.", ["slot:stance"]], ["zazozon vowurol uom thagom thudathum blalazun.", []], ["zazozon vowurol uom thagom themem.", ["overlay:mirative:stance"]], ["zazozon tholezem themem vowurol uom thagom.", ["slot:stance", "overlay:mirative:stance"]]] as const) {
      const t = read(text);
      assert.match(t.program, walk, text);
      assert.match(t.program, againstPlan, text);
      assert.deepEqual(t.keys, keys, text);
      assert.equal(await ask([text], "zazozon vowurol."), "yes", text);
      assert.equal(await ask([text], "zazozon vowurol uom thagom."), "yes", text);
    }
    // Beside a hope, which claims no act, the mark needs the act, as beside your own intention.
    const hoped = read("zazozon theguyom vowurol uom thagom.").program;
    assert.match(hoped, /^holds\(against\(owuro\(z\(azozo\)\),plan\(sp\("a"\)\)\)\) :- holds\(owuro\(z\(azozo\)\)\), on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zazozon theguyom vowurol uom thagom."], "zazozon vowurol."), "unknown");
    assert.match(read("zazozon vowurol uom thagom thudathum blalazun.").program, /^holds\(sake\(owuro\(z\(azozo\)\),alazu,/m);
  });

  it("in a question the pair stays the asker's: it asks only about the claim (item 14)", async () => {
    assert.equal(await ask(["zazozon vowurol."], "yel zazozon vowurol uom thagom."), "yes");
    assert.equal(await ask(["zazozon vowurol uom thagom."], "yel zazozon vowurol uom thebam."), "yes");
    assert.equal(await ask(["zazozon vowurol uom thagom."], "yel zalazun vowurol uom thagom."), "unknown");
    // A say word, hope or a holder after \`uom\` stays the asker's too: the translator writes the pair to the notes.
    for (const q of ["yel zazozon vowurol uom hwuvul.", "yel zazozon vowurol uom theguyom.", "yel zazozon vowurol uom theyomalazun thagom."]) {
      assert.equal(await ask(["zazozon vowurol."], q), "yes", q);
      assert.equal(await ask(["zalazun vowurol."], q), "unknown", q);
    }
  });

  it("a command or a question turn claims nothing, with the pair as without it (item 14)", () => {
    for (const text of ["yol vowurol uom thagom.", "yol vowurol.", "yel zazozon vowurol uom thagom.", "yel zazozon vowurol."]) assert.deepEqual(left(text), ["edge:force"], text);
  });

  it("beside any other frame, a holder, or a word of yours no row reads it with, it stays left", () => {
    for (const [text, key] of [
      ["zazozon theguyom vowurol uom thagom thomam.", "slot:stance"],
      ["zazozon thugem theguyom vowurol uom thagom.", "overlay:evidential:stance"],
      ["zazozon thalom vowurol uom thebam thagom.", "overlay:want:stance"],
      ["zalazun haram vudurul uom thagom thebam.", "overlay:residue:adverb"],
      ["zazozon vowurol uom thagom theyomalazun.", "frameCombination"],
    ] as const) {
      assert.deepEqual(left(text), [key], text);
    }
    assert.deepEqual(translate(logOf("zazozon thebam vowurol.", "zalazun tholezem vudurul uom thagom."), { lexicon: tables }).left.map((l) => l.key), ["slot:stance"]);
  });

  it("the fixture's questions (solve-contrary.txt)", async () => {
    const fixture = ["zazozon tholezem vowurol uom thagom.", "zalazun vudurul uom thagom thudathum blazozon.", "zahelan vowurol uom thagom themem.", "zalazun vowurol uom thebam thagom.", "zahelan vudurul uom thagom thebam."];
    for (const [q, verdict] of [
      ["yel zazozon vowurol.", "yes"],
      ["yel zalazun vudurul.", "yes"],
      ["yel zahelan vowurol.", "yes"],
      ["yel zalazun vowurol.", "unknown"],
      ["zalazun thagom vowurol.", "yes"],
      ["yel zazozon vowurol uom thagom.", "yes"],
      ["yel zalazun vowurol uom thagom.", "unknown"],
      ["yel zahelan vudurul.", "yes"],
    ] as const) {
      assert.equal(await ask(fixture, q), verdict, q);
    }
  });
});

describe("translate: an intention, yours or a holder's (rows 56 and 57, intention.md#plan, holder.md#holder-plans-and-motives)", () => {
  it("yours: `W(T)`, no act claimed", async () => {
    for (const [text, w] of [["zazozon thagom vowurol.", "plan"], ["zazozon thalom vowurol.", "want"], ["zazozon thogel vowurol.", "decision"]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, new RegExp(`^holds\\(${w}\\(owuro\\(z\\(azozo\\)\\)\\)\\) :- on\\("t:0\\.0"\\)\\.$`, "m"), text);
      assert.doesNotMatch(t.program, /^holds\(owuro/m);
      assert.equal(await ask([text], "zazozon vowurol."), "unknown", text);
      assert.equal(await ask([text], text), "yes", text);
    }
    assert.equal(await ask(["zazozon thagom vowurol."], "zazozon theyomazozon thagom vowurol."), "unknown");
  });

  it("a holder's: `W(H, T)` with the seam word's `via`, neither the act nor your intention", async () => {
    for (const [text, w, h] of [["zazozon thebamazozon thagom vowurol.", "plan", "azozo"], ["zazozon theyomalazun thagom vowurol.", "plan", "alazu"], ["zazozon theyomalazun thalom vowurol.", "want", "alazu"], ["zazozon theyomazozon thogel vowurol.", "decision", "azozo"]] as const) {
      const t = translate(logOf(text), { lexicon: tables });
      assert.deepEqual(t.left, [], text);
      assert.match(t.program, new RegExp(`^holds\\(${w}\\(${h},owuro\\(z\\(azozo\\)\\)\\)\\) :- on\\("t:0\\.0"\\)\\.$`, "m"), text);
      assert.match(t.program, /^via\("t:0\.0",[a-z]+\) :- on\("t:0\.0"\)\.$/m);
      assert.doesNotMatch(t.program, new RegExp(`^holds\\(${w}\\(owuro`, "m"));
      assert.equal(await ask([text], "zazozon vowurol."), "unknown", text);
      assert.equal(await ask([text], text), "yes", text);
    }
  });

  it("stacked, under MAY as the seam word, or on a list claim, it stays left", () => {
    for (const [text, key] of [["zuwen thalol thagom vowurol.", "overlay:want:stance"], ["zazozon thomamazozon thagom vowurol.", "overlay:plan:stance"], ["zazozon zalazun zal thagom vowurol.", "overlay:plan:stance"]]) {
      assert.deepEqual(left(text!), [key], text);
    }
  });
});

describe("translate: the hosted words of the stance after \`uom\` (row 63) and a channel's source and date (row 93)", () => {
  const program = (text: string) => {
    const t = translate(logOf(text), { lexicon: tables });
    assert.deepEqual(t.left, [], text);
    return t.program;
  };
  const line = (fact: string) => new RegExp(`^${fact.replace(/[()[\]\\.+*?^$|]/g, "\\$&")} :- on\\("t:0\\.0"\\)\\.$`, "m");

  it("a say word's `bl-` party says it, as without `uom` (permission-consent.md#say-words)", () => {
    assert.match(program("zazozon vowurol uom hwuvum blalazun."), line(`holds(against(owuro(z(azozo)),say(alazu,v,close,close,abstract)))`));
  });

  it("a channel's grounds are the fact the expectation rested on: claimed, and grounds of the zone's channel (decision 1)", async () => {
    const text = "zazozon vowurol uom theyom blarl zalazun vezuvel.";
    const p = program(text);
    assert.match(p, line(`holds(ezuve(z(alazu)))`));
    assert.match(p, line(`holds(grounds(ezuve(z(alazu)),channel(clues,sp("a"))))`));
    assert.match(p, line(`holds(against(owuro(z(azozo)),channel(clues,sp("a"))))`));
    assert.equal(await ask([text], "zalazun vezuvel."), "yes");
  });

  it("a source, an offset or a date is data, written the same with `uom` and without (decisions 2 to 4)", async () => {
    for (const [hosted, fact] of [
      ["blalazun", `source("t:0.0",alazu)`],
      ["blawan", `source("t:0.0",listener(0))`],
      ["blazurom grubal", `at("t:0.0",rel(azuro,v(-1)))`],
      ["bl_#22,7", `at("t:0.0",date("22","7"))`],
    ] as const) {
      const channel = hosted.startsWith("bl_") || hosted.startsWith("blazurom") ? "thevum" : "thebam";
      for (const text of [`zazozon vowurol ${channel} ${hosted}.`, `zazozon vowurol uom ${channel} ${hosted}.`]) {
        assert.match(program(text), new RegExp(`^${fact.replace(/[()\\.+*?^$|]/g, "\\$&")} :- on\\("t:0\\.0"\\)\\.$`, "m"), text);
        assert.equal(await ask([text], "zazozon vowurol."), "yes", text);
      }
    }
    assert.match(program("zazozon vowurol uom thagom bl_#22,7."), line(`at("t:0.0",date("22","7"))`));
    assert.match(program("zazozon vowurol thebamalazun blazozon."), line(`source("t:0.0",azozo)`));
    assert.equal(await ask(["zazozon vowurol thebamalazun blazozon."], "zazozon vowurol thebamalazun blazozon."), "yes");
    // A channel's date dates the claim as `h_#22,7` does, so a question with `h_#22,7` asks the same claim: your own
    // channel's, and a holder's asked inside the holder's view (dated-channel.md#counting-from-now).
    assert.equal(await ask(["zazozon vowurol thevum bl_#22,7."], "zazozon vowurol h_#22,7."), "yes");
    assert.equal(await ask(["zazozon vowurol thevumalazun bl_#22,7."], "zazozon vowurol thevumalazun h_#22,7."), "yes");
    // PLAN's date or offset is row 93's too, yours or a holder's.
    for (const [text, fact] of [
      ["zuwen thagom bl_#22,7 vudurul.", `at("t:0.0",date("22","7"))`],
      ["zuwen thagom blazurom grabal vudurul.", `at("t:0.0",rel(azuro,v(1)))`],
      ["zazozon thebamazozon thagom bl_#22,7 vowurol.", `at("t:0.0",date("22","7"))`],
    ] as const) assert.match(program(text), line(fact), text);
    assert.equal(await ask(["zazozon thebamazozon thagom bl_#22,7 vowurol."], "zazozon vowurol thebamazozon thagom h_#22,7."), "yes");
    // MAY's date and NOTIONAL's too.
    for (const text of ["zazozon thomam bl_#22,7 vowurol.", "zazozon theyum bl_#22,7 vowurol."]) assert.match(program(text), line(`at("t:0.0",date("22","7"))`), text);
  });
});
