// Pairs of truth rules (docs/meta/truth-check.md#truth-pairs): every two rules, one inside the other or one sentence after the
// other, with the truth the two give together. No parser, reader or solver has a part in a truth.
import { invariant } from "../assert.js";
import { memberText } from "../forms/set-jobs.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { membersOf } from "../grammar/sets.generated.js";
import type { GrammarFile } from "../grammar/types.js";
import { FIRST_SEATS, fillPattern, gapsOf, isOneSentence, type FiledRule } from "./rules.js";
import { ACT_DENIAL, DENIED_ACT, HOOK_ROW, JOIN_WORD, LINES, SAME_ROLE_ROW, WHOLE_DENIALS, deniesAct, eachDenied, innerCovers, joinOn, sortOf, widthOf, wordOf, type PhraseSort, type Word, type WordKind } from "./reach.js";
import { GAPS, type Gap, type Truth } from "./truth.js";
import { SPEAKER, partsOf, rangesOf, rightAnswer, type Phrase, type Said } from "./world.js";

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
  /** How many pairs say that someone is of the kind at one time and not another, do an act phrase to someone, say to whom nobody or not everybody did it, or point back at whoever a denial or a choice names: neither a small world nor a page gives them a truth. */
  noTruth: number;
};

/** The rows whose word takes its place in text order and reaches its whole clause: of two such words the earlier covers the later (`word-reach.md#earlier-covers-later`). */
export function rowsInTextOrder(files: readonly GrammarFile[]): Set<string> {
  const families = new Set(files.flatMap((file) => file.families ?? []).filter((family) => family.traits?.order === "text").map((family) => family.family));
  return new Set(files.flatMap((file) => file.constructions ?? []).filter(({ reads }) => reads && "family" in reads && reads.reach === "clause" && families.has(reads.family!)).map((row) => row.id));
}

const HOLE = { person: "P", act: "A" } as const satisfies Record<PhraseSort, Phrase["hole"]>;
/** The row of a sentence after *except*, which "takes out only the people or things it names" (`hooks.md#discourse-hooks`), so whom a closed list shuts out it does not name. */
const EXCEPT_ROW = "hook.except";

/** The part of a rule's sentence that another rule's gap can stand for: the act phrase of `{A} {P} …`, or the person phrase of `… {P}.`. */
type RulePhrase = { words: string; adverb: boolean; hook: boolean; sameRole: boolean; everyone: boolean };

/** A verb with adverbs after it: in a list they would go to the next verb (`putIn`). */
const VERB_AND_ADVERBS = /^\{P\}(?: (?:(?:w\S+ )?h\S+|\{T\}))+$/;

/** How many of a phrase's gaps are of one sort with a gap: the items of its list. */
const itemsOf = ({ words }: RulePhrase, gap: Gap): number => gapsOf(words).filter((name) => sortOf(name) === sortOf(gap)).length;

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

/** Whether a truth says that whoever does the act is of the kind, whether it tells one time from another, and whether it says to whom an act is done. What is so at every time tells none apart. */
const saysKind = (truth: Truth): boolean => JSON.stringify(truth).includes('"isA":"K","who":"A"');
const saysTime = (truth: Truth): boolean => !("every" in truth && truth.of === "times" && !truth.but && "does" in truth.holds) && JSON.stringify(truth).includes('"when":');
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

/** The truths a sentence may have; `noTruth` where no page gives it one. */
type Built = { said: string; readings: Said[] } | "noTruth";

const SENTENCES = /(?<=\.) /;

/** Whether a rule's first sentence is a question, which the next one answers. */
const isAsked = (says: string): boolean => says.startsWith(`${memberText("closed.turn", "question")} `);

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
  const truth = bareOf(inner.rule.truth, sort);
  return /"(?:not|oneOf|some|every|fact)"/.test(JSON.stringify(truth)) ? undefined : truth;
}

/** That a person does an act: the plain claim. */
const DOES: Truth = { does: "P", who: "A" };

/**
 * The outer rule's truth and seats where a later sentence of it says something about what a gap stood for in the first, by a
 * word that points back: the parts about it name the sort's other gap, which stands for {@link pointedAt}. Undefined for a
 * rule whose gap is in no later sentence but by its own word. The answer to a question has no such word: it says the whole
 * act phrase again, "the verb, the nouns, the `/h/` words, and a denial with `vul`" (`fill-ask-jobs.md#short-replies`).
 */
