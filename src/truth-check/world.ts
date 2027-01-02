// The small worlds of the truth check (docs/meta/truth-check.md#truth-check): their members, what a truth says of them, and the
// right answer to a question, by counting. No parser, reader or solver has a part in it.
import { assertNever, invariant } from "../assert.js";
import { FACTS } from "./facts.js";
import { GAPS, type Act, type Gap, type Truth, type VARS, type When, type Who } from "./truth.js";

/** How many people and acts a statement and its question may name between them. */
export const NAMED = { person: 3, act: 3 } as const;
/** How many people beside the speaker and how many acts a world has at least, so one of each is always unnamed: the speaker, where neither sentence names them. */
export const SIZE = { person: NAMED.person, act: NAMED.act + 1 } as const;
/** The speaker's place among the people. */
export const SPEAKER = -1;
/** The time `{T}` names. The plain time is this one or the other, in turn. */
export const NAMED_TIME = 0;
const PLAIN_TIMES = [NAMED_TIME, 1] as const;
/** The time before the plain one. No page says whether it is one `{T}` names, so a range that leaves `{T}` out says nothing of it. */
export const EARLIER = 2;
/** The ways things may be: this world's own, and two others, so that two claims that each may be need not hold together. */
const WAYS = [0, 1, 2] as const;
/** The levels of the scale: how many of its facts hold is how much of it a person has. */
const LEVELS = [0, 1, 2] as const;

/** An act gap filled with *is of the kind* (`{A} {K}.`), which has no time. */
export const IS_KIND = "kind";

/**
 * A gap filled with a phrase (pairs.ts): its truth with one gap, the `hole`, left for what the sentence around it gives. An act
 * phrase leaves the person who acts (`A`), a person phrase the act (`P`). Where a phrase does a phrase, the one with the greater
 * `width` covers the other, and of two of one width the people's does (reach.ts). `refused` is what the sentence says where it
 * denies the phrase, when that is not that its truth does not hold. `shut` is what is said of whoever a closed list of people
 * shuts out, when that is not that the act phrase as a whole does not hold. `bound` is what the variables around the phrase stand
 * for, where its truth names them. `made` is one the count makes itself, of what is said around a phrase of the sentence, and `within`
 * one that another covers, so that it covers no event around it.
 */
export type Phrase = { truth: Truth; seats: Seats; hole: "A" | "P"; width: number; refused?: Truth; shut?: Truth; bound?: Bound; made?: true; within?: true };

/** What each gap of a pattern stands for: a member of the world, or a phrase. `{T}` and `{K}` have one member each. */
export type Seats = Partial<Record<Gap, number | typeof IS_KIND | Phrase>>;

/** One yes-or-no fact of a world: a person does an act at a time, perhaps to someone, is of a kind, has a level of the scale, or a named fact holds. `way` is there on a fact of another way things may be. */
export type Fact = ({ who: number; act: number; time: number; to?: number } | { who: number; kind: "K" | "J"; time?: number } | { who: number; level: number; time: number } | { named: string }) & { way?: number };

/** A world as far as two truths read it: the time a plain sentence is about, and each fact they read. */
export type World = { plain: number; facts: { fact: Fact; holds: boolean }[] };

/** The facts read so far; a fact's place in the list is its place in a world. */
type Facts = { list: Fact[]; at: Map<string, number>; people: number; acts: number };

/** A world being searched: whether each fact holds, by its place, undefined where it is not settled yet, and the first unsettled fact a truth read in it (`firstWorld`). */
type Settled = { facts: (boolean | undefined)[]; open: number | undefined };
/** A world with nothing settled: a truth that holds or not in it does so in every world. */
const nothingSettled = (): Settled => ({ facts: [], open: undefined });

/** A truth with its seats and its plain time put in: whether it holds in a world, undefined while the facts settled so far leave it open. */
type Holds = (world: Settled) => boolean | undefined;

function readFact(facts: Facts, fact: Fact): Holds {
  const key = JSON.stringify(fact);
  let at = facts.at.get(key);
  if (at === undefined) {
    facts.at.set(key, (at = facts.list.length));
    facts.list.push(fact);
  }
  const place = at;
  return (world) => {
    const holds = world.facts[place];
    if (holds === undefined) world.open ??= place;
    return holds;
  };
}

