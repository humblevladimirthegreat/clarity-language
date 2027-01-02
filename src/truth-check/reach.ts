// How far each word of a truth rule's sentence reaches (docs/meta/truth-check.md#truth-pairs): what it is about, and what a denial
// around it says, each stated once with the page sentences it rests on. The truth of a sentence built from two rules comes from
// it (pairs.ts). It reads the rows' spellings and no code of the parser or the solver, so that both cannot share a mistake.
import { memberJobs, memberText, type MemberJob } from "../forms/set-jobs.js";
import { endingPattern, onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import type { Cite } from "../grammar/types.js";
import type { Ending } from "../parse/types.js";
import type { FiledRule } from "./rules.js";
import { GAPS, type Gap, type Truth } from "./truth.js";

/** The two sorts of gap a phrase of another rule's sentence can fill. */
export type PhraseSort = "person" | "act";
export const sortOf = (gap: Gap): PhraseSort | undefined => ((GAPS.person as readonly string[]).includes(gap) ? "person" : (GAPS.act as readonly string[]).includes(gap) ? "act" : undefined);

/**
 * What a word is about, from the least to the most: its own act or noun, the one event its two phrases share, how many times such
 * an event happens, the first phrase of its chain, the list it stands on, its clause in text order, and the whole claim. A word
 * with a greater reach covers one with a lesser, and the last two take the order of the text.
 */
export const REACH = { own: 0, event: 1, times: 2, chain: 3, list: 4, clause: 5, claim: 5 } as const;
export type Reach = keyof typeof REACH;

/**
 * One kind of word. `denied` is what a sentence says where it denies the word's phrase, when that is more than that the phrase's
 * truth does not hold: `always`, or only where a word denies who acts or the act at the time the sentence is about (`now`), so
 * that *never*, which is about the times, is no such word, or only where the clause of a phrase of people denies its act by the
 * act's own join (`act`, {@link DENIED_ACT}). `unsettled` is the word on who acts whose denial no page says that of.
 * `inAnswer` is a word of a fill question that its answer leaves out.
 */
export type ReachLine = { word: string; reach: Reach; inAnswer?: "dropped"; denied?: { by: "always" | "now" | "act"; says: (truth: Truth) => Truth; unsettled?: WordKind }; cites: readonly Cite[] };

/** The truth with each thing it says someone does denied, one by one, and nothing else of it. */
export const eachDenied = (truth: Truth): Truth =>
  "does" in truth ? { not: truth }
  : "all" in truth ? { all: truth.all.filter(claims).map(eachDenied) }
  : "event" in truth ? eachDenied({ all: truth.event })
  : "some" in truth ? { some: truth.some.map(eachDenied) }
  : "oneOf" in truth ? { oneOf: truth.oneOf.map(eachDenied) }
  : "holds" in truth ? { ...truth, holds: eachDenied(truth.holds) }
  : { not: truth };
/** Whether a part of a truth says that someone does an act, a named fact and a denial left out. */
const claims = (part: Truth): boolean => !("fact" in part) && !("not" in part);

/** What a phrase of people says of an act its clause denies: whoever it says does the act doesn't, and whoever it says doesn't does. */
export const turned = (truth: Truth): Truth =>
  "does" in truth ? { not: truth }
  : "not" in truth ? truth.not
  : "all" in truth ? { all: truth.all.map(turned) }
  : "some" in truth ? { some: truth.some.map(turned) }
  : "oneOf" in truth ? { oneOf: truth.oneOf.map(turned) }
  : "holds" in truth ? { ...truth, holds: turned(truth.holds) }
  : truth;

/** Who a phrase says does the act, without what a word on the noun says of the person. */
const undescribed = (truth: Truth): Truth => ({ not: "all" in truth ? { all: truth.all.filter((part) => !("fact" in part)) } : truth });

/** The kinds of word, each with what it is about. Nothing else in the count says which of two words covers which. */
export const LINES = {
  stance: {
    word: "a stance word",
    reach: "claim",
    inAnswer: "dropped",
    cites: [
      { anchor: "fill-ask-jobs.md#short-replies", quote: "The speaker's own words are the act word (the word that names a statement, question, or command) and the `/th/` words, which say how the speaker stands to the claim, as `thomam` *maybe* does." },
      { anchor: "clause.md#which-covers-which", quote: "A stance word is about the whole claim, and so are a few other words you'll meet later, such as *always* and *I plan*." },
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "Two kinds of word are never item words, wherever they sit: a [stance](/clause#stance-th) `/th/` word, which says how you stand toward the whole claim, and an [intention adverb](/can-and-cant#intention-adverbs), an `/h/` word that is also about the whole claim." },
      { anchor: "because-and-iff.md#choosing-a-hinge", quote: "A *because* clause [stays last, so the words before it cover it](/clause#which-covers-which), and MAY early in the sentence would cover the reason too." },
    ],
  },
  remark: {
    word: "a remark that the claim goes against a plan or a report",
    reach: "claim",
    cites: [{ anchor: "contrary-to.md#contrary-to-stance", quote: "In a question, `uom` and its stance stay yours and outside what is asked, as a [speaker attitude](/feelings#speaker-attitude) does. The question asks only whether the event happens, not anything about your plan." }],
  },
  every: {
    word: "an *every* phrase, or a noun that is new to the talk",
    reach: "clause",
    denied: { by: "act", says: turned },
    cites: [
      { anchor: "word-reach.md#earlier-covers-later", quote: "An *every* phrase and a noun you mention for the first time take part in the same order, so you choose which covers which by moving one of them to the front." },
      { anchor: "hooks.md#discourse-hooks", quote: "It takes out only the people or things it names, in the same role as in that claim, and the rest of the claim still stands." },
    ],
  },
  clauseAdverb: {
    word: "an adverb about the clause, such as *always*",
    reach: "clause",
    cites: [
      { anchor: "word-reach.md#earlier-covers-later", quote: "Under *text* order, the earlier word **covers** the later one: it's about the later word and the claim together." },
      { anchor: "special-values.md#special-number-as-verb-and-adverb", quote: "Here the margin is measured against the restrictor." },
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "A verb's [head side](/joins#right-close) is before it, so one rule places every word: a word before a verb belongs to that verb." },
      { anchor: "list-structure.md#a-word-for-the-whole-list", quote: "A word in that spot is called **SHARED**: it describes each member of the list, so you write it once for all of them." },
    ],
  },
  list: {
    word: "a join that lists people or acts",
    reach: "list",
    denied: { by: "act", says: turned },
    cites: [
      { anchor: "verb-and-stance-joins.md#vp-clause-forms", quote: "With a `/v/` join, one clause holds several acts by one subject, and where you put each object or adverb says which verbs it goes with." },
      { anchor: "joins.md#join-endings", quote: "When the sentence lists acts too, nobody else does any of them: `zazozon zal vowurol vozuyel vam.` says that Azozon walks and sings, that nobody else walks, and that nobody else sings." },
      { anchor: "list-structure.md#fence-nesting", quote: "By the [grouping rule](/joins#right-close), each join sits after only the stretch it closes, so the order of the joins shows which items group together." },
    ],
  },
  denial: {
    word: "a join that denies its list",
    reach: "list",
    denied: { by: "now", says: (truth) => truth },
    cites: [
      { anchor: "joins.md#negation-u", quote: "Because the denial is a join, it reaches only the items in its list, and the rest of the sentence stands." },
      { anchor: "joins.md#negation-u", quote: "With two `u` lists in one clause, you deny every pairing: no item from one list goes with any item from the other." },
    ],
  },
  instead: {
    word: "*instead*, and each word of a chain it is in",
    reach: "chain",
    denied: { by: "always", says: eachDenied, unsettled: "denial" },
    cites: [
      { anchor: "hooks.md#instead", quote: "When the sentence denies the act, or says *not yet*, it says so of B alone and leaves A open: after `zazozon el zalazun vowurol vul.` (*Alazun, instead of Azozon, doesn't walk*), Azozon may walk or not." },
      { anchor: "hooks.md#instead", quote: "When A is an *and* list, B takes the place of every item in it: `zazozon zalazun zal el zahelan vowurol.` is *Ahelan walks instead of Azozon and Alazun*, and neither of those two walks." },
      { anchor: "in-clause-hooks.md#parallel-chains", quote: "Each later hook pairs with the chain's first A, not with the B before it: in a chain, that first phrase is the [hook's A](/hooks#closed-open) for each hook." },
    ],
  },
  sameRole: {
    word: "a word between two members of one role, such as *before*",
    reach: "event",
    denied: { by: "now", says: eachDenied },
    cites: [
      { anchor: "same-role-words.md#same-role-words", quote: "B is a second member of A's role, in the same event: in *Azozon walks ahead of Ahelan*, Ahelan walks too." },
      { anchor: "same-role-words.md#same-role-words", quote: "Whatever the sentence says of that shared part, it says of each of the two. So when it denies the part, or says *almost* or *not yet*, neither of them does it: *Azozon, ahead of Ahelan, doesn't walk yet* says that Azozon doesn't walk yet, and that Ahelan doesn't either." },
      { anchor: "same-role-words.md#same-role-words", quote: "In a chain `A WORD₁ B WORD₂ C`, each later word still relates its phrase to A, as each later hook does in a chain of hooks ([parallel chains](/in-clause-hooks#parallel-chains))." },
    ],
  },
  times: {
    word: "a number of times, such as *zero times*",
    reach: "times",
    cites: [
      { anchor: "number-roles.md#number-as-adverb-by-marker", quote: "A count (`h+N`) says how many times the event happens (*N times*) or what factor something is multiplied by (*×N*, *by a factor of N*):" },
      { anchor: "same-role-words.md#same-role-words", quote: "B is a second member of A's role, in the same event: in *Azozon walks ahead of Ahelan*, Ahelan walks too." },
      { anchor: "dependents.md#hinges", quote: "*While*, *until*, *by the time*, *before*, and *after* describe the event itself, so they're adverbs on `/h/`." },
    ],
  },
  adverb: {
    word: "an adverb of how, when, where or how much",
    reach: "own",
    cites: [{ anchor: "clause.md#which-covers-which", quote: "An ordinary adverb (how, when, or where) never takes part, so it can sit anywhere, before or after a stance word." }],
  },
  onNoun: {
    word: "a word on the noun",
    reach: "own",
    denied: { by: "always", says: undescribed },
    cites: [{ anchor: "join-relations.md#join-relations", quote: "Keep the pair together: `gan` + `/b/` describes a noun, and `han` + `/b/` works as one adverb." }],
  },
} as const satisfies Record<WordKind, ReachLine>;
export type WordKind = "stance" | "remark" | "every" | "clauseAdverb" | "list" | "denial" | "instead" | "sameRole" | "times" | "adverb" | "onNoun";

