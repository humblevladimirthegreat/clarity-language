import assert from "node:assert/strict";
import { test } from "node:test";
import { quoteProblem } from "../lint/claim-sentences.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { kindsFor, matchesSlot, namedRoots, wordPool } from "./claim-words.js";
import { groupPhrases, sentenceProblems } from "./claim-checks.js";
import { claimReading } from "./claim-reading.js";
import { filled, parserOutcome, runProblem, textsOf, tryClaim, trySolved, type Answered, type ClaimRun, type SolvedClaim, type TriedClaim } from "./claims.js";
import { GRAMMAR_FILES } from "./index.js";
import type { Claim, WordSlot } from "./claim-types.js";
import { endingPattern, endsOn, onEnding, SENSE_FORM_ENDINGS } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { WORD_GROUPS } from "./word-groups.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const options = { tables, roots: namedRoots(GRAMMAR_FILES) };
const engine = { parse: parserOutcome(tables) };
const cite = (quote: string) => ({ anchor: "topic.md#topic", quote });
const run = (claim: TriedClaim) => tryClaim(claim, options, engine);

test("the claim types refuse what no claim can mean", () => {
  const good: Claim[] = [
    { cite: cite("A."), works: ab("zazozon … vowurol."), fill: [{ roles: ["adjective"], endings: ["concrete"] }, [{ kind: "hook" }, { roles: ["extraNoun"], bl: true }]] },
    { cite: cite("A."), refused: ab("zazozon vowurol. … zalazun vezuyol."), by: "choiceJoinOpens", fill: [{ set: "parser.JOIN_SERIES", roots: ["orExactlyOne"], roles: ["joiner"] }] },
    { cite: cite("A."), refused: ab("zazozon g~+m …."), by: "noWord", fill: [{ group: "verb" }] },
    { cite: cite("A."), refused: ab("zovemem …."), by: "notInDictionary", fill: [{ group: "verb" }] },
    { cite: cite("A."), given: ab("zazozon … vowurol."), follows: ab("zazozon vowurol."), fill: [{ roles: ["adjective"] }] },
    { cite: cite("A."), untestable: "The sentence is about what a listener feels." },
    { cite: cite("A."), given: ab("zazozon valom dorl …."), notFollows: ab("zazozon …."), answer: "unknown", yesFrom: ab("zazozon …."), fill: [{ group: "verb" }] },
    { cite: cite("A."), given: ab("zeyen vowurol."), notFollows: ab("… vowurol."), answer: "no", yesFrom: ab("… vowurol."), fill: [{ group: "name", as: "subject" }] },
  ];
  const bad: Claim[] = [
    // @ts-expect-error a fill is a slot, never a loose string
    { cite: cite("A."), works: ab("zazozon … vowurol."), fill: ["any hook"] },
    // @ts-expect-error a role is one of the jobs
    { cite: cite("A."), works: ab("zazozon … vowurol."), fill: [{ roles: ["adjectve"] }] },
    // @ts-expect-error a frame has a gap
    { cite: cite("A."), works: ab("zazozon vowurol."), fill: [{ roles: ["adjective"] }] },
    // @ts-expect-error the set has no such job
    { cite: cite("A."), works: ab("zazozon … vowurol."), fill: [{ set: "parser.JOIN_SERIES", roots: ["orExactlyTwo"] }] },
    // @ts-expect-error no such rejection id
    { cite: cite("A."), refused: ab("zazozon … vowurol."), by: "noSuchRejection", fill: [{ roles: ["adjective"] }] },
    // @ts-expect-error no such group
    { cite: cite("A."), works: ab("… vowurol."), fill: [{ group: "nouns", as: "subject" }] },
    // @ts-expect-error the group's words don't stand there
    { cite: cite("A."), works: ab("… vowurol."), fill: [{ group: "verb", as: "subject" }] },
    // @ts-expect-error a limit is a slot
    { cite: cite("A."), works: ab("… vowurol."), fill: [{ group: "noun", as: "subject", only: [{ said: ab("on `-n`", "-n"), endings: ["name"] }] }] },
    // @ts-expect-error what does not follow says which answer it means
    { cite: cite("A."), given: ab("zeyen …."), notFollows: ab("zazozon …."), yesFrom: ab("zazozon …."), fill: [{ group: "verb" }] },
    // @ts-expect-error and has a text it does follow from
    { cite: cite("A."), given: ab("zeyen …."), notFollows: ab("zazozon …."), answer: "unknown", fill: [{ group: "verb" }] },
    // @ts-expect-error the answer is one of the two that say it does not follow
    { cite: cite("A."), given: ab("zeyen …."), notFollows: ab("zazozon …."), answer: "beyond", yesFrom: ab("zazozon …."), fill: [{ group: "verb" }] },
    // @ts-expect-error what is said or what does not follow has a gap
    { cite: cite("A."), given: ab("zeyen vowurol."), notFollows: ab("zazozon vowurol."), answer: "unknown", yesFrom: ab("zazozon …."), fill: [{ group: "verb" }] },
    // @ts-expect-error a rule left out is a rejection id
    { cite: cite("A."), works: ab("… vowurol."), fill: [{ group: "noun", as: "subject" }], leftOut: ["noSuchRule"] },
    // @ts-expect-error and never the fault of a word
    { cite: cite("A."), works: ab("… vowurol."), fill: [{ group: "noun", as: "subject" }], leftOut: ["noWord"] },
  ];
  assert.equal(good.length + bad.length, 22);
});

