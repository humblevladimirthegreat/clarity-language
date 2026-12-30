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
  const { sentences, tried } = pairs("{A} {B} zal {P}.", "{A} {P} hual.");
  assert.equal(new Set(sentences.map(({ said }) => said)).size, sentences.length);
  const both = sentences.find(({ said }) => said === "zazozon zalazun zal vowurol hual.")!;
  assert.deepEqual(both.builds.map((build) => build.how === "inside" && build.gap), ["P", "A"]);
  assert.ok(sentences.some(({ said }) => said === "zazozon vowurol hual. zazozon zalazun zal vowurol."));
  assert.ok(tried > sentences.length);
});

test("a pair's truth is the outer rule's with the inner rule's in the gap", () => {
  // The earlier covers the later: of each person, that they walk at every time.
  const everyAlways = sentence("zual vowurol hual.", "zual {P}.", "{A} {P} hual.");
  assert.equal(everyAlways.readings.length, 1);
  assert.deepEqual(right(everyAlways, "zazozon vowurol."), ["yes"]);
  // Each one does not, and not that not each one does.
  assert.deepEqual(right(sentence("zual vowurol vul.", "zual {P}.", "{A} {P} vul."), "zazozon vowurol."), ["no"]);
  // Two denials are one, and deny every pairing.
  assert.deepEqual(right(sentence("zazozon zalazun zul vowurol vozuyel vul.", "{A} {B} zul {P}.", "{A} {P} {Q} vul."), "zalazun vozuyel."), ["no"]);
  // *Except* takes out whom a list names, and nobody the list shuts out.
  assert.deepEqual(right(sentence("zual vowurol. ul zazozon zalazun zal.", "zual {P}. ul {A}.", "{A} {B} zal {P}."), "zahelan vowurol."), ["yes"]);
  // A list of two acts denied as a whole is *neither of them* or *not both*, with no word of another act.
  const denied = sentence("zual vowurol vozuyel vael. ul zazozon vowurol vozuyel vael vul.", "zual {P}. ul {A} {P} vul.", "{A} {P} {Q} vael.");
  assert.deepEqual(["zazozon vowurol.", "zazozon vezuvel.", "zalazun vezuvel."].map((asked) => right(denied, asked)), [["no"], ["unknown"], ["no"]]);
  // An inner list closes itself alone, and a kind comes with no time.
  assert.deepEqual(right(sentence("zazozon zalazun zal zahelan zam vowurol.", "{A} {B} zal {P}.", "{A} {B} zam {P}."), "zahelan vowurol."), ["yes"]);
  assert.equal(pairs("{A} {K}.", "{A} {P} hal.").noTruth, 1);
  assert.equal(pairs("{A} {K}.", "{A} {P} hual.").noTruth, 0, "what is so at every time tells none apart");
});

test("a phrase of people fills a rank, and an act done to one person", () => {
  // Of each of the two, that they hold the place; whom it ranks them among is not said.
  const ranked = sentence("zazozon zalazun zam zol wrodol gamahum.", "{A} zol wrodol gamahum.", "{A} {B} zam {P}.");
  assert.deepEqual(right(ranked, "zazozon vowurol."), ["unknown"]);
  assert.ok(ranked.readings.every((reading) => rightAnswer(reading, { truth: { fact: "holdsPlace", who: "A" }, seats: { A: 1 } }).verdict === "yes"));
  // One person whom both do it to.
  const done = sentence("zazozon zalazun zam vowurol. zwudur vozuyel.", "{A} {P}. zwudur {Q}.", "{A} {B} zam {P}.");
  assert.deepEqual(["zalazun vowurol.", "zazozon vozuyel."].map((asked) => right(done, asked)), [["yes"], ["unknown"]]);
  assert.ok(!pairs("{A} gan {P}.", "{A} zul {B:d} dul {P}.").sentences.some(({ said }) => said.includes("dul gan")), "words of two roles are no phrase");
});

