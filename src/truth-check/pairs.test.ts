// Pairs of truth rules (docs/meta/truth-check.md#truth-pairs): the sentences they build, the readings a page settles, what the
// parser refuses, and how an answer is sorted. The solver has no part here: a stand-in answers.
import assert from "node:assert/strict";
import { test } from "node:test";
import { GRAMMAR_SOURCES } from "../grammar/index.js";
import type { Ask, Reply, Verdict } from "./compare.js";
import { checkPair, pairQuestions, pairText } from "./pair-check.js";
import { pairsOf, refusalOf, rowsInTextOrder, type PairSentence } from "./pairs.js";
import { FIRST_SEATS, fillPattern, truthRules } from "./rules.js";
import { rightAnswer } from "./world.js";
import { ab } from "../ageben-marks.js";

const RULES = truthRules(GRAMMAR_SOURCES);
const IN_ORDER = rowsInTextOrder(GRAMMAR_SOURCES);
const pairs = (...says: string[]) => pairsOf(says.map((one) => RULES.find(({ rule }) => rule.says === one)!), IN_ORDER, RULES);

/** The one sentence of these rules that holds the words, and its right answers. */
function sentence(said: string, ...says: string[]): PairSentence {
  const found = pairs(...says).sentences.find((one) => one.said === said);
  assert.ok(found, `${said} is not built from ${says.join(" and ")}`);
  return found;
}
const right = (pair: PairSentence, asked: string): Verdict[] => pairQuestions(pair).find((one) => one.asked === asked)!.right;

test("the words that take their place in text order come from the rows", () => {
  assert.deepEqual(["joinSeries.everythingBut", "word.reading.restrictor", "joinSeries.and", "joinSeries.not"].map((row) => IN_ORDER.has(row)), [true, true, false, false]);
});

test("two rules give one after the other and one inside the other, each sentence once", () => {
  const { sentences, tried } = pairs(ab("{A} {B} zal {P}."), ab("{A} {P} hual."));
  assert.equal(new Set(sentences.map(({ said }) => said)).size, sentences.length);
  const both = sentences.find(({ said }) => said === ab("zazozon zalazun zal vowurol hual."))!;
  assert.deepEqual(both.builds.map((build) => build.how === "inside" && build.gap), ["P", "A"]);
  assert.ok(sentences.some(({ said }) => said === ab("zazozon vowurol hual. zazozon zalazun zal vowurol.")));
  assert.ok(tried > sentences.length);
});

test("a pair's truth is the outer rule's with the inner rule's in the gap", () => {
  // The earlier covers the later: of each person, that they walk at every time.
  const everyAlways = sentence(ab("zual vowurol hual."), ab("zual {P}."), ab("{A} {P} hual."));
  assert.equal(everyAlways.readings.length, 1);
  assert.deepEqual(right(everyAlways, ab("zazozon vowurol.")), ["yes"]);
  // Each one does not, and not that not each one does.
  assert.deepEqual(right(sentence(ab("zual vowurol vul."), ab("zual {P}."), ab("{A} {P} vul.")), ab("zazozon vowurol.")), ["no"]);
  // Two denials are one, and deny every pairing.
  assert.deepEqual(right(sentence(ab("zazozon zalazun zul vowurol vozuyel vul."), ab("{A} {B} zul {P}."), ab("{A} {P} {Q} vul.")), ab("zalazun vozuyel.")), ["no"]);
  // *Except* takes out whom a list names, and nobody the list shuts out.
  assert.deepEqual(right(sentence(ab("zual vowurol. ul zazozon zalazun zal."), ab("zual {P}. ul {A}."), ab("{A} {B} zal {P}.")), ab("zahelan vowurol.")), ["yes"]);
  // A list of two acts denied as a whole is *neither of them* or *not both*, with no word of another act.
  const denied = sentence(ab("zual vowurol vozuyel vael. ul zazozon vowurol vozuyel vael vul."), ab("zual {P}. ul {A} {P} vul."), ab("{A} {P} {Q} vael."));
  assert.deepEqual([ab("zazozon vowurol."), ab("zazozon vezuvel."), ab("zalazun vezuvel.")].map((asked) => right(denied, asked)), [["no"], ["unknown"], ["no"]]);
  // An inner list closes itself alone, and a kind comes with no time.
  assert.deepEqual(right(sentence(ab("zazozon zalazun zal zahelan zam vowurol."), ab("{A} {B} zal {P}."), ab("{A} {B} zam {P}.")), ab("zahelan vowurol.")), ["yes"]);
  assert.equal(pairs("{A} {K}.", ab("{A} {P} hal.")).noTruth, 1);
  assert.equal(pairs("{A} {K}.", ab("{A} {P} hual.")).noTruth, 0, "what is so at every time tells none apart");
});

test("a phrase of people fills a rank, and an act done to one person", () => {
  // Of each of the two, that they hold the place; whom it ranks them among is not said.
  const ranked = sentence(ab("zazozon zalazun zam zol wrodol gamahum."), ab("{A} zol wrodol gamahum."), ab("{A} {B} zam {P}."));
  assert.deepEqual(right(ranked, ab("zazozon vowurol.")), ["unknown"]);
  assert.ok(ranked.readings.every((reading) => rightAnswer(reading, { truth: { fact: "holdsPlace", who: "A" }, seats: { A: 1 } }).verdict === "yes"));
  // One person whom both do it to.
  const done = sentence(ab("zazozon zalazun zam vowurol. zwudur vozuyel."), ab("{A} {P}. zwudur {Q}."), ab("{A} {B} zam {P}."));
  assert.deepEqual([ab("zalazun vowurol."), ab("zazozon vozuyel.")].map((asked) => right(done, asked)), [["yes"], ["unknown"]]);
  assert.ok(!pairs(ab("{A} gan {P}."), ab("{A} zul {B:d} dul {P}.")).sentences.some(({ said }) => said.includes(ab("dul gan"))), "words of two roles are no phrase");
});

