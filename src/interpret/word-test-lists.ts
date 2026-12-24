/**
 * What the word test (word-test.ts, docs/meta/solver.md#word-test) lets go unnoticed: the words whose loss or swap may
 * leave a program as it is, each with the page sentences that say why, and the marks on wrong answers known and not
 * yet fixed. An entry that covers nothing fails, and so does a quote its page no longer holds.
 */
import type { SetName } from "../grammar/sets.generated.js";
import type { Slot } from "../grammar/types.js";
import type { HarmlessWord, KnownWord } from "./word-test.js";

/** The members of a set with these jobs. */
const members = (set: SetName, ...roots: string[]): Slot => ({ set, roots });

/** A swap of any member of a slot for any other of it. */
const among = (slot: Slot) => ({ slot, change: "swap", to: slot }) as const;

/** A job of a set and its settled and passing ends (`thubom`, `thubol`, `thubor`). */
const graded = (jobs: readonly string[]): string[] => jobs.flatMap((job) => [job, `${job}Strong`, `${job}Weak`]);

const LIVE: Slot = { set: "parser.LIVE_CHANNELS" };
const MEMORY: Slot = { set: "parser.MEMORY_CHANNELS" };
/** The five channels that do not place the event in time. */
const TIMELESS = members("overlay.evidential", ...graded(["pattern", "clues", "deduced", "reported", "intuition"]));
/** A `/th/` join: every one in an example stands alone, since one after stance words changes the program. */
const STANCE_JOIN: Slot = { roles: ["stance"], set: "parser.JOIN_SERIES" };
const STATEMENT_ACT: Slot = { roles: ["act"], set: "parser.JOIN_SERIES", root: "and" };
/** The roles whose join closes a list of the claim: all but a stance join and an act word. */
const LIST_ROLES = ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "joiner"] as const satisfies Slot["roles"];
/** A list's join of these series, on these endings. */
const list = (series: readonly string[], ...endings: NonNullable<Slot["endings"]>): Slot => ({ roles: [...LIST_ROLES], set: "parser.JOIN_SERIES", roots: [...series], endings });
/** The joins a set is listed with. A rank join is no wrong answer here: the solver says *unknown* to another ending of it. */
const SET_SERIES = ["and", "not", "everythingBut", "andOr", "anythingBut"];
/** A stand-in's vowel says what the next sentence is, and its ending how much of the content that is. */
const STAND_IN: Slot = { roles: ["subject", "object", "extraNoun"], set: "parser.JOIN_SERIES" };
const IFF = members("overlay.clauseHinge", "iff", "iffEnough", "iffNeeded");

const STRENGTH = { why: "the ending grades your evidence, and the claim is the same", quotes: [{ anchor: "evidentiality.md#evidence-strength", quote: "Strength grades your evidence. It doesn't say how sure you feel or how likely the event is." }] } as const;
const MIRATIVE = { why: "the surprise is the speaker's, outside what a question asks", quotes: [{ anchor: "mirative.md#mirative", quote: "In a question, the surprise is still yours. It's one of the words that [stay yours even in a question](/clause#which-covers-which), so the question asks only about the claim." }] } as const;
const STANDALONE = { why: "a stance join with no stance words says how to take the claim, not what it claims", quotes: [{ anchor: "verb-and-stance-joins.md#standalone-stance-joins", quote: "The claim itself is untouched." }] } as const;

