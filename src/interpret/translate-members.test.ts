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
/** The program's row 76 rules: each derived term with the term it holds from. */
const derived = (program: string) => [...program.matchAll(/^holds\((.*)\) :- holds\((.*)\), on\("t:0\.0"\)\.$/gm)].map((m) => [m[1], m[2]]);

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
    const like = (a: string, b: string) => `isa(${a},kd(ewe,w(dt("overlay:likeness:adjective","gewem",${b},w))))`;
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