test("a list keeps its place in a clause that is not the whole sentence, and an adverb its place beside a stance", () => {
  const hinge = "zuwen {P} thohem blarl {A} {B} zam {Q}.";
  assert.ok(!pairs(hinge, "{A} zal {P}.").sentences.some(({ said }) => said.includes("zalazun zal zam")), "zal would close both");
  const first = sentence("zuwen vowurol thohem blarl zazozon zal zalazun zam vozuyel.", hinge, "{A} zal {P}.");
  assert.ok(!JSON.stringify(first.readings).includes('"every"'), "the inner list closes itself alone");
  assert.deepEqual(right(sentence("zazozon vowurol hual thebam.", "{A} {P} thebam.", "{A} {P} hual."), "zazozon vowurol."), ["yes"]);
  // A stance word is no item: in a denied list a hope is about the whole denial, and *luckily* leaves it claimed.
  assert.deepEqual(right(sentence("zazozon vowurol theguyom vozuyel vul.", "{A} {P} {Q} vul.", "{A} {P} theguyom."), "zazozon vozuyel."), ["unknown"]);
  assert.deepEqual(right(sentence("zazozon vowurol tholezem vozuyel vul.", "{A} {P} {Q} vul.", "{A} {P} tholezem."), "zazozon vozuyel."), ["no"]);
});

test("a pair whose words would not keep together is left out, and one the parser refuses names its rejection", () => {
  const { sentences, regrouped } = pairs("{A} {B} zal {P}.", "{A} {B} zam {P}.");
  assert.ok(regrouped > 0);
  assert.ok(!sentences.some(({ said }) => said === "zazozon zalazun zahelan zam zal vowurol."), "zam would close all three");
  const reply = sentence("zual gebayol vowurol. zazozon el zalazun gebayol.", "zual {K} {P}. {A} {K}.", "{A} el {B} {P}.");
  assert.equal(refusalOf(reply, (text) => (text === "zazozon el zalazun gebayol." ? "shortReplyNoSentence" : undefined)), "shortReplyNoSentence");
  assert.equal(refusalOf(reply, () => undefined), undefined);
});

test("a denial takes the place and the time of an act with it, a pointer takes whom a list names, and a view covers what comes after", () => {
  // Whoever does not walk at the house may walk, and a while clause under *never* is not claimed.
  assert.deepEqual(right(sentence("zazozon vowurol vul el blohahal. zalazun vozuyel er.", "{A} {P} el blohahal. {B} {Q} er.", "{A} {P} vul."), "zazozon vowurol."), ["unknown"]);
  assert.deepEqual(right(sentence("zazozon vowurol hal herom blarl zalazun vozuyel.", "{A} {P} herom blarl {B} {Q}.", "{A} {P} hal."), "zalazun vozuyel."), ["unknown"]);
  // *Just Azozon walks. He sings.* leaves the others' singing open, and nobody is there to point at after a denial.
  const tag = "{A} zwal {P}. zwar {Q}.";
  const pointed = sentence("zazozon zal zwal vowurol. zwar vozuyel.", tag, "{A} zal {P}.");
  assert.deepEqual(["zalazun vowurol.", "zalazun vozuyel.", "zazozon vozuyel."].map((asked) => right(pointed, asked)), [["no"], ["unknown"], ["yes"]]);
  assert.ok(!pairs(tag, "{A} zul {P}.").sentences.some(({ said }) => said.includes("zul zwal")));
  // What someone else does the same as is the act, and not that it was denied.
  assert.deepEqual(right(sentence("zazozon vowurol vul. zalazun vazozor.", "{A} {P}. {B} {A:v:r}.", "{A} {P} vul."), "zalazun vowurol."), ["yes"]);
  // In Alazun's view, and a clash inside it is one; a statement word ends the view.
  const view = "{A} {P} theyom{B:}.";
  assert.deepEqual(right(sentence("zazozon vowurol theyomalazun. zazozon vowurol.", view, "{A} {P}."), "zazozon vowurol."), ["unknown"]);
  assert.deepEqual(right(sentence("zazozon vowurol theyomalazun. zazozon vowurol vul.", view, "{A} {P} vul."), "zazozon vowurol."), ["unknown", "clash"]);
  assert.deepEqual(right(sentence("zazozon vowurol theyomalazun. yal zazozon vowurol.", view, "yal {A} {P}."), "zazozon vowurol."), ["yes"]);
});