test("a list keeps its place in a clause that is not the whole sentence, and an adverb its place beside a stance", () => {
  const hinge = ab("zuwen {P} thohem blarl {A} {B} zam {Q}.");
  assert.ok(!pairs(hinge, ab("{A} zal {P}.")).sentences.some(({ said }) => said.includes(ab("zalazun zal zam"))), ab("zal would close both", "zal"));
  const first = sentence(ab("zuwen vowurol thohem blarl zazozon zal zalazun zam vozuyel."), hinge, ab("{A} zal {P}."));
  assert.ok(!JSON.stringify(first.readings).includes('"every"'), "the inner list closes itself alone");
  assert.deepEqual(right(sentence(ab("zazozon vowurol hual thebam."), ab("{A} {P} thebam."), ab("{A} {P} hual.")), ab("zazozon vowurol.")), ["yes"]);
  // A stance word is no item: in a denied list a hope is about the whole denial, and *luckily* leaves it claimed.
  assert.deepEqual(right(sentence(ab("zazozon vowurol theguyom vozuyel vul."), ab("{A} {P} {Q} vul."), ab("{A} {P} theguyom.")), ab("zazozon vozuyel.")), ["unknown"]);
  assert.deepEqual(right(sentence(ab("zazozon vowurol tholezem vozuyel vul."), ab("{A} {P} {Q} vul."), ab("{A} {P} tholezem.")), ab("zazozon vozuyel.")), ["no"]);
});

test("a pair whose words would not keep together is left out, and one the parser refuses names its rejection", () => {
  const { sentences, regrouped } = pairs(ab("{A} {B} zal {P}."), ab("{A} {B} zam {P}."));
  assert.ok(regrouped > 0);
  assert.ok(!sentences.some(({ said }) => said === ab("zazozon zalazun zahelan zam zal vowurol.")), ab("zam would close all three", "zam"));
  const reply = sentence(ab("zual gebayol vowurol. zazozon el zalazun gebayol."), ab("zual {K} {P}. {A} {K}."), ab("{A} el {B} {P}."));
  assert.equal(refusalOf(reply, (text) => (text === ab("zazozon el zalazun gebayol.") ? "shortReplyNoSentence" : undefined)), "shortReplyNoSentence");
  assert.equal(refusalOf(reply, () => undefined), undefined);
});

test("a denial takes the place and the time of an act with it, a pointer takes whom a list names, and a view covers what comes after", () => {
  // Whoever does not walk at the house may walk, and a while clause under *never* or *zero times* is not claimed.
  assert.deepEqual(right(sentence(ab("zazozon vowurol vul el blohahal. zalazun vozuyel er."), ab("{A} {P} el blohahal. {B} {Q} er."), ab("{A} {P} vul.")), ab("zazozon vowurol.")), ["unknown"]);
  for (const word of [ab("hal"), ab("hramol")]) assert.deepEqual(all(sentence(ab(`zazozon vowurol ${word} herom blarl zalazun vozuyel.`), ab("{A} {P} herom blarl {B} {Q}."), `{A} {P} ${word}.`), ab("zazozon vowurol."), ab("zalazun vozuyel.")), [["unknown"], ["unknown"]], word);
  // *Just Azozon walks. He sings.* leaves the others' singing open, and nobody is there to point at after a denial.
  const tag = ab("{A} zwal {P}. zwar {Q}.");
  const pointed = sentence(ab("zazozon zal zwal vowurol. zwar vozuyel."), tag, ab("{A} zal {P}."));
  assert.deepEqual([ab("zalazun vowurol."), ab("zalazun vozuyel."), ab("zazozon vozuyel.")].map((asked) => right(pointed, asked)), [["no"], ["unknown"], ["yes"]]);
  assert.ok(!pairs(tag, ab("{A} zul {P}.")).sentences.some(({ said }) => said.includes(ab("zul zwal"))));
  // What someone else does the same as is the act, and not that it was denied.
  assert.deepEqual(right(sentence(ab("zazozon vowurol vul. zalazun vazozor."), "{A} {P}. {B} {A:v:r}.", ab("{A} {P} vul.")), ab("zalazun vowurol.")), ["yes"]);
  // In Alazun's view, and a clash inside it is one; a statement word ends the view.
  const view = ab("{A} {P} theyom{B:}.");
  assert.deepEqual(right(sentence(ab("zazozon vowurol theyomalazun. zazozon vowurol."), view, "{A} {P}."), ab("zazozon vowurol.")), ["unknown"]);
  assert.deepEqual(right(sentence(ab("zazozon vowurol theyomalazun. zazozon vowurol vul."), view, ab("{A} {P} vul.")), ab("zazozon vowurol.")), ["unknown", "clash"]);
  assert.deepEqual(right(sentence(ab("zazozon vowurol theyomalazun. yal zazozon vowurol."), view, ab("yal {A} {P}.")), ab("zazozon vowurol.")), ["yes"]);
});

/** The right answers to several questions. */
const all = (pair: PairSentence, ...asked: string[]): Verdict[][] => asked.map((one) => right(pair, one));