/** A join on an ending, each by its job (`ul`), and with a role letter before it, a join word as the rules' patterns spell it (`xul`). */
export const joinOn = (join: MemberJob<"parser.JOIN_SERIES">, ending: Ending): string => onEnding(memberText("parser.JOIN_SERIES", join), ending);
const joinWord = (letter: MemberJob<"form.roleLetter">, join: MemberJob<"parser.JOIN_SERIES">, ending: Ending): string => `${memberText("form.roleLetter", letter)}${joinOn(join, ending)}`;
const [NOT, THEN_NOT, IS_FALSE] = [joinWord("joiner", "not", ENDING.concrete), joinWord("joiner", "not", ENDING.named), joinWord("verb", "rankLess", ENDING.standInNamed)];

/**
 * The words that deny a clause as a whole, for a phrase of each sort in it: not one by one what its two people or its two acts
 * share. `xun` denies the act, which two people share, and says nothing against who does two acts.
 */
export const WHOLE_DENIALS = {
  person: new RegExp(` (?:${NOT}|${IS_FALSE}) `),
  act: new RegExp(` (?:${NOT}|${THEN_NOT}|${IS_FALSE}) `),
  cites: [
    { anchor: "sentence-linkers.md#sentence-linkers", quote: "Inside one sentence, `xul` denies [every clause it joins](/joins#clause-joins)." },
    { anchor: "stand-in-roles.md#speech-act-verbs", quote: "With yourself as the subject (`zuwen`), three of these verbs make the act as you say them: `varn` and `vaorn` also claim the sentence after them, and `vuorn` claims that it is false." },
  ],
} as const satisfies Record<PhraseSort, RegExp> & { cites: readonly Cite[] };