/** The right answers to several questions. */
const all = (pair: PairSentence, ...asked: string[]): Verdict[][] => asked.map((one) => right(pair, one));

test("a stance covers the list it stands in, and a word on the act or on the noun is denied with the act or left out of it", () => {
  // As told, neither; and in an imagined scene nothing is claimed of any act.
  assert.deepEqual(all(sentence("zazozon vowurol thebam vozuyel vul.", "{A} {P} {Q} vul.", "{A} {P} thebam."), "zazozon vowurol.", "zazozon vozuyel."), [["no"], ["no"]]);
  assert.deepEqual(right(sentence("zazozon vowurol theyum vozuyel vel.", "{A} {P} {Q} vel.", "{A} {P} theyum."), "zazozon vezuvel."), ["unknown"]);
  // A stance after a denied or closed list of people is toward the whole claim: as told, not Azozon, and only Azozon.
  assert.deepEqual(right(sentence("zazozon zul vowurol thebam.", "{A} {P} thebam.", "{A} zul {P}."), "zazozon vowurol."), ["no"]);
  assert.deepEqual(right(sentence("zazozon zal vowurol thebam.", "{A} {P} thebam.", "{A} zal {P}."), "zalazun vowurol."), ["no"]);
  // Just walking at the house leaves open what else is done elsewhere, and whoever does it there is there.
  const place = "{A} {P} el blohahal. {B} {Q} er.";
  assert.deepEqual(all(sentence("zazozon vowurol val el blohahal. zalazun vozuyel er.", place, "{A} {P} val."), "zazozon vowurol.", "zazozon vozuyel."), [["yes"], ["unknown"]]);
  const there = rightAnswer({ truth: RULES.find(({ rule }) => rule.says === place)!.rule.truth, seats: { A: 0, B: 1, P: 0, Q: 1 } }, { truth: { fact: "at", who: "A" }, seats: { A: 0 } });
  assert.equal(there.verdict, "yes");
  // *Including something* is about Azozon, and *with something* about the walking.
  assert.deepEqual(right(sentence("zazozon gan zul vowurol.", "{A} zul {P}.", "{A} gan {P}."), "zazozon vowurol."), ["no"]);
  assert.deepEqual(right(sentence("zazozon gan zul dalazun dul vowurol.", "{A} zul {B:d} dul {P}.", "{A} gan {P}."), "zazozon vowurol."), ["unknown"]);
  assert.deepEqual(right(sentence("zazozon zul vowurol han.", "{A} zul {P}.", "{A} {P} han."), "zazozon vowurol."), ["unknown"]);
});

test("almost is about its own act and leaves the while clause claimed, and an imagined scene covers the reason after it", () => {
  assert.deepEqual(all(sentence("zazozon vowurol hruwul herom blarl zalazun vozuyel.", "{A} {P} herom blarl {B} {Q}.", "{A} {P} hruwul."), "zazozon vowurol.", "zalazun vozuyel."), [["no"], ["yes"]]);
  const because = "{A} {P} thahum blarl {B} {Q}.";
  assert.deepEqual(right(sentence("zazozon vowurol theyum thahum blarl zalazun vozuyel.", because, "{A} {P} theyum."), "zalazun vozuyel."), ["unknown"]);
  assert.deepEqual(right(sentence("zazozon vowurol thebam thahum blarl zalazun vozuyel.", because, "{A} {P} thebam."), "zalazun vozuyel."), ["yes"]);
});

test("whoever says *we* is named, so a list closed after it does not shut the speaker out", () => {
  assert.deepEqual(right(sentence("zayam zal vowurol.", "{A} zal {P}.", "zayam {P}."), "zazozon vowurol."), ["no"]);
  assert.deepEqual(all(sentence("zayam zazozon zal vowurol.", "{A} {B} zal {P}.", "zayam {P}."), "zazozon vowurol.", "zalazun vowurol."), [["yes"], ["no"]]);
});