function pointingBack({ rule: { says, truth } }: FiledRule, gap: Gap, sort: PhraseSort, inner: FiledRule, phrase: RulePhrase): { truth: Truth; also: Truth } | "noTruth" | undefined {
  const [first, ...later] = says.split(SENTENCES);
  if (!later.length || isAsked(says) || !first!.includes(`{${gap}}`) || later.some((one) => one.includes(`{${gap}}`)) || !("all" in truth) || gap === "K" || gap === "J" || gap === "T") return undefined;
  const other = OTHER[gap];
  const names = (part: Truth, name: Gap) => "does" in part && [part.does, part.who].includes(name as "A");
  const [own, ...rest] = truth.all;
  if (!rest.some((part) => names(part, gap))) return undefined;
  const also = pointedAt(inner, phrase, sort);
  if (!also || gapsOf(says).includes(other)) return "noTruth";
  return { truth: { all: [own!, ...rest.map((part) => (names(part, gap) ? renamed(part, gap, other) : part))] }, also };
}

/** The word that takes the next sentence as its clause (`blarl`), a hinge with it, and the hinge whose clause is a reason (`thahum blarl`). With a period after it the clause is the next sentence, and says the same (`sentence-linkers.md#past-a-period`). */
const NEXT_CLAUSE = `${memberText("form.roleLetter", "extraNoun")}${memberText("form.wordMark", "hosted")}${joinOn("and", ENDING.standInLocked)}`;
const HINGE = new RegExp(` ${NEXT_CLAUSE}\\.? `);
const BECAUSE = new RegExp(` ${memberText("form.roleLetter", "stance")}${memberText("overlay.clauseHinge", "because")} ${NEXT_CLAUSE}\\.? `);

/** What ends a clause of a rule's sentence: its period, a clause join or a linker, and the word that takes the next sentence. */
const CLAUSE_END = new RegExp(`\\. | ${NEXT_CLAUSE} | ${memberText("form.roleLetter", "joiner")}\\S+ `);
/** Whether the clause of a person's gap denies its act by the act's own join (`DENIED_ACT`). */
const actDenied = (says: string, gap: Gap): boolean => says.slice(0, -1).split(CLAUSE_END).some((clause) => clause.includes(`{${gap}}`) && DENIED_ACT.join.test(clause));

/** That each of two members does an act, or a person each of two acts: the parts of a chain. */
const PAIR = {
  person: ["A", "B", DOES, { does: "P", who: "B" }],
  act: ["P", "Q", DOES, { does: "Q", who: "A" }],
} as const satisfies Record<PhraseSort, readonly [Gap, Gap, Truth, Truth]>;

/** A phrase as it is said: its word, its truth, what a denial of it says where its word does not say that, and what fills its gaps, another phrase of its own role among them. */
type Spoken = { word: Word; truth: Truth; sort: PhraseSort; seats: Partial<Record<Gap, Member>>; refused?: Truth };
/** Who does an act, or the act: a member of the world, or a phrase. */
type Member = number | Spoken;

/** The rule of each phrase of one word, by its words. */
type Phrases = ReadonlyMap<string, { filed: FiledRule; phrase: RulePhrase; sort: PhraseSort }>;
const phrasesOf = (rules: readonly FiledRule[], inTextOrder: ReadonlySet<string>): Phrases =>
  new Map(rules.flatMap((filed) => (["person", "act"] as const).flatMap((sort) => {
    const phrase = phraseOf(filed, sort, inTextOrder);
    return phrase && !/^\{\w\}$/.test(phrase.words) ? [[phrase.words, { filed, phrase, sort }] as const] : [];
  })));

/** A word around a phrase, as far as a denial of the phrase goes: whether it denies who acts or the act, whether it denies the clause as a whole, whether it is the act's own join, and whose word it is. */
type Around = Omit<Word, "kind"> & { kind?: WordKind } & { sort: PhraseSort; whole: boolean; ofAct?: boolean };
const wordsIn = (member: Member): Around[] => (typeof member === "number" ? [] : [{ ...member.word, sort: member.sort, whole: false }, ...Object.values(member.seats).flatMap(wordsIn)]);

