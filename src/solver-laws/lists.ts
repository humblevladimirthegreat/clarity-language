/**
 * The two lists of the laws (docs/meta/solver.md#laws): the rules of the grammar that break one, each with the page
 * sentences that say so, and the wrong answers not yet fixed. An entry that covers nothing fails the full run.
 */
import type { KnownBreak, LawException } from "./exceptions.js";

/** The rows of a channel and its settled and passing ends. */
const graded = (...channels: string[]): string[] => channels.flatMap((channel) => [channel, `${channel}Strong`, `${channel}Weak`]).map((job) => `overlay.${job}.stance`);

const STRENGTH = { anchor: "evidentiality.md#evidence-strength", quote: "Strength grades your evidence. It doesn't say how sure you feel or how likely the event is." } as const;
const SEVEN_WAYS = { anchor: "evidentiality.md#evidentiality", quote: "With all seven you can report the same event seven ways, and each one says what your claim rests on." } as const;

/** The rules that make two statements of a `differ` pair answer every question alike: what tells them apart is no part of what a question asks. */
export const LAW_EXCEPTIONS: readonly LawException[] = [
  // ── How you know, and whose view it is ──
  { law: "differ", rows: graded("clues", "deduced", "intuition", "pattern", "reported").filter((row) => row !== "overlay.patternWeak.stance"), why: "the channel says what the claim rests on, and the event is the same", quotes: [SEVEN_WAYS, STRENGTH] },
  { law: "differ", rows: ["overlay.live.stance", "overlay.liveStrong.stance", "overlay.memory.stance", "overlay.memoryStrong.stance", "word.xFamily.holder"], why: "the ending grades the evidence, and the claim is the same", quotes: [STRENGTH] },
  { law: "differ", rows: ["resolve.carry.channel"], why: "the second claim rests on the channel or on nothing said, and the event is the same", quotes: [SEVEN_WAYS] },
  { law: "differ", rows: ["resolve.carry.holder"], why: "a bare claim after a holder is in that person's view already", quotes: [{ anchor: "holder.md#naming-a-holder", quote: "After a holder, your bare claims go on giving that person's view, until a new frame, so you can tell a stretch of the story as they see it." }] },
  { law: "differ", rows: ["overlay.may.stance", "overlay.mayFindOut.stance"], why: "the ending says what you will do about the guess, and the guess is the same", quotes: [{ anchor: "knowing.md#follow-up-endings-may", quote: "In Ageben the ending on MAY says this, so the guess and your follow-up are one word." }] },
  { law: "differ", rows: ["overlay.unpicked.nextDescriber"], why: "the marker leaves open what you will do about the guess, and the guess is the same", quotes: [{ anchor: "knowing.md#when-unsure", quote: "Only the follow-up is left open, so here the `-m` doesn't say *we'll see*." }] },
  { law: "differ", rows: ["overlay.notional.stance", "overlay.notionalRehearse.stance"], why: "the ending says what the imagining is for, and the scene is the same", quotes: [{ anchor: "notional.md#follow-up-endings-notional", quote: "English let's practice …, imagine …, and what if … differ in what the imagining is for. The ending on NOTIONAL says it." }] },
  // ── What stays the speaker's in a question ──
  { law: "differ", rows: ["overlay.mirative.stance", "overlay.mirativeFirm.stance", "overlay.mirativeMild.stance"], why: "the surprise is the speaker's, outside what a question asks", quotes: [{ anchor: "mirative.md#mirative", quote: "In a question, the surprise is still yours. It's one of the words that [stay yours even in a question](/clause#which-covers-which), so the question asks only about the claim." }] },
  { law: "differ", rows: ["sentence.hookUnit.zone", "sentence.hUnitRule.Held"], why: "what the event goes against, and whose it is, stay the speaker's", quotes: [{ anchor: "contrary-to.md#contrary-to", quote: "In a question, `uom` and its stance stay yours and outside what is asked, as a [speaker attitude](/feelings#speaker-attitude) does." }] },
  { law: "differ", rows: ["word.reading.sake"], why: "a sake word on the clause is a remark on what the act serves, or on the stake it is", quotes: [{ anchor: "for-a-sake.md#whose-stake", quote: "A sake word on the clause, with or without a `bl-` word, is your own remark on what the act serves, so it is one of the words that [stay yours](/clause#which-covers-which): a question or a command asks only about the act." }] },
  { law: "differ", rows: ["sentence.adverbCoordPart.standaloneJoin"], why: "a stance join with no stance words says how to take the claim, not what it claims", quotes: [{ anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "The claim itself is untouched." }] },
  // ── How a sentence goes with the talk ──
  {
    law: "differ",
    rows: ["hook.add", "hook.addOpen", "hook.addToEarlier", "hook.goFurther", "hook.goFurtherOpen", "hook.instance", "hook.instanceOpen", "hook.restate", "hook.reword", "hook.rewordOpen", "hook.backToMain", "sentence.leftEdge.Hook"],
    why: "each hook says how its clause goes with the one before, and both stay claimed",
    quotes: [{ anchor: "hooks.md#discourse-hooks", quote: "After `al` you stand behind both claims." }, { anchor: "discourse-hooks.md#discourse", quote: "**Compare with:** `el …` *Instead* replaces the last claim, but `er …` *Anyway* leaves the side topic standing." }],
  },
  { law: "differ", rows: ["number.generation", "number.pos.joiner"], why: "a number on a point of a talk has no part in the sentence", quotes: [{ anchor: "number-roles.md#number-as-discourse-marker-by-marker", quote: "None of these is part of the sentence's own roles, unlike `/ɡ/` *the second page* or `/h/` *three times*." }] },
  { law: "differ", rows: ["resolve.topic.bound"], why: "a topic word says what the talk is about, and claims nothing", quotes: [{ anchor: "topic.md#topic", quote: "A topic is set by an `/x/` word at the start of a sentence: `/x/`, then the thing the talk is about, then its ending." }] },
  // ── What no short question can ask ──
  { law: "differ", rows: ["joinSeries.not"], why: "both deny that he walks, and which word the denial sits on is all that differs", quotes: [{ anchor: "joins.md#negation-u", quote: "One item before `zul` is *not X*, two are *neither A nor B*, and more are *none of these*; the join alone (`zul` / `zum`) is *no*." }] },
  { law: "differ", rows: ["word.softWe"], why: "what is hedged is the listener's part, which no question about a named person asks", quotes: [{ anchor: "collectives.md#addressing-several-people", quote: "It's a claim about you and a guess about the listener: you do walk, and whether they walk too stays open." }] },
  { law: "differ", pairs: [["zodozel vowurol. zodozer vehohel.", "zodozel vowurol. zodozel vehohel."]], why: "both say that a dog sits, and which dog it is has no question of its own", quotes: [{ anchor: "pronouns.md#resume-r", quote: "The pair doesn't say which guard Azozon talks to." }] },
  {
    law: "differ",
    pairs: [["zazozon zalazun zal vowurol. zwuzer vehohel.", "zazozon zalazun zal vowurol. zwuzerx vehohel."]],
    why: "both point to the whole list, and whether it is taken as one group has no question of its own",
    quotes: [
      { anchor: "joins.md#and-lists-a", quote: "Whatever its join, a list fills one role in the clause as a whole." },
      { anchor: "plurality.md#associative", quote: "There is one exception: if the earlier sentence had a joined list in that part, the pointer with `-x` means the whole list, taken as one group." },
    ],
  },
  {
    law: "differ",
    rows: ["pointer.new", "pointer.part.act", "pointer.part.adjective", "pointer.part.adverb", "pointer.part.nextDescriber", "pointer.part.stance", "pointer.share", "pointer.vowel.close"],
    why: "asked after the statement, the pointer picks a part of the statement's own act, so the question is about something else",
    quotes: [{ anchor: "pronouns.md#role-pointers", quote: "Pointer vowel `e` picks the latest sentence that had someone in that part." }],
  },
];

