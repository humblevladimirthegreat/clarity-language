// Pairs of truth rules (docs/meta/solver.md#truth-pairs): every two rules, one inside the other or one sentence after the
// other, with the truth the two give together. No parser, reader or solver has a part in a truth.
import { invariant } from "../assert.js";
import type { GrammarFile } from "../grammar/types.js";
import { FIRST_SEATS, fillPattern, gapsOf, isOneSentence, type FiledRule } from "./rules.js";
import { GAPS, type Gap, type Truth } from "./truth.js";
import { rangesOf, type Phrase, type Said, type Seats } from "./world.js";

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
  /** How many pairs say that someone is of the kind at a time, or do an act phrase to someone: a small world gives neither a truth. */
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

/** The row of a sentence after *except*, which "takes out only the people or things it names" (`hooks.md#discourse-hooks`), so whom a closed list shuts out it does not name. */
const EXCEPT_ROW = "hook.except";

/** The rows of the lists that add their items and of those that deny them. */
const AND_ROW = "joinSeries.and";
const NOT_ROW = "joinSeries.not";

/** The part of a rule's sentence that another rule's gap can stand for: the act phrase of `{A} {P} …`, or the person phrase of `… {P}.`. */
type RulePhrase = { words: string; adverb: boolean; hook: boolean; everyone: boolean };

/** How many of a phrase's gaps are of one sort with a gap: the items of its list. */
const itemsOf = ({ words }: RulePhrase, gap: Gap): number => gapsOf(words).filter((name) => sortOf(name) === sortOf(gap)).length;

function phraseOf({ row, rule: { says } }: FiledRule, sort: PhraseSort, inTextOrder: ReadonlySet<string>): RulePhrase | undefined {
  if (!isOneSentence(says)) return undefined;
  const words = sort === "act" ? /^\{A\} (\{[PK]\}.*)\.$/.exec(says)?.[1] : /^(.+) \{P\}\.$/.exec(says)?.[1];
  const others: readonly string[] = sort === "act" ? GAPS.person : GAPS.act;
  if (!words || gapsOf(words).some((gap) => others.includes(gap))) return undefined;
  return { words, adverb: sort === "act" && inTextOrder.has(row), hook: row === HOOK_ROW, everyone: sort === "person" && inTextOrder.has(row) };
}

/**
 * The outer rule's pattern with the inner phrase's words, already filled, in a gap; undefined where the words would not
 * keep together, so that the sentence is another one:
 *
 * - a list closes "every item back to the last fence" (`joins.md#join-series-ending-shared`), so a list stands only first
 *   among the items of another;
 * - "a list join after the hook is finished first" (`in-clause-hooks.md#parallel-chains`), so a phrase with a hook is no
 *   item of a list, and a second hook pairs with the chain's first phrase;
 * - "a word before a verb belongs to that verb" (`verb-and-stance-joins.md#vp-clause-forms`), so a verb in a list has its
 *   adverb before it, and only from the second verb on: before the first, the adverb is the clause's.
 */
function putIn(outer: FiledRule, own: RulePhrase | undefined, gap: Gap, inner: RulePhrase, filled: string): string | undefined {
  const { says } = outer.rule;
  const put = (words: string) => says.replaceAll(`{${gap}}`, words);
  // A kind word after a join with no item is the kind the join ranges over (`universals-domains.md#universals-domains-generics`), and one before a verb of a list is an adjective of the noun.
  if (says.includes(`{${gap}} {K}`) && (!inner.words.includes(" ") || inner.everyone)) return undefined;
  if (own && inner.words.startsWith("{K}") && own.words !== `{${gap}}` && itemsOf(own, gap) > 1) return undefined;
  // Another role, an adverb after the whole act phrase, or a member: nothing regroups.
  if (!own || own.adverb || inner.words === `{${gap}}` || /^\{\w\}$/.test(inner.words)) return put(filled);
  const second = own.words.includes(`} {${gap}}`);
  if (inner.adverb) {
    if (own.hook) return own.words.endsWith(`{${gap}}`) ? put(filled) : undefined;
    const [verb, ...adverb] = filled.split(" ");
    return second ? put([...adverb, verb].join(" ")) : undefined;
  }
  return second || inner.hook ? undefined : put(filled);
}