/** What a sentence says where it denies a phrase among these words, by the line of the phrase's own word (reach.ts). */
function refusedBy({ word, truth, sort, refused }: Spoken, around: readonly Around[]): Truth | undefined {
  if (refused) return refused;
  const line = LINES[word.kind];
  if (!("denied" in line)) return undefined;
  if (line.denied.by === "act") return around.some((one) => one.ofAct) ? line.denied.says(truth) : undefined;
  // A denial is one with another only in the other role: in its own it is the other's item, and is denied as one. One after the
  // second act of a chain is a list of its own, "finished first" (`in-clause-hooks.md#parallel-chains`).
  const denies = around.some((one) => one.denies && (word.kind === "denial" ? one.sort !== sort && !one.offers && !(one.whole && sort === "act") : !one.whole && !(one.kind === "denial" && one.sort === sort)));
  return line.denied.by === "always" || denies ? line.denied.says(truth) : undefined;
}

/** A phrase for the small world, among the words around it. */
function phraseFor(spoken: Spoken, around: readonly Around[]): Phrase {
  const { word, truth, sort, seats } = spoken;
  const refused = refusedBy(spoken, around);
  const within = [...around, { ...word, sort, whole: false }];
  const named = gapsOf(Object.keys(seats).map((name) => `{${name}}`).join(" ")).filter((name) => sortOf(name) === sort);
  // "When the sentence lists acts too, nobody else does any of them" (`joins.md#join-endings`).
  const shut = sort === "act" && word.kind === "list" && around.some((one) => one.closes);
  return {
    truth, hole: HOLE[sort], width: widthOf(word),
    seats: { T: 0, K: 0, ...Object.fromEntries(Object.entries(seats).map(([name, member]) => [name, typeof member === "number" ? member : phraseFor(member, within)])) },
    ...(refused ? { refused } : {}),
    ...(shut ? { shut: { all: named.map((name): Truth => ({ not: { does: name as "P", who: "X" } })) } } : {}),
  };
}

/** A clause of who acts and the act. The small world lets the wider of the two cover the other. */
const clauseOf = (people: Member, acts: Member): Said => ({
  truth: DOES,
  seats: { T: 0, K: 0, A: typeof people === "number" ? people : phraseFor(people, wordsIn(acts)), P: typeof acts === "number" ? acts : phraseFor(acts, wordsIn(people)) },
});

/** A list's truth without what it says of whoever, or whatever, it leaves out. */
const bareOf = (truth: Truth, sort: PhraseSort): Truth => withoutRest(truth, sort) ?? truth;
const bare = (spoken: Spoken): Spoken => ({ ...spoken, truth: bareOf(spoken.truth, spoken.sort) });
const itemsIn = ({ seats, sort }: Spoken): number => Object.keys(seats).filter((name) => sortOf(name as Gap) === sort).length;
const isChain = ({ word: { kind } }: Spoken): boolean => kind === "instead" || kind === "sameRole";

/**
 * A chain of three: "each later word still relates its phrase to A" (`same-role-words.md#same-role-words`), so the later two
 * share the place beside the first, and *instead* on either word puts them in the first one's place.
 */
function chained(around: Spoken, gap: Gap, inner: Spoken): Spoken {
  const [first, second, one, two] = PAIR[inner.sort];
  // *A and B, instead I*: its first phrase is the list, and the speaker has no gap.
  const speaker = putsSpeaker(inner.truth);
  const listed: Spoken = { word: { kind: "list", denies: false, closes: false, offers: false }, truth: { all: [one, two] }, sort: inner.sort, seats: inner.seats, refused: eachDenied({ all: [one, two] }) };
  const [head, next] = speaker ? [listed, SPEAKER] : [inner.seats[first]!, inner.seats[second]!];
  const [start, ...later] = gap === first ? [head, next, around.seats[second]!] : [around.seats[first]!, head, next];
  const word = around.word.kind === "instead" ? around.word : inner.word.kind === "instead" ? inner.word : around.word;
  const both: Spoken = { word: { kind: "sameRole", denies: false, closes: false, offers: false }, truth: { all: [one, two] }, sort: inner.sort, seats: { [first]: later[0]!, [second]: later[1]! } };
  return { word, truth: { all: [word.kind === "instead" ? { not: one } : one, two] }, sort: inner.sort, seats: { [first]: start, [second]: both } };
}