/** Nouns on `-l` and `-n`, the sentence quoted for the limit. */
const nouns = (as: "subject" | "object" | "hosted" | "bare"): TriedClaim["fill"] => [{ group: "noun", as }];

test("a claim holds, or names the words that break it, by what refuses them", () => {
  const topic: TriedClaim = { cite: cite("A linker takes the same adjectives as any noun."), worksIn: ab("zodozel … vezuvel."), soWorksIn: ab("zazozon vowurol. xahom … zalazun vezuvel."), fill: [{ group: "adjective", as: "adjective" }] };
  const adjectives = run(topic);
  assert.ok(adjectives.broken.length > 0);
  assert.match(runProblem(topic, adjectives)!, ab(/break it: \d+ by predicateBeforeNoun, as `zazozon vowurol\. xahom g\S+ zalazun vezuvel\.` \(g/));
  const joins: TriedClaim = { cite: cite(ab("The joins `xel`, `xem`, `xer` and `xen` can't start a sentence.")), refused: ab("zazozon vowurol. … zalazun vezuyol."), by: "choiceJoinOpens", fill: [{ group: "joinWord", as: "joiner", only: [{ root: "orExactlyOne", endings: ["concrete", "abstract", "named", "resume"], plural: false }] }] };
  const refused = run(joins);
  assert.equal(refused.tried, 4);
  assert.deepEqual([refused.broken, sentenceProblems([joins], options)], [[], []]);
  // The page's advice for the same words: one sentence with the join in it, which one of them does not take.
  const advice = run({ cite: joins.cite, works: ab("zazozon vowurol … zalazun vezuyol."), fill: joins.fill });
  assert.deepEqual(advice.broken.map((b) => b.text), [ab("zazozon vowurol xer zalazun vezuyol.")]);
});

test("a rule the claim lists leaves its words out, another breaks the claim, and one that refuses no word fails", () => {
  const claim = (leftOut?: TriedClaim["leftOut"]): TriedClaim => ({ cite: cite("Any other content word under `/x/` is a topic word."), works: ab("x… zalazun vezuyol."), fill: [{ group: "contentWord", as: "bare", only: [{ said: "other", plural: false }] }], ...(leftOut ? { leftOut } : {}) });
  const holds = run(claim(["linkerNoSentence", "topicOfTopic", "labelReachSlot"]));
  assert.equal(runProblem(claim(["linkerNoSentence", "topicOfTopic", "labelReachSlot"]), holds), undefined);
  assert.deepEqual(holds.leftOut["linkerNoSentence"], { count: 2, words: [ab("ahol"), ab("ahom")] });
  assert.ok(holds.leftOut["topicOfTopic"]!.words.includes(ab("aler")) && holds.tried > 50);
  assert.match(runProblem(claim(["linkerNoSentence", "labelReachSlot"]), run(claim(["linkerNoSentence", "labelReachSlot"])))!, ab(/by topicOfTopic, as `xaler zalazun vezuyol\.`/));
  const idle = claim(["linkerNoSentence", "topicOfTopic", "labelReachSlot", "predicateBeforeNoun"]);
  assert.match(runProblem(idle, run(idle))!, /`leftOut` lists predicateBeforeNoun, which leaves no word out/);
});

/** What is wrong with a claim that one word of `refused` is at fault. */
const faultProblem = (refused: `${string}…${string}`, rest: Partial<Extract<TriedClaim, { refused: string }>> = {}): string => {
  const claim: TriedClaim = { cite: cite("A."), refused, by: "noWord", fill: [{ group: "verb" }], ...rest };
  return runProblem(claim, run(claim)) ?? "";
};

test("a claim that a word is none holds on the fault of one word of the frame, the same with every fill", () => {
  assert.equal(faultProblem(ab("zazozon g~+m ….")), "");
  // The gap may stand in that word, and a written span beside it is a word.
  assert.equal(faultProblem(ab("zl… d@[onuren] vowurol.", "onuren", "vowurol"), { fill: [{ group: "contentWord", as: "bare" }] }), "");
  // Any other word that is none breaks it, in the frame or in a cite of it.
  assert.match(faultProblem("zlodozel g~+m …."), /by the fault of zlodozel and g~\+m, not of one word/);
  assert.match(faultProblem(ab("zazozon g~+m dovomel ….")), ab(/by the fault of g~\+m and dovomel, not of one word/, "dovomel"));
  assert.match(faultProblem(ab("zahelan d[onuren zlodo] ….")), /by citeNotAgeben/);
  // Two fills with the fault in different words of the gap.
  const [end, front]: [WordSlot, WordSlot] = [{ roles: ["subject"], root: "azozo", endings: ["named"], plural: false }, { roles: ["verb"], root: "owuro", endings: ["concrete"], plural: false }];
  assert.match(faultProblem("…b.", { fill: [[end, front], front] }), /by the fault of …b, and of …b with other words/);
});

test("a claim that a word is none fails on a text that parses, and on one refused by a rejection id or with no word at fault", () => {
  assert.match(faultProblem(ab("zazozon ….")), /by accepted/);
  const joins = { fill: [{ group: "joinWord", as: "joiner", only: [{ root: "orExactlyOne", endings: ["concrete"], plural: false }] }] } satisfies Partial<TriedClaim>;
  assert.match(faultProblem(ab("zazozon vowurol. … zalazun vezuyol."), joins), /1 of 1 tried break it: 1 by choiceJoinOpens/);
  assert.match(faultProblem(ab("zazozon al xahom ….")), /by no rejection id/);
  // A rejection id is no name for a word that is none.
  assert.match(faultProblem(ab("zazozon g~+m …."), { by: "choiceJoinOpens" }), /by no rejection id/);
});

test("a claim that a word is none leaves out what a rule it lists refuses", () => {
  // `-rl` on a channel is refused by its id, and an `l` after any other ending gives no word.
  const fill: TriedClaim["fill"] = [{ group: "heldChannel", as: "stance" }];
  assert.match(faultProblem(ab("zahelan …l vowurol."), { fill }), /by pinnedEnding/);
  assert.equal(faultProblem(ab("zahelan …l vowurol."), { fill, leftOut: ["pinnedEnding"] }), "");
  assert.match(faultProblem(ab("zahelan g~+m …."), { leftOut: ["pinnedEnding"] }), /`leftOut` lists pinnedEnding, which leaves no word out/);
});

test("a claim that the dictionary lacks a word is told apart from one that the word is none", () => {
  assert.equal(faultProblem(ab("zovemem …."), { by: "notInDictionary" }), "");
  assert.match(faultProblem(ab("zovemem ….")), /by a word the dictionary lacks/);
  assert.match(faultProblem(ab("zazozon g~+m …."), { by: "notInDictionary" }), /by g~\+m, which is no word/);
  assert.match(faultProblem(ab("zovemem dovomel …."), { by: "notInDictionary" }), /by a word the dictionary lacks/);
  assert.match(faultProblem(ab("zovemel …."), { by: "notInDictionary" }), /by accepted/);
});

test("the first of two frames leaves a word out by a rule listed for it alone", () => {
  const claim = (rules: Partial<Extract<TriedClaim, { worksIn: string }>>): TriedClaim => ({ cite: cite("It takes any adverb."), worksIn: ab("zazozon … hal vowurol."), soWorksIn: ab("zazozon vowurol … hal."), fill: [{ group: "wWord" }, { group: "adverb" }], ...rules });
  const problem = (rules: Parameters<typeof claim>[0]) => runProblem(claim(rules), run(claim(rules))) ?? "";
  const first = run(claim({})).broken.filter((b) => b.why.endsWith(", by the first frame")).map((b) => b.why.split(",")[0]!);
  assert.ok(first.length > 0);
  const rules = [...new Set(first)] as NonNullable<TriedClaim["leftOut"]>;
  assert.equal(problem({ firstLeavesOut: rules }), "");
  assert.match(problem({ leftOut: rules }), /`leftOut` lists/);
  assert.match(problem({ firstLeavesOut: rules.slice(1) }), new RegExp(`by ${rules[0]}, by the first frame`));
  assert.match(problem({ firstLeavesOut: [...rules, "choiceJoinOpens"] }), /`firstLeavesOut` lists choiceJoinOpens/);
});

test("a claim that a sentence does not follow holds on the one answer it means, with a yes from the text that guards it", () => {
  type NotFollows = Extract<TriedClaim, { notFollows: string }>;
  const claim = (rest: Partial<NotFollows> = {}): NotFollows => ({ cite: cite("A."), given: ab("zazozon … vowurol."), notFollows: ab("zalazun vowurol."), answer: "unknown", yesFrom: ab("zalazun … vowurol."), fill: [{ roles: ["adjective"], roots: ["elaze"], endings: ["abstract"], plural: false, notGl: true }], ...rest }) as NotFollows;
  const [given, guard] = [ab("zazozon gelazem vowurol."), ab("zalazun gelazem vowurol.")];
  /** What is wrong with a claim whose solver gives `said` after what is said, and `guarded` after the guard. */
  const problem = (said: string | Answered, guarded: string | Answered = "yes", rest: Partial<NotFollows> = {}): string | undefined => {
    const asked: string[] = [];
    const own = claim(rest);
    const answered = (answer: string | Answered): Answered => (typeof answer === "string" ? { verdict: answer, left: [] } : answer);
    const ran = tryClaim(own, options, { ...engine, solve: (text, sentence) => (asked.push(text, sentence), answered(text === given ? said : guarded)) });
    assert.deepEqual(asked, [given, ab("zalazun vowurol."), guard, ab("zalazun vowurol.")]);
    return runProblem(own, ran);
  };
  assert.equal(problem("unknown"), undefined);
  assert.equal(problem("no", "yes", { answer: "no" }), undefined);
  // Yes, both, the other of the two answers, beyond and a refusal each break it, whichever it means.
  for (const answer of ["unknown", "no"] as const)
    for (const said of ["yes", "both", answer === "no" ? "unknown" : "no", "beyond", "refused"])
      assert.match(problem(said, "yes", { answer }) ?? "", new RegExp(`1 of 1 tried break it: 1 by the solver says ${said}, not ${answer}, as \`${given}\``));
  // So does anything but a yes from the guard, which is then the text shown.
  for (const guarded of ["no", "both", "unknown", "beyond", "refused"]) assert.match(problem("unknown", guarded) ?? "", new RegExp(`the solver says ${guarded} where \`yesFrom\` must give yes, as \`${guard}\``));
  // An unknown from only part of what was said shows nothing, and neither does a text that is no sentence.
  assert.match(problem({ verdict: "unknown", left: ["token.force"] }) ?? "", /says unknown, and left out token\.force/);
  assert.match(problem({ ok: false, why: "finalPeriod" }) ?? "", /1 by finalPeriod/);
  assert.match(problem("unknown", { ok: false, why: "finalPeriod" }) ?? "", /finalPeriod where `yesFrom` must give yes/);
  // A reason leaves out a word the solver can't answer, and never one it answers against the sentence.
  const excused: Partial<NotFollows> = { unanswered: [{ root: "elaze", why: "no row" }] };
  assert.match(problem("beyond", "yes", excused) ?? "", /finds no word to try/);
  assert.match(problem("unknown", "beyond", excused) ?? "", /finds no word to try/);
  for (const said of ["yes", "both", "no"]) assert.match(problem(said, "yes", excused) ?? "", /`unanswered` says "no row", which leaves no word out/);
});

test("a claim's texts are each parsed, the guard too, and a gap that stands twice takes one word", () => {
  const claim: TriedClaim = { cite: cite("A."), given: ab("zazozon … vowurol."), notFollows: ab("zazozon vowurol."), answer: "unknown", yesFrom: ab("zazozon vowurol … zalen."), fill: [{ group: "adverb", only: [{ roots: ["aduro"], endings: ["abstract"], plural: false }] }] };
  assert.match(runProblem(claim, run(claim))!, ab(/as `zazozon vowurol hadurom zalen\. zazozon vowurol\.`/));
  assert.equal(filled(ab("zazozon …. zalazun …."), ab("vowurol")), ab("zazozon vowurol. zalazun vowurol."));
});

test("a gap that names an ending puts the fill's word on it, so a claim can say that a root on one ending means it on another", () => {
  assert.equal(filled(ab("… vowurol. …-resume vehohel."), ab("zowal")), ab("zowal vowurol. zowar vehohel."));
  assert.equal(filled(ab("z… vowurol. d…-nameInstance.", "vowurol"), ab("azozonx")), ab("zazozonx vowurol. dazozolnx."));
  assert.throws(() => filled(ab("…-rest vehohel."), ab("zowal")), /…-rest names no ending by its job \(/);
  assert.throws(() => filled(ab("…-resume vehohel."), ab("om blazozon")), ab(/puts an ending on one word, and the gap holds "om blazozon"/, "om blazozon"));
  // Every closed root in both places: the solver is asked of each word and its resume.
  const claim = (given: `${string}…${string}`): SolvedClaim => ({ cite: cite(ab("Every closed root resumes on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, as `zowar` does.")), given, follows: ab("… vehohel."), fill: [{ group: "closedRoot", as: "subject" }], unanswered: [{ endings: ["resume"], why: "no earlier word" }] });
  const resumes = (text: string, sentence: string): Answered => ({ verdict: text.split(" ")[2] === sentence.split(" ")[0]!.replace(new RegExp(`${endingPattern([ENDING.concrete, ENDING.abstract, ENDING.named, ENDING.nameInstance])}(?=x?$)`), onEnding("", ENDING.resume)) ? "yes" : "unknown", left: [] });
  const held: SolvedClaim = { ...claim(ab("… vowurol. …-resume vehohel.")), leftOut: ["topicOfTopic"] };
  const ran = tryClaim(held, options, { ...engine, solve: resumes });
  assert.equal(runProblem(held, ran), undefined);
  assert.ok(ran.tried > 3 * WORD_GROUPS.closedRoot.pick.roots.length);
  assert.match(claimReading(held, ran), ab(/Whoever says `… vowurol\. …-r vehohel\.` says that `… vehohel\.`, .*, where `…-r` is the same word on `-r`\. /, "-r"));
  // One that puts the root on an ending the sentence does not mean fails.
  const wrong = claim(ab("… vowurol. …-named vehohel."));
  assert.match(runProblem(wrong, tryClaim(wrong, options, { ...engine, solve: resumes }))!, ab(/by the solver says unknown, as `zowal vowurol\. zowan vehohel\.`/));
  // A form the sentence names may be a word on the other ending, and the ending by itself.
  assert.deepEqual(sentenceProblems([held], options), []);
  assert.match(sentenceProblems([{ ...held, follows: ab("… vowurol."), given: ab("… vowurol. … vehohel."), fill: [{ group: "closedRoot", as: "subject", only: [{ said: "root", endings: ["concrete"] }] }] }], options)[0]!, ab(/names `-r`, `zowar`/, "-r"));
});

test("a claim can limit the say words to a label reach, and fails on a reach its sentence does not mean", () => {
  const claim = (reach: NonNullable<WordSlot["reach"]>): TriedClaim => ({ cite: cite("Only `v` and pair reach `e` take a `bl-` word."), refused: ab("zazozon dalazun bahelan vezuyol … blodozel."), by: "sayHost", fill: [{ group: "sayWord", only: [{ said: "Only `v`", part: ["subject", "object", "extraNoun"] }, { said: "reach", reach }] }] });
  const held = claim(["open", "back", "close"]);
  const ran = run(held);
  // Three reaches, three parts, four answers and three endings.
  assert.deepEqual([ran.tried, runProblem(held, ran)], [108, undefined]);
  const wrong = claim(["open", "front"]);
  assert.match(runProblem(wrong, run(wrong))!, ab(/^36 of 72 tried break it: 36 by accepted, as `zazozon dalazun bahelan vezuyol hwe/, "zazozon dalazun bahelan vezuyol"));
});

test("a claim fails when its fill finds no word to try", () => {
  const none: TriedClaim = { cite: cite("A."), works: ab("zazozon … vowurol."), fill: [{ kind: "hook", roles: ["adjective"] }] };
  assert.match(runProblem(none, run(none))!, /tries nothing/);
  const refusedFirst: TriedClaim = { cite: cite("A."), worksIn: ab("zazozon vowurol. … zalazun vezuyol."), soWorksIn: ab("zazozon … vowurol."), fill: [{ set: "parser.JOIN_SERIES", root: "orExactlyOne", roles: ["joiner"], endings: ["concrete"], plural: false }], firstLeavesOut: ["choiceJoinOpens"] };
  assert.match(runProblem(refusedFirst, run(refusedFirst))!, /tries nothing/);
});

test("a pending claim fails once it holds", () => {
  const claim: TriedClaim = { cite: cite("A."), works: ab("zazozon … vowurol."), fill: [{ group: "adverb" }], pending: "the user's" };
  const ran: ClaimRun = { tried: 3, words: [], broken: [{ fill: "a", text: "b", why: "c" }], empty: [], leftOut: {}, first: {}, unanswered: {} };
  assert.equal(runProblem(claim, ran), undefined);
  assert.match(runProblem(claim, { ...ran, broken: [] })!, /take its `pending` off/);
});

test("a claim's questions are asked several at once, each once, and one that throws stops the claim", async () => {
  const claim: SolvedClaim = { cite: cite("Any noun."), given: ab("… vowurol."), follows: ab("… vowurol."), fill: nouns("subject") };
  let [open, most] = [0, 0];
  const asked: string[] = [];
  const parse = () => ({ ok: true }) as const;
  const solve = async (given: string, sentence: string) => {
    const fifth = asked.push(given) === 5;
    assert.equal(sentence, given);
    most = Math.max(most, ++open);
    await new Promise((resolve) => setTimeout(resolve, asked.length % 3));
    open--;
    return { verdict: fifth ? "unknown" : "yes", left: [] } as const;
  };
  const ran = await trySolved(claim, options, parse, solve);
  assert.ok(ran.tried > 20);
  assert.deepEqual([asked.length, new Set(asked).size, ran.broken.map(({ text }) => text)], [ran.tried, ran.tried, [asked[4]]]);
  assert.ok(most > 1 && most <= 8, `${most} at once`);
  await assert.rejects(trySolved(claim, options, parse, async () => { throw new Error("no solver"); }), /no solver/);
});

test("a sentence's forms are tried or in a frame, and what it says of a group has a fill of that group", () => {
  const one = (quote: string, fill: TriedClaim["fill"]): string[] => sentenceProblems([{ cite: cite(quote), works: ab("zazozon … vowurol."), fill }], options);
  const hook: TriedClaim["fill"] = [{ group: "hook" }];
  assert.deepEqual(one(ab("`zazozon` takes `al` and `el`."), hook), []);
  assert.match(one(ab("`zalazun` takes `al`."), hook)[0]!, ab(/names `zalazun`/));
  assert.deepEqual(one(ab("`A al B` is a pattern."), hook), []);
  // The end of a word after a `…` is one or more of its last parts, never letters of its root.
  assert.deepEqual(one(ab("`…n` goes there."), hook), []);
  for (const end of [ab("thom"), ab("zon"), "zozo"]) assert.match(one(`\`…${end}\` goes there.`, hook)[0]!, new RegExp(`names \`…${end}\``));
  assert.deepEqual(one("It takes any noun.", nouns("hosted")), []);
  assert.match(one("It takes *any other* noun.", hook)[0]!, /says "any other noun", and no fill of its claims is of the group noun/);
  assert.match(one("It takes every blue word.", hook)[0]!, /says "every blue word\.", which names no group/);
  assert.deepEqual(one("It takes a hook at any time.", hook), []);
  assert.match(one("It takes the same adjectives as a noun.", [{ roles: ["adjective"], root: "azozo", endings: ["concrete"], plural: false, notGl: true }])[0]!, /^says "the same adjectives as", which speaks of a whole group, .*: give one claim a group's fill, or reword the sentence$/);
  // The words quoted end at the first *as*.
  assert.match(one("It takes the same endings as a noun, such as these.", [{ root: "azozo" }]).join("\n"), /^says "the same endings as", /m);
  assert.deepEqual(one("It takes the same adjectives as a noun.", [{ group: "adjective", as: "adjective" }]), []);
  // A written number is the number of the spoken word tried, and `K` any exponent.
  const zero: TriedClaim["fill"] = [{ roles: ["adverb"], family: ["number"], body: { markers: ["ru"], digits: { min: 0 } } }];
  assert.deepEqual(one(ab("`-0e` and `±0eK` go there."), zero).filter((problem) => problem.startsWith("names")), []);
  assert.match(one(ab("`+0e` goes there."), zero)[0]!, ab(/names `\+0e`/));
  // A number named with its role letter is held by a number in that role alone, spoken or written.
  const framed = (quote: string, works: `${string}…${string}`): string[] => sentenceProblems([{ cite: cite(quote), works, fill: [{ group: "name", as: "subject" }] }], options);
  for (const [form, held, other] of [["w#N", ab("… zol wrodol gelazem."), ab("… zol gelazem g#2.")], ["th_N", ab("… vowurol th_3."), ab("… vowurol v_3.")], ["th#N", ab("… throdol vowurol."), ab("… vrodol vowurol.")]] as const) {
    assert.deepEqual(framed(`\`${form}\` goes there.`, held), []);
    assert.match(framed(`\`${form}\` goes there.`, other)[0]!, new RegExp(`names \`${form}\``));
  }
  // `xROOT` stands for any root after a number body, and a spoken body is named by its members, one after the other.
  for (const [form, held, others, tag] of [
    ["+exROOT", ab("zrawaxolamal"), [ab("zragexezuyol"), ab("zrabawaxazulam"), ab("zruwaxazulam"), ab("zrawamxazulam"), ab("zrawal")], ""],
    ["_xROOT", ab("zrexubewal"), [ab("zrebaxubewal"), ab("zruexubewal"), ab("zraxehahal")], ""],
    ["rawa", ab("zrawaxazulam"), [ab("zrabawaxazulam"), ab("zruwaxazulam")], "{data-form=form.numberMarker.plus+form.numberWord.exponentUp}"],
  ] as const) {
    assert.deepEqual(framed(`\`${form}\`${tag} goes there.`, ab(`… ${held} vowurol.`)), []);
    for (const other of others) assert.ok(framed(`\`${form}\`${tag} goes there.`, ab(`… ${other} vowurol.`))[0]?.startsWith(`names \`${form}\``), `${other} holds ${form}`);
  }
  // `bl` and `gl` are parts of a word, as `th` is.
  for (const [form, held, role] of [["bl", ab("… hewem bl@<Ann> vezuvel."), "extraNoun"], ["gl", ab("… glodozel vowurol."), "adjective"]] as const) {
    const quote = `\`${form}\`{data-form=form.roleLetter.${role}+form.wordMark.hosted} goes there.`;
    assert.deepEqual(framed(quote, held), []);
    assert.match(framed(quote, ab("… vowurol."))[0]!, new RegExp(`names \`${form}\``));
  }
});

test("the phrases of a sentence that speak of a group are read with their groups", () => {
  const groups = (sentence: string) => groupPhrases(sentence).map((p) => p.groups.join("|") || `? ${p.text}`);
  assert.deepEqual(groups("Like any [noun](/clause), it takes all the other nouns, and every `/ɡ/` one."), ["noun", "noun", "? every `/g/` one."]);
  assert.deepEqual(groups("It no longer goes there at *any time*."), []);
  assert.deepEqual(groups("Any nouns-only list."), ["? Any nouns-only list."]);
  assert.deepEqual(groups("It goes on a yes/no question, which leaves a yes-or-no open."), []);
  // A noun that names no group names none after any of the words, and gives way to a longer phrase of a group.
  assert.deepEqual(groups("Each other reading, and no readings of every other clause."), []);
  assert.deepEqual(groups("No relation goes there, and no relation root does."), ["relationRoot"]);
  // A quoted *no* speaks of no group; one that is only stressed does.
  assert.deepEqual(groups("A *no* corrects it (*Is it cold? No, at night.*), and *no* hook does."), ["hook"]);
});

test("a limit is in the sentence, and leaves a word out", () => {
  const limited = (quote: string, only: Extract<TriedClaim["fill"][number], { group: "noun" }>["only"]): string[] =>
    sentenceProblems([{ cite: cite(quote), works: ab("… vowurol."), fill: [{ group: "noun", as: "subject", only: only! }] }], options);
  const named = { said: ab("on `-n`", "-n"), endings: ["named"] } as const;
  assert.deepEqual(limited(ab("Any noun on `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} goes first."), [{ ...named, endings: ["named"] }]), []);
  assert.match(limited("Any noun goes first.", [{ ...named, endings: ["named"] }])[0]!, ab(/the sentence does not say "on `-n`"/, "-n"));
  assert.match(limited("Any noun goes first.", [{ endings: ["named"] }])[0]!, /neither quotes the words that say so nor leaves only forms the sentence names/);
  assert.match(limited(ab("Any noun on `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} goes first."), [{ said: "goes first", notEndings: ["resume"] }])[0]!, /which leaves no word out/);
  // Forms the sentence names need no quote.
  assert.deepEqual(limited(ab("`zodozel` goes first."), [{ roots: ["odoze"], endings: ["concrete"], plural: false }]), []);
  // A slot stands for one word of the frame, never a group with no name.
  assert.match(sentenceProblems([{ cite: cite("Any noun goes first."), works: ab("… om blazozon vowurol."), fill: [...nouns("subject"), { roles: ["subject"], endings: ["named"] }] }], options)[0]!, /words: a slot stands for one word, so name a group/);
});

test("a claim quotes whole sentences of its section", () => {
  const page = (sentence: string) => `# Topic\n\n## Topic word\n<a id="topic"></a>\n\nOne thing first. ${sentence} And one after.\n`;
  const problem = (quote: string, sentence = "A topic word takes a hook.") => quoteProblem(cite(quote), () => page(sentence));
  assert.equal(problem("A topic word takes a hook."), undefined);
  assert.equal(problem("A topic word takes a hook. And one after."), undefined);
  assert.match(problem("A topic word takes a")!, /whole sentences/);
  assert.match(problem("A topic word takes a hook.", "A topic word takes a hook, unless it is a name.")!, /whole sentences/);
});

test("the words tried are those the sentence speaks of", () => {
  const texts = (slot: WordSlot, claimRoots = new Set<string>()) => new Set([...kindsFor(slot, { ...options, claimRoots }).values()].flat().map((w) => w.text));
  // A root the slot names is tried, whether or not it is one of the dictionary's first.
  const named: TriedClaim = { cite: cite("A."), works: ab("zazozon …."), fill: [{ roles: ["adjective"], roots: ["evemu", "ehamu"], endings: ["concrete"], plural: false, notGl: true }] };
  assert.equal(run(named).tried, 2);
  // A role pointer stands for someone an earlier sentence names, so only a slot that names its vowel picks one.
  assert.ok(texts({ roles: ["subject"], family: ["x"], pointerVowel: ["front"] }).has(ab("zwuzer")));
  assert.ok(![...texts({ roles: ["subject"], family: ["x"], reading: ["ordinary"] })].some((text) => new RegExp(`^zwu[zdb][aeou]${endingPattern(SENSE_FORM_ENDINGS)}x?$`).test(text)));
  // A word with no role letter, by an empty list of roles.
  const citations = texts({ roles: [], family: ["content"] });
  assert.ok(citations.has("ageben") && ![...citations].some((text) => text.startsWith("z")));
  // A retired root in its old role is no word; a hooked join is tried only where the slot asks for one.
  assert.ok(!texts({ roles: ["adverb"], family: ["content"] }).has(ab("helom")));
  const joins: WordSlot = { set: "parser.JOIN_SERIES", root: "and", roles: ["subject"], endings: ["resume"], plural: false };
  assert.deepEqual([...texts(joins)], [ab("zar")]);
  assert.ok(texts({ ...joins, vowels: ["open"] }).has(ab("zaxar")));
  // A slot's `root` is the only root of its word, so `ownWords` spells it with an ending alone; the pool holds the name root in every shape.
  const pool = wordPool(options, ["subject"]).filter(({ text }) => text.includes("azozo"));
  const alone = pool.filter(({ word }) => matchesSlot({ root: "azozo" }, word, tables));
  assert.ok(alone.length > 0 && pool.some(({ text }) => text.includes("azozox")));
  assert.deepEqual(alone.filter(({ text }) => !/^zazozo[a-z]{1,3}$/.test(text)), []);
  // A numeric prefix is tried on a common root when the pick names none, and on the root it names alone; no other pick finds one there.
  const pick = (only?: WordSlot) => [...kindsFor({ group: "prefixedWord", as: "subject", ...(only && { only: [only] }) }, options).values()].flat().map((w) => w.text);
  const common = [...tables.published.keys()][0]!;
  assert.ok(pick().includes(`zragex${onEnding(common, ENDING.concrete)}`) && pick().every((text) => text.includes(`x${common}`)));
  assert.ok(pick({ body: { markers: ["ro"] } }).length > 0 && pick({ body: { markers: ["ro"] } }).every((text) => /^zro/.test(text)));
  assert.ok(pick({ rightRoots: ["ezuyo"] }).includes(ab("zragexezuyol")) && !pick({ rightRoots: ["ezuyo"] }).some((text) => text.includes(`x${common}`)));
  assert.ok(!wordPool(options, ["subject"]).some(({ text }) => text === `zragex${onEnding(common, ENDING.concrete)}`));
  // Two joined names take `-ln` too, where a name may (proper-names.md#name-instance--ln), and are then no compound.
  const calls = (as: "subject" | "bare", group: "nameInstance" | "compound") => [...kindsFor({ group, as }, options).values()].flat().map((w) => w.text).filter((text) => text.includes("x") && endsOn(text, [ENDING.nameInstance]));
  assert.ok(calls("subject", "nameInstance").includes(ab("zazozoxazozoln")) && calls("bare", "nameInstance").includes(ab("azozoxazozoln")));
  assert.deepEqual(calls("subject", "compound"), []);
  assert.ok(![...texts({ roles: ["verb"], family: ["x"] })].some((text) => endsOn(text, [ENDING.nameInstance])));
  // A field no site reads on a word is refused, not passed over.
  assert.throws(() => texts({ kind: "act" }), /reads only the hook, stand-in and linker kinds/);
});

test("the group of country roots holds each root of the dictionary that a flag seeds, but the two unions'", () => {
  // Two letters of a country code, or the black flag with a tag for England, Scotland or Wales.
  const flag = /^(?:\p{Regional_Indicator}{2}|\u{1F3F4}[\u{E0061}-\u{E007A}]+\u{E007F})$/u;
  const flagged = [...tables.published.values()].filter(({ emoji, kind }) => kind === "named" && flag.test(emoji)).map(({ root }) => root);
  const unions = ["uyuwene", "uyurabeyanyunyana"];
  assert.deepEqual([...WORD_GROUPS.countryRoot.pick.roots, ...unions].sort(), flagged.sort());
});

test("an `unanswered` slot of a claim that says what follows excuses a *no* only where it names it as the answer", () => {
  const problem = (verdict: string, says?: "no"): string | undefined => {
    const claim = { cite: cite("A."), given: ab("zazozon … vowurol."), follows: ab("zazozon vowurol."), fill: [{ group: "fixedStance" }], leftOut: ["missingLandmark", "asOfIntroduceBound", "asOfResumeUnbound"], unanswered: [{ overlayKind: ["plan"], why: "none of the sentence's", ...(says && { says }) }] } as unknown as TriedClaim;
    return runProblem(claim, tryClaim(claim, options, { ...engine, solve: (text) => ({ verdict: text.startsWith(ab("zazozon thago", "zazozon")) ? verdict : "yes", left: [] }) }));
  };
  assert.equal(problem("unknown"), undefined);
  assert.equal(problem("no", "no"), undefined);
  for (const [said, says] of [["no"], ["unknown", "no"]] as const) assert.match(problem(said, says) ?? "", /which leaves no word out/);
});

test("a claim is sent with its texts alone, and with how its words read only where an `unanswered` slot asks", () => {
  const options = { tables: loadDefaultTables(), roots: namedRoots(GRAMMAR_FILES) };
  const own = { cite: { anchor: "topic.md#topic", quote: "A." }, given: ab("zazozon … vowurol."), follows: ab("zazozon vowurol."), fill: [{ group: "occasion", as: "adverb" }] } as unknown as SolvedClaim;
  const bare = textsOf(own, options).flat();
  assert.ok(bare.length > 0);
  for (const tried of bare) assert.deepEqual(Object.keys(tried), ["text"]);
  const asks = textsOf({ ...own, unanswered: [{ root: "elaze", why: "no row" }] }, options).flat();
  assert.deepEqual(asks.map(({ text }) => text), bare.map(({ text }) => text));
  for (const { text, words } of asks) assert.equal(words?.map(({ raw }) => raw).join(" "), text);
});

test("a sentence's part with no form tag fails, and a role letter is not found inside a root", () => {
  const says = (quote: string, works: `${string}…${string}`): string[] => sentenceProblems([{ cite: cite(quote), works, fill: [{ group: "verb" }] }], options);
  assert.match(says("A word on `h` says how.", ab("zahelan …."))[0]!, /names `h` with no form tag.*--tag-claims/);
  const tagged = "A word on `h`{data-form=form.roleLetter.adverb} says how.";
  assert.match(says(tagged, ab("zahelan …."))[0]!, /names `h`, which no frame holds and no word tried is/);
  assert.deepEqual(says(tagged, ab("zahelan … hual.")), []);
});