test("two denials are one only where both deny who acts or the act in one clause", () => {
  assert.deepEqual(right(sentence("zazozon zul vowurol thul.", "{A} zul {P}.", "{A} {P} thul."), "zazozon vowurol."), ["no"]);
  const contrary = "{A} {P} vul. xugohul {A} {Q}.";
  assert.deepEqual(all(sentence("zazozon zul vowurol vul. xugohul zazozon zul vozuyel.", contrary, "{A} zul {P}."), "zazozon vowurol.", "zazozon vozuyel."), [["no"], ["no"]]);
  // Denied, *just walking* may be walking and more.
  assert.deepEqual(right(sentence("zazozon vowurol val vul. xugohul zazozon vozuyel.", contrary, "{A} {P} val."), "zazozon vowurol."), ["unknown"]);
  assert.deepEqual([...right(sentence("zazozon zul vowurol el vozuyel.", "{A} zul {P}.", "{A} {P} el {Q}."), "zazozon vozuyel.")].sort(), ["no", "unknown"]);
  assert.deepEqual(right(sentence("zual vowurol vozuyel vael. um zazozon vowurol vozuyel vael vul.", "zual {P}. um {A} {P} vul.", "{A} {P} {Q} vael."), "zazozon vowurol."), ["no"]);
});

test("a chain relates each phrase to the first, and a list after a same-role word is its second part", () => {
  const before = "{A} abam {B} {P}.";
  assert.deepEqual(all(sentence("zazozon abam zalazun el zahelan vowurol.", "{A} el {B} {P}.", before), "zazozon vowurol.", "zalazun vowurol.", "zahelan vowurol."), [["no"], ["yes"], ["yes"]]);
  const acts = sentence("zazozon vowurol abam vozuyel el vezuvel.", "{A} {P} el {Q}.", "{A} {P} abam {Q}.");
  assert.deepEqual(all(acts, "zazozon vowurol.", "zazozon vozuyel.", "zazozon vezuvel."), [["no"], ["yes"], ["yes"]]);
  const either = sentence("zazozon abam zalazun zahelan zel vowurol.", "{A} {B} zel {P}.", before);
  assert.equal(either.builds.length, 1);
  assert.deepEqual(all(either, "zazozon vowurol.", "zalazun vowurol."), [["yes"], ["unknown"]]);
});

/** The one right answer to each of several questions, undefined where a sentence's truths give more than one. */
const only = (pair: PairSentence, ...asked: string[]): (Verdict | undefined)[] => all(pair, ...asked).map((verdicts) => (new Set(verdicts).size === 1 ? verdicts[0] : undefined));

test("each person of a list does each act, and whoever a closed list shuts out does none", () => {
  for (const [people, acts] of [["zal", "val"], ["zal", "vam"], ["zam", "val"]] as const) {
    const both = sentence(`zazozon zalazun ${people} vowurol vozuyel ${acts}.`, `{A} {B} ${people} {P}.`, `{A} {P} {Q} ${acts}.`);
    assert.deepEqual(only(both, "zazozon vowurol.", "zalazun vozuyel."), ["yes", "yes"]);
    assert.deepEqual(only(both, "zahelan vowurol.", "zazozon vezuvel."), [people === "zal" ? "no" : "unknown", acts === "val" ? "no" : "unknown"]);
  }
  assert.deepEqual(only(sentence("zazozon zal vowurol vozuyel val.", "{A} zal {P}.", "{A} {P} {Q} val."), "zalazun vowurol.", "zalazun vozuyel.", "zazozon vezuvel.", "zalazun vezuvel."), ["no", "no", "no", "unknown"]);
  // *Nobody just walks* says of no other act that someone does it.
  assert.deepEqual(only(sentence("zal vowurol val.", "zal {P}.", "{A} {P} val."), "zazozon vowurol.", "zazozon vozuyel."), ["no", "unknown"]);
});

test("*instead* replaces every item of an and-list, and a denial or *not yet* beside it is said of B alone", () => {
  const instead = "{A} el {B} {P}.";
  assert.deepEqual(only(sentence("zazozon zalazun zal el zahelan vowurol.", instead, "{A} {B} zal {P}."), "zazozon vowurol.", "zalazun vowurol.", "zahelan vowurol."), ["no", "no", "yes"]);
  for (const [word, says] of [["vul", "{A} {P} vul."], ["hal", "{A} {P} hal."], ["huvum", "{A} {P} huvum."]] as const) {
    assert.deepEqual(only(sentence(`zazozon el zalazun vowurol ${word}.`, instead, says), "zazozon vowurol.", "zalazun vowurol."), ["unknown", "no"], word);
  }
  assert.deepEqual(only(sentence("zazozon vowurol el vozuyel thelom.", "{A} {P} el {Q}.", "{A} {P} thelom."), "zazozon vowurol.", "zazozon vozuyel."), ["unknown", "no"]);
});