/** Whether a truth says that whoever does the act is of the kind, whether it names a time, and whether it says to whom an act is done. */
const saysKind = (truth: Truth): boolean => JSON.stringify(truth).includes('"isA":"K","who":"A"');
const saysTime = (truth: Truth): boolean => JSON.stringify(truth).includes('"when":');
const saysTo = (truth: Truth): boolean => /"does":"[PQ]"[^{}]*"to":/.test(JSON.stringify(truth));

/** A closed list's truth without the part that shuts out everyone or everything the list leaves out; undefined when it has no such part. */
function withoutRest(truth: Truth, sort: PhraseSort): Truth | undefined {
  if (!("all" in truth)) return undefined;
  const isRest = (part: Truth): boolean => "every" in part && !!part.but && "not" in part.holds && rangesOf(part)[0]!.range === sort;
  const kept = truth.all.filter((part) => !isRest(part));
  if (kept.length === truth.all.length) return undefined;
  return kept.length === 1 ? kept[0]! : { all: kept };
}

/** The truths a sentence may have, and whether the text order of its two words settled which covers which. */
type Built = { said: string; readings: Said[]; settled: boolean };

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
  const denied = outer.row === EXCEPT_ROW && sort === "act" && itemsOf(phrase, gap) > 1 ? { denied: bareOf(inner, sort) } : {};
  const outerCovers = (truth: Truth, deniesEach = false): Said => ({ truth: outer.rule.truth, seats: { ...seats, [gap]: { truth, seats: innerSeats, hole: HOLE[sort], deniesEach, ...denied } } });
  if (own?.adverb) {
    // The adverb comes after the inner act phrase, so the inner words come first, and each act they name may be what the adverb is about.
    const each = Object.fromEntries(gapsOf(phrase.words).filter(sortOf).map((name) => [name, { truth: outer.rule.truth, seats: { ...seats, [gap]: innerSeats[name] }, hole: "A", deniesEach: false } satisfies Phrase]));
    const innerCovers: Said = { truth: inner.rule.truth, seats: { ...innerSeats, ...each, A: seats.A! } };
    return { said, readings: phrase.adverb ? [innerCovers] : [innerCovers, outerCovers(inner.rule.truth)], settled: true };
  }
  const whole = outerCovers(outer.row === EXCEPT_ROW && sort === "person" ? bareOf(inner, sort) : inner.rule.truth);
  if (!own) {
    const crossed = twoLists(outer, inner, seats, innerSeats);
    // The page's lists are two of things. A list of acts takes the same *respectively*, but there "one clause holds several acts
    // by one subject" (`verb-and-stance-joins.md#vp-clause-forms`), so each person doing each act is a reading too.
    if (crossed) return { said, readings: [...crossed, whole], settled: true };
    // "With two `u` lists in one clause, you deny every pairing" (`joins.md#negation-u`): the two denials are one.
    const deniedAfter = sort === "person" && !isOneSentence(outer.rule.says) && deniesAct(outer.rule.truth);
    if (inner.row === NOT_ROW && (outer.row === NOT_ROW || deniedAfter)) return { said, readings: [outerCovers({ not: inner.rule.truth })], settled: true };
    if (deniedAfter) {
      const each = outerCovers(bareOf(inner, sort), true);
      // `zual … vul` is *each one does not* (`universals-domains.md#not-every`).
      return { said, readings: phrase.everyone ? [each] : [whole, each], settled: true };
    }
    // A denial "reaches only the items in its list, and the rest of the sentence stands" (`joins.md#negation-u`), so one on the
    // people denies who does what the acts say, and one on the acts is what the people are said not to do: `zual … vul` is
    // *each one does not* (`universals-domains.md#not-every`).
    const ordered = [outer, inner].map(({ row }) => inTextOrder.has(row));
    const denies = [outer, inner].some(({ row }) => row === NOT_ROW) && !inner.row.startsWith(HOOK_ROW) && outer.row !== HOOK_ROW && !(ordered[1] && sort === "act");
    return { said, readings: [whole], settled: sort === "act" && (denies || ordered.every(Boolean)) };
  }
  // No page says whether a hook that replaces a list replaces it as a whole or each of its items.
  if (own.hook) return { said, readings: [whole, outerCovers(bareOf(inner, sort), true)], settled: true };
  // The outer join adds to "whichever you pick" of an inner list (`list-structure.md#fence-nesting`), so the inner list
  // closes itself alone; but a denied or closed list of one item is that item and no other (`joins.md#standalone-phrase`).
  const just = itemsOf(phrase, gap) < 2 && (outer.row === NOT_ROW || itemsOf(own, gap) < 2);
  return { said, readings: [just ? whole : outerCovers(bareOf(inner, sort))], settled: true };
}