/** The readings of an act phrase beside a word on who acts: two where no page says what a denial by that word is of (`unsettled`). */
function besidePeople(acts: Member, people: Member): Member[] {
  if (typeof acts === "number" || typeof people === "number") return [acts];
  const line = LINES[acts.word.kind];
  return "denied" in line && "unsettled" in line.denied && line.denied.unsettled === people.word.kind ? [acts, { ...acts, refused: { not: acts.truth } }] : [acts];
}

/** The clause of a phrase on who acts where a word before the clause denies its act, as a denial after the verb does (`ACT_DENIAL`). */
function deniedByWord(people: Spoken, act: number): Said[] {
  const acts: Spoken = { word: { kind: "denial", denies: true, closes: false, offers: false }, truth: { not: DOES }, sort: "act", seats: { P: act } };
  return besidePeople(acts, people).map((one) => clauseOf(people, one));
}

/** A phrase in a gap of another phrase of its role, whose items around do not count the gap. Two of them where no page says what *instead* puts another in the place of: the whole phrase, or each it names. */
function placed(around: Spoken, gap: Gap, inner: Spoken): Spoken[] {
  const put = (member: Member): Spoken => ({ ...around, seats: { ...around.seats, [gap]: member } });
  const [first, second] = PAIR[inner.sort];
  const { kind } = around.word;
  if (isChain(around) && isChain(inner)) return [chained(around, gap, inner)];
  if (kind === "instead" && gap === first && ["list", "denial", "every"].includes(inner.word.kind)) {
    const { truth } = bare(inner);
    const each = put({ ...inner, truth, refused: eachDenied(truth) });
    // "When A is an *and* list, B takes the place of every item in it" (`hooks.md#instead`); of another phrase no page says.
    const adds = inner.word.kind === "list" && ("all" in truth ? truth.all : [truth]).every((part) => "does" in part);
    return adds ? [each] : [put(inner), each];
  }
  if (inner.sort === "act" && innerCovers(around.word, inner.word)) return [{ ...inner, seats: Object.fromEntries(Object.entries(inner.seats).map(([name, member]) => [name, sortOf(name as Gap) ? put(member) : member])) }];
  // An inner list closes itself alone (`list-structure.md#fence-nesting`), but a denied or closed list of one item is that item
  // and no other (`joins.md#standalone-phrase`). After a same-role word "the whole list becomes B" (`in-clause-hooks.md#parallel-chains`),
  // with A there beside it, and an exception takes out only whom it names.
  const alone = itemsIn(inner) < 2 && (kind === "denial" || !itemsIn(around));
  return [put(kind === "every" || (["list", "denial"].includes(kind) && !alone) || (kind === "sameRole" && gap === second) ? bare(inner) : inner)];
}

/** The people and the act of a clause, each with the rule of its word; undefined where its words are not two such phrases. */
function sidesOf(says: string, phrases: Phrases): { person: string; act: string } | undefined {
  const [, person, act] = /^(.+?) (\{P\}.*)\.$/.exec(says) ?? /^(\{A\}) (\{K\})\.$/.exec(says) ?? [];
  const known = (words: string, sort: PhraseSort) => /^\{[AP]\}$/.test(words) || phrases.get(words)?.sort === sort;
  return person && act && known(person, "person") && known(act, "act") ? { person, act } : undefined;
}

