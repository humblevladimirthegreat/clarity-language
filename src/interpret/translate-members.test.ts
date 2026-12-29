import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
import { readText } from "./read.js";
import { follows } from "./solve-questions.js";
import { translate } from "./translate.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const tables = loadDefaultTables();
const logOf = (...texts: string[]) => buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables);
const tr = (...texts: string[]) => translate(logOf(...texts), { lexicon: tables });
const ask = async (texts: string[], question: string) => (await follows(logOf(...texts), readText(question, tables)[0]!, { lexicon: tables })).verdict;
const each = async (texts: string[], ...asked: string[]) => { const got: string[] = []; for (const q of asked) got.push(await ask(texts, q)); return got; };
const rules = (program: string) => [...program.matchAll(/^holds\((.*)\) :- holds\((.*)\), on\("t:0\.0"\)\.$/gm)].map((m) => [m[1]!, m[2]!]);
/** Whether a derived term is the claim turned round, with a same-role word on it as the claim has. */
const isTurned = ([head]: string[]) => head!.includes("lexReading:sameRole");
/** The program's row 76 rules but the claims turned round (`turned`): each derived term with the term it holds from. */
const derived = (program: string) => rules(program).filter((r) => !isTurned(r));
const turned = (program: string) => rules(program).filter(isTurned).map((r) => r[0]);