/**
 * The join that denies the act, at the end of its clause. It "reaches only the items in its list", so what the clause says of
 * who acts covers it, as where the clause is the whole sentence: after a *because*, and after an *always* before the verb.
 */
export const DENIED_ACT = {
  join: new RegExp(`\\} ${joinWord("verb", "not", ENDING.concrete)}$`),
  cites: [
    { anchor: "joins.md#negation-u", quote: "Because the denial is a join, it reaches only the items in its list, and the rest of the sentence stands." },
    { anchor: "because-and-iff.md#choosing-a-hinge", quote: "A stance word inside the sentence after `blarl` belongs to that sentence, and so does a word there that says whose view the claim is ([which word covers which](/clause#which-covers-which))." },
  ],
} as const satisfies { join: RegExp; cites: readonly Cite[] };

/** The word between two clauses that denies the act of the later one, as a denial after its verb does, so that a phrase on who acts covers the denial. */
export const ACT_DENIAL = {
  word: new RegExp(` ${THEN_NOT} `),
  cites: [{ anchor: "clause-sequence.md#clause-sequence", quote: "It says the same as `xan` with `vul` after the later clause: `zazozon vehohel xan zazozor vowurol vul.`" }],
} as const satisfies { word: RegExp; cites: readonly Cite[] };

/** Every page sentence the count rests on. */
export const REACH_CITES: readonly Cite[] = [...Object.values(LINES).flatMap(({ cites }): readonly Cite[] => cites), ...WHOLE_DENIALS.cites, ...DENIED_ACT.cites, ...ACT_DENIAL.cites];

/** The rows of the hooks between two phrases of one role, of the words that put a second member beside the first in one, of the lists that deny their items, and of those that offer anything else. */
export const HOOK_ROW = "hookJob.clause";
export const SAME_ROLE_ROW = "token.sameRole";
const NOT_ROW = "joinSeries.not";
const ANYTHING_BUT_ROW = "joinSeries.anythingBut";