/** The sentence of an outer rule with an inner rule's phrase in one of its gaps, its members in the order they are said, and the truths it may have; undefined where the words would not keep together. */
function inside(outer: FiledRule, gap: Gap, sort: PhraseSort, inner: FiledRule, phrase: RulePhrase, inTextOrder: ReadonlySet<string>, phrases: Phrases): Built | undefined {
  const { says } = outer.rule;
  const seats: Partial<Record<Gap, number>> = {};
  const innerSeats: Partial<Record<Gap, number>> = {};
  const next = { person: 0, act: 0 };
  for (const name of gapsOf(says)) {
    const of = sortOf(name);
    if (!of) continue;
    if (name !== gap) seats[name] = next[of]++;
    else for (const within of gapsOf(phrase.words)) if (sortOf(within)) innerSeats[within] = next[of]++;
  }
  const fixed = { T: 0, K: 0 };
  const pattern = putIn(outer, phraseOf(outer, sort, inTextOrder), gap, phrase, fillPattern(phrase.words, { ...innerSeats, ...fixed }));
  if (pattern === undefined) return undefined;
  const said = fillPattern(pattern, { ...seats, ...fixed });
  const spoken: Spoken = { word: wordOf(inner, phrase.words, sort, inTextOrder), truth: inner.rule.truth, sort, seats: innerSeats };
  /** The clause of a rule of one or two words with the phrase in its gap. */
  const clause = (clauseSays: string): Said[] | undefined => {
    const sides = sidesOf(clauseSays, phrases);
    if (!sides) return undefined;
    const side = (of: PhraseSort): Member[] => {
      const found = phrases.get(sides[of]);
      const own = gapsOf(sides[of]);
      if (!found) return [own[0] === gap ? spoken : (seats[own[0]!] ?? 0)];
      const around: Spoken = { word: wordOf(found.filed, sides[of], of, inTextOrder), truth: found.filed.rule.truth, sort: of, seats: Object.fromEntries(own.filter((name) => name !== gap && sortOf(name)).map((name) => [name, seats[name]!])) };
      return own.includes(gap) ? placed(around, gap, spoken) : [around];
    };
    return side("person").flatMap((people) => side("act").flatMap((acts) => besidePeople(acts, people).map((one) => clauseOf(people, one))));
  };
  const whole = clause(says);
  if (whole) return { said, readings: whole };
  const back = pointingBack(outer, gap, sort, inner, phrase);
  if (back === "noTruth") return "noTruth";
  const outerTruth = stated(framedAfter(outer, gap, phrase, back?.truth ?? outer.rule.truth), gap, inner.rule);
  const { reach } = LINES[spoken.word.kind];
  // A word about the whole claim, in a list of a clause or before a *because* clause, is about all of it (`LINES.stance`).
  const place = itemPlace(says, gap);
  if (sort === "act" && reach === "claim" && ((isOneSentence(says) && place) || (/^\S+ (\{\w\}) /.exec(says)?.[1] === `{${gap}}` && BECAUSE.test(says)))) {
    const about = (member: number): Phrase => ({ truth: outerTruth, seats: { ...fixed, ...seats, [gap]: member }, hole: "A", width: 0 });
    return { said, readings: [{ truth: spoken.truth, seats: { ...fixed, ...seats, ...Object.fromEntries(Object.entries(innerSeats).map(([name, member]) => [name, about(member)])) } }] };
  }
  // A clause of the sentence with a word of its own is read as that word's rule alone is, and the rest beside it.
  const parts = "all" in outerTruth ? outerTruth.all : [outerTruth];
  const own = [...phrases.values()].find(({ filed: { rule } }) => gapsOf(rule.says).includes(gap) && says.includes(rule.says.slice(0, -1)) && parts.some((part) => JSON.stringify(part) === JSON.stringify(rule.truth)));
  const [denied] = sort === "person" && ACT_DENIAL.word.test(says) ? parts.flatMap((part) => ("not" in part && "does" in part.not && part.not.who === gap ? [{ part, act: seats[part.not.does as "P"]! }] : [])) : [];
  const apart = own?.filed.rule.truth ?? denied?.part;
  const rest: Truth = apart ? { all: parts.filter((part) => JSON.stringify(part) !== JSON.stringify(apart)) } : outerTruth;
  // A word about its own act or noun leaves the clause after a hinge claimed (`LINES.adverb`).
  const truth = reach === "own" && HINGE.test(says) && "event" in rest ? { all: rest.event } : rest;
  // Its words around the phrase; an exception takes out only whom it names (`LINES.every`), and an inner list closes itself alone.
  const ofAct = sort === "person" && actDenied(says, gap);
  const around: Around = { denies: ofAct || deniesAct(truth, gap), closes: false, offers: false, whole: WHOLE_DENIALS[sort].test(says), ofAct, sort: sort === "act" ? "person" : "act" };
  const listed = place === "first" || (place === "only" && itemsIn(spoken) > 1) || (outer.row === EXCEPT_ROW && sort === "person");
  const line = LINES[spoken.word.kind];
  // An answer leaves out the question's stance word, and claims the plain act (`LINES.stance`).
  const dropped = isAsked(says) && "inAnswer" in line;
  invariant(!dropped || gapsOf(phrase.words).filter(sortOf).join("") === "P", () => `${said}: a stance word beside more than one act in a question`);
  const filled = dropped ? innerSeats.P! : phraseFor(listed ? bare(spoken) : spoken, [around]);
  const pointed = back ? { [OTHER[gap as "A"]]: phraseFor({ ...spoken, truth: back.also }, []) } : {};
  const beside = own ? clause(own.filed.rule.says)! : denied ? deniedByWord(spoken, denied.act) : [undefined];
  return { said, readings: beside.map((also) => ({ truth, seats: { ...fixed, ...seats, ...pointed, [gap]: filled }, ...(also ? { also } : {}) })) };
}