const not = (part: Holds): Holds => (world) => {
  const holds = part(world);
  return holds === undefined ? undefined : !holds;
};
/** Whether one of the parts is `decides`; the other way round when all of them are settled and none is. */
const decidedBy = (decides: boolean, parts: readonly Holds[]): Holds => (world) => {
  let open = false;
  for (const part of parts) {
    const holds = part(world);
    if (holds === decides) return decides;
    if (holds === undefined) open = true;
  }
  return open ? undefined : !decides;
};
const allOf = (parts: readonly Holds[]): Holds => decidedBy(false, parts);
const someOf = (parts: readonly Holds[]): Holds => decidedBy(true, parts);
const exactlyOne = (parts: readonly Holds[]): Holds => (world) => {
  const held = parts.map((part) => part(world));
  const yes = held.filter((holds) => holds === true).length;
  return yes > 1 ? false : held.includes(undefined) ? undefined : yes === 1;
};

/** How many of the parts hold, at the least and at the most, while some are open. */
function between(parts: readonly Holds[], world: Settled): { least: number; most: number } {
  const held = parts.map((part) => part(world));
  const least = held.filter((holds) => holds === true).length;
  return { least, most: least + held.filter((holds) => holds === undefined).length };
}

type Bound = { X?: number; Y?: number; W?: number };

const upTo = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** The sort of thing a truth's `every` or `any` ranges over. */
export type Range = keyof typeof VARS;
const rangeOf = (name: keyof Bound): Range => (name === "X" ? "person" : name === "Y" ? "act" : "time");

/** The truths a truth is made of. */
export function partsOf(truth: Truth): readonly Truth[] {
  if ("does" in truth || "isA" in truth || "more" in truth) return [];
  if ("fact" in truth) return ["claim" in truth ? [truth.claim] : [], "from" in truth ? [truth.from] : []].flat();
  if ("not" in truth) return [truth.not];
  if ("open" in truth) return [truth.open];
  if ("may" in truth) return [truth.may];
  if ("if" in truth) return [truth.if, truth.then];
  if ("all" in truth) return truth.all;
  if ("event" in truth) return truth.event;
  if ("some" in truth) return truth.some;
  if ("oneOf" in truth) return truth.oneOf;
  return [truth.holds];
}

/** Each `every`, `any` and `count` of a truth, with the sort it ranges over. */
export function rangesOf(truth: Truth): { of: string; range: Range }[] {
  const own = "every" in truth ? truth.every : "any" in truth ? truth.any : "count" in truth ? truth.count : undefined;
  return [...(own && "of" in truth ? [{ of: truth.of, range: rangeOf(own) }] : []), ...partsOf(truth).flatMap(rangesOf)];
}

/** The people or the acts that seats name, their phrases' among them. */
export const membersIn = (seats: Seats, sort: "person" | "act"): number[] =>
  Object.entries(seats).flatMap(([gap, at]) => (typeof at === "object" ? membersIn(at.seats, sort) : typeof at === "number" && (GAPS[sort] as readonly string[]).includes(gap) ? [at] : []));

/** Whether a truth says that the speaker acts: whoever says *we* is among the ones the phrase names, though no gap names them (`zayam`). */
const NAMES_SPEAKER = /"does":"\w","who":"S"/;

/** Where a truth is read: the time that is plain there, and the way things may be, 0 this world's own. */
type Here = { plain: number; way: number };

/** The truth with its two people, or its two acts, in each other's place. */
const swapped = (truth: Truth, [a, b]: readonly [string, string]): Truth =>
  JSON.parse(JSON.stringify(truth), (key, value: unknown) => (key === "every" || key === "any" || key === "count" || key === "of" || key === "fact" ? value : value === a ? b : value === b ? a : value)) as Truth;

/** A truth in words that two equal claims share: each name as the member it stands for, a phrase as its own truth, and what holds together in one order. */
function claimText(truth: Truth, seats: Seats, bound: Bound, here: Here): string {
  const known: Record<string, unknown> = { ...seats, ...bound, S: SPEAKER };
  const put = (one: unknown): string => JSON.stringify(one, (key, value: unknown) => {
    if (key === "all" && Array.isArray(value)) return value.map(put).sort();
    if (typeof value !== "string" || known[value] === undefined || ["every", "any", "count", "of", "isA", "fact"].includes(key)) return value;
    const at = known[value];
    return typeof at === "object" ? claimText((at as Phrase).truth, (at as Phrase).seats, {}, here) : at;
  });
  const words = put(truth);
  return here.plain === NAMED_TIME ? `${words} at T` : words;
}