test("a stance covers the list it stands in, and a word on the act or on the noun is denied with the act or left out of it", () => {
  // As told, neither; and in an imagined scene nothing is claimed of any act.
  assert.deepEqual(all(sentence(ab("zazozon vowurol thebam vozuyel vul."), ab("{A} {P} {Q} vul."), ab("{A} {P} thebam.")), ab("zazozon vowurol."), ab("zazozon vozuyel.")), [["no"], ["no"]]);
  assert.deepEqual(right(sentence(ab("zazozon vowurol theyum vozuyel vel."), ab("{A} {P} {Q} vel."), ab("{A} {P} theyum.")), ab("zazozon vezuvel.")), ["unknown"]);
  // A stance after a denied or closed list of people is toward the whole claim: as told, not Azozon, and only Azozon.
  assert.deepEqual(right(sentence(ab("zazozon zul vowurol thebam."), ab("{A} {P} thebam."), ab("{A} zul {P}.")), ab("zazozon vowurol.")), ["no"]);
  assert.deepEqual(right(sentence(ab("zazozon zal vowurol thebam."), ab("{A} {P} thebam."), ab("{A} zal {P}.")), ab("zalazun vowurol.")), ["no"]);
  // Just walking at the house leaves open what else is done elsewhere, and whoever does it there is there.
  const place = ab("{A} {P} el blohahal. {B} {Q} er.");
  assert.deepEqual(all(sentence(ab("zazozon vowurol val el blohahal. zalazun vozuyel er."), place, ab("{A} {P} val.")), ab("zazozon vowurol."), ab("zazozon vozuyel.")), [["yes"], ["unknown"]]);
  const there = rightAnswer({ truth: RULES.find(({ rule }) => rule.says === place)!.rule.truth, seats: { A: 0, B: 1, P: 0, Q: 1 } }, { truth: { fact: "at", who: "A" }, seats: { A: 0 } });
  assert.equal(there.verdict, "yes");
  // *Including something* is about Azozon, and *with something* about the walking.
  assert.deepEqual(right(sentence(ab("zazozon gan zul vowurol."), ab("{A} zul {P}."), ab("{A} gan {P}.")), ab("zazozon vowurol.")), ["no"]);
  assert.deepEqual(right(sentence(ab("zazozon gan zul dalazun dul vowurol."), ab("{A} zul {B:d} dul {P}."), ab("{A} gan {P}.")), ab("zazozon vowurol.")), ["unknown"]);
  assert.deepEqual(right(sentence(ab("zazozon zul vowurol han."), ab("{A} zul {P}."), ab("{A} {P} han.")), ab("zazozon vowurol.")), ["unknown"]);
});

test("an answer says the question's act phrase again of everyone it names, without the question's stance word", () => {
  const [one, both] = [ab("yel zar {P}. {A:z}."), ab("yel zar {P}. {A:z} {B:z} zam.")];
  assert.deepEqual(all(sentence(ab("yel zar vowurol vul. zazozon zalazun zam."), both, ab("{A} {P} vul.")), ab("zazozon vowurol."), ab("zalazun vowurol.")), [["no"], ["no"]]);
  assert.deepEqual(right(sentence(ab("yel zar vowurol val. zazozon zalazun zam."), both, ab("{A} {P} val.")), ab("zalazun vozuyel.")), ["no"]);
  assert.deepEqual(all(sentence(ab("yel zar vowurol el vozuyel. zazozon zalazun zam."), both, ab("{A} {P} el {Q}.")), ab("zalazun vowurol."), ab("zalazun vozuyel.")), [["no"], ["yes"]]);
  // A reply leaves out the asker's `/th/` words, and is a plain claim.
  for (const word of [ab("thagom"), ab("thelom"), ab("theguyom"), ab("theyum"), ab("thebam")]) assert.deepEqual(right(sentence(ab(`yel zar vowurol ${word}. zazozon.`), one, ab(`{A} {P} ${word}.`)), ab("zazozon vowurol.")), ["yes"], word);
  assert.deepEqual(right(sentence(ab("yel zar vowurol wrawul har. zazozon."), one, ab("{A} {P} wrawul har.")), ab("zazozon vowurol.")), ["unknown"]);
});

test("almost is about its own act and leaves the while clause claimed, with a period before it or none, and an imagined scene covers the reason after it", () => {
  for (const blarl of [ab("blarl"), ab("blarl.")]) assert.deepEqual(all(sentence(ab(`zazozon vowurol hruwul herom ${blarl} zalazun vozuyel.`), ab(`{A} {P} herom ${blarl} {B} {Q}.`), ab("{A} {P} hruwul.")), ab("zazozon vowurol."), ab("zalazun vozuyel.")), [["no"], ["yes"]]);
  const because = ab("{A} {P} thahum blarl {B} {Q}.");
  assert.deepEqual(right(sentence(ab("zazozon vowurol theyum thahum blarl zalazun vozuyel."), because, ab("{A} {P} theyum.")), ab("zalazun vozuyel.")), ["unknown"]);
  assert.deepEqual(right(sentence(ab("zazozon vowurol thebam thahum blarl zalazun vozuyel."), because, ab("{A} {P} thebam.")), ab("zalazun vozuyel.")), ["yes"]);
});

test("whoever says *we* is named, so a list closed after it does not shut the speaker out", () => {
  assert.deepEqual(right(sentence(ab("zayam zal vowurol."), ab("{A} zal {P}."), ab("zayam {P}.")), ab("zazozon vowurol.")), ["no"]);
  assert.deepEqual(all(sentence(ab("zayam zazozon zal vowurol."), ab("{A} {B} zal {P}."), ab("zayam {P}.")), ab("zazozon vowurol."), ab("zalazun vowurol.")), [["yes"], ["no"]]);
});