describe("translate: member claims (row 76, same-role-words.md#same-role-words, relations.md#likeness)", () => {
  it("a same-role word's B holds the clause in A's role, from the claim's own term", async () => {
    const t = tr("zazozon abam zahelan vowurol.");
    assert.deepEqual(t.left, []);
    const own = 'owuro(z(azozo),w(dt("lexReading:sameRole","abam",ahela,w)))';
    assert.deepEqual(derived(t.program), [["owuro(z(ahela))", own]]);
    assert.match(t.program, /^used\("t:0\.0",owuro\(z\(ahela\)\),owuro\(z\(azozo\),w\(.*\)\)\) :- /m);
    assert.equal(await ask(["zazozon abam zahelan vowurol."], "zahelan vowurol."), "yes");
    // The order is A's alone, and no one else walks.
    assert.equal(await ask(["zazozon abam zahelan vowurol."], "zahelan abam zazozon vowurol."), "unknown");
    assert.equal(await ask(["zazozon abam zahelan vowurol."], "zalazun vowurol."), "unknown");
  });

  it("*before* and *after* say one order from its two sides (same-role-words.md#before-and-after)", async () => {
    const [before, after] = ["zazozon abam zahelan vowurol.", "zahelan alam zazozon vowurol."];
    assert.deepEqual(turned(tr(before).program), ['owuro(z(ahela),w(dt("lexReading:sameRole","alam",azozo,w)))']);
    assert.equal(await ask([before], after), "yes");
    assert.equal(await ask([after], before), "yes");
    assert.equal(await ask([before], "zazozon alam zahelan vowurol."), "unknown");
    assert.equal(await ask(["zazozon vowurol abam vozuyel."], "zazozon vozuyel alam vowurol."), "yes");
    // Ahelan is the only one Azozon is ahead of; Azozon may not be the only one ahead of Ahelan.
    assert.equal(await ask(["zazozon abal zahelan vowurol."], after), "yes");
    assert.equal(await ask(["zazozon abal zahelan vowurol."], "zahelan alal zazozon vowurol."), "unknown");
    // A chain relates each B to the first A, never to the B before it.
    assert.equal(await ask(["zazozon abam zahelan abam zalazun vowurol."], "zalazun alam zazozon vowurol."), "yes");
    assert.equal(await ask(["zazozon abam zahelan abam zalazun vowurol."], "zalazun alam zahelan vowurol."), "unknown");
    // *While* and *like* say no order.
    assert.deepEqual(turned(tr("zazozon ewem zahelan vowurol.").program), []);
  });

  it("says of each of the two what the sentence says of the shared part, a denial and *not yet* too (same-role-words.md#same-role-words)", async () => {
    const walk = ["zazozon vowurol.", "zalazun vowurol."];
    // *Almost* fell short for both, and so did what has not come yet, has stopped or is denied, wherever the word is said.
    for (const word of ["hruwul", "thelom", "huvum", "vul"]) assert.deepEqual(await each([`zazozon abam zalazun vowurol ${word}.`], ...walk), ["no", "no"], word);
    assert.deepEqual(await each(["zazozon abam zalazun thelom vowurol."], ...walk, "zalazun vowurol thelom.", "zahelan vowurol."), ["no", "no", "yes", "unknown"]);
    assert.deepEqual(await each(["zazozon ewem zalazun vowurol vul."], ...walk), ["no", "no"]);
    assert.deepEqual(await each(["zazozon vowurol abam vozuyel thelom."], "zazozon vowurol.", "zazozon vozuyel."), ["no", "no"]);
    // A new noun, a chain, a denied object, and two roles.
    assert.match(tr("zodozel abam zogozel vowurol thelom.").program, /^holds\(neg\(owuro\(z\(nm\("t:0\.0",z2\)\)\)\)\) :- /m);
    assert.deepEqual(await each(["zazozon abam zalazun abam zahelan vowurol thelom."], ...walk, "zahelan vowurol."), ["no", "no", "no"]);
    assert.deepEqual(await each(["zazozon abam zalazun dogozel dul vayebel."], "zazozon dogozel vayebel.", "zalazun dogozel vayebel."), ["no", "no"]);
    assert.deepEqual(await each(["zazozon abam zalazun vowurol abam vozuyel thelom."], "zazozon vozuyel.", "zalazun vowurol.", "zalazun vozuyel."), ["no", "no", "no"]);
    // *Never* is about the times (restrictors.md#only-when-never-hal), and *not both* denies neither act.
    assert.deepEqual(await each(["zazozon abam zalazun vowurol hal."], ...walk), ["unknown", "unknown"]);
    assert.deepEqual(await each(["zazozon abam zalazun vowurol vozuyel val vul."], ...walk), ["unknown", "unknown"]);
  });

  it("*neither of the two* asked about, or met as the outcome of a hinge, needs both denied", async () => {
    const neither = "zazozon abam zalazun vowurol vul";
    const [a, b] = ["zazozon vowurol vul.", "zalazun vowurol vul."];
    for (const [said, right] of [[[a], "unknown"], [[b], "unknown"], [[a, b], "yes"], [["zalazun vowurol."], "no"]] as const) assert.equal(await ask([...said], `${neither}.`), right, said.join(" "));
    const iff = `${neither} thohel blarl zahelan vozuyel.`;
    assert.deepEqual(await each([iff, a], "zahelan vozuyel.", "zalazun vowurol."), ["unknown", "unknown"]);
    assert.deepEqual(await each([iff, a, b], "zahelan vozuyel."), ["yes"]);
    assert.deepEqual(await each([iff, "zazozon vowurol."], "zahelan vozuyel.", "zalazun vowurol."), ["no", "unknown"]);
    // *Not neither* says that one of them walks, and not which.
    assert.deepEqual(await each([iff, "zahelan vozuyel vul."], "zazozon vowurol.", "zalazun vowurol."), ["unknown", "unknown"]);
    assert.deepEqual(await each([iff, "zahelan vozuyel vul.", a], "zalazun vowurol."), ["yes"]);
    assert.deepEqual(await each([`${neither} thohem blarl zahelan vozuyel.`, "zalazun vowurol."], "zahelan vozuyel."), ["no"]);
  });

  it("denies each of the two wherever the denied claim holds: in a view, as an outcome, and in a clause of its own", async () => {
    const walk = "zazozon abam zalazun vowurol vul";
    for (const asked of ["zazozon vowurol.", "zalazun vowurol."]) {
      assert.equal(await ask([`${walk} thohem blarl zahelan vozuyel.`], asked), "unknown");
      assert.equal(await ask([`${walk} thohem blarl zahelan vozuyel.`, "zahelan vozuyel."], asked), "no");
      assert.equal(await ask([`${walk} thahum blarl zahelan vozuyel.`], asked), "no");
      assert.equal(await ask([`zahelan vozuyel herom blarl ${walk}.`], asked), "no");
      assert.equal(await ask([`zuwen varn ${walk}.`], asked), "no");
      assert.equal(await ask([`zahelan vozuyel xan ${walk}.`], asked), "no");
    }
    assert.equal(await ask(["zazozon abam zahelan theyomalazun vowurol vul."], "zahelan theyomalazun vowurol."), "no");
    assert.equal(await ask(["zazozon abam zahelan theyomalazun vowurol vul."], "zahelan vowurol."), "unknown");
    // What has stopped was so in the earlier turn, so the two do not clash.
    assert.equal(await ask(["zalazun vowurol.", "zazozon abam zalazun vowurol huvum."], "zalazun vowurol."), "no");
  });

  it("a shared adjective with *never* or *always* on it is left, as it is on one name (restrictors.md#on-the-following-adjective-w)", async () => {
    assert.equal(await ask(["zazozon zalazun zal gonumul."], "zazozon gonumul."), "yes");
    for (const word of ["wal", "wual"]) {
      const text = `zazozon zalazun zal ${word} gonumul.`;
      assert.deepEqual(tr(text).left.map((l) => l.key), ["shared:distribute"]);
      assert.equal(await ask([text], "zazozon gonumul."), "unknown");
    }
  });

  it("a B between two verbs is the doer's second act; in a chain each B has its own claim; a new noun is a first mention of its own (predication.md#existence)", async () => {
    assert.deepEqual(derived(tr("zazozon vowurol abam vazuvol.").program).map((d) => d[0]), ["azuvo(z(azozo))"]);
    assert.equal(await ask(["zazozon vowurol abam vazuvol."], "zazozon vazuvol."), "yes");
    assert.deepEqual(derived(tr("zazozon abam zahelan abam zalazun vowurol.").program).map((d) => d[0]), ["owuro(z(ahela))", "owuro(z(alazu))"]);
    const noun = tr("zodozel abam zogozel vowurol.");
    assert.deepEqual(derived(noun.program).map((d) => d[0]), ['owuro(z(nm("t:0.0",z2)))']);
    assert.match(noun.program, /^holds\(isa\(nm\("t:0\.0",z2\),ogoze\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask(["zodozel abam zogozel vowurol."], "zogozel vuzuvem."), "yes");
    // A later word resumes B, and B's constant leaves the clause's place list its members (row 11).
    assert.match(tr("zodozel abam zogozel vowurol.", "zogozer vehohel.").program, /^holds\(ehohe\(z\(nm\("t:0\.0",z2\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.equal(await ask(["zodozel abam zogozel vowurol el blohahal blezahol blal."], "zodozel vowurol el blezahol."), "yes");
    assert.deepEqual(derived(tr("zazozon dodozel abam dogozel vayebel.").program).map((d) => d[0]), ['ayebe(z(azozo),d(nm("t:0.0",d2)))']);
  });

  it("a hosted relation with no model gives each ordered pair of members, on /h/ the clause and on SHARED /ɡ/ row 28's term", async () => {
    const h = tr("zazozon zalazun zal hewem vowurol.");
    assert.deepEqual(h.left, []);
    const pair = (a: string, b: string) => `owuro(z(${a}),w(dt("overlay:likeness:adverb","hewem",${b},w)))`;
    assert.deepEqual(derived(h.program).map((d) => d[0]), [pair("azozo", "alazu"), pair("alazu", "azozo")]);
    assert.equal(await ask(["zazozon zalazun zal hewem vowurol."], "yel zazozon hewem blalazun vowurol."), "yes");
    assert.equal(await ask(["zazozon zalazun zal hewem vowurol."], "yel zazozon hewem blahelan vowurol."), "unknown");
    const g = tr("zazozon zalazun zal gewem vowurol.");
    assert.deepEqual(g.left, []);
    const like = (a: string, b: string) => `isa(${a},kd(ewe_m,w(dt("overlay:likeness:adjective","gewem",${b},w))))`;
    assert.deepEqual(derived(g.program), [[like("azozo", "alazu"), 'owuro(z(ls("t:0.0",z)))'], [like("alazu", "azozo"), 'owuro(z(ls("t:0.0",z)))']]);
    // Row 28, the verbless case: the same terms as the list's own heads, with no term to hold from.
    const verbless = tr("zazozon zalazun zal gewem.");
    assert.deepEqual(derived(verbless.program), []);
    assert.match(verbless.program, new RegExp(`^holds\\(${like("azozo", "alazu").replace(/[()"]/g, "\\$&")}\\) :- on\\("t:0\\.0"\\)\\.$`, "m"));
  });

  it("inside a holder's view B's claim is the holder's (holder.md#what-the-holder-covers); under a say word there is none", async () => {
    const held = "zazozon abam zahelan theyomalazun vowurol.";
    assert.deepEqual(derived(tr(held).program), [["view(alazu,owuro(z(ahela)))", 'view(alazu,owuro(z(azozo),w(dt("lexReading:sameRole","abam",ahela,w))))']]);
    assert.equal(await ask([held], "zahelan theyomalazun vowurol."), "yes");
    assert.equal(await ask([held], "zahelan vowurol."), "unknown");
    assert.equal(await ask(["zazozon abam zahelan theyomalazun hal vowurol."], "zahelan theyomalazun vowurol."), "unknown");
    // The holder's own MAY stays on both terms.
    const may = "zazozon abam zahelan theyomalazun thomam vowurol.";
    assert.equal(await ask([may], "zahelan theyomalazun thomam vowurol."), "yes");
    assert.equal(await ask([may], "zahelan theyomalazun vowurol."), "unknown");
    assert.equal(await ask(["zazozon abam zahelan vowurol hwuvul."], "zahelan vowurol hwuvul."), "unknown");
    assert.equal(await ask(["zazozon abam zahelan theyomalazun vowurol hwuvul."], "zahelan theyomalazun vowurol hwuvul."), "unknown");
  });

  it("a denied claim derives nothing: never gives no claim for B, and a derived claim clashes with B's own denial", async () => {
    assert.equal(await ask(["zazozon abam zahelan hal vowurol."], "zahelan vowurol."), "unknown");
    assert.equal(await ask(["zazozon abam zahelan vowurol.", "zahelan hal vowurol."], "zahelan vowurol."), "both");
  });
});

describe("translate: a same-role word and *instead* on one phrase (rows 76 and 99, same-role-words.md#same-role-words)", () => {
  it("each relates its own phrase to the first, whichever comes first", async () => {
    for (const said of ["zazozon abam zalazun el zahelan vowurol.", "zazozon el zahelan abam zalazun vowurol."]) {
      assert.deepEqual([await ask([said], "zazozon vowurol."), await ask([said], "zalazun vowurol."), await ask([said], "zahelan vowurol.")], ["no", "yes", "yes"], said);
    }
    assert.equal(await ask(["zazozon vowurol abam vozuyel el vezuvel."], "zazozon vowurol."), "no");
    assert.equal(await ask(["zazozon abam zalazun vowurol."], "zazozon vowurol."), "yes");
  });
});

describe("translate: a same-role word beside a list, a set or a frame (row 76, same-role-words.md#before-and-after)", () => {
  /** Each statement with questions and their answers. */
  const asks = async (cases: readonly (readonly [string[], Record<string, string>])[]): Promise<void> => {
    for (const [said, questions] of cases) for (const [question, verdict] of Object.entries(questions)) assert.equal(await ask(said, question), verdict, `${said.join(" ")} ? ${question}`);
  };

  it("each verb of a list, each member, each item of an *or* list and each of a set has the word's B", async () => {
    await asks([
      [["zazozon alam zalazun vowurol vozuyel val."], { "zalazun vowurol.": "yes", "zalazun vozuyel.": "yes", "zahelan vowurol.": "unknown" }],
      [["zazozon vowurol vozuyel vael abam vezuvel."], { "zazozon vezuvel.": "yes", "zazozon vowurol.": "unknown", "zalazun vezuvel.": "unknown" }],
      [["zazozon zal vowurol abam vozuyel."], { "zazozon vozuyel.": "yes", "zalazun vozuyel.": "unknown" }],
      [["zual vowurol abam vozuyel."], { "zazozon vozuyel.": "yes", "zazozon vezuvel.": "unknown" }],
      [["zual gebayol vowurol abam vozuyel.", "zazozon gebayol."], { "zazozon vozuyel.": "yes", "zalazun vozuyel.": "unknown" }],
    ]);
  });

  it("words on two roles give each of the two people each of the two acts", async () => {
    await asks([[["zazozon abam zalazun vowurol abam vozuyel."], { "zalazun vowurol.": "yes", "zazozon vozuyel.": "yes", "zalazun vozuyel.": "yes", "zahelan vozuyel.": "unknown" }]]);
  });

  it("the second clause of a hinge, a channel or a speech-act verb has it too, and the clause *so that* aims at does not", async () => {
    await asks([
      [["zazozon vowurol hahom blarl zalazun alam zahelan vozuyel."], { "zahelan vozuyel.": "yes", "zahelan vowurol.": "unknown" }],
      [["zazozon vowurol thahum blarl zalazun alam zahelan vozuyel."], { "zahelan vozuyel.": "yes" }],
      [["zazozon vowurol thezem blarl zalazun alam zahelan vozuyel."], { "zahelan vozuyel.": "yes" }],
      [["zazozon vowurol theyom blarl zazozon vozuyel abam vezuvel."], { "zazozon vezuvel.": "yes" }],
      [["yal zuwen varn zazozon abam zalazun vowurol."], { "zalazun vowurol.": "yes" }],
      [["zazozon vowurol thovam blarl zalazun alam zahelan vozuyel."], { "zahelan vozuyel.": "unknown" }],
    ]);
  });

  it("*almost* is in the part the two share, so neither is reached (special-values.md#special-number-as-verb-and-adverb)", async () => {
    await asks([
      [["zazozon vowurol abam vozuyel hruwul."], { "zazozon vowurol.": "no", "zazozon vozuyel.": "no", "zalazun vozuyel.": "unknown" }],
      [["zazozon vowurol abam vozuyel hrawul."], { "zazozon vowurol.": "yes", "zazozon vozuyel.": "yes" }],
    ]);
  });

  it("*instead* denies A of the shared part alone, and an exception takes out each one it names (hooks.md#instead-el, hooks.md#discourse-hooks)", async () => {
    await asks([
      [["zazozon el zalazun abam zahelan vowurol."], { "zazozon vowurol.": "no", "zalazun vowurol.": "yes", "zahelan vowurol.": "yes" }],
      [["zual vowurol.", "ul zazozon abam zalazun."], { "zazozon vowurol.": "unknown", "zalazun vowurol.": "unknown", "zahelan vowurol.": "yes" }],
    ]);
  });

  it("two at a place are both in the set of whoever is there (hooked-joins.md#hooked-joins)", async () => {
    await asks([[["zazozon abam zalazun el blohahal.", "zexual blohahar vowurol."], { "zazozon vowurol.": "yes", "zalazun vowurol.": "yes", "zahelan vowurol.": "unknown" }]]);
  });
});

describe("translate: a joined subject with a kin number (rows 28 and 76, generations.md#kin-generations)", () => {
  it("each member is that relative of the others, with no verb and with one", async () => {
    for (const said of ["zazozon zalazun zal growamol.", "zazozon zalazun zal growamol vowurol."]) {
      assert.deepEqual(tr(said).left, [], said);
      assert.equal(await ask([said], `yel ${said}`), "yes");
      assert.equal(await ask([said], "yel zalazun growamol blazozon."), "yes");
      assert.equal(await ask([said], "yel zazozon growamol blalazun."), "yes");
      assert.equal(await ask([said], "yel zazozon growamoyadol blalazun."), "unknown");
      assert.equal(await ask([said], "yel zahelan growamol blalazun."), "unknown");
    }
  });
});

describe("translate: a role pointer as an item of a list (pronouns.md#role-pointers)", () => {
  it("is read in a rank list, a route and an *or* list, as the person it points to", async () => {
    // A rank with a verb is a whole: it answers itself, and no row says what each member did.
    const dropped = (...texts: string[]) => tr(...texts).left.flatMap((l) => [l.reason, ...(l.unused ?? [])]);
    assert.deepEqual(dropped("zalazun vowurol.", "zwuzer zazozon zol veruvol."), ["dropped", 'list joinSeries:rankMore "zwuzer zazozon zol"']);
    assert.equal(await ask(["zalazun vowurol.", "zwuzer zazozon zol veruvol."], "zalazun zazozon zol veruvol."), "yes");
    assert.equal(await ask(["zalazun vowurol.", "zwuzer zazozon zol veruvol."], "zazozon zalazun zol veruvol."), "unknown");
    assert.equal(await ask(["zalazun vowurol.", "zwuzer zazozon zaol veruvol."], "zalazun zazozon zaol veruvol."), "yes");
    assert.equal(await ask(["zalazun vowurol.", "zwuzer zazozon zel veruvol.", "zazozon veruvol vul."], "zalazun veruvol."), "yes");
    // *Whoever it was*: the part no word fills.
    assert.deepEqual(dropped("vowurol.", "zwuzur zazozon zol veruvol."), ["dropped", 'list joinSeries:rankMore "zwuzur zazozon zol"']);
    assert.equal(await ask(["vowurol.", "zwuzur zazozon zel veruvol.", "zazozon veruvol vul."], "zalazun veruvol."), "unknown");
  });
});

describe("translate: a denied list after a word that is no extra-noun hook (row 75, hooks.md#extra-noun)", () => {
  it("has no row, so the sentence never says the place or the time it denies", async () => {
    for (const [said, asked] of [
      ["zalazun vehohel hedam bledavol blezahol blul.", "zalazun vehohel hedam bledavol."],
      ["zalazun vehohel hedam bledavol blezahol blul.", "zalazun vehohel hedam bledavol blezahol blul."],
      ["zalazun vehohel habam blozulul blul.", "zalazun vehohel habam blozulul."],
      ["zalazun vehohel habam blozulul bluel.", "zalazun vehohel habam blozulul."],
      ["zohahal gedam bledavol blezahol blul vagamal.", "zohahal gedam bledavol vagamal."],
    ] as const) {
      assert.deepEqual(tr(said).left.map((l) => l.reason), ["noRow"], said);
      assert.equal(await ask([said], asked) === "yes", false, said);
    }
    // A hook's denied landmark is denied, and an *and* list of landmarks is said.
    assert.equal(await ask(["zazozon vowurol el blohahal blezahol blul."], "zazozon vowurol el blohahal."), "no");
    assert.equal(await ask(["zalazun vehohel hedam bledavol blezahol blal."], "zalazun vehohel hedam bledavol blezahol blal."), "yes");
  });
});