/** Puts seats and a plain time in a truth, and adds each fact it reads to `facts`. */
function ground(truth: Truth, seats: Seats, here: Here, facts: Facts, bound: Bound = {}): Holds {
  const way = here.way ? { way: here.way } : {};
  const seat = (name: Who | Act): number | typeof IS_KIND | Phrase => {
    if (name === "S") return SPEAKER;
    const at = name === "X" || name === "Y" ? bound[name] : seats[name];
    invariant(at !== undefined, `the truth names ${name}, which nothing fills`);
    return at;
  };
  const time = (when: When): number => {
    if (when === "plain") return here.plain;
    if (when === "T") return NAMED_TIME;
    if (when === "earlier") return EARLIER;
    invariant(bound.W !== undefined, "the truth names the time W, which nothing fills");
    return bound.W;
  };
  /** Of who acts and the act, the phrase that covers the other; undefined where neither is one. */
  const covering = (who: ReturnType<typeof seat>, act: ReturnType<typeof seat>): Phrase | undefined =>
    typeof who === "object" && !(typeof act === "object" && act.width > who.width) ? who : typeof act === "object" ? act : undefined;
  /** The seats of a phrase that covers, with who acts or the act in its hole. */
  const holding = (over: Phrase, who: ReturnType<typeof seat>, act: ReturnType<typeof seat>): Seats => {
    const other = over === who ? act : who;
    return { ...over.seats, [over.hole]: typeof other === "object" ? { ...other, within: true } : other };
  };
  /** That a person does an act, where either may be a phrase: the truth of the one that covers, said of the other. */
  const does = (who: ReturnType<typeof seat>, act: ReturnType<typeof seat>, plain: number): Holds => {
    const over = covering(who, act);
    if (over) return ground(over.truth, holding(over, who, act), { plain, way: here.way }, facts, over.bound);
    invariant(typeof who === "number" && typeof act !== "object", "a kind is no person");
    return readFact(facts, act === IS_KIND ? { who, kind: "K", ...way } : { who, act, time: plain, ...way });
  };
  /** The truth said of each person or act a phrase names, where a phrase fills one of these gaps: the phrase's own truth, with this one as what is done, or as who does it; with `denied`, what the sentence says where it denies that of the phrase. */
  const ofPhrase = (gaps: readonly (Who | Act | undefined)[], denied?: Truth): Holds | undefined => {
    const gap = gaps.find((name): name is "A" | "B" | "P" | "Q" => name !== undefined && name !== "S" && name !== "X" && name !== "Y" && typeof seats[name] === "object");
    if (gap === undefined) return undefined;
    const phrase = seats[gap] as Phrase;
    const [hole, other] = gap === "A" || gap === "B" ? (["A", "B"] as const) : (["P", "Q"] as const);
    const around = denied ?? truth;
    const [said, others] = gap === hole ? [around, seats] : [swapped(around, [hole, other]), { ...seats, [hole]: seats[other], [other]: seats[hole] } as Seats];
    return ground(denied ? phrase.refused! : phrase.truth, { ...phrase.seats, [phrase.hole]: { truth: said, seats: others, hole, width: 0, bound, made: true } }, here, facts);
  };
  const person = (name: Who): number => {
    const at = seat(name);
    invariant(typeof at === "number", `the truth names ${name}, which is no person`);
    return at;
  };
  /** Whether a gap an `every` or `any` leaves out speaks of a member: it stands for the member, or its phrase names it or ranges over it. */
  const speaksOf = (gap: Gap, range: Range, member: number): Holds => {
    if (range === "time") return () => member === NAMED_TIME;
    const at = seats[gap];
    if (typeof at === "object" && member === SPEAKER && range === "person" && NAMES_SPEAKER.test(JSON.stringify(at.truth))) return () => true;
    if (typeof at !== "object" || membersIn(at.seats, range).includes(member)) return () => typeof at === "object" || at === member;
    return someOf(rangesOf(at.truth).filter((one) => one.range === range).map(({ of }) => (of === "K" || of === "J" ? readFact(facts, { who: member, kind: of, ...way }) : () => true)));
  };
  const inWay = (part: Truth, to: number): Holds => ground(part, seats, { plain: here.plain, way: to }, facts, bound);
  const each = (parts: readonly Truth[]): Holds[] => parts.map((part) => inWay(part, here.way));
  if ("does" in truth) {
    const at = time(truth.when ?? "plain");
    if (truth.to === undefined) return does(seat(truth.who), seat(truth.does), at);
    const act = seat(truth.does);
    invariant(typeof act === "number", "a phrase does nothing to someone");
    return ofPhrase([truth.who, truth.to]) ?? allOf([does(person(truth.who), act, at), readFact(facts, { who: person(truth.who), act, time: at, to: person(truth.to), ...way })]);
  }
  if ("isA" in truth) return ofPhrase([truth.who]) ?? readFact(facts, { who: person(truth.who), kind: truth.isA, ...(truth.when ? { time: time(truth.when) } : {}), ...way });
  if ("more" in truth) {
    const [most, least] = [[truth.more, truth.when], [truth.than, truth.thanWhen ?? truth.when]] as const;
    const levels = ([name, when]: readonly [Who, When | undefined]): Holds[] => LEVELS.map((level) => readFact(facts, { who: person(name), level, time: time(when ?? "plain"), ...way }));
    const inner = ofPhrase([truth.more, truth.than]);
    if (inner) return inner;
    const [above, below] = [levels(most), levels(least)];
    return (world) => {
      const [a, b] = [between(above, world), between(below, world)];
      return a.least > b.most ? true : a.most <= b.least ? false : undefined;
    };
  }
  if ("fact" in truth) {
    const inner = ofPhrase(["who" in truth ? truth.who : undefined, "to" in truth ? truth.to : undefined]);
    if (inner) return inner;
    const named = readFact(facts, { named: claimText(truth, seats, bound, here), ...way });
    // Saying and knowing are acts of the person's, so a closed list of acts shuts them out: the last act, which no sentence names, stands for each.
    return "act" in FACTS[truth.fact] && "who" in truth ? allOf([named, does(person(truth.who), facts.acts - 1, here.plain)]) : named;
  }
  if ("may" in truth) return someOf(WAYS.map((to) => inWay(truth.may, to)));
  if ("if" in truth) return allOf(WAYS.map((to) => someOf([not(inWay(truth.if, to)), inWay(truth.then, to)])));
  if ("not" in truth) {
    const denied = truth.not;
    if ("does" in denied) {
      const [who, act, there] = [seat(denied.who), seat(denied.does), { plain: time(denied.when ?? "plain"), way: here.way }];
      // `X` is here whoever a closed list shuts out: a rule's `every` with a `but`. A list of acts in this one shuts them out of its own acts.
      if (denied.who === "X" && typeof act === "object" && act.shut) return ground(act.shut, act.seats, there, facts, bound);
      // Of two phrases the wider one says what is denied, or the other where the wider says nothing of its own.
      const over = [covering(who, act), who, act].find((one): one is Phrase => typeof one === "object" && !!one.refused);
      if (over && denied.to === undefined) return ground(over.refused!, holding(over, who, act), there, facts);
      if (over && over === who) return ofPhrase([denied.who], denied)!;
    }
    return not(each([denied])[0]!);
  }
  if ("all" in truth) return allOf(each(truth.all));
  if ("event" in truth) {
    const act = JSON.stringify(truth.event[0]);
    const phrases = (["A", "B", "P", "Q"] as const).filter((gap) => {
      const at = seats[gap];
      return act.includes(`"${gap}"`) && typeof at === "object" && !at.made && !at.within;
    });
    return ofPhrase(phrases) ?? allOf(each(truth.event));
  }
  if ("some" in truth) return someOf(each(truth.some));
  if ("oneOf" in truth) return exactlyOne(each(truth.oneOf));
  if ("open" in truth) return () => true;
  // Whoever a phrase names has a count of their own: of two who are each second, one is above each.
  const counted = "count" in truth ? ofPhrase(GAPS.person.filter((gap) => JSON.stringify(truth.holds).includes(`"${gap}"`))) : undefined;
  if (counted) return counted;
  const name = "every" in truth ? truth.every : "any" in truth ? truth.any : "count" in truth ? truth.count : assertNever(truth);
  const range = rangeOf(name);
  const but: readonly Gap[] = "but" in truth ? (truth.but ?? []) : [];
  const members = range === "person" ? [...upTo(facts.people), SPEAKER] : range === "act" ? upTo(facts.acts) : [...PLAIN_TIMES, ...(but.length ? [] : [EARLIER])];
  const parts = members.flatMap((member) => {
    const leftOut = but.map((gap) => speaksOf(gap, range, member));
    // A member left out whatever the world is has no part in the truth, so its facts are not read.
    if (someOf(leftOut)(nothingSettled())) return [];
    const holds = ground(truth.holds, seats, here, facts, { ...bound, [name]: member });
    const inRange = [...leftOut.filter((out) => out(nothingSettled()) === undefined).map(not), ...(truth.of === "K" || truth.of === "J" ? [readFact(facts, { who: member, kind: truth.of, ...way })] : [])];
    return [{ inRange, holds }];
  });
  if ("every" in truth) return allOf(parts.map(({ inRange, holds }) => (inRange.length ? someOf([not(allOf(inRange)), holds]) : holds)));
  const found = parts.map(({ inRange, holds }) => allOf([...inRange, holds]));
  if (!("count" in truth)) return someOf(found);
  const { is } = truth;
  return (world) => {
    const { least, most } = between(found, world);
    if ("atLeast" in is) return least >= is.atLeast ? true : most < is.atLeast ? false : undefined;
    return least > is.exactly || most < is.exactly ? false : least === most ? true : undefined;
  };
}