test("two denials are one only where both deny who acts or the act in one clause", () => {
  assert.deepEqual(right(sentence(ab("zazozon zul vowurol thul."), ab("{A} zul {P}."), ab("{A} {P} thul.")), ab("zazozon vowurol.")), ["no"]);
  const contrary = ab("{A} {P} vul. xugohul {A} {Q}.");
  assert.deepEqual(all(sentence(ab("zazozon zul vowurol vul. xugohul zazozon zul vozuyel."), contrary, ab("{A} zul {P}.")), ab("zazozon vowurol."), ab("zazozon vozuyel.")), [["no"], ["no"]]);
  // Denied, *just walking* may be walking and more.
  assert.deepEqual(right(sentence(ab("zazozon vowurol val vul. xugohul zazozon vozuyel."), contrary, ab("{A} {P} val.")), ab("zazozon vowurol.")), ["unknown"]);
  assert.deepEqual([...right(sentence(ab("zazozon zul vowurol el vozuyel."), ab("{A} zul {P}."), ab("{A} {P} el {Q}.")), ab("zazozon vozuyel."))].sort(), ["no", "unknown"]);
  assert.deepEqual(right(sentence(ab("zual vowurol vozuyel vael. um zazozon vowurol vozuyel vael vul."), ab("zual {P}. um {A} {P} vul."), ab("{A} {P} {Q} vael.")), ab("zazozon vowurol.")), ["no"]);
});

