import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { buildLog } from "./log.js";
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
    const t = tr(ab("zazozon abam zahelan vowurol."));
    assert.deepEqual(t.left, []);
    const own = ab('owuro(z(azozo),w(dt("lexReading:sameRole","abam",ahela,w)))', "abam");
    assert.deepEqual(derived(t.program), [["owuro(z(ahela))", own]]);
    assert.match(t.program, /^used\("t:0\.0",owuro\(z\(ahela\)\),owuro\(z\(azozo\),w\(.*\)\)\) :- /m);
    assert.equal(await ask([ab("zazozon abam zahelan vowurol.")], ab("zahelan vowurol.")), "yes");
    // The order is A's alone, and no one else walks.
    assert.equal(await ask([ab("zazozon abam zahelan vowurol.")], ab("zahelan abam zazozon vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon abam zahelan vowurol.")], ab("zalazun vowurol.")), "unknown");
  });

  it("*before* and *after* say one order from its two sides (same-role-words.md#before-and-after)", async () => {
    const [before, after] = [ab("zazozon abam zahelan vowurol."), ab("zahelan alam zazozon vowurol.")];
    assert.deepEqual(turned(tr(before).program), [ab('owuro(z(ahela),w(dt("lexReading:sameRole","alam",azozo,w)))', "alam")]);
    assert.equal(await ask([before], after), "yes");
    assert.equal(await ask([after], before), "yes");
    assert.equal(await ask([before], ab("zazozon alam zahelan vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon vowurol abam vozuyel.")], ab("zazozon vozuyel alam vowurol.")), "yes");
    // Ahelan is the only one Azozon is ahead of; Azozon may not be the only one ahead of Ahelan.
    assert.equal(await ask([ab("zazozon abal zahelan vowurol.")], after), "yes");
    assert.equal(await ask([ab("zazozon abal zahelan vowurol.")], ab("zahelan alal zazozon vowurol.")), "unknown");
    // A chain relates each B to the first A, never to the B before it.
    assert.equal(await ask([ab("zazozon abam zahelan abam zalazun vowurol.")], ab("zalazun alam zazozon vowurol.")), "yes");
    assert.equal(await ask([ab("zazozon abam zahelan abam zalazun vowurol.")], ab("zalazun alam zahelan vowurol.")), "unknown");
    // *While* and *like* say no order.
    assert.deepEqual(turned(tr(ab("zazozon ewem zahelan vowurol.")).program), []);
  });

  it("says of each of the two what the sentence says of the shared part, a denial and *not yet* too (same-role-words.md#same-role-words)", async () => {
    const walk = [ab("zazozon vowurol."), ab("zalazun vowurol.")];
    // *Almost* fell short for both, and so did what has not come yet, has stopped or is denied, wherever the word is said.
    for (const word of [ab("hruwul"), ab("thelom"), ab("huvum"), ab("vul")]) assert.deepEqual(await each([ab(`zazozon abam zalazun vowurol ${word}.`)], ...walk), ["no", "no"], word);
    assert.deepEqual(await each([ab("zazozon abam zalazun thelom vowurol.")], ...walk, ab("zalazun vowurol thelom."), ab("zahelan vowurol.")), ["no", "no", "yes", "unknown"]);
    assert.deepEqual(await each([ab("zazozon ewem zalazun vowurol vul.")], ...walk), ["no", "no"]);
    assert.deepEqual(await each([ab("zazozon vowurol abam vozuyel thelom.")], ab("zazozon vowurol."), ab("zazozon vozuyel.")), ["no", "no"]);
    // A new noun, a chain, a denied object, and two roles.
    assert.match(tr(ab("zodozel abam zogozel vowurol thelom.")).program, /^holds\(neg\(owuro\(z\(ogoze\)\)\)\) :- /m);
    assert.deepEqual(await each([ab("zazozon abam zalazun abam zahelan vowurol thelom.")], ...walk, ab("zahelan vowurol.")), ["no", "no", "no"]);
    assert.deepEqual(await each([ab("zazozon abam zalazun dogozel dul vayebel.")], ab("zazozon dogozel vayebel."), ab("zalazun dogozel vayebel.")), ["no", "no"]);
    assert.deepEqual(await each([ab("zazozon abam zalazun vowurol abam vozuyel thelom.")], ab("zazozon vozuyel."), ab("zalazun vowurol."), ab("zalazun vozuyel.")), ["no", "no", "no"]);
    // *Never* is about the times (restrictors.md#only-when-never-hal), and *not both* denies neither act.
    assert.deepEqual(await each([ab("zazozon abam zalazun vowurol hal.")], ...walk), ["unknown", "unknown"]);
    assert.deepEqual(await each([ab("zazozon abam zalazun vowurol vozuyel val vul.")], ...walk), ["unknown", "unknown"]);
  });

  it("*neither of the two* asked about, or met as the outcome of a hinge, needs both denied", async () => {
    const neither = ab("zazozon abam zalazun vowurol vul");
    const [a, b] = [ab("zazozon vowurol vul."), ab("zalazun vowurol vul.")];
    for (const [said, right] of [[[a], "unknown"], [[b], "unknown"], [[a, b], "yes"], [[ab("zalazun vowurol.")], "no"]] as const) assert.equal(await ask([...said], `${neither}.`), right, said.join(" "));
    const iff = ab(`${neither} thohel blarl zahelan vozuyel.`);
    assert.deepEqual(await each([iff, a], ab("zahelan vozuyel."), ab("zalazun vowurol.")), ["unknown", "unknown"]);
    assert.deepEqual(await each([iff, a, b], ab("zahelan vozuyel.")), ["yes"]);
    assert.deepEqual(await each([iff, ab("zazozon vowurol.")], ab("zahelan vozuyel."), ab("zalazun vowurol.")), ["no", "unknown"]);
    // *Not neither* says that one of them walks, and not which.
    assert.deepEqual(await each([iff, ab("zahelan vozuyel vul.")], ab("zazozon vowurol."), ab("zalazun vowurol.")), ["unknown", "unknown"]);
    assert.deepEqual(await each([iff, ab("zahelan vozuyel vul."), a], ab("zalazun vowurol.")), ["yes"]);
    assert.deepEqual(await each([ab(`${neither} thohem blarl zahelan vozuyel.`), ab("zalazun vowurol.")], ab("zahelan vozuyel.")), ["no"]);
  });

  it("denies each of the two wherever the denied claim holds: in a view, as an outcome, and in a clause of its own", async () => {
    const walk = ab("zazozon abam zalazun vowurol vul");
    for (const asked of [ab("zazozon vowurol."), ab("zalazun vowurol.")]) {
      assert.equal(await ask([ab(`${walk} thohem blarl zahelan vozuyel.`)], asked), "unknown");
      assert.equal(await ask([ab(`${walk} thohem blarl zahelan vozuyel.`), ab("zahelan vozuyel.")], asked), "no");
      assert.equal(await ask([ab(`${walk} thahum blarl zahelan vozuyel.`)], asked), "no");
      assert.equal(await ask([ab(`zahelan vozuyel herom blarl ${walk}.`)], asked), "no");
      assert.equal(await ask([ab(`zuwen varn ${walk}.`)], asked), "no");
      assert.equal(await ask([ab(`zahelan vozuyel xan ${walk}.`)], asked), "no");
    }
    assert.equal(await ask([ab("zazozon abam zahelan theyomalazun vowurol vul.")], ab("zahelan theyomalazun vowurol.")), "no");
    assert.equal(await ask([ab("zazozon abam zahelan theyomalazun vowurol vul.")], ab("zahelan vowurol.")), "unknown");
    // What has stopped was so in the earlier turn, so the two do not clash.
    assert.equal(await ask([ab("zalazun vowurol."), ab("zazozon abam zalazun vowurol huvum.")], ab("zalazun vowurol.")), "no");
  });

  it("a shared adjective with *never* or *always* on it is left, as it is on one name (restrictors.md#on-the-following-adjective-w)", async () => {
    assert.equal(await ask([ab("zazozon zalazun zal gonumul.")], ab("zazozon gonumul.")), "yes");
    for (const word of [ab("wal"), ab("wual")]) {
      const text = ab(`zazozon zalazun zal ${word} gonumul.`);
      assert.deepEqual(tr(text).left.map((l) => l.key), ["shared:distribute"]);
      assert.equal(await ask([text], ab("zazozon gonumul.")), "unknown");
    }
  });

  it("a B between two verbs is the doer's second act; in a chain each B has its own claim; a new noun is a first mention of its own (predication.md#existence)", async () => {
    assert.deepEqual(derived(tr(ab("zazozon vowurol abam vazuvol.")).program).map((d) => d[0]), ["azuvo(z(azozo))"]);
    assert.equal(await ask([ab("zazozon vowurol abam vazuvol.")], ab("zazozon vazuvol.")), "yes");
    assert.deepEqual(derived(tr(ab("zazozon abam zahelan abam zalazun vowurol.")).program).map((d) => d[0]), ["owuro(z(ahela))", "owuro(z(alazu))"]);
    const noun = tr(ab("zodozel abam zogozel vowurol."));
    assert.deepEqual(derived(noun.program).map((d) => d[0]), ['owuro(z(nm("t:0.0",z2)))']);
    assert.match(noun.program, /^holds\(isa\(nm\("t:0\.0",z2\),ogoze\)\) :- on\("t:0\.0"\)\.$/m);
    assert.equal(await ask([ab("zodozel abam zogozel vowurol.")], ab("zogozel vuzuvem.")), "yes");
    // A later word resumes B, and B's constant leaves the clause's place list its members (row 11).
    assert.match(tr(ab("zodozel abam zogozel vowurol."), ab("zogozer vehohel.")).program, /^holds\(ehohe\(z\(nm\("t:0\.0",z2\)\)\)\) :- on\("t:0\.1"\)\.$/m);
    assert.equal(await ask([ab("zodozel abam zogozel vowurol el blohahal blezahol blal.")], ab("zodozel vowurol el blezahol.")), "yes");
    assert.deepEqual(derived(tr(ab("zazozon dodozel abam dogozel vayebel.")).program).map((d) => d[0]), ['ayebe(z(azozo),d(nm("t:0.0",d2)))']);
  });

  it("a hosted relation with no model gives each ordered pair of members, on /h/ the clause and on SHARED /ɡ/ row 28's term", async () => {
    const h = tr(ab("zazozon zalazun zal hewem vowurol."));
    assert.deepEqual(h.left, []);
    const pair = (a: string, b: string) => ab(`owuro(z(${a}),w(dt("overlay:likeness:adverb","hewem",${b},w)))`, "hewem");
    assert.deepEqual(derived(h.program).map((d) => d[0]), [pair("azozo", "alazu"), pair("alazu", "azozo")]);
    assert.equal(await ask([ab("zazozon zalazun zal hewem vowurol.")], ab("yel zazozon hewem blalazun vowurol.")), "yes");
    assert.equal(await ask([ab("zazozon zalazun zal hewem vowurol.")], ab("yel zazozon hewem blahelan vowurol.")), "unknown");
    const g = tr(ab("zazozon zalazun zal gewem vowurol."));
    assert.deepEqual(g.left, []);
    const like = (a: string, b: string) => ab(`isa(${a},kd(ewe_m,w(dt("overlay:likeness:adjective","gewem",${b},w))))`, "gewem");
    assert.deepEqual(derived(g.program), [[like("azozo", "alazu"), 'owuro(z(ls("t:0.0",z)))'], [like("alazu", "azozo"), 'owuro(z(ls("t:0.0",z)))']]);
    // Row 28, the verbless case: the same terms as the list's own heads, with no term to hold from.
    const verbless = tr(ab("zazozon zalazun zal gewem."));
    assert.deepEqual(derived(verbless.program), []);
    assert.match(verbless.program, new RegExp(`^holds\\(${like("azozo", "alazu").replace(/[()"]/g, "\\$&")}\\) :- on\\("t:0\\.0"\\)\\.$`, "m"));
  });

  it("inside a holder's view B's claim is the holder's (holder.md#what-the-holder-covers); under a say word there is none", async () => {
    const held = ab("zazozon abam zahelan theyomalazun vowurol.");
    assert.deepEqual(derived(tr(held).program), [["view(alazu,owuro(z(ahela)))", ab('view(alazu,owuro(z(azozo),w(dt("lexReading:sameRole","abam",ahela,w))))', "abam")]]);
    assert.equal(await ask([held], ab("zahelan theyomalazun vowurol.")), "yes");
    assert.equal(await ask([held], ab("zahelan vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon abam zahelan theyomalazun hal vowurol.")], ab("zahelan theyomalazun vowurol.")), "unknown");
    // The holder's own MAY stays on both terms.
    const may = ab("zazozon abam zahelan theyomalazun thomam vowurol.");
    assert.equal(await ask([may], ab("zahelan theyomalazun thomam vowurol.")), "yes");
    assert.equal(await ask([may], ab("zahelan theyomalazun vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon abam zahelan vowurol hwuvul.")], ab("zahelan vowurol hwuvul.")), "unknown");
    assert.equal(await ask([ab("zazozon abam zahelan theyomalazun vowurol hwuvul.")], ab("zahelan theyomalazun vowurol hwuvul.")), "unknown");
  });

  it("a denied claim derives nothing: never gives no claim for B, and a derived claim clashes with B's own denial", async () => {
    assert.equal(await ask([ab("zazozon abam zahelan hal vowurol.")], ab("zahelan vowurol.")), "unknown");
    assert.equal(await ask([ab("zazozon abam zahelan vowurol."), ab("zahelan hal vowurol.")], ab("zahelan vowurol.")), "both");
  });
});