/** The wrong answers the laws have found and nobody has fixed yet, each under a story of the epic. */
export const KNOWN_BREAKS: readonly KnownBreak[] = [
  { law: "differ", rows: ["sentence.hookUnit.ExtraNoun", "word.xFamily.role"], line: ["zalazun vavobol oel blabowul.", "zalazun vavobol oel blabowum."], story: "solver-noun-endings" },
  {
    law: "differ",
    pairs: [
      ["zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozer vayebel.", "zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel."],
      ["zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozer vayebel.", "zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozerm vayebel."],
    ],
    line: ["zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozer vayebel.", "zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel."],
    story: "solver-noun-endings",
  },
  { law: "differ", rows: ["slot.newMember"], line: ["zual godozel dogozel vayebel.", "dogozel zual godozel vayebel."], story: "solver-every-order" },
  { law: "differ", pairs: [["zazozon vowurol hwuvam uom blerulal.", "zazozon vowurol uom blerulal hwuvam."]], line: ["zazozon vowurol hwuvam uom blerulal.", "zazozon vowurol uom blerulal hwuvam."], story: "solver-every-order" },
  { law: "differ", rows: ["number.calendar"], line: ["h_9 zazozon vowurol.", "h_#9 zazozon vowurol."], story: "solver-small-readings" },
  { law: "differ", pairs: [["zazozon vehohel. zalazun vehoher.", "zazozon vehohel. zalazun vazozor."]], line: ["zazozon vehohel. zalazun vehoher.", "zazozon vehohel. zalazun vazozor."], story: "solver-small-readings" },
  { law: "differ", rows: ["span.mark.^@"], line: ["zalazun d@<iPhone> vayebel.", "zalazun d^@<iPhone> vayebel."], story: "solver-small-readings" },
  { law: "differ", rows: ["reading.fromTo"], line: ["zazozon ul bl_9 oel bl_17 vowurol.", "zazozon ul bl_9 vowurol oel bl_17."], story: "solver-small-readings" },
  { law: "differ", rows: ["sake.ending.open.concrete", "sake.ending.close.resume"], line: ["zanal guwathal.", "zanal guwathar."], story: "solver-small-readings" },
];