test("a chain relates each phrase to the first, and a list after a same-role word is its second part", () => {
  const before = ab("{A} abam {B} {P}.");
  assert.deepEqual(all(sentence(ab("zazozon abam zalazun el zahelan vowurol."), ab("{A} el {B} {P}."), before), ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan vowurol.")), [["no"], ["yes"], ["yes"]]);
  const acts = sentence(ab("zazozon vowurol abam vozuyel el vezuvel."), ab("{A} {P} el {Q}."), ab("{A} {P} abam {Q}."));
  assert.deepEqual(all(acts, ab("zazozon vowurol."), ab("zazozon vozuyel."), ab("zazozon vezuvel.")), [["no"], ["yes"], ["yes"]]);
  const either = sentence(ab("zazozon abam zalazun zahelan zel vowurol."), ab("{A} {B} zel {P}."), before);
  assert.equal(either.builds.length, 1);
  assert.deepEqual(all(either, ab("zazozon vowurol."), ab("zalazun vowurol.")), [["yes"], ["unknown"]]);
});

/** The one right answer to each of several questions, undefined where a sentence's truths give more than one. */
const only = (pair: PairSentence, ...asked: string[]): (Verdict | undefined)[] => all(pair, ...asked).map((verdicts) => (new Set(verdicts).size === 1 ? verdicts[0] : undefined));

test("each person of a list does each act, and whoever a closed list shuts out does none", () => {
  for (const [people, acts] of [[ab("zal"), ab("val")], [ab("zal"), ab("vam")], [ab("zam"), ab("val")]] as const) {
    const both = sentence(ab(`zazozon zalazun ${people} vowurol vozuyel ${acts}.`), `{A} {B} ${people} {P}.`, `{A} {P} {Q} ${acts}.`);
    assert.deepEqual(only(both, ab("zazozon vowurol."), ab("zalazun vozuyel.")), ["yes", "yes"]);
    assert.deepEqual(only(both, ab("zahelan vowurol."), ab("zazozon vezuvel.")), [people === ab("zal") ? "no" : "unknown", acts === ab("val") ? "no" : "unknown"]);
  }
  assert.deepEqual(only(sentence(ab("zazozon zal vowurol vozuyel val."), ab("{A} zal {P}."), ab("{A} {P} {Q} val.")), ab("zalazun vowurol."), ab("zalazun vozuyel."), ab("zazozon vezuvel."), ab("zalazun vezuvel.")), ["no", "no", "no", "unknown"]);
  // So with a list inside the list of acts, an *or* list too: nobody else does any of them.
  for (const inner of [ab("val"), ab("vam"), ab("vel")]) {
    const nested = sentence(ab(`zazozon zal vowurol vozuyel ${inner} vezuvel vam.`), ab("{A} zal {P} {Q} vam."), ab(`{A} {P} {Q} ${inner}.`));
    assert.deepEqual(only(nested, ab("zalazun vowurol."), ab("zalazun vozuyel."), ab("zalazun vezuvel."), ab("zazozon vezuvel.")), ["no", "no", "no", "yes"], inner);
  }
  // *Nobody just walks* says of no other act that someone does it.
  assert.deepEqual(only(sentence(ab("zal vowurol val."), ab("zal {P}."), ab("{A} {P} val.")), ab("zazozon vowurol."), ab("zazozon vozuyel.")), ["no", "unknown"]);
});

test("*and not* between two clauses denies the act of the later one, so its people are denied it one by one, as by a denial after the verb", () => {
  const then = ab("{A} {P} xun {B} {Q}.");
  const asked = [ab("zazozon vozuyel."), ab("zalazun vozuyel."), ab("zahelan vozuyel."), ab("zalon vozuyel.")];
  const cases: [people: string, rule: string, right: Verdict[]][] = [
    [ab("zalazun zahelan zal"), ab("{A} {B} zal {P}."), ["yes", "no", "no", "yes"]],
    [ab("zalazun zahelan zam"), ab("{A} {B} zam {P}."), ["unknown", "no", "no", "unknown"]],
    [ab("zalazun zahelan zel"), ab("{A} {B} zel {P}."), ["yes", "unknown", "unknown", "yes"]],
    [ab("zalazun zahelan zul"), ab("{A} {B} zul {P}."), ["unknown", "no", "no", "unknown"]],
    [ab("zalazun zal"), ab("{A} zal {P}."), ["yes", "no", "yes"]],
    [ab("zual"), ab("zual {P}."), ["no", "no"]],
  ];
  for (const [people, rule, answers] of cases) {
    assert.deepEqual(only(sentence(ab(`zazozon vowurol xun ${people} vozuyel.`), then, rule), ...asked.slice(0, answers.length)), answers, people);
    // The first clause is claimed as it stands.
    assert.deepEqual(only(sentence(ab(`zazozon vowurol xun ${people} vozuyel.`), then, rule), ab("zazozon vowurol.")), ["yes"], people);
  }
  // Two acts of one person are denied together: not both.
  assert.deepEqual(only(sentence(ab("zazozon vowurol xun zalazun vozuyel vezuvel vam."), then, ab("{A} {P} {Q} vam.")), ab("zalazun vozuyel.")), ["unknown"]);
});

test("*instead* replaces every item of an and-list, and a denial or *not yet* beside it is said of B alone", () => {
  const instead = ab("{A} el {B} {P}.");
  assert.deepEqual(only(sentence(ab("zazozon zalazun zal el zahelan vowurol."), instead, ab("{A} {B} zal {P}.")), ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan vowurol.")), ["no", "no", "yes"]);
  for (const [word, says] of [[ab("vul"), ab("{A} {P} vul.")], [ab("hal"), ab("{A} {P} hal.")], [ab("huvum"), ab("{A} {P} huvum.")]] as const) {
    assert.deepEqual(only(sentence(ab(`zazozon el zalazun vowurol ${word}.`), instead, says), ab("zazozon vowurol."), ab("zalazun vowurol.")), ["unknown", "no"], word);
  }
  assert.deepEqual(only(sentence(ab("zazozon vowurol el vozuyel thelom."), ab("{A} {P} el {Q}."), ab("{A} {P} thelom.")), ab("zazozon vowurol."), ab("zazozon vozuyel.")), ["unknown", "no"]);
});

test("what a word says of the part a same-role word's two share, it says of each, and *never* and *zero times* are about the event", () => {
  const before = ab("{A} abam {B} {P}.");
  for (const [word, says] of [[ab("vul"), ab("{A} {P} vul.")], [ab("huvum"), ab("{A} {P} huvum.")], [ab("hruwul"), ab("{A} {P} hruwul.")]] as const) {
    assert.deepEqual(only(sentence(ab(`zazozon abam zalazun vowurol ${word}.`), before, says), ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan vowurol.")), ["no", "no", "unknown"], word);
  }
  assert.deepEqual(only(sentence(ab("zazozon alam zalazun vowurol vozuyel vul."), ab("{A} alam {B} {P}."), ab("{A} {P} {Q} vul.")), ab("zazozon vowurol."), ab("zalazun vozuyel.")), ["no", "no"]);
  for (const word of [ab("hal"), ab("hramol")]) assert.deepEqual(only(sentence(ab(`zazozon abam zalazun vowurol ${word}.`), before, `{A} {P} ${word}.`), ab("zazozon vowurol."), ab("zalazun vowurol.")), ["unknown", "unknown"], word);
  // *Not almost yet* says of neither that they almost walk, nor that they do not walk.
  assert.deepEqual(only(sentence(ab("zazozon abam zalazun vowurol hruwul thelom."), ab("{A} abam {B} {P} thelom."), ab("{A} {P} hruwul.")), ab("zazozon vowurol."), ab("zalazun vowurol.")), ["unknown", "unknown"]);
  // Between two acts too, but a denial after the second closes a list of its own, which denies that act alone.
  const acts = ab("{A} {P} abam {Q}.");
  assert.deepEqual(only(sentence(ab("zazozon vowurol abam vozuyel thelom."), acts, ab("{A} {P} thelom.")), ab("zazozon vowurol."), ab("zazozon vozuyel.")), ["no", "no"]);
  assert.deepEqual(only(sentence(ab("zazozon vowurol abam vozuyel vul."), acts, ab("{A} {P} vul.")), ab("zazozon vowurol."), ab("zazozon vozuyel.")), ["yes", "no"]);
});

test("a denial of who acts, or in a later sentence or clause, is said of each of a same-role word's two, and one of the whole clause is not", () => {
  const before = ab("{A} abam {B} {P}.");
  const acts = ab("{A} {P} abam {Q}.");
  assert.deepEqual(only(sentence(ab("zazozon zul vowurol abam vozuyel."), ab("{A} zul {P}."), acts), ab("zazozon vowurol."), ab("zazozon vozuyel.")), ["no", "no"]);
  assert.deepEqual(only(sentence(ab("zazozon zalazun zul vowurol abam vozuyel."), ab("{A} {B} zul {P}."), acts), ab("zazozon vozuyel."), ab("zalazun vowurol.")), ["no", "no"]);
  const later = [
    [ab("zual vowurol. ul zazozon abam zalazun vowurol vul."), ab("zual {P}. ul {A} {P} vul.")],
    [ab("zazozon abam zalazun vowurol vul. yaol."), ab("{A} {P} vul. yaol.")],
    [ab("zazozon abam zalazun vowurol vul. xugohul zazozon abam zalazun vozuyel."), ab("{A} {P} vul. xugohul {A} {Q}.")],
  ] as const;
  for (const [said, outer] of later) assert.deepEqual(only(sentence(said, outer, before), ab("zazozon vowurol."), ab("zalazun vowurol.")), ["no", "no"], said);
  assert.deepEqual(only(sentence(ab("zazozon vowurol xun zalazun abam zahelan vozuyel."), ab("{A} {P} xun {B} {Q}."), before), ab("zalazun vozuyel."), ab("zahelan vozuyel.")), ["no", "no"]);
  // *Neither* and *I deny that* are about the whole clause: one of the two may walk.
  assert.deepEqual(only(sentence(ab("zazozon vowurol xul zalazun abam zahelan vozuyel."), ab("{A} {P} xul {B} {Q}."), before), ab("zalazun vozuyel.")), ["unknown"]);
  assert.deepEqual(only(sentence(ab("yal zuwen vuorn zazozon abam zalazun vowurol."), ab("yal zuwen vuorn {A} {P}."), before), ab("zazozon vowurol.")), ["unknown"]);
});

test("the act's own denial is said of each person a list names, with a word after it, after an always and after a hinge", () => {
  const [walks, other, third] = [ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan vowurol.")];
  const cases: [said: string, outer: string, inner: string, answers: Record<string, Verdict>][] = [
    [ab("zazozon zal vowurol vul havem."), ab("{A} {P} vul havem."), ab("{A} zal {P}."), { [walks]: "no", [other]: "yes" }],
    [ab("zazozon zul vowurol vul havem."), ab("{A} {P} vul havem."), ab("{A} zul {P}."), { [walks]: "no", [other]: "unknown" }],
    // Whoever *just Azozon doesn't always walk* leaves out always walks.
    [ab("zazozon zal vowurol vul hual."), ab("{A} {P} vul hual."), ab("{A} zal {P}."), { [walks]: "unknown", [other]: "yes" }],
    [ab("zazozon zul vowurol vul hual."), ab("{A} {P} vul hual."), ab("{A} zul {P}."), { [walks]: "unknown" }],
    [ab("zazozon zalazun zal hual vowurol vul."), ab("{A} hual {P} vul."), ab("{A} {B} zal {P}."), { [walks]: "no", [other]: "no", [third]: "yes" }],
    [ab("zazozon abam zalazun hual vowurol vul."), ab("{A} hual {P} vul."), ab("{A} abam {B} {P}."), { [walks]: "no", [other]: "no" }],
    // A word after the join is one every verb takes, so the denial reaches it.
    [ab("zazozon vowurol vul havem hal."), ab("{A} {P} vul havem."), ab("{A} {P} hal."), { [walks]: "unknown" }],
    [ab("zazozon vowurol thahum blarl zalazun zahelan zal vozuyel vul."), ab("{A} {P} thahum blarl {B} {Q} vul."), ab("{A} {B} zal {P}."), { [walks]: "yes", [ab("zazozon vozuyel.")]: "yes", [ab("zalazun vozuyel.")]: "no", [ab("zahelan vozuyel.")]: "no" }],
    [ab("zuwen vowurol thahum blarl zazozon zalazun zal zahelan zam vozuyel vul."), ab("zuwen {P} thahum blarl {A} {B} zam {Q} vul."), ab("{A} {B} zal {P}."), { [ab("zazozon vozuyel.")]: "no", [ab("zalazun vozuyel.")]: "no", [ab("zahelan vozuyel.")]: "no" }],
    // *As if* is about the whole claim, the reason too, whoever acts.
    [ab("zuwen vowurol theyum thahum blarl zazozon zalazun zam vozuyel vul."), ab("zuwen {P} thahum blarl {A} {B} zam {Q} vul."), ab("{A} {P} theyum."), { [ab("zazozon vozuyel.")]: "unknown" }],
  ];
  for (const [said, outer, inner, answers] of cases) assert.deepEqual(Object.fromEntries(Object.keys(answers).map((asked) => [asked, right(sentence(said, outer, inner), asked).join("/")])), answers, said);
});

test("*not yet* keeps its reach beside a channel, a third person or a second act", () => {
  const [before, instead] = [ab("{A} abam {B} {P} thelom."), ab("{A} el {B} {P} thelom.")];
  const people = [ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan vowurol.")] as const;
  assert.deepEqual(only(sentence(ab("zazozon abam zalazun vowurol thebam thelom."), before, ab("{A} {P} thebam.")), ...people), ["no", "no", "unknown"]);
  assert.deepEqual(only(sentence(ab("zazozon el zalazun vowurol thebam thelom."), instead, ab("{A} {P} thebam.")), ...people), ["unknown", "no", "unknown"]);
  assert.deepEqual(only(sentence(ab("zazozon abam zalazun abam zahelan vowurol thelom."), before, ab("{A} abam {B} {P}.")), ...people), ["no", "no", "no"]);
  // *Instead* on either word of a chain leaves the first of the three open.
  for (const [said, outer, inner] of [
    [ab("zazozon el zalazun el zahelan vowurol thelom."), instead, ab("{A} el {B} {P}.")],
    [ab("zazozon el zalazun alam zahelan vowurol thelom."), instead, ab("{A} alam {B} {P}.")],
    [ab("zazozon abam zalazun el zahelan vowurol thelom."), instead, ab("{A} abam {B} {P}.")],
    [ab("zazozon el zalazun abam zahelan vowurol thelom."), before, ab("{A} el {B} {P}.")],
  ] as const) assert.deepEqual(only(sentence(said, outer, inner), ...people), ["unknown", "no", "no"], said);
  const acts = [ab("zazozon vowurol."), ab("zazozon vozuyel."), ab("zalazun vowurol."), ab("zalazun vozuyel.")] as const;
  assert.deepEqual(only(sentence(ab("zazozon abam zalazun vowurol abam vozuyel thelom."), before, ab("{A} {P} abam {Q}.")), ...acts), ["no", "no", "no", "no"]);
  assert.deepEqual(only(sentence(ab("zazozon el zalazun vowurol abam vozuyel thelom."), instead, ab("{A} {P} abam {Q}.")), ...acts), ["unknown", "unknown", "no", "no"]);
  assert.deepEqual(only(sentence(ab("zazozon el zalazun vowurol el vozuyel thelom."), instead, ab("{A} {P} el {Q}.")), ...acts), ["unknown", "unknown", "unknown", "no"]);
});

test("a closed list shuts out the rest beside a channel and on the right of *instead*, and yourself in another's place claims what you state", () => {
  assert.deepEqual(only(sentence(ab("zazozon zal vowurol thebam vozuyel vam."), ab("{A} zal {P} {Q} vam."), ab("{A} {P} thebam.")), ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zalazun vozuyel.")), ["yes", "no", "no"]);
  assert.deepEqual(only(sentence(ab("zazozon el zalazun zal vowurol."), ab("{A} el {B} {P}."), ab("{A} zal {P}.")), ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan vowurol.")), ["no", "yes", "no"]);
  assert.deepEqual(only(sentence(ab("zazozon vowurol el vozuyel val."), ab("{A} {P} el {Q}."), ab("{A} {P} val.")), ab("zazozon vozuyel."), ab("zazozon vezuvel.")), ["yes", "no"]);
  const states = ab("{A} varn {B} {P}.");
  assert.deepEqual(only(sentence(ab("zazozon zalazun zal el zuwen varn zahelan vowurol."), states, ab("{A} {B} zal el zuwen {P}.")), ab("zahelan vowurol.")), ["yes"]);
  assert.deepEqual(only(sentence(ab("zazozon el zalazun varn zahelan vowurol."), states, ab("{A} el {B} {P}.")), ab("zahelan vowurol.")), ["unknown"]);
});

test("both ways of building a sentence give one answer, but where no page says what *instead* or a denial beside it is of", () => {
  const two = pairsOf(RULES, IN_ORDER).sentences.filter((pair) => pair.readings.length > 1 && pair.builds.every(({ how }) => how === "inside") && pairQuestions(pair).some((one) => one.right.length > 1));
  assert.deepEqual(two.map(({ said }) => said).sort(), [
    // *Instead* in the place of no *and* list: of the whole phrase, or of each it names.
    ab("zal el zazozon vowurol."),
    ab("zal zazozon zal el zuwen vowurol."),
    ab("zazozon zalazun zaem el zahelan vowurol."),
    ab("zazozon zalazun zaem zahelan zal el zuwen vowurol."),
    ab("zazozon zual el zalazun vowurol."),
    ab("zazozon zual zalazun zal el zuwen vowurol."),
    ab("zual el zazozon vowurol."),
    ab("zual zazozon zal el zuwen vowurol."),
    // A denial of who acts beside *instead* on the act.
    ab("zazozon zalazun zul vowurol el vozuyel."),
    ab("zazozon zul vowurol el vozuyel."),
  ].sort());
});

test("a rule of two words is the clause of its two phrases", () => {
  for (const [says, people, acts] of [
    [ab("{A} el {B} {P} thelom."), ab("{A} el {B} {P}."), ab("{A} {P} thelom.")],
    [ab("{A} abam {B} {P} thelom."), ab("{A} abam {B} {P}."), ab("{A} {P} thelom.")],
    [ab("{A} zal {P} {Q} vam."), ab("{A} zal {P}."), ab("{A} {P} {Q} vam.")],
    [ab("{A} {B} zam {P} {Q} vam."), ab("{A} {B} zam {P}."), ab("{A} {P} {Q} vam.")],
  ] as const) {
    const { rule } = RULES.find((one) => one.rule.says === says)!;
    const built = sentence(fillPattern(says, FIRST_SEATS), people, acts);
    for (const { asked, seats, right: answers } of pairQuestions(built)) assert.deepEqual(answers, [rightAnswer({ truth: rule.truth, seats: FIRST_SEATS }, { truth: { does: "P", who: "A" }, seats }).verdict], `${says} ? ${asked}`);
  }
});

test("each line of the reach table settles what a pair says", () => {
  const three = [ab("zazozon vowurol."), ab("zazozon vozuyel."), ab("zazozon vezuvel.")] as const;
  const people = [ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan vowurol.")] as const;
  type Case = readonly [said: string, outer: string, inner: string, asked: readonly string[], right: readonly Verdict[]];
  const cases: Case[] = [
    // A word about the clause covers a list, a denial and a chain (`LINES.clauseAdverb`, `LINES.every`).
    [ab("zazozon zul vowurol hual."), ab("{A} zul {P}."), ab("{A} {P} hual."), people.slice(0, 2), ["no", "unknown"]],
    [ab("zazozon zul vowurol hal."), ab("{A} zul {P}."), ab("{A} {P} hal."), people.slice(0, 2), ["yes", "unknown"]],
    [ab("zazozon zal vowurol hal."), ab("{A} zal {P}."), ab("{A} {P} hal."), people.slice(0, 2), ["unknown", "unknown"]],
    [ab("zazozon el zalazun vowurol haram."), ab("{A} el {B} {P}."), ab("{A} {P} haram."), people, ["no", "yes", "unknown"]],
    [ab("zual vowurol el vozuyel."), ab("zual {P}."), ab("{A} {P} el {Q}."), three, ["no", "yes", "unknown"]],
    [ab("zual ul zazozon zalazun zal vowurol."), ab("zual ul {A} {P}."), ab("{A} {B} zal {P}."), people, ["unknown", "unknown", "yes"]],
    // A number of times takes no part in the order of the text, so a list or *instead* covers it (`LINES.times`).
    [ab("zazozon zal vowurol hramol."), ab("{A} zal {P}."), ab("{A} {P} hramol."), people.slice(0, 2), ["no", "unknown"]],
    [ab("zazozon el zalazun vowurol hramol."), ab("{A} el {B} {P}."), ab("{A} {P} hramol."), people, ["unknown", "no", "unknown"]],
    // A remark stays outside what is claimed, and so over it (`LINES.remark`).
    [ab("zazozon vowurol uom thagom hal."), ab("{A} {P} hal."), ab("{A} {P} uom thagom."), three.slice(0, 2), ["no", "unknown"]],
    // After a list an adverb is SHARED: each act of the list has it, and the rest is as plain as before.
    [ab("zazozon vowurol vozuyel val hal."), ab("{A} {P} hal."), ab("{A} {P} {Q} val."), three, ["no", "no", "no"]],
    [ab("zazozon vowurol vul hual."), ab("{A} {P} hual."), ab("{A} {P} vul."), three.slice(0, 2), ["unknown", "unknown"]],
    // A list of acts is said of one subject, and nobody else does any of them (`LINES.list`).
    [ab("zazozon zal vowurol vozuyel vel."), ab("{A} zal {P}."), ab("{A} {P} {Q} vel."), [ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zalazun vozuyel.")], ["unknown", "no", "no"]],
    [ab("zal vowurol vozuyel vael."), ab("zal {P}."), ab("{A} {P} {Q} vael."), three, ["no", "no", "unknown"]],
    // *Instead* in a list, and a list of acts around it, are of B alone (`LINES.instead`).
    [ab("zazozon el zalazun vowurol vozuyel val."), ab("{A} el {B} {P}."), ab("{A} {P} {Q} val."), [ab("zazozon vozuyel."), ab("zazozon vezuvel."), ab("zalazun vozuyel."), ab("zalazun vezuvel.")], ["no", "unknown", "yes", "no"]],
    [ab("zazozon zal vowurol el vozuyel."), ab("{A} zal {P}."), ab("{A} {P} el {Q}."), [ab("zazozon vowurol."), ab("zazozon vozuyel."), ab("zalazun vowurol."), ab("zalazun vozuyel.")], ["no", "yes", "unknown", "no"]],
    [ab("zazozon zalazun zal el zuwen vowurol vul."), ab("{A} {B} zal el zuwen {P}."), ab("{A} {P} vul."), people, ["unknown", "unknown", "unknown"]],
    [ab("zazozon el zalazun zahelan zel vowurol."), ab("{A} el {B} {P}."), ab("{A} {B} zel {P}."), [...people, ab("zalon vowurol.")], ["no", "unknown", "unknown", "no"]],
    // A clause of a sentence of several is read as it is alone.
    [ab("zazozon zal vowurol vul. xugohul zazozon zal vozuyel."), ab("{A} {P} vul. xugohul {A} {Q}."), ab("{A} zal {P}."), [ab("zazozon vowurol."), ab("zazozon vozuyel."), ab("zalazun vowurol."), ab("zalazun vozuyel.")], ["no", "yes", "yes", "no"]],
  ];
  for (const [said, outer, inner, asked, verdicts] of cases) assert.deepEqual(only(sentence(said, outer, inner), ...asked), verdicts, said);
});

/** A stand-in solver that answers every question alike, but for those it is given. */
const says = (rest: Reply, but: Record<string, Reply> = {}): Ask => (_, asked) => Promise.resolve(but[asked] ?? rest);
const UNKNOWN: Reply = { verdict: "unknown", left: [] };

test("an answer no reading gives is a difference, one that some give is a question, and an unknown with a part left out a gap", async () => {
  const pair = sentence(ab("zazozon zul vowurol el vozuyel."), ab("{A} zul {P}."), ab("{A} {P} el {Q}."));
  assert.deepEqual([...right(pair, ab("zazozon vozuyel."))].sort(), ["no", "unknown"]);
  const asked = (found: { asked: string }[]) => found.map((one) => one.asked);
  const plain = await checkPair(pair, says(UNKNOWN));
  assert.deepEqual([asked(plain.differences), asked(plain.questions)], [[], [ab("zazozon vozuyel.")]]);
  const wrong = await checkPair(pair, says(UNKNOWN, { [ab("zazozon vozuyel.")]: { verdict: "yes", left: [] } }));
  assert.deepEqual(asked(wrong.differences), [ab("zazozon vozuyel.")]);
  assert.match(pairText(wrong.differences[0]!), /the solver: yes; the count: .*\n.*world of the statement: .*\n  rules: /);
  const gap = await checkPair(pair, says({ verdict: "unknown", left: ["joinSeries:and: noRow"] }, {}));
  assert.deepEqual([gap.differences, asked(gap.gaps).includes(ab("zazozon vozuyel."))], [[], true]);
});

test("a statement no world makes true needs one question that shows the clash", async () => {
  const pair = sentence(ab("zazozon vowurol hal. zazozon vowurol hual."), ab("{A} {P} hal."), ab("{A} {P} hual."));
  const clash: Reply = { verdict: "clash", left: [] };
  assert.deepEqual((await checkPair(pair, says(UNKNOWN, { [ab("zazozon vowurol.")]: clash }))).differences, []);
  assert.equal((await checkPair(pair, says(UNKNOWN))).differences.length, 1);
  // The solver may report the clash and not show it in an answer, and may report one where there is none.
  const reported: Reply = { ...UNKNOWN, clash: true };
  assert.deepEqual((await checkPair(pair, says(reported))).differences, []);
  const open = sentence(ab("zazozon vowurol. zazozon zalazun zam vowurol."), "{A} {P}.", ab("{A} {B} zam {P}."));
  assert.deepEqual((await checkPair(open, says({ verdict: "yes", left: [], clash: true }))).differences.map(({ reply }) => reply.verdict)[0], "clash");
});