test("what a word says of the part a same-role word's two share, it says of each, and *never* is about the times", () => {
  const before = "{A} abam {B} {P}.";
  for (const [word, says] of [["vul", "{A} {P} vul."], ["huvum", "{A} {P} huvum."], ["hruwul", "{A} {P} hruwul."]] as const) {
    assert.deepEqual(only(sentence(`zazozon abam zalazun vowurol ${word}.`, before, says), "zazozon vowurol.", "zalazun vowurol.", "zahelan vowurol."), ["no", "no", "unknown"], word);
  }
  assert.deepEqual(only(sentence("zazozon alam zalazun vowurol vozuyel vul.", "{A} alam {B} {P}.", "{A} {P} {Q} vul."), "zazozon vowurol.", "zalazun vozuyel."), ["no", "no"]);
  assert.deepEqual(only(sentence("zazozon abam zalazun vowurol hal.", before, "{A} {P} hal."), "zazozon vowurol.", "zalazun vowurol."), ["unknown", "unknown"]);
  // *Not almost yet* says of neither that they almost walk, nor that they do not walk.
  assert.deepEqual(only(sentence("zazozon abam zalazun vowurol hruwul thelom.", "{A} abam {B} {P} thelom.", "{A} {P} hruwul."), "zazozon vowurol.", "zalazun vowurol."), ["unknown", "unknown"]);
  // Between two acts too, but a denial after the second closes a list of its own, which denies that act alone.
  const acts = "{A} {P} abam {Q}.";
  assert.deepEqual(only(sentence("zazozon vowurol abam vozuyel thelom.", acts, "{A} {P} thelom."), "zazozon vowurol.", "zazozon vozuyel."), ["no", "no"]);
  assert.deepEqual(only(sentence("zazozon vowurol abam vozuyel vul.", acts, "{A} {P} vul."), "zazozon vowurol.", "zazozon vozuyel."), ["yes", "no"]);
});

test("a denial of who acts, or in a later sentence or clause, is said of each of a same-role word's two, and one of the whole clause is not", () => {
  const before = "{A} abam {B} {P}.";
  const acts = "{A} {P} abam {Q}.";
  assert.deepEqual(only(sentence("zazozon zul vowurol abam vozuyel.", "{A} zul {P}.", acts), "zazozon vowurol.", "zazozon vozuyel."), ["no", "no"]);
  assert.deepEqual(only(sentence("zazozon zalazun zul vowurol abam vozuyel.", "{A} {B} zul {P}.", acts), "zazozon vozuyel.", "zalazun vowurol."), ["no", "no"]);
  const later = [
    ["zual vowurol. ul zazozon abam zalazun vowurol vul.", "zual {P}. ul {A} {P} vul."],
    ["zazozon abam zalazun vowurol vul. yaol.", "{A} {P} vul. yaol."],
    ["zazozon abam zalazun vowurol vul. xugohul zazozon abam zalazun vozuyel.", "{A} {P} vul. xugohul {A} {Q}."],
  ] as const;
  for (const [said, outer] of later) assert.deepEqual(only(sentence(said, outer, before), "zazozon vowurol.", "zalazun vowurol."), ["no", "no"], said);
  assert.deepEqual(only(sentence("zazozon vowurol xun zalazun abam zahelan vozuyel.", "{A} {P} xun {B} {Q}.", before), "zalazun vozuyel.", "zahelan vozuyel."), ["no", "no"]);
  // *Neither* and *I deny that* are about the whole clause: one of the two may walk.
  assert.deepEqual(only(sentence("zazozon vowurol xul zalazun abam zahelan vozuyel.", "{A} {P} xul {B} {Q}.", before), "zalazun vozuyel."), ["unknown"]);
  assert.deepEqual(only(sentence("yal zuwen vuorn zazozon abam zalazun vowurol.", "yal zuwen vuorn {A} {P}.", before), "zazozon vowurol."), ["unknown"]);
});