/** An inner rule's truth, its list closing nothing but itself. */
const bareOf = ({ rule: { truth } }: FiledRule, sort: PhraseSort): Truth => withoutRest(truth, sort) ?? truth;

/** Whether a truth denies that the person of its gap does the act. */
const deniesAct = (truth: Truth): boolean => ("all" in truth ? truth.all.some(deniesAct) : "not" in truth && "does" in truth.not && truth.not.who === "A");

/**
 * The truths of a clause with an *and*-list of two people and one of two acts: "Two *and*-lists in one clause do not say who
 * goes with what" (`list-structure.md#respectively`), so each of the four has a part and no pairing is claimed. What a
 * closed list of the two shuts out is kept as a second truth, since the page does not speak of it.
 */
function twoLists(outer: FiledRule, inner: FiledRule, seats: Seats, innerSeats: Seats): Said[] | undefined {
  const gaps = [...gapsOf(outer.rule.says), ...gapsOf(inner.rule.says)];
  if (outer.row !== AND_ROW || inner.row !== AND_ROW || !gaps.includes("B") || !gaps.includes("Q")) return undefined;
  const does = (who: "A" | "B" | "X", act: "P" | "Q" | "Y"): Truth => ({ does: act, who });
  const parts: Truth[] = [{ some: [does("A", "P"), does("A", "Q")] }, { some: [does("B", "P"), does("B", "Q")] }, { some: [does("A", "P"), does("B", "P")] }, { some: [does("A", "Q"), does("B", "Q")] }];
  const rests: Truth[] = [outer, inner].flatMap(({ rule }): Truth[] => {
    if (withoutRest(rule.truth, "person")) return [{ every: "X", of: "people", but: ["A", "B"], holds: { all: [{ not: does("X", "P") }, { not: does("X", "Q") }] } }];
    if (withoutRest(rule.truth, "act")) return [{ every: "Y", of: "acts", but: ["P", "Q"], holds: { all: [{ not: does("A", "Y") }, { not: does("B", "Y") }] } }];
    return [];
  });
  const members = Object.fromEntries((["A", "B", "P", "Q"] as const).map((gap) => [gap, [seats[gap], innerSeats[gap]].find((at) => typeof at === "number")!]));
  return [{ truth: { all: parts }, seats: members }, ...(rests.length ? [{ truth: { all: [...parts, ...rests] }, seats: members }] : [])];
}

/** Why the parser refuses a pair's sentence, or undefined: a sentence of it that a rule says on its own must also parse on its own, or it is a short reply to the one before. */
export function refusalOf({ said, builds }: PairSentence, parse: (text: string) => string | undefined): string | undefined {
  const why = parse(said);
  if (why) return why;
  const [build] = builds;
  if (build!.how !== "inside" || isOneSentence(build!.outer.rule.says)) return undefined;
  const sentences = (text: string) => text.split(/(?<=\.) /);
  const own = sentences(fillPattern(build!.outer.rule.says, FIRST_SEATS));
  return sentences(said).map((sentence, at) => (parse(own[at]!) ? undefined : parse(sentence))).find((one) => one !== undefined);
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
        else if (sort === "act" && ((saysKind(inner.rule.truth) && saysTime(outer.rule.truth)) || saysTo(outer.rule.truth))) out.noTruth++;
        else add(built.said, { how: "inside", outer, gap, inner }, built.readings, built.settled);
      }
      out.tried++;
      const said = [outer, inner].map(({ rule }) => fillPattern(rule.says, FIRST_SEATS)).join(" ");
      add(said, { how: "after", first: outer, second: inner }, [{ truth: { all: [outer.rule.truth, inner.rule.truth] }, seats: FIRST_SEATS }], true);
    }
  }
  const sentences = [...found.values()].map(({ said, builds, readings }) => ({ said, builds, readings }));
  invariant(sentences.every(({ readings }) => readings.length), "a pair with no truth");
  return { ...out, sentences };
}