/** A join word on who acts or on the act, which closes, opens or denies a list, told from the gaps and the names beside it by its ending. */
export const JOIN_WORD = new RegExp(`^[zv][aeou]+${endingPattern([ENDING.concrete, ENDING.abstract])}$`);
/** An act denied by its join, with a word after the join, which every verb before it takes (`{P} vul hual`): the join's denial reaches that word, so the phrase is a denial still. */
const DENIED_WITH = new RegExp(`^(?:\\{\\w\\} )+${joinWord("verb", "not", ENDING.concrete)} `);
/** What opens an *every* phrase, *every place* among them, and one of a kind. */
const EVERY = new RegExp(`^${memberText("form.roleLetter", "subject")}(?:ex)?${memberText("parser.JOIN_SERIES", "everythingBut")}|\\{K`);
const STANCE = new RegExp(`^${memberText("form.roleLetter", "stance")}`);
/** A restrictor, which is about the times wherever its row is (`hual thawethom`, `wrawul har`). */
const RESTRICTOR = new RegExp(`^${memberText("form.roleLetter", "adverb")}[aeou]+${endingPattern([ENDING.concrete, ENDING.abstract, ENDING.resume])}$`);
/** A count with digits beside a verb, which is a number of times (`hramol`): one with no digit is a margin (`hrawul`). Only a number word has the marker's letter right after its role letter. */
const TIMES = new RegExp(`^${memberText("form.roleLetter", "adverb")}${memberText("form.numberMarker", "plus")}.*(?:${memberJobs("form.digit").map((digit) => memberText("form.digit", digit)).join("|")})`);
/** What opens a remark that something goes against a plan or a report. */
const REMARK: string = memberText("parser.HOOK_EXTRA_NOUN", "contraryTo");

/** Whether a truth denies that the person of a gap does an act, or that someone does the act of a gap, at the time the sentence is about, or at some time, as the denial of *always* does. */
export const deniesAct = (truth: Truth, gap: Gap): boolean => ("all" in truth ? truth.all.some((part) => deniesAct(part, gap)) : "any" in truth && truth.of === "times" ? deniesAct(truth.holds, gap) : "not" in truth && "does" in truth.not && [truth.not.who, truth.not.does].includes(gap as "A"));

/** A phrase's word: its kind, whether it denies who acts or the act, whether it closes a list of people, and whether it offers whoever is left (`zuel`). */
export type Word = { kind: WordKind; denies: boolean; closes: boolean; offers: boolean };

/** The word a rule says beside the members of its phrase. */
export function wordOf({ row, rule: { truth } }: FiledRule, words: string, sort: PhraseSort, inTextOrder: ReadonlySet<string>): Word {
  const own = words.split(" ").filter((word) => !/^\{[ABPQT]\}$/.test(word));
  const ofBoth: WordKind | undefined = row === HOOK_ROW ? "instead" : row === SAME_ROLE_ROW ? "sameRole" : own.some((word) => JOIN_WORD.test(word)) ? (row === NOT_ROW || (sort === "act" && DENIED_WITH.test(words)) ? "denial" : "list") : undefined;
  const ofAct = (): WordKind => (STANCE.test(own[0]!) ? "stance" : own[0] === REMARK ? "remark" : (ofBoth ?? (inTextOrder.has(row) || own.some((word) => RESTRICTOR.test(word)) ? "clauseAdverb" : own.some((word) => TIMES.test(word)) ? "times" : "adverb")));
  const kind = sort === "act" ? ofAct() : own.some((word) => EVERY.test(word)) ? "every" : (ofBoth ?? "onNoun");
  return { kind, denies: kind !== "instead" && deniesAct(truth, sort === "act" ? "P" : "A"), closes: sort === "person" && kind === "list" && JSON.stringify(truth).includes('"every":"X"'), offers: row === ANYTHING_BUT_ROW };
}

/** How far a word reaches, as a number. */
export const widthOf = ({ kind }: Word): number => REACH[LINES[kind].reach];

const isList = ({ kind }: Word): boolean => kind === "list" || kind === "denial";

/**
 * Whether the inner of two words on the act covers the outer, which comes after it or is a list or a chain around it: a word
 * about the clause does, and of two such the earlier. A list covers a clause adverb after it, which is SHARED, and *instead*
 * before it, but it is a member of its own after a same-role word. An adverb inside a list belongs to its verb.
 */
export const innerCovers = (outer: Word, inner: Word): boolean =>
  isList(inner) ? outer.kind === "clauseAdverb" || outer.kind === "instead"
  : isList(outer) && inner.kind === "clauseAdverb" ? false
  : widthOf(inner) === REACH.claim;