test("*not yet* keeps its reach beside a channel, a third person or a second act", () => {
  const [before, instead] = ["{A} abam {B} {P} thelom.", "{A} el {B} {P} thelom."];
  const people = ["zazozon vowurol.", "zalazun vowurol.", "zahelan vowurol."] as const;
  assert.deepEqual(only(sentence("zazozon abam zalazun vowurol thebam thelom.", before, "{A} {P} thebam."), ...people), ["no", "no", "unknown"]);
  assert.deepEqual(only(sentence("zazozon el zalazun vowurol thebam thelom.", instead, "{A} {P} thebam."), ...people), ["unknown", "no", "unknown"]);
  assert.deepEqual(only(sentence("zazozon abam zalazun abam zahelan vowurol thelom.", before, "{A} abam {B} {P}."), ...people), ["no", "no", "no"]);
  // *Instead* on either word of a chain leaves the first of the three open.
  for (const [said, outer, inner] of [
    ["zazozon el zalazun el zahelan vowurol thelom.", instead, "{A} el {B} {P}."],
    ["zazozon el zalazun alam zahelan vowurol thelom.", instead, "{A} alam {B} {P}."],
    ["zazozon abam zalazun el zahelan vowurol thelom.", instead, "{A} abam {B} {P}."],
    ["zazozon el zalazun abam zahelan vowurol thelom.", before, "{A} el {B} {P}."],
  ] as const) assert.deepEqual(only(sentence(said, outer, inner), ...people), ["unknown", "no", "no"], said);
  const acts = ["zazozon vowurol.", "zazozon vozuyel.", "zalazun vowurol.", "zalazun vozuyel."] as const;
  assert.deepEqual(only(sentence("zazozon abam zalazun vowurol abam vozuyel thelom.", before, "{A} {P} abam {Q}."), ...acts), ["no", "no", "no", "no"]);
  assert.deepEqual(only(sentence("zazozon el zalazun vowurol abam vozuyel thelom.", instead, "{A} {P} abam {Q}."), ...acts), ["unknown", "unknown", "no", "no"]);
  assert.deepEqual(only(sentence("zazozon el zalazun vowurol el vozuyel thelom.", instead, "{A} {P} el {Q}."), ...acts), ["unknown", "unknown", "unknown", "no"]);
});

test("a closed list shuts out the rest beside a channel and on the right of *instead*, and yourself in another's place claims what you state", () => {
  assert.deepEqual(only(sentence("zazozon zal vowurol thebam vozuyel vam.", "{A} zal {P} {Q} vam.", "{A} {P} thebam."), "zazozon vowurol.", "zalazun vowurol.", "zalazun vozuyel."), ["yes", "no", "no"]);
  assert.deepEqual(only(sentence("zazozon el zalazun zal vowurol.", "{A} el {B} {P}.", "{A} zal {P}."), "zazozon vowurol.", "zalazun vowurol.", "zahelan vowurol."), ["no", "yes", "no"]);
  assert.deepEqual(only(sentence("zazozon vowurol el vozuyel val.", "{A} {P} el {Q}.", "{A} {P} val."), "zazozon vozuyel.", "zazozon vezuvel."), ["yes", "no"]);
  const states = "{A} varn {B} {P}.";
  assert.deepEqual(only(sentence("zazozon zalazun zal el zuwen varn zahelan vowurol.", states, "{A} {B} zal el zuwen {P}."), "zahelan vowurol."), ["yes"]);
  assert.deepEqual(only(sentence("zazozon el zalazun varn zahelan vowurol.", states, "{A} el {B} {P}."), "zahelan vowurol."), ["unknown"]);
});