/** A truth and the members its gaps stand for; `also` is one that holds beside it, with seats of its own. */
export type Said = { truth: Truth; seats: Seats; also?: Said };

export type RightAnswer = {
  /** `clash`: the statement is true in no world. */
  verdict: "yes" | "no" | "unknown" | "clash";
  /** A world where the statement is true and the question is, and one where the question is not. */
  shows: { true?: World; false?: World };
};

/** A world in which a truth holds, false tried before true. Each step settles the first fact the truth still waits on, so a part of it that comes out false ends the search below it at once: a pair of rules can speak of forty facts. */
function firstWorld(holds: Holds, size: number): boolean[] | undefined {
  const world: Settled = { facts: Array.from({ length: size }, () => undefined), open: undefined };
  const settle = (): boolean => {
    world.open = undefined;
    const now = holds(world);
    if (now !== undefined) return now;
    const at = world.open;
    invariant(at !== undefined, "a truth is open though it waits on no fact");
    for (const value of [false, true]) {
      world.facts[at] = value;
      if (settle()) return true;
    }
    world.facts[at] = undefined;
    return false;
  };
  return settle() ? world.facts.map((fact) => fact ?? false) : undefined;
}

/**
 * The right answer to a question after a statement: whether it is true in all, none or some of the worlds where the statement
 * is true. What whoever asks takes to be so (`granted`) holds in them too, unless it holds in none of them.
 */