/** Everyone a truth says does the act. */
const doersOf = (truth: Truth): string[] => ("does" in truth ? [truth.who] : "not" in truth ? [] : partsOf(truth).flatMap(doersOf));
/**
 * A statement as someone's act, its content claimed too where the phrase in its gap makes you alone the one who states it:
 * "With yourself as the subject (`zuwen`)", `varn` also claims the sentence after it (`stand-in-roles.md#speech-act-verbs`).
 * *We* is about others too, as its question shows.
 */
function stated(truth: Truth, gap: Gap, { truth: said, asks }: FiledRule["rule"]): Truth {
  if (!("fact" in truth) || truth.fact !== "states" || truth.who !== gap) return truth;
  const doers = [said, ...(asks ? [asks.truth] : [])].flatMap(doersOf);
  return doers.length && doers.every((who) => who === "S") ? { all: [truth, truth.claim] } : truth;
}

/** Whether a truth says that the speaker does the act. */
const putsSpeaker = (truth: Truth): boolean => ("all" in truth ? truth.all.some(putsSpeaker) : "does" in truth && truth.who === "S");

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

/** Every pair of the rules, as sentences: each sentence once, whichever pairs build it, and none that is one rule's own. `all` is every rule of the grammar, among which a rule of two words finds the rule of each. */
export function pairsOf(rules: readonly FiledRule[], inTextOrder: ReadonlySet<string>, all: readonly FiledRule[] = rules): Pairs {
  const phrases = phrasesOf(all, inTextOrder);
  const own = new Set(rules.map(({ rule }) => fillPattern(rule.says, FIRST_SEATS)));
  const found = new Map<string, PairSentence>();
  const out = { tried: 0, regrouped: 0, noTruth: 0 };
  const add = (said: string, build: Build, readings: Said[]) => {
    if (own.has(said)) return;
    const before = found.get(said);
    if (!before) found.set(said, { said, builds: [build], readings });
    else {
      before.builds.push(build);
      const known = new Set(before.readings.map((one) => JSON.stringify(one)));
      before.readings.push(...readings.filter((one) => !known.has(JSON.stringify(one))));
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
        const built = inside(outer, gap, sort, inner, phrase, inTextOrder, phrases);
        if (!built) out.regrouped++;
        else if (built === "noTruth" || (sort === "act" ? (saysKind(inner.rule.truth) && saysTime(outer.rule.truth)) || saysTo(outer.rule.truth) : saysTo(outer.rule.truth) && DENIES.test(JSON.stringify(inner.rule.truth)))) out.noTruth++;
        else add(built.said, { how: "inside", outer, gap, inner }, built.readings);
      }
      out.tried++;
      const said = [outer, inner].map(({ rule }) => fillPattern(rule.says, FIRST_SEATS)).join(" ");
      add(said, { how: "after", first: outer, second: inner }, oneAfter(outer, inner));
    }
  }
  const sentences = [...found.values()];
  invariant(sentences.every(({ readings }) => readings.length), "a pair with no truth");
  return { ...out, sentences };
}