test("both ways of building a sentence give one answer, but where no page says what *instead* or a denial beside it is of", () => {
  const two = pairsOf(RULES, IN_ORDER).sentences.filter((pair) => pair.readings.length > 1 && pair.builds.every(({ how }) => how === "inside") && pairQuestions(pair).some((one) => one.right.length > 1));
  assert.deepEqual(two.map(({ said }) => said).sort(), [
    // *Instead* in the place of no *and* list: of the whole phrase, or of each it names.
    "zal el zazozon vowurol.",
    "zal zazozon zal el zuwen vowurol.",
    "zazozon zalazun zaem el zahelan vowurol.",
    "zazozon zalazun zaem zahelan zal el zuwen vowurol.",
    "zazozon zual el zalazun vowurol.",
    "zazozon zual zalazun zal el zuwen vowurol.",
    "zual el zazozon vowurol.",
    "zual zazozon zal el zuwen vowurol.",
    // A denial of who acts beside *instead* on the act.
    "zazozon zalazun zul vowurol el vozuyel.",
    "zazozon zul vowurol el vozuyel.",
  ].sort());
});

test("a rule of two words is the clause of its two phrases", () => {
  for (const [says, people, acts] of [
    ["{A} el {B} {P} thelom.", "{A} el {B} {P}.", "{A} {P} thelom."],
    ["{A} abam {B} {P} thelom.", "{A} abam {B} {P}.", "{A} {P} thelom."],
    ["{A} zal {P} {Q} vam.", "{A} zal {P}.", "{A} {P} {Q} vam."],
    ["{A} {B} zam {P} {Q} vam.", "{A} {B} zam {P}.", "{A} {P} {Q} vam."],
  ] as const) {
    const { rule } = RULES.find((one) => one.rule.says === says)!;
    const built = sentence(fillPattern(says, FIRST_SEATS), people, acts);
    for (const { asked, seats, right: answers } of pairQuestions(built)) assert.deepEqual(answers, [rightAnswer({ truth: rule.truth, seats: FIRST_SEATS }, { truth: { does: "P", who: "A" }, seats }).verdict], `${says} ? ${asked}`);
  }
});

test("each line of the reach table settles what a pair says", () => {
  const three = ["zazozon vowurol.", "zazozon vozuyel.", "zazozon vezuvel."] as const;
  const people = ["zazozon vowurol.", "zalazun vowurol.", "zahelan vowurol."] as const;
  type Case = readonly [said: string, outer: string, inner: string, asked: readonly string[], right: readonly Verdict[]];
  const cases: Case[] = [
    // A word about the clause covers a list, a denial and a chain (`LINES.clauseAdverb`, `LINES.every`).
    ["zazozon zul vowurol hual.", "{A} zul {P}.", "{A} {P} hual.", people.slice(0, 2), ["no", "unknown"]],
    ["zazozon zul vowurol hal.", "{A} zul {P}.", "{A} {P} hal.", people.slice(0, 2), ["yes", "unknown"]],
    ["zazozon zal vowurol hal.", "{A} zal {P}.", "{A} {P} hal.", people.slice(0, 2), ["unknown", "unknown"]],
    ["zazozon el zalazun vowurol haram.", "{A} el {B} {P}.", "{A} {P} haram.", people, ["no", "yes", "unknown"]],
    ["zual vowurol el vozuyel.", "zual {P}.", "{A} {P} el {Q}.", three, ["no", "yes", "unknown"]],
    ["zual ul zazozon zalazun zal vowurol.", "zual ul {A} {P}.", "{A} {B} zal {P}.", people, ["unknown", "unknown", "yes"]],
    // A remark stays outside what is claimed, and so over it (`LINES.remark`).
    ["zazozon vowurol uom thagom hal.", "{A} {P} hal.", "{A} {P} uom thagom.", three.slice(0, 2), ["no", "unknown"]],
    // After a list an adverb is SHARED: each act of the list has it, and the rest is as plain as before.
    ["zazozon vowurol vozuyel val hal.", "{A} {P} hal.", "{A} {P} {Q} val.", three, ["no", "no", "no"]],
    ["zazozon vowurol vul hual.", "{A} {P} hual.", "{A} {P} vul.", three.slice(0, 2), ["unknown", "unknown"]],
    // A list of acts is said of one subject, and nobody else does any of them (`LINES.list`).
    ["zazozon zal vowurol vozuyel vel.", "{A} zal {P}.", "{A} {P} {Q} vel.", ["zazozon vowurol.", "zalazun vowurol.", "zalazun vozuyel."], ["unknown", "no", "no"]],
    ["zal vowurol vozuyel vael.", "zal {P}.", "{A} {P} {Q} vael.", three, ["no", "no", "unknown"]],
    // *Instead* in a list, and a list of acts around it, are of B alone (`LINES.instead`).
    ["zazozon el zalazun vowurol vozuyel val.", "{A} el {B} {P}.", "{A} {P} {Q} val.", ["zazozon vozuyel.", "zazozon vezuvel.", "zalazun vozuyel.", "zalazun vezuvel."], ["no", "unknown", "yes", "no"]],
    ["zazozon zal vowurol el vozuyel.", "{A} zal {P}.", "{A} {P} el {Q}.", ["zazozon vowurol.", "zazozon vozuyel.", "zalazun vowurol.", "zalazun vozuyel."], ["no", "yes", "unknown", "no"]],
    ["zazozon zalazun zal el zuwen vowurol vul.", "{A} {B} zal el zuwen {P}.", "{A} {P} vul.", people, ["unknown", "unknown", "unknown"]],
    ["zazozon el zalazun zahelan zel vowurol.", "{A} el {B} {P}.", "{A} {B} zel {P}.", [...people, "zalon vowurol."], ["no", "unknown", "unknown", "no"]],
    // A clause of a sentence of several is read as it is alone.
    ["zazozon zal vowurol vul. xugohul zazozon zal vozuyel.", "{A} {P} vul. xugohul {A} {Q}.", "{A} zal {P}.", ["zazozon vowurol.", "zazozon vozuyel.", "zalazun vowurol.", "zalazun vozuyel."], ["no", "yes", "yes", "no"]],
  ];
  for (const [said, outer, inner, asked, verdicts] of cases) assert.deepEqual(only(sentence(said, outer, inner), ...asked), verdicts, said);
});