/** The words that may go unnoticed. An entry names the narrowest slot its quote speaks of: a wide one hides wrong answers. */
export const HARMLESS_WORDS: readonly HarmlessWord[] = [
  // ── How you know ──
  { ...among(LIVE), ...STRENGTH },
  { ...among(MEMORY), ...STRENGTH },
  { ...among(TIMELESS), why: "the channel says what the claim rests on, and the event is the same", quotes: [{ anchor: "evidentiality.md#evidentiality", quote: "With all seven you can report the same event seven ways, and each one says what your claim rests on." }, ...STRENGTH.quotes] },
  { slot: TIMELESS, change: "removal", why: "with no channel the claim stands and how you know it is unsaid", quotes: [{ anchor: "evidentiality.md#evidentiality", quote: "When you can't say which channel a claim reached you through, leave the channel word out: the sentence then doesn't say how you know ([when unsure](/knowing#when-unsure))." }] },
  { slot: { roles: ["stance"], body: { markers: ["ro"] } }, change: "removal", why: "the hands are counted on the evidence, not on the event", quotes: [{ anchor: "evidentiality.md#hand-depth", quote: "The channel says what form the claim reached you in, and the number says how far that is from the event." }] },
  { slot: { roles: ["stance"], body: { markers: ["re"] } }, change: "removal", why: "the label says where you have the claim from", quotes: [{ anchor: "number-roles.md#number-as-stance-by-marker", quote: "The other two markers say where you have the claim from." }] },
  { slot: { roles: ["stance"], body: { markers: ["ra"], special: true, tails: ["wa"] } }, change: "removal", why: "a claim said to be certain is claimed, as a plain one is", quotes: [{ anchor: "special-values.md#special-number-as-stance", quote: "The digitless infinity isn't an estimate: it says the claim is certain and allows no exceptions." }] },
  // ── The speaker's own remarks ──
  { slot: { roles: ["stance"], family: ["content"], reading: ["ordinary"], endings: ["abstract"] }, change: "removal", why: "an attitude is the speaker's remark, and the claim stays the same", quotes: [{ anchor: "feelings.md#speaker-attitude", quote: "An attitude is a remark on the whole claim, as a [speech move](/speech-moves) is, and not part of what is claimed." }] },
  { slot: { set: "overlay.mirative" }, change: "removal", ...MIRATIVE },
  { ...among({ set: "overlay.mirative" }), ...MIRATIVE },
  { slot: STANCE_JOIN, change: "removal", ...STANDALONE },
  { ...among(STANCE_JOIN), ...STANDALONE },
  { slot: { set: "overlay.may" }, change: "removal", why: "a denied MAY takes nothing from the claim; one not denied changes the program", quotes: [{ anchor: "verb-and-stance-joins.md#stance-joins", quote: "The claim itself still stands, and its grounds are what the join denies or ranks." }] },
  // ── What an ending adds ──
  { ...among({ set: "overlay.may" }), why: "the ending says what you will do about the guess, and the guess is the same", quotes: [{ anchor: "knowing.md#follow-up-endings-may", quote: "In Ageben the ending on MAY says this, so the guess and your follow-up are one word." }] },
  { ...among({ set: "overlay.notional" }), why: "the ending says what the imagining is for, and the scene is the same", quotes: [{ anchor: "notional.md#follow-up-endings-notional", quote: "English let's practice …, imagine …, and what if … differ in what the imagining is for. The ending on NOTIONAL says it." }] },
  { ...among(IFF), why: "the three hinges make one claim", quotes: [{ anchor: "because-and-iff.md#closed-hinges", quote: "`thohel` and `thebel` make the same claim as `thewum`, so you have three ways to say if and only if." }] },
  { slot: { set: "overlay.unpicked" }, change: "removal", why: "the marker takes back only what the ending says", quotes: [{ anchor: "knowing.md#when-unsure", quote: "The `-m` word keeps its place, and its ending no longer says which member you mean." }] },
  // ── The turn ──
  { slot: STATEMENT_ACT, change: "removal", why: "a statement needs no act word, and a soft or provisional one claims as much", quotes: [{ anchor: "firm-soft.md#firm-or-soft-act", quote: "You still leave `yal` out of a plain statement, because its period already marks it: `zazozon vowurol.` (*Azozon walks.*)" }, { anchor: "firm-soft.md#firm-or-soft-act", quote: "`yam zazozon vowurol.` is still a statement that Azozon walks." }, { anchor: "firm-soft.md#act-for-now", quote: "A provisional statement is still a statement." }] },
  { ...among(STATEMENT_ACT), why: "a soft or provisional statement claims what a firm one does", quotes: [{ anchor: "firm-soft.md#firm-or-soft-act", quote: "`yam zazozon vowurol.` is still a statement that Azozon walks." }, { anchor: "firm-soft.md#act-for-now", quote: "A provisional statement is still a statement." }] },
  { slot: { roles: ["act"], endings: ["named"] }, change: "both", why: "a call says who you are talking to, and claims nothing", quotes: [{ anchor: "speech-moves.md#vocative", quote: "A call only says who you're talking to, and it doesn't change what the sentence claims." }] },
  { slot: { kind: "hook", job: ["discourse"], vowels: ["open"] }, change: "removal", why: "the clause after it is claimed beside the first, as after the join alone", quotes: [{ anchor: "hooks.md#discourse-hooks", quote: "After `al` you stand behind both claims." }] },
  { slot: list(["and"], "named"), change: "swap", to: { roles: ["joiner"], set: "parser.JOIN_SERIES", root: "and" }, why: "a sequence with a denied clause orders nothing; with none, the program holds the order", quotes: [{ anchor: "clause-sequence.md#clause-sequence", quote: "A clause with `vul` names something that didn't happen, so `xan` beside it puts nothing in order. It just tells you both things." }] },
  { slot: { roles: ["joiner"], family: ["number"] }, change: "removal", why: "a number on a point of a talk has no part in the sentence", quotes: [{ anchor: "number-roles.md#number-as-discourse-marker-by-marker", quote: "None of these is part of the sentence's own roles, unlike `/ɡ/` *the second page* or `/h/` *three times*." }] },
  { slot: { roles: ["joiner"], family: ["content"], endings: ["named"] }, change: "removal", why: "a topic word says what the talk is about, and claims nothing", quotes: [{ anchor: "topic.md#topic", quote: "A topic is set by an `/x/` word at the start of a sentence: `/x/`, then the thing the talk is about, then its ending." }] },
  { slot: { family: ["writingSpan"], bracket: ["("] }, change: "removal", why: "an aside is a remark apart from the sentence", quotes: [{ anchor: "spans.md#asides-th", quote: "That’s why you can drop the aside and the sentence means the same." }] },
  { slot: members("closed.pronoun", "topic"), change: "swap", to: members("closed.pronoun", "speaker", "listener"), why: "the topic pronoun is that person where the topic is; elsewhere the program changes", quotes: [{ anchor: "topic.md#topic", quote: "The topic is fixed to that person (or the address set) at the moment it is set, so it is still the same person when the other speaker takes a turn." }] },
  // ── Inside a phrase ──
  { slot: members("parser.DEGREE_WORDS", "quite", "very", "extremely"), change: "removal", why: "the quality is claimed with the degree word or without it", quotes: [{ anchor: "very-and-slightly.md#grading-a-quality", quote: "With no degree word, the adjective says the quality holds and leaves how strongly unstated, as English angry does." }, { anchor: "very-and-slightly.md#grading-a-quality", quote: "A degree word keeps that claim and adds how strongly." }] },
  { slot: { family: ["tag"], endings: ["concrete"] }, change: "removal", why: "a tag names the phrase before it for later sentences", quotes: [{ anchor: "tag-pronouns.md#naming-with-a-tag", quote: "A tag with `-l` right after a phrase in the same role names that phrase." }] },
  { slot: { set: "overlay.pairing" }, change: "removal", why: "one of the two markers pairs the lists", quotes: [{ anchor: "list-structure.md#respectively", quote: "`wubam` can go on either list." }, { anchor: "list-structure.md#respectively", quote: "`wubam` on both lists means the same: `zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel.`" }] },
  { slot: { roles: ["adjective"], set: "parser.JOIN_SERIES", root: "and", endings: ["concrete"] }, change: "removal", why: "adjectives in a row each describe the noun, joined or not", quotes: [{ anchor: "clause.md#adjectives-ɡ", quote: "A noun can have several adjectives after it, and each one describes that noun." }] },
];