describe("translate: a same-role word and *instead* on one phrase (rows 76 and 99, same-role-words.md#same-role-words)", () => {
  it("each relates its own phrase to the first, whichever comes first", async () => {
    for (const said of [ab("zazozon abam zalazun el zahelan vowurol."), ab("zazozon el zahelan abam zalazun vowurol.")]) {
      assert.deepEqual([await ask([said], ab("zazozon vowurol.")), await ask([said], ab("zalazun vowurol.")), await ask([said], ab("zahelan vowurol."))], ["no", "yes", "yes"], said);
    }
    assert.equal(await ask([ab("zazozon vowurol abam vozuyel el vezuvel.")], ab("zazozon vowurol.")), "no");
    assert.equal(await ask([ab("zazozon abam zalazun vowurol.")], ab("zazozon vowurol.")), "yes");
  });
});

describe("translate: a same-role word beside a list, a set or a frame (row 76, same-role-words.md#before-and-after)", () => {
  /** Each statement with questions and their answers. */
  const asks = async (cases: readonly (readonly [string[], Record<string, string>])[]): Promise<void> => {
    for (const [said, questions] of cases) for (const [question, verdict] of Object.entries(questions)) assert.equal(await ask(said, question), verdict, `${said.join(" ")} ? ${question}`);
  };

  it("each verb of a list, each member, each item of an *or* list and each of a set has the word's B", async () => {
    await asks([
      [[ab("zazozon alam zalazun vowurol vozuyel val.")], { [ab("zalazun vowurol.")]: "yes", [ab("zalazun vozuyel.")]: "yes", [ab("zahelan vowurol.")]: "unknown" }],
      [[ab("zazozon vowurol vozuyel vael abam vezuvel.")], { [ab("zazozon vezuvel.")]: "yes", [ab("zazozon vowurol.")]: "unknown", [ab("zalazun vezuvel.")]: "unknown" }],
      [[ab("zazozon zal vowurol abam vozuyel.")], { [ab("zazozon vozuyel.")]: "yes", [ab("zalazun vozuyel.")]: "unknown" }],
      [[ab("zual vowurol abam vozuyel.")], { [ab("zazozon vozuyel.")]: "yes", [ab("zazozon vezuvel.")]: "unknown" }],
      [[ab("zual gebayol vowurol abam vozuyel."), ab("zazozon gebayol.")], { [ab("zazozon vozuyel.")]: "yes", [ab("zalazun vozuyel.")]: "unknown" }],
    ]);
  });

  it("words on two roles give each of the two people each of the two acts", async () => {
    await asks([[[ab("zazozon abam zalazun vowurol abam vozuyel.")], { [ab("zalazun vowurol.")]: "yes", [ab("zazozon vozuyel.")]: "yes", [ab("zalazun vozuyel.")]: "yes", [ab("zahelan vozuyel.")]: "unknown" }]]);
  });

  it("the second clause of a hinge, a channel or a speech-act verb has it too, and the clause *so that* aims at does not", async () => {
    await asks([
      [[ab("zazozon vowurol hahom blarl zalazun alam zahelan vozuyel.")], { [ab("zahelan vozuyel.")]: "yes", [ab("zahelan vowurol.")]: "unknown" }],
      [[ab("zazozon vowurol thahum blarl zalazun alam zahelan vozuyel.")], { [ab("zahelan vozuyel.")]: "yes" }],
      [[ab("zazozon vowurol thezem blarl zalazun alam zahelan vozuyel.")], { [ab("zahelan vozuyel.")]: "yes" }],
      [[ab("zazozon vowurol theyom blarl zazozon vozuyel abam vezuvel.")], { [ab("zazozon vezuvel.")]: "yes" }],
      [[ab("yal zuwen varn zazozon abam zalazun vowurol.")], { [ab("zalazun vowurol.")]: "yes" }],
      [[ab("zazozon vowurol thovam blarl zalazun alam zahelan vozuyel.")], { [ab("zahelan vozuyel.")]: "unknown" }],
    ]);
  });

  it("*almost* is in the part the two share, so neither is reached (special-values.md#special-number-as-verb-and-adverb)", async () => {
    await asks([
      [[ab("zazozon vowurol abam vozuyel hruwul.")], { [ab("zazozon vowurol.")]: "no", [ab("zazozon vozuyel.")]: "no", [ab("zalazun vozuyel.")]: "unknown" }],
      [[ab("zazozon vowurol abam vozuyel hrawul.")], { [ab("zazozon vowurol.")]: "yes", [ab("zazozon vozuyel.")]: "yes" }],
    ]);
  });

  it("*instead* denies A of the shared part alone, and an exception takes out each one it names (hooks.md#instead-el, hooks.md#discourse-hooks)", async () => {
    await asks([
      [[ab("zazozon el zalazun abam zahelan vowurol.")], { [ab("zazozon vowurol.")]: "no", [ab("zalazun vowurol.")]: "yes", [ab("zahelan vowurol.")]: "yes" }],
      [[ab("zual vowurol."), ab("ul zazozon abam zalazun.")], { [ab("zazozon vowurol.")]: "unknown", [ab("zalazun vowurol.")]: "unknown", [ab("zahelan vowurol.")]: "yes" }],
    ]);
  });

  it("two at a place are both in the set of whoever is there (hooked-joins.md#hooked-joins)", async () => {
    await asks([[[ab("zazozon abam zalazun el blohahal."), ab("zexual blohahar vowurol.")], { [ab("zazozon vowurol.")]: "yes", [ab("zalazun vowurol.")]: "yes", [ab("zahelan vowurol.")]: "unknown" }]]);
  });
});

