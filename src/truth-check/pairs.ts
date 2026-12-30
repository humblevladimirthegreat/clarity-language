// Pairs of truth rules (docs/meta/truth-check.md#truth-pairs): every two rules, one inside the other or one sentence after the
// other, with the truth the two give together. No parser, reader or solver has a part in a truth.
import { invariant } from "../assert.js";
import { memberText, type MemberJob } from "../forms/set-jobs.js";
import { endingPattern, onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { membersOf } from "../grammar/sets.generated.js";
import type { GrammarFile } from "../grammar/types.js";
import type { Ending } from "../parse/types.js";
import { FIRST_SEATS, fillPattern, gapsOf, isOneSentence, type FiledRule } from "./rules.js";
import { GAPS, type Gap, type Truth } from "./truth.js";
import { rangesOf, rightAnswer, type Phrase, type Said, type Seats } from "./world.js";

/** The two sorts of gap a phrase of another rule's sentence can fill. */
type PhraseSort = "person" | "act";

/** One way a sentence is built from two rules: the inner rule's phrase in a gap of the outer one, or the second rule's sentence after the first's. */
export type Build = { how: "inside"; outer: FiledRule; gap: Gap; inner: FiledRule } | { how: "after"; first: FiledRule; second: FiledRule };

/** A sentence built from pairs of rules: each way it is built, and its truth, or each one it may have where no page says which word covers which. */
export type PairSentence = { said: string; builds: Build[]; readings: Said[] };

export type Pairs = {
  /** How many pairs were tried, each gap of the outer rule counted. */
  tried: number;
  sentences: PairSentence[];
  /** How many pairs were left out because the words would not keep together (`putIn`). */
  regrouped: number;
  /** How many pairs say that someone is of the kind at a time, do an act phrase to someone, say to whom nobody or not everybody did it, or point back at whoever a denial or a choice names: neither a small world nor a page gives them a truth. */
  noTruth: number;
};

/** The rows whose word takes its place in text order and reaches its whole clause: of two such words the earlier covers the later (`word-reach.md#earlier-covers-later`). */
export function rowsInTextOrder(files: readonly GrammarFile[]): Set<string> {
  const families = new Set(files.flatMap((file) => file.families ?? []).filter((family) => family.traits?.order === "text").map((family) => family.family));
  return new Set(files.flatMap((file) => file.constructions ?? []).filter(({ reads }) => reads && "family" in reads && reads.reach === "clause" && families.has(reads.family!)).map((row) => row.id));
}

const HOLE = { person: "P", act: "A" } as const satisfies Record<PhraseSort, Phrase["hole"]>;
const sortOf = (gap: Gap): PhraseSort | undefined => ((GAPS.person as readonly string[]).includes(gap) ? "person" : (GAPS.act as readonly string[]).includes(gap) ? "act" : undefined);

/** The row of the hooks between two phrases of one role (*instead*, *except*). */
const HOOK_ROW = "hookJob.clause";

/** The row of the words that put a second member beside the first in one role (*before*, *after*). */
const SAME_ROLE_ROW = "token.sameRole";

/** The row of a sentence after *except*, which "takes out only the people or things it names" (`hooks.md#discourse-hooks`), so whom a closed list shuts out it does not name. */
const EXCEPT_ROW = "hook.except";

/** A join on an ending, each by its job (`ul`), and with a role letter before it, a join word as the rules' patterns spell it (`xul`). */
const joinOn = (join: MemberJob<"parser.JOIN_SERIES">, ending: Ending): string => onEnding(memberText("parser.JOIN_SERIES", join), ending);
const joinWord = (letter: MemberJob<"form.roleLetter">, join: MemberJob<"parser.JOIN_SERIES">, ending: Ending): string => `${memberText("form.roleLetter", letter)}${joinOn(join, ending)}`;

/** What opens a remark that something goes against a plan or a report. */
const REMARK = ` ${memberText("parser.HOOK_EXTRA_NOUN", "contraryTo")} `;

/** The word that denies a list of acts, after it (`vul`). */
const DENIES_LIST = joinWord("verb", "not", ENDING.concrete);

/** The rows of the lists that add their items and of those that deny them. */
const AND_ROW = "joinSeries.and";
const NOT_ROW = "joinSeries.not";

/** The part of a rule's sentence that another rule's gap can stand for: the act phrase of `{A} {P} …`, or the person phrase of `… {P}.`. */
type RulePhrase = { words: string; adverb: boolean; hook: boolean; sameRole: boolean; everyone: boolean };

/** A verb with adverbs after it: in a list they would go to the next verb (`putIn`). */
const VERB_AND_ADVERBS = /^\{P\}(?: (?:(?:w\S+ )?h\S+|\{T\}))+$/;

/** An act phrase that is a verb and its stance. */
const VERB_AND_STANCE = /^\{P\} th/;
/** A clause of one person, one act and a stance, and one that ends with its people and its act. */
const STANCE_CLAUSE = /^\{A\} \{P\} th\S+\.$/;
const PEOPLE_AND_ACT = /^\{A\}.* \{P\}\.$/;

/** How many of a phrase's gaps are of one sort with a gap: the items of its list. */
const itemsOf = ({ words }: RulePhrase, gap: Gap): number => gapsOf(words).filter((name) => sortOf(name) === sortOf(gap)).length;

/** A join word on who acts or on the act, which closes, opens or denies a list, told from the gaps and the names beside it by its ending. */
const JOIN_WORD = new RegExp(`^[zv][aeou]+${endingPattern([ENDING.concrete, ENDING.abstract])}$`);

const hasList = ({ words }: RulePhrase): boolean => words.split(" ").some((word) => JOIN_WORD.test(word));

/** Which item of a list a gap is, where its list is in a clause of the sentence that is not the whole of it (`zuwen {P} thohem blarl {A} {B} zam {Q}.`), so that no {@link RulePhrase} holds it: `only` where the join closes or denies it alone; undefined for a gap that is no item. */
function itemPlace(says: string, gap: Gap): "first" | "later" | "only" | undefined {
  const words = says.split(/\.? |\.$/);
  const at = words.indexOf(`{${gap}}`);
  const isItem = (word: string | undefined) => !!word && /^\{\w\}$/.test(word) && sortOf(word[1] as Gap) === sortOf(gap);
  return isItem(words[at - 1]) ? "later" : isItem(words[at + 1]) ? "first" : JOIN_WORD.test(words[at + 1] ?? "") ? "only" : undefined;
}

function phraseOf({ row, rule: { says } }: FiledRule, sort: PhraseSort, inTextOrder: ReadonlySet<string>): RulePhrase | undefined {
  if (!isOneSentence(says)) return undefined;
  const words = sort === "act" ? /^\{A\} (\{[PK]\}.*)\.$/.exec(says)?.[1] : /^(.+) \{P\}\.$/.exec(says)?.[1];
  const others: readonly string[] = sort === "act" ? GAPS.person : GAPS.act;
  // Words of two roles are no phrase: a topic (`{A:x}`) is not one of a list, and an object, a verb or an act word beside the subject not one of who acts.
  if (!words || (sort === "person" && /\{\w:[^z]|(^| )[dvy]/.test(words)) || gapsOf(words).some((gap) => others.includes(gap))) return undefined;
  return { words, adverb: sort === "act" && inTextOrder.has(row), hook: row === HOOK_ROW, sameRole: row === SAME_ROLE_ROW, everyone: sort === "person" && inTextOrder.has(row) };
}

/**
 * The outer rule's pattern with the inner phrase's words, already filled, in a gap; undefined where the words would not
 * keep together, so that the sentence is another one:
 *
 * - a list closes "every item back to the last fence" (`joins.md#join-series-ending-shared`), so a list stands only first
 *   among the items of another;
 * - "a list join after the hook is finished first" (`in-clause-hooks.md#parallel-chains`), so a phrase with a hook is no
 *   item of a list, and a second hook pairs with the chain's first phrase; a same-role word does as a hook does, "each
 *   later word still relates its phrase to A" (`same-role-words.md#same-role-words`);
 * - "a word before a verb belongs to that verb" (`verb-and-stance-joins.md#vp-clause-forms`), so a verb in a list has its
 *   adverb before it, and only from the second verb on: before the first, the adverb is the clause's. Beside a stance
 *   or another adverb (`{P} thebam`) there is no list, and the adverb stays where it is.
 */
function putIn(outer: FiledRule, own: RulePhrase | undefined, gap: Gap, inner: RulePhrase, filled: string): string | undefined {
  const { says } = outer.rule;
  const put = (words: string) => says.replaceAll(`{${gap}}`, words);
  // A kind word after a join with no item is the kind the join ranges over (`universals-domains.md#universals-domains-generics`), and one before a verb of a list is an adjective of the noun.
  if (says.includes(`{${gap}} {K}`) && (!inner.words.includes(" ") || inner.everyone)) return undefined;
  if (own && inner.words.startsWith("{K}") && own.words !== `{${gap}}` && itemsOf(own, gap) > 1) return undefined;
  // An adverb after the whole act phrase, or a member: nothing regroups.
  if (own?.adverb || /^\{\w\}$/.test(inner.words)) return put(filled);
  if (!own) {
    const place = itemPlace(says, gap);
    return place === "later" || (place && (inner.hook || inner.sameRole || VERB_AND_ADVERBS.test(inner.words))) ? undefined : put(filled);
  }
  const second = own.words.includes(`} {${gap}}`);
  if (inner.adverb || VERB_AND_ADVERBS.test(inner.words)) {
    if (own.hook) return own.words.endsWith(`{${gap}}`) ? put(filled) : undefined;
    if (/^\{\w\} t?h\S+$/.test(own.words)) return put(filled);
    const [verb, ...adverb] = filled.split(" ");
    return second ? put([...adverb, verb].join(" ")) : undefined;
  }
  if (inner.sameRole && (!own.words.startsWith(`{${gap}}`) || hasList(own))) return undefined;
  return second || inner.hook ? undefined : put(filled);
}

/** Whether a truth says that whoever does the act is of the kind, whether it names a time, and whether it says to whom an act is done. */
const saysKind = (truth: Truth): boolean => JSON.stringify(truth).includes('"isA":"K","who":"A"');
const saysTime = (truth: Truth): boolean => JSON.stringify(truth).includes('"when":');
const DENIES = /"not"|"oneOf"/;
const saysTo = (truth: Truth): boolean => /"does":"[PQ]"[^{}]*"to":/.test(JSON.stringify(truth));

/** A closed list's truth without the part that shuts out everyone or everything the list leaves out; undefined when it has no such part. */
function withoutRest(truth: Truth, sort: PhraseSort): Truth | undefined {
  if (!("all" in truth)) return undefined;
  const isRest = (part: Truth): boolean => "every" in part && !!part.but && "not" in part.holds && rangesOf(part)[0]!.range === sort;
  const kept = truth.all.filter((part) => !isRest(part));
  if (kept.length === truth.all.length) return undefined;
  return kept.length === 1 ? kept[0]! : { all: kept };
}

/**
 * Who a person phrase says does the act, without what a word on the noun says of the person; undefined when it has no such
 * word. "`gan` + `/b/` describes a noun, and `han` + `/b/` works as one adverb" (`join-relations.md#join-relations`), and a
 * denial "reaches only the items in its list, and the rest of the sentence stands" (`joins.md#negation-u`): so denying that
 * *Azozon, including something* walks denies the walking, and the word on the noun is no part of what is denied.
 */
function undescribed(truth: Truth): Truth | undefined {
  if (!("all" in truth)) return undefined;
  const kept = truth.all.filter((part) => !("fact" in part && !("claim" in part)));
  return kept.length === truth.all.length ? undefined : kept.length === 1 ? kept[0]! : { all: kept };
}

/** The truths a sentence may have, and whether the text order of its two words settled which covers which; `noTruth` where no page gives it one. */
type Built = { said: string; readings: Said[]; settled: boolean } | "noTruth";

const SENTENCES = /(?<=\.) /;

/** The other gap of a gap's sort. */
const OTHER = { A: "B", B: "A", P: "Q", Q: "P" } as const;

/** The truth with one gap's name in the place of another's. */
const renamed = (truth: Truth, from: Gap, to: Gap): Truth => JSON.parse(JSON.stringify(truth), (key, value: unknown) => (value === from && key !== "of" && key !== "fact" ? to : value)) as Truth;

/**
 * What a word that points back to a phrase stands for (`zwar`, `vazozor`): the people the phrase says did it, or "the same
 * action again" (`resume-sense.md#resuming-in-a-different-role`), with nothing the phrase shuts out or denies. Undefined where no
 * page says whom or what it takes: from a denial or a choice between two, or from everyone.
 */
function pointedAt(inner: FiledRule, phrase: RulePhrase, sort: PhraseSort): Truth | undefined {
  const [first, second] = sort === "person" ? (["A", "B"] as const) : (["P", "Q"] as const);
  if (phrase.hook) return phrase.words.includes(`{${second}}`) ? renamed(DOES, first, second) : undefined;
  const members = gapsOf(phrase.words).filter((name) => sortOf(name) === sort).length;
  if (sort === "act" && members === 1) return DOES;
  const truth = bareOf(inner, sort);
  return /"(?:not|oneOf|some|every|fact)"/.test(JSON.stringify(truth)) ? undefined : truth;
}

/** That a person does an act: the plain claim. */
const DOES: Truth = { does: "P", who: "A" };

/**
 * The outer rule's truth and seats where a later sentence of it says something about what a gap stood for in the first, by a
 * word that points back: the parts about it name the sort's other gap, which stands for {@link pointedAt}. Undefined for a
 * rule whose gap is in no later sentence but by its own word.
 */
function pointingBack({ rule: { says, truth } }: FiledRule, gap: Gap, sort: PhraseSort, inner: FiledRule, phrase: RulePhrase): { truth: Truth; also: Truth } | "noTruth" | undefined {
  const [first, ...later] = says.split(SENTENCES);
  if (!later.length || !first!.includes(`{${gap}}`) || later.some((one) => one.includes(`{${gap}}`)) || !("all" in truth) || gap === "K" || gap === "J" || gap === "T") return undefined;
  const other = OTHER[gap];
  const names = (part: Truth, name: Gap) => "does" in part && [part.does, part.who].includes(name as "A");
  const [own, ...rest] = truth.all;
  if (!rest.some((part) => names(part, gap))) return undefined;
  const also = pointedAt(inner, phrase, sort);
  if (!also || gapsOf(says).includes(other)) return "noTruth";
  return { truth: { all: [own!, ...rest.map((part) => (names(part, gap) ? renamed(part, gap, other) : part))] }, also };
}

/** The word that takes the next sentence as its clause (`blarl`), a hinge with it, and the hinge whose clause is a reason (`thahum blarl`). */
const NEXT_CLAUSE = `${memberText("form.roleLetter", "extraNoun")}${memberText("form.wordMark", "hosted")}${joinOn("and", ENDING.standInLocked)}`;
const HINGE = new RegExp(` ${NEXT_CLAUSE} `);
const BECAUSE = new RegExp(` ${memberText("form.roleLetter", "stance")}${memberText("overlay.clauseHinge", "because")} ${NEXT_CLAUSE} `);

/** The sentence of an outer rule with an inner rule's phrase in one of its gaps, its members in the order they are said, and the truths it may have; undefined where the words would not keep together. */
function inside(outer: FiledRule, gap: Gap, sort: PhraseSort, inner: FiledRule, phrase: RulePhrase, inTextOrder: ReadonlySet<string>): Built | undefined {
  const seats: Seats = { T: 0, K: 0 };
  const innerSeats: Seats = { T: 0, K: 0 };
  const next = { person: 0, act: 0 };
  for (const name of gapsOf(outer.rule.says)) {
    const of = sortOf(name);
    if (!of) continue;
    if (name !== gap) seats[name] = next[of]++;
    else for (const within of gapsOf(phrase.words)) if (sortOf(within)) innerSeats[within] = next[of]++;
  }
  const own = phraseOf(outer, sort, inTextOrder);
  const pattern = putIn(outer, own, gap, phrase, fillPattern(phrase.words, innerSeats));
  if (pattern === undefined) return undefined;
  const said = fillPattern(pattern, seats);
  // A list of two acts closed and then denied is that list denied, *both, or neither* and *not both*
  // (`set-joins.md#and-or-and-denying-a-whole-list`), and it shuts out no other act; one act so closed is *just that*.
  const listDenied = sort === "act" && outer.rule.says.includes(`{${gap}} ${DENIES_LIST}`) && itemsOf(phrase, gap) > 1;
  // "With two `u` lists in one clause, you deny every pairing" (`joins.md#negation-u`): the two denials are one. In a later
  // sentence with no denial of its own the inner one stands alone.
  const twoDenials = !own && isDenial(inner) && (isDenial(outer) || (sort === "person" && deniesAct(outer.rule.truth, gap)));
  // "Whatever the sentence says of that shared part, it says of each of the two. So when it denies the part […] neither of
  // them does it" (`same-role-words.md#same-role-words`): in any clause or sentence of the outer rule, but for a denial after
  // a second act, a list of its own. What a denial of the whole clause or *instead* leaves out is the two as related.
  const deniesTwo = phrase.sameRole && deniesAct(outer.rule.truth, gap) && !DENIES_CLAUSE[sort].test(outer.rule.says) && !replaces(outer) && !outer.rule.says.includes(`{${gap}} ${DENIES_LIST}`);
  const denies = twoDenials ? { not: inner.rule.truth } : listDenied ? bareOf(inner, sort) : deniesTwo ? BOTH[sort] : sort === "person" ? undescribed(inner.rule.truth) : undefined;
  const denied = denies ? { denied: denies } : {};
  const back = pointingBack(outer, gap, sort, inner, phrase);
  if (back === "noTruth") return "noTruth";
  const filling = (truth: Truth, deniesEach = deniesTwo): Phrase => ({ truth, seats: innerSeats, hole: HOLE[sort], deniesEach, ...denied });
  // An adverb of how or how much "never takes part" in what covers what (`clause.md#which-covers-which`), so it is about its own
  // act, and the sentence after a hinge is as claimed as beside any act: "after *Azozon almost sits* it is *no*"
  // (`special-values.md#special-number-as-verb-and-adverb`). *Hardly ever* (`wrawul har`) says how often, and covers the clause.
  const { truth: ownTruth } = outer.rule;
  const ownAct = sort === "act" && !phrase.adverb && !phrase.words.includes(" w") && VERB_AND_ADVERBS.test(phrase.words) && HINGE.test(outer.rule.says) && "event" in ownTruth;
  // "With yourself as the subject (`zuwen`)", `varn` claims the sentence after it (`stand-in-roles.md#speech-act-verbs`), and
  // *instead* puts yourself in the place of those before it.
  const speakerStates = gap === "A" && "fact" in ownTruth && ownTruth.fact === "states" && inner.row === HOOK_ROW && putsSpeaker(inner.rule.truth);
  const outerTruth = ownAct ? { all: ownTruth.event } : speakerStates ? { all: [ownTruth, ownTruth.claim] } : framedAfter(outer, gap, phrase, back?.truth ?? ownTruth);
  const outerCovers = (truth: Truth, deniesEach = deniesTwo): Said => ({ truth: outerTruth, seats: { ...seats, ...(back ? { [OTHER[gap as "A"]]: filling(back.also) } : {}), [gap]: filling(truth, deniesEach) } });
  /** The inner phrase's stance covers the whole of the outer rule's truth. */
  const stanceCovers: Said = { truth: ownTruth, seats: { ...seats, [gap]: { truth: inner.rule.truth, seats: innerSeats, hole: HOLE[sort], deniesEach: false, over: [ownTruth] } } };
  const chained = chainNotYet(outer, gap, inner, phrase, seats, innerSeats);
  if (chained) return { said, readings: [chained], settled: true };
  // "When the sentence denies the act, or says *not yet*, it says so of B alone and leaves A open" (`hooks.md#instead-el`).
  if (isOneSentence(outer.rule.says)) {
    const [, second] = sort === "person" ? (["A", "B"] as const) : (["P", "Q"] as const);
    if (replaces(inner) && phrase.words.includes(`{${second}}`) && deniesClaim(outer.rule.truth, gap) && (sort === "person" || outer.row !== NOT_ROW)) {
      return { said, readings: [{ truth: outer.rule.truth, seats: { ...seats, [gap]: innerSeats[second] } }], settled: true };
    }
    const people = gapsOf(outer.rule.says).includes("B");
    if (replaces(outer) && sort === "act" && (people || gap === "Q") && deniesClaim(inner.rule.truth, "A") && inner.row !== HOOK_ROW) {
      return { said, readings: [{ truth: inner.rule.truth, seats: { ...innerSeats, A: seats[people ? "B" : "A"]! } }], settled: true };
    }
  }
  // "Whatever the sentence says of that shared part, it says of each of the two" (`same-role-words.md#same-role-words`), so a
  // word that denies the act, or who does the two acts, says all it says of both. *Never* is about the times, and a denial after
  // a second act is a list of its own, "finished first" (`in-clause-hooks.md#parallel-chains`).
  const [pair, share, at] = phrase.sameRole ? [inner, outer, seats] as const : [outer, inner, innerSeats] as const;
  if (pair.row === SAME_ROLE_ROW && ONE_WORD.test(pair.rule.says) && deniesShared(share.rule.truth)) {
    const people = gapsOf(pair.rule.says).includes("B");
    const [first, second] = people ? (["A", "B"] as const) : (["P", "Q"] as const);
    if (SHARED_ACT.test(share.rule.says) ? people || share.row !== NOT_ROW : !people && SHARED_PEOPLE.test(share.rule.says)) {
      // The act phrase with the word fills a gap of the pair's sentence: its own act is the one said there.
      const seatOf = (name: Gap) => (share === outer ? innerSeats[name]! : name === gap ? innerSeats.P! : seats[name]!);
      return { said, readings: [{ truth: { all: [share.rule.truth, renamed(share.rule.truth, first, second)] }, seats: { ...at, A: at.A ?? seats.A!, [first]: seatOf(first), [second]: seatOf(second) } }], settled: true };
    }
  }
  if (own?.adverb) {
    // The adverb comes after the inner act phrase, so the inner words come first, and each act they name may be what the adverb is about.
    const each = Object.fromEntries(gapsOf(phrase.words).filter(sortOf).map((name) => [name, { truth: outer.rule.truth, seats: { ...seats, [gap]: innerSeats[name] }, hole: "A", deniesEach: false } satisfies Phrase]));
    const innerCovers: Said = { truth: inner.rule.truth, seats: { ...innerSeats, ...each, A: seats.A! } };
    // A stance "says how you stand toward the whole claim" (`verb-and-stance-joins.md#vp-clause-forms`), so what a list denies or closes is inside it.
    if (!phrase.adverb && VERB_AND_STANCE.test(own.words)) return { said, readings: [outerCovers(inner.rule.truth)], settled: true };
    return { said, readings: phrase.adverb ? [innerCovers] : [innerCovers, outerCovers(inner.rule.truth)], settled: true };
  }
  const place = own ? undefined : itemPlace(outer.rule.says, gap);
  const besideMore = own || (isOneSentence(outer.rule.says) && place) || NOT_YET_PAIR.test(outer.rule.says);
  if ((besideMore && VERB_AND_STANCE.test(phrase.words)) || (own && phrase.adverb && VERB_AND_ADVERBS.test(own.words))) {
    // An adverb of how or how much is about the act right where it is, and the one that says how often covers it (`word-reach.md#earlier-covers-later`).
    // "Two kinds of word are never item words, wherever they sit: a stance `/th/` word, which says how you stand toward the
    // whole claim" (`verb-and-stance-joins.md#vp-clause-forms`): so it covers the whole list it stands in, with whoever a
    // closed list of people shuts out ("nobody else does any of them", `joins.md#join-endings`), and the *not yet* after it,
    // with whom that is said of.
    return { said, readings: [stanceCovers], settled: true };
  }
  // "A *because* clause stays last, so the words before it cover it" (`because-and-iff.md#choosing-a-hinge`): a stance on the outcome covers the reason too.
  if (sort === "act" && VERB_AND_STANCE.test(phrase.words) && outer.rule.says.startsWith(`{A} {${gap}} `) && BECAUSE.test(outer.rule.says)) {
    return { said, readings: [stanceCovers], settled: true };
  }
  // A denied or closed list of one item is that item and no other (`joins.md#standalone-phrase`).
  const listed = place === "first" || (place === "only" && itemsOf(phrase, gap) > 1);
  const whole = outerCovers(listed || (outer.row === EXCEPT_ROW && sort === "person") ? bareOf(inner, sort) : inner.rule.truth);
  if (!own) {
    // Of a list of people and one of acts, "each of them does each act" (`verb-and-stance-joins.md#vp-clause-forms`), and
    // whoever a closed one shuts out does none of the acts: "nobody else does any of them" (`joins.md#join-endings`).
    if (!place && outer.row === AND_ROW && inner.row === AND_ROW) {
      return { said, readings: [{ truth: outerTruth, seats: { ...seats, [gap]: { ...filling(inner.rule.truth), ...noneOf(phrase, sort) } } }], settled: true };
    }
    // Beside *instead* a denial of who acts may be of each act, the one replaced and the one in its place, or of the
    // replacing: no page says which.
    if (twoDenials) return { said, readings: [outerCovers(inner.rule.truth)], settled: outer.row !== HOOK_ROW };
    const deniedAfter = sort === "person" && !isOneSentence(outer.rule.says) && deniesAct(outer.rule.truth, "A");
    if (deniedAfter) {
      const each = outerCovers(bareOf(inner, sort), true);
      // `zual … vul` is *each one does not* (`universals-domains.md#not-every`).
      return { said, readings: phrase.everyone || deniesTwo ? [each] : [whole, each], settled: true };
    }
    // A denial "reaches only the items in its list, and the rest of the sentence stands" (`joins.md#negation-u`), so one on the
    // people denies who does what the acts say, and one on the acts is what the people are said not to do: `zual … vul` is
    // *each one does not* (`universals-domains.md#not-every`).
    const ordered = [outer, inner].map(({ row }) => inTextOrder.has(row));
    const oneDenies = [outer, inner].some(isDenial) && !inner.row.startsWith(HOOK_ROW) && outer.row !== HOOK_ROW && !(ordered[1] && sort === "act");
    // A remark with *contrary to* is outside what is claimed (`word-reach.md#layer`), so it covers a denial of the people too.
    const remark = [outer.rule.says, phrase.words].map((words) => words.includes(REMARK));
    // A stance is toward the whole claim, a denial or a closed list of the people included; *everyone* is before it in text order.
    if (isOneSentence(outer.rule.says) && !ordered.every(Boolean)) {
      if (sort === "person" && STANCE_CLAUSE.test(outer.rule.says)) return { said, readings: [whole], settled: true };
      if (sort === "act" && VERB_AND_STANCE.test(phrase.words) && PEOPLE_AND_ACT.test(outer.rule.says)) return { said, readings: [whole], settled: false };
    }
    return { said, readings: [whole], settled: remark[0] || (sort === "act" && !remark[1] && (oneDenies || ordered.every(Boolean))) };
  }
  if (own.hook && phrase.sameRole) {
    // "In a chain `A WORD₁ B WORD₂ C`, each later word still relates its phrase to A" (`same-role-words.md#same-role-words`):
    // the hook replaces A alone, and B, "a second member of A's role", stays beside the one in A's place.
    const [first, second] = sort === "person" ? (["A", "B"] as const) : (["P", "Q"] as const);
    const does = (name: Gap): Truth => (sort === "person" ? { does: "P", who: name as "A" } : { does: name as "P", who: "A" });
    const besides: Phrase = { truth: { all: [does(first), does(second)] }, seats: { ...innerSeats, [first]: innerSeats[second], [second]: seats[second] }, hole: HOLE[sort], deniesEach: false };
    return { said, readings: [{ truth: outer.rule.truth, seats: { ...seats, [first]: innerSeats[first], [second]: besides } }], settled: true };
  }
  // "When A is an *and* list, B takes the place of every item in it" (`hooks.md#instead-el`); of another list no page says
  // whether the hook replaces it as a whole or each of its items. A list on the right "is finished first, and the whole list
  // becomes B" (`in-clause-hooks.md#parallel-chains`), and "closed `-l` says that item is the whole list"
  // (`joins.md#standalone-phrase`): so it still shuts out everyone else.
  if (own.hook && inner.row === AND_ROW && itemsOf(phrase, gap)) {
    const isB = replaces(outer) && !own.words.startsWith(`{${gap}}`);
    return { said, readings: [isB ? outerCovers(inner.rule.truth) : outerCovers(bareOf(inner, sort), true)], settled: true };
  }
  if (own.hook) return { said, readings: [whole, outerCovers(bareOf(inner, sort), true)], settled: true };
  // The outer join adds to "whichever you pick" of an inner list (`list-structure.md#fence-nesting`), so the inner list
  // closes itself alone; but a denied or closed list of one item is that item and no other (`joins.md#standalone-phrase`).
  // Beside a stance there is no outer list. A list after a same-role word "is finished first, and the whole list becomes B"
  // (`in-clause-hooks.md#parallel-chains`), so it closes who or what A is related to, and A is there beside it.
  const isB = own.sameRole && !own.words.startsWith(`{${gap}}`);
  const just = (!hasList(own) && !isB) || (itemsOf(phrase, gap) < 2 && (outer.row === NOT_ROW || itemsOf(own, gap) < 2));
  return { said, readings: [just ? whole : outerCovers(bareOf(inner, sort))], settled: true };
}

/** That both people do an act, and that a person does both acts: what a denial of a phrase with a same-role word is said of. */
const BOTH = {
  person: { all: [DOES, { does: "P", who: "B" }] },
  act: { all: [DOES, { does: "Q", who: "A" }] },
} as const satisfies Record<PhraseSort, Truth>;

/**
 * The words that deny a whole clause, and not the part that the two people or the two acts in it share: `xul` denies "every
 * clause it joins" (`sentence-linkers.md#sentence-linkers`), and `vuorn` "claims that it is false" of the sentence after it
 * (`stand-in-roles.md#speech-act-verbs`). `xun` is "and then not…" (`clause-sequence.md#clause-sequence`): it denies the act,
 * which two people share, and says nothing against who does two acts.
 */
const [NOT, THEN_NOT, IS_FALSE] = [joinWord("joiner", "not", ENDING.concrete), joinWord("joiner", "not", ENDING.named), joinWord("verb", "rankLess", ENDING.standInNamed)];
const DENIES_CLAUSE = { person: new RegExp(` (?:${NOT}|${IS_FALSE}) `), act: new RegExp(` (?:${NOT}|${THEN_NOT}|${IS_FALSE}) `) } as const satisfies Record<PhraseSort, RegExp>;

/** Two people with a word between them, and *not yet* after the act. */
const NOT_YET_PAIR = /^\{A\} \S+ \{B\} \{P\} th\S+\.$/;
/** What a gap for one person or act may stand for. */
type Member = NonNullable<Seats["A"]>;

/** Two people with a word between them, as a phrase. */
const PAIR = /^\{A\} \S+ \{B\}$/;

/**
 * What *not yet* says of a chain of three people. "In a chain `A WORD₁ B WORD₂ C`, each later word still relates its phrase to A"
 * (`same-role-words.md#same-role-words`), so *instead* on either word replaces the first person, and *not yet* is said of the
 * later two "alone and leaves A open" (`hooks.md#instead-el`); with no *instead* it is said of all three.
 */
function chainNotYet(outer: FiledRule, gap: Gap, inner: FiledRule, phrase: RulePhrase, seats: Seats, innerSeats: Seats): Said | undefined {
  const { says, truth } = outer.rule;
  if (!NOT_YET_PAIR.test(says) || !PAIR.test(phrase.words) || !(phrase.sameRole || replaces(inner)) || !("all" in truth)) return undefined;
  const [one, two] = [innerSeats.A!, innerSeats.B!];
  const [head, ...later] = gap === "A" ? [one, two, seats.B!] : [seats.A!, one, two];
  const [first, ...rest] = outer.row === HOOK_ROW || replaces(inner) ? later : [head!, ...later];
  const both = (a: Member, b: Member): Phrase => ({ truth: BOTH.person, seats: { T: 0, K: 0, A: a, B: b }, hole: HOLE.person, deniesEach: true });
  const ofB = truth.all.filter((part) => !JSON.stringify(part).includes('"A"'));
  return { truth: { all: [...ofB, { open: DOES }] }, seats: { ...seats, A: head!, B: rest.reduce<Member>(both, first!) } };
}

/** What is said of whoever, or whatever, a closed list around a phrase shuts out: that it goes with none of the members the phrase names. */
function noneOf({ words }: RulePhrase, sort: PhraseSort): Pick<Phrase, "shut"> {
  const named = gapsOf(words).filter((name) => sortOf(name) === sort);
  return named.length ? { shut: { all: named.map((name): Truth => ({ not: sort === "act" ? { does: name as "P", who: "A" } : { does: "P", who: name as "A" } })) } } : {};
}

/** An inner rule's truth, its list closing nothing but itself. */
const bareOf = ({ rule: { truth } }: FiledRule, sort: PhraseSort): Truth => withoutRest(truth, sort) ?? truth;

/** Whether a rule's join denies who acts or the act; the one on a stance denies only the grounds, and "the claim itself is untouched" (`verb-and-stance-joins.md#standalone-stance-joins`). */
const isDenial = ({ row, rule: { truth } }: FiledRule): boolean => row === NOT_ROW && JSON.stringify(truth).includes('"not"');

/** Whether a truth denies that the person of a gap does an act, or that someone does the act of a gap. */
const deniesAct = (truth: Truth, gap: Gap): boolean => ("all" in truth ? truth.all.some((part) => deniesAct(part, gap)) : "not" in truth && "does" in truth.not && [truth.not.who, truth.not.does].includes(gap as "A"));

/** Whether a truth says that the speaker does the act. */
const putsSpeaker = (truth: Truth): boolean => ("all" in truth ? truth.all.some(putsSpeaker) : "does" in truth && truth.who === "S");

/** Whether a rule's hook puts B in A's place (*instead*), so that A's part is denied. */
const replaces = ({ row, rule: { says, truth } }: FiledRule): boolean => row === HOOK_ROW && says.includes(` ${memberText("parser.HOOK_IN_CLAUSE", "instead")} `) && deniesAct(truth, "A");

/** A sentence of one person and one act, or a list of two, with one word after it. */
const SHARED_ACT = /^\{A\} \{P\}(?: \{Q\})? \S+\.$/;
/** A sentence of one or two people with one word after them, and one act. */
const SHARED_PEOPLE = /^\{A\}(?: \{B\})? z\S+ \{P\}\.$/;
/** A sentence with one word beside its gaps. */
const ONE_WORD = /^(?:\{\w\} )+[^\s{]+(?: \{\w\})+\.$/;
/** Whether a word on the act denies it at the plain time, *almost* among them, which leaves *never* out. */
const deniesShared = (truth: Truth): boolean => deniesAct("event" in truth ? { all: truth.event } : truth, "A");

/** Whether a truth denies what it says of a gap, at the plain time or at any. */
const deniesClaim = (truth: Truth, gap: Gap): boolean => deniesAct(truth, gap) || ("every" in truth && truth.of === "times" && !truth.but && deniesAct(truth.holds, gap));

/** The words on a claim that say how it is known, and the one that starts an imagined scene. */
const CHANNELS: ReadonlySet<string> = new Set(membersOf("overlay.evidential"));
const IMAGINED: ReadonlySet<string> = new Set(membersOf("overlay.notional"));
const stancesOf = (sentence: string): string[] => [...sentence.matchAll(/\bth([a-z]+)/g)].map((match) => match[1]!);

/** Whether a word of the text leaves someone's view (a word with a holder, `theyom{B:}`) or an imagined scene over the speaker's later statements. */
const frames = (words: string): boolean => words.includes("{B:}") || stancesOf(words).some((word) => IMAGINED.has(word));
/** Whether a statement ends such a frame: "Your later statements with no channel of their own" keep it, and it ends with "a new frame, a written statement word" (`word-reach.md#past-the-period`). */
const endsFrame = (words: string): boolean => words.startsWith("y") || stancesOf(words).some((word) => CHANNELS.has(word) || IMAGINED.has(word));

/**
 * The truths of one rule's sentences after another's. Where the first leaves a frame over them, the speaker claims nothing
 * of them; what the frame's own claim and theirs say may still clash inside it, and then a clash is right too. A channel
 * alone carries as well, and takes nothing back.
 */
function oneAfter(first: FiledRule, second: FiledRule): Said[] {
  const both = (one: Truth, two: Truth): Said => ({ truth: { all: [one, two] }, seats: FIRST_SEATS });
  if (!carriesOver(first, second)) return [both(first.rule.truth, second.rule.truth)];
  const said = both(gapsOf(first.rule.says).includes("Q") ? { all: [DOES, { does: "Q", who: isOneSentence(first.rule.says) ? "A" : "B" }] } : DOES, second.rule.truth);
  const clashes = rightAnswer(said, { truth: DOES, seats: FIRST_SEATS }).verdict === "clash";
  return [both(first.rule.truth, { open: second.rule.truth }), ...(clashes ? [said] : [])];
}

/** Whether the first of two sentences leaves a frame over the second, so that the speaker claims nothing of it. */
export const carriesOver = (first: FiledRule, second: FiledRule): boolean => frames(first.rule.says) && !endsFrame(second.rule.says);

/** The outer rule's truth where a phrase brings a frame into its first sentence, so that the later ones claim nothing, or ends in its last one the frame of the first. */
function framedAfter({ rule: { says } }: FiledRule, gap: Gap, phrase: RulePhrase, truth: Truth): Truth {
  const [first, ...later] = says.split(SENTENCES);
  if (!later.length || !("all" in truth)) return truth;
  const names = (part: Truth) => JSON.stringify(part).includes(`"${gap}"`);
  if (first!.includes(`{${gap}}`)) return frames(phrase.words) && !later.some(endsFrame) ? { all: truth.all.map((part) => (names(part) ? part : { open: part })) } : truth;
  return frames(first!) && endsFrame(phrase.words) ? { all: truth.all.map((part) => (names(part) && "claim" in part ? part.claim : part)) } : truth;
}

const sentencesOf = (text: string): string[] => text.split(SENTENCES);

/** Every text {@link refusalOf} may parse for a pair. */
export function textsOf({ said, builds: [build] }: PairSentence): string[] {
  if (build!.how !== "inside" || isOneSentence(build!.outer.rule.says)) return [said];
  return [said, ...sentencesOf(said), ...sentencesOf(fillPattern(build!.outer.rule.says, FIRST_SEATS))];
}

/** Why the parser refuses a pair's sentence, or undefined: a sentence of it that a rule says on its own must also parse on its own, or it is a short reply to the one before. */
export function refusalOf({ said, builds }: PairSentence, parse: (text: string) => string | undefined): string | undefined {
  const why = parse(said);
  if (why) return why;
  const [build] = builds;
  if (build!.how !== "inside" || isOneSentence(build!.outer.rule.says)) return undefined;
  const own = sentencesOf(fillPattern(build!.outer.rule.says, FIRST_SEATS));
  return sentencesOf(said).map((sentence, at) => (parse(own[at]!) ? undefined : parse(sentence))).find((one) => one !== undefined);
}

/** Every pair of the rules, as sentences: each sentence once, whichever pairs build it, and none that is one rule's own. */
export function pairsOf(rules: readonly FiledRule[], inTextOrder: ReadonlySet<string>): Pairs {
  const own = new Set(rules.map(({ rule }) => fillPattern(rule.says, FIRST_SEATS)));
  const found = new Map<string, PairSentence & { settled: boolean }>();
  const out = { tried: 0, regrouped: 0, noTruth: 0 };
  const add = (said: string, build: Build, readings: Said[], settled: boolean) => {
    if (own.has(said)) return;
    const before = found.get(said);
    if (!before) found.set(said, { said, builds: [build], readings, settled });
    else {
      before.builds.push(build);
      // Of two orders of covering, the one the text order of the two words gives is the sentence's.
      if (settled && !before.settled) Object.assign(before, { readings, settled });
      else if (settled === before.settled) before.readings.push(...readings);
    }
  };
  for (const outer of rules) {
    for (const inner of rules) {
      for (const gap of gapsOf(outer.rule.says)) {
        const sort = sortOf(gap);
        const phrase = sort && phraseOf(inner, sort, inTextOrder);
        // A gap that gives its word another role or ending holds one word, never a phrase.
        if (!sort || !phrase || outer.rule.says.includes(`{${gap}:`)) continue;
        out.tried++;
        const built = inside(outer, gap, sort, inner, phrase, inTextOrder);
        if (!built) out.regrouped++;
        else if (built === "noTruth" || (sort === "act" ? (saysKind(inner.rule.truth) && saysTime(outer.rule.truth)) || saysTo(outer.rule.truth) : saysTo(outer.rule.truth) && DENIES.test(JSON.stringify(inner.rule.truth)))) out.noTruth++;
        else add(built.said, { how: "inside", outer, gap, inner }, built.readings, built.settled);
      }
      out.tried++;
      const said = [outer, inner].map(({ rule }) => fillPattern(rule.says, FIRST_SEATS)).join(" ");
      add(said, { how: "after", first: outer, second: inner }, oneAfter(outer, inner), true);
    }
  }
  const sentences = [...found.values()].map(({ said, builds, readings }) => ({ said, builds, readings }));
  invariant(sentences.every(({ readings }) => readings.length), "a pair with no truth");
  return { ...out, sentences };
}