export function rightAnswer(statement: Said, question: Said & { granted?: Truth | undefined }): RightAnswer {
  const shows: RightAnswer["shows"] = {};
  /** One member more than the two name, so one is always unnamed: among the people the speaker, unless a sentence speaks of them. */
  const sizeOf = (sort: "person" | "act", more: number) => Math.max(SIZE[sort], ...[statement, question].flatMap(({ seats }) => membersIn(seats, sort)).map((at) => at + 1 + more));
  // A number of a kind needs that many beside the ones named, or the world itself would say who they are.
  const counted = Math.max(0, ...[...JSON.stringify([statement.truth, question.truth]).matchAll(/"count":"X","of":"[KJ]","is":\{"\w+":(\d+)/g)].map((match) => Number(match[1])));
  const people = sizeOf("person", (/"S"/.test(JSON.stringify([statement, question])) || membersIn(statement.seats, "person").includes(SPEAKER) ? 1 : 0) + counted);
  const acts = sizeOf("act", 1);
  for (const plain of PLAIN_TIMES) {
    const facts: Facts = { list: [], at: new Map(), people, acts };
    const grounded = ({ truth, seats, also }: Said): Holds => allOf([ground(truth, seats, { plain, way: 0 }, facts), ...(also ? [grounded(also)] : [])]);
    const alone = grounded(statement);
    const said = question.granted ? allOf([alone, ground(question.granted, question.seats, { plain, way: 0 }, facts)]) : alone;
    const asked = ground(question.truth, question.seats, { plain, way: 0 }, facts);
    for (const [answer, holds] of [["true", allOf([said, asked])], ["false", allOf([said, not(asked)])]] as const) {
      if (shows[answer]) continue;
      const world = firstWorld(holds, facts.list.length);
      if (world) shows[answer] = { plain, facts: facts.list.map((fact, at) => ({ fact, holds: world[at]! })) };
    }
  }
  if (question.granted && !shows.true && !shows.false) return rightAnswer(statement, { truth: question.truth, seats: question.seats });
  return { verdict: shows.true ? (shows.false ? "unknown" : "yes") : shows.false ? "no" : "clash", shows };
}