describe("translate: a joined subject with a kin number (rows 28 and 76, generations.md#kin-generations)", () => {
  it("each member is that relative of the others, with no verb and with one", async () => {
    for (const said of [ab("zazozon zalazun zal growamol."), ab("zazozon zalazun zal growamol vowurol.")]) {
      assert.deepEqual(tr(said).left, [], said);
      assert.equal(await ask([said], ab(`yel ${said}`)), "yes");
      assert.equal(await ask([said], ab("yel zalazun growamol blazozon.")), "yes");
      assert.equal(await ask([said], ab("yel zazozon growamol blalazun.")), "yes");
      assert.equal(await ask([said], ab("yel zazozon growamoyadol blalazun.")), "unknown");
      assert.equal(await ask([said], ab("yel zahelan growamol blalazun.")), "unknown");
    }
  });
});

describe("translate: a role pointer as an item of a list (pronouns.md#role-pointers)", () => {
  it("is read in a rank list, a route and an *or* list, as the person it points to", async () => {
    // A rank with a verb is a whole: it answers itself, and no row says what each member did.
    const dropped = (...texts: string[]) => tr(...texts).left.flatMap((l) => [l.reason, ...(l.unused ?? [])]);
    assert.deepEqual(dropped(ab("zalazun vowurol."), ab("zwuzer zazozon zol veruvol.")), ["dropped", ab('list joinSeries:rankMore "zwuzer zazozon zol"', "zwuzer zazozon zol")]);
    assert.equal(await ask([ab("zalazun vowurol."), ab("zwuzer zazozon zol veruvol.")], ab("zalazun zazozon zol veruvol.")), "yes");
    assert.equal(await ask([ab("zalazun vowurol."), ab("zwuzer zazozon zol veruvol.")], ab("zazozon zalazun zol veruvol.")), "unknown");
    assert.equal(await ask([ab("zalazun vowurol."), ab("zwuzer zazozon zaol veruvol.")], ab("zalazun zazozon zaol veruvol.")), "yes");
    assert.equal(await ask([ab("zalazun vowurol."), ab("zwuzer zazozon zel veruvol."), ab("zazozon veruvol vul.")], ab("zalazun veruvol.")), "yes");
    // *Whoever it was*: the part no word fills.
    assert.deepEqual(dropped(ab("vowurol."), ab("zwuzur zazozon zol veruvol.")), ["dropped", ab('list joinSeries:rankMore "zwuzur zazozon zol"', "zwuzur zazozon zol")]);
    assert.equal(await ask([ab("vowurol."), ab("zwuzur zazozon zel veruvol."), ab("zazozon veruvol vul.")], ab("zalazun veruvol.")), "unknown");
  });
});