/** The marks of one line of the known wrong answers, for each change its fault leaves unnoticed. */
const known = (statement: string, ...covers: Omit<KnownWord, "statement">[]): KnownWord[] => covers.map((one) => ({ statement, ...one }));

/** A swap either way between two slots. */
const between = (one: Slot, other: Slot): Omit<KnownWord, "statement">[] => [{ slot: one, change: "swap", to: other }, { slot: other, change: "swap", to: one }];

/** The known wrong answers the word test meets, each by the statement that shows it. */
export const KNOWN_WORDS: readonly KnownWord[] = [
  // ── A join's ending and vowel ──
  // One unnamed member, and the whole list; with no items (`dal`, `dar`) *nothing* and *something*.
  ...known("zazozon zalazun zar vowurol.", ...between(list(["and"], "concrete", "abstract", "named"), list(["and"], "resume"))),
  ...known("zazozon vowurol vur.", ...between(list(["not"], "concrete", "abstract", "named"), list(["not"], "resume"))),
  ...known("zazozon zalazun zam vowurol.", ...between(list(SET_SERIES, "concrete"), list(SET_SERIES, "abstract"))),
  ...known("zalazun zahelan zan dedal vozedal.", ...between(list(["and", "not", "anythingBut"], "concrete", "abstract"), { roles: ["subject", "object", "extraNoun"], set: "parser.JOIN_SERIES", endings: ["named"] })),
  ...known("zazozon vowurol vul.", ...between(list(["not"], "concrete"), list(["anythingBut"], "concrete"))),
  ...known("zazozon vanam derl zar vowurol.", among({ roles: ["subject"], set: "parser.JOIN_SERIES", endings: ["resume"] })),
  // ── A stand-in ──
  ...known("zazozon vowurol thovam blarl zalazun vehohel.", among({ bl: true, set: "parser.JOIN_SERIES", endings: ["standInLocked"] })),
  ...known("gagugom zerl zalazun vezuyol.", among({ ...STAND_IN, endings: ["standInLocked"] }), among({ ...STAND_IN, endings: ["standInOpen"] })),
  ...known("zazozon vezuyol darm zalazun vehohel.", ...between({ ...STAND_IN, endings: ["standInLocked"] }, { ...STAND_IN, endings: ["standInOpen"] })),
  // ── A hook ──
  ...known("zazozon vozuyel haxual blozulul.", ...["lx", "mx"].map((seam) => ({ slot: { roles: ["adverb"], seam } as Slot, change: "swap" as const })), { slot: { roles: ["adverb"], set: "parser.JOIN_SERIES" }, change: "swap", to: { roles: ["adverb"], seam: "rx" } }),
  ...known("zazozon varuyol xam al zalazun vehohel.", { slot: { kind: "hook", job: ["discourse"] }, change: "swap" }),
  // ── The rest ──
  // A live claim is present and a remembered one past, and the program holds no time.
  ...known("zazozon thevum vowurol.", { slot: LIVE, change: "removal" }, { slot: MEMORY, change: "removal" }, ...between(LIVE, MEMORY), ...between(LIVE, TIMELESS), ...between(MEMORY, TIMELESS)),
  ...known("verulal thubol th+50.", { slot: { roles: ["stance"], body: { markers: ["ra"], special: false } }, change: "removal" }),
  ...known("zuwen thalor vowurol.", among({ set: "overlay.want" })),
  ...known("zuwen thagor vowurol.", among({ set: "overlay.plan" })),
  ...known("zuwen thoger vowurol.", among({ set: "overlay.decision" })),
  ...known("zazozon huvur vowurol.", ...["already", "still", "noLonger"].map((job) => among(members("overlay.phasal", job, `${job}Lasting`, `${job}ForNow`))), among(members("overlay.phasal", "notYet", "notYetSure", "notYetMaybeNever"))),
  ...known("zazozon vowurol thahum blerulal.", { slot: { set: "overlay.cause" }, change: "removal" }),
  // The one person and that person with their people are one term.
  ...known("zuwen vowurol.", ...between(members("closed.pronoun", "speaker", "topic"), members("closed.pronoun", "meAndMine")), ...between(members("closed.pronoun", "listener", "topic"), members("closed.pronoun", "youAll"))),
  ...known("zazozon vowurol hal.", { slot: members("parser.DEGREE_WORDS", "slightly", "completely"), change: "removal" }),
  ...known("zazozon waburom godozel.", { slot: members("parser.DEGREE_WORDS", "sortOf"), change: "removal" }),
  ...known("zazozon dogozelx wruabal grazal vayebel.", { slot: { roles: ["nextDescriber"], family: ["number"] }, change: "removal" }),
  ...known("glegol z<kimchi> gamezem.", { slot: { set: "overlay.mention" }, change: "both" }),
];