/** A stand-in solver that answers every question alike, but for those it is given. */
const says = (rest: Reply, but: Record<string, Reply> = {}): Ask => (_, asked) => Promise.resolve(but[asked] ?? rest);
const UNKNOWN: Reply = { verdict: "unknown", left: [] };

test("an answer no reading gives is a difference, one that some give is a question, and an unknown with a part left out a gap", async () => {
  const pair = sentence("zazozon zul vowurol el vozuyel.", "{A} zul {P}.", "{A} {P} el {Q}.");
  assert.deepEqual([...right(pair, "zazozon vozuyel.")].sort(), ["no", "unknown"]);
  const asked = (found: { asked: string }[]) => found.map((one) => one.asked);
  const plain = await checkPair(pair, says(UNKNOWN));
  assert.deepEqual([asked(plain.differences), asked(plain.questions)], [[], ["zazozon vozuyel."]]);
  const wrong = await checkPair(pair, says(UNKNOWN, { "zazozon vozuyel.": { verdict: "yes", left: [] } }));
  assert.deepEqual(asked(wrong.differences), ["zazozon vozuyel."]);
  assert.match(pairText(wrong.differences[0]!), /the solver: yes; the count: .*\n.*world of the statement: .*\n  rules: /);
  const gap = await checkPair(pair, says({ verdict: "unknown", left: ["joinSeries:and: noRow"] }, {}));
  assert.deepEqual([gap.differences, asked(gap.gaps).includes("zazozon vozuyel.")], [[], true]);
});

test("a statement no world makes true needs one question that shows the clash", async () => {
  const pair = sentence("zazozon vowurol hal. zazozon vowurol hual.", "{A} {P} hal.", "{A} {P} hual.");
  const clash: Reply = { verdict: "clash", left: [] };
  assert.deepEqual((await checkPair(pair, says(UNKNOWN, { "zazozon vowurol.": clash }))).differences, []);
  assert.equal((await checkPair(pair, says(UNKNOWN))).differences.length, 1);
  // The solver may report the clash and not show it in an answer, and may report one where there is none.
  const reported: Reply = { ...UNKNOWN, clash: true };
  assert.deepEqual((await checkPair(pair, says(reported))).differences, []);
  const open = sentence("zazozon vowurol. zazozon zalazun zam vowurol.", "{A} {P}.", "{A} {B} zam {P}.");
  assert.deepEqual((await checkPair(open, says({ verdict: "yes", left: [], clash: true }))).differences.map(({ reply }) => reply.verdict)[0], "clash");
});