describe("translate: a denied list after a word that is no extra-noun hook (row 75, hooks.md#extra-noun)", () => {
  it("has no row, so the sentence never says the place or the time it denies", async () => {
    for (const [said, asked] of [
      [ab("zalazun vehohel hedam bledavol blezahol blul."), ab("zalazun vehohel hedam bledavol.")],
      [ab("zalazun vehohel hedam bledavol blezahol blul."), ab("zalazun vehohel hedam bledavol blezahol blul.")],
      [ab("zalazun vehohel habam blozulul blul."), ab("zalazun vehohel habam blozulul.")],
      [ab("zalazun vehohel habam blozulul bluel."), ab("zalazun vehohel habam blozulul.")],
      [ab("zohahal gedam bledavol blezahol blul vagamal."), ab("zohahal gedam bledavol vagamal.")],
    ] as const) {
      assert.deepEqual(tr(said).left.map((l) => l.reason), ["noRow"], said);
      assert.equal(await ask([said], asked) === "yes", false, said);
    }
    // A hook's denied landmark is denied, and an *and* list of landmarks is said.
    assert.equal(await ask([ab("zazozon vowurol el blohahal blezahol blul.")], ab("zazozon vowurol el blohahal.")), "no");
    assert.equal(await ask([ab("zalazun vehohel hedam bledavol blezahol blal.")], ab("zalazun vehohel hedam bledavol blezahol blal.")), "yes");
  });
});
