// The small worlds of the truth check (docs/meta/solver.md#truth-check): their members, what a truth says of them, and the
// right answer to a question, by counting. No parser, reader or solver has a part in it.
import { assertNever, invariant } from "../assert.js";
import { GAPS, type Act, type Gap, type Truth, type VARS, type When, type Who } from "./truth.js";

/** How many people and acts a statement and its question may name between them. */
export const NAMED = { person: 3, act: 3 } as const;
/** How many people, acts and times a world has at least: one person and one act more than the two sentences may name, so one of each is always unnamed. */
export const SIZE = { person: NAMED.person + 1, act: NAMED.act + 1, time: 2 } as const;
/** The time `{T}` names. The plain time is this one or the other, in turn. */
export const NAMED_TIME = 0;

/** An act gap filled with *is of the kind* (`{A} {K}.`), which has no time. */
export const IS_KIND = "kind";

/**
 * A gap filled with a phrase of another rule's sentence (pairs.ts): its truth with one gap, the `hole`, left for what the
 * sentence around it gives. An act phrase leaves the person who acts (`A`), a person phrase the act (`P`). With `deniesEach`, a
 * denial around the phrase is said of each member the phrase names, and not of the phrase as a whole. `denied` is what a
 * denial of the phrase denies, where that is not the whole of its truth.
 */
export type Phrase = { truth: Truth; seats: Seats; hole: "A" | "P"; deniesEach: boolean; denied?: Truth };

/** What each gap of a pattern stands for: a member of the world, or a phrase. `{T}` and `{K}` have one member each. */
export type Seats = Partial<Record<Gap, number | typeof IS_KIND | Phrase>>;

/** One yes-or-no fact of a world: a person does an act at a time, or is of the kind. */
export type Fact = { who: number; act: number; time: number } | { who: number; kind: true };

/** A world as far as two truths read it: the time a plain sentence is about, and each fact they read. */
export type World = { plain: number; facts: { fact: Fact; holds: boolean }[] };

/** The facts read so far; a fact's place in the list is its place in a world. */
type Facts = { list: Fact[]; at: Map<string, number>; people: number; acts: number };

/** A world being searched: whether each fact holds, by its place, undefined where it is not settled yet. */
type Settled = (boolean | undefined)[];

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
  return (world) => world[place];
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

type Bound = { X?: number; Y?: number; W?: number };

const upTo = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** The sort of thing a truth's `every` or `any` ranges over. */
export type Range = keyof typeof VARS;
const rangeOf = (name: keyof Bound): Range => (name === "X" ? "person" : name === "Y" ? "act" : "time");

/** Each `every` and `any` of a truth, with the sort it ranges over. */
export function rangesOf(truth: Truth): { of: string; range: Range }[] {
  if ("does" in truth || "isA" in truth) return [];
  if ("not" in truth) return rangesOf(truth.not);
  if ("open" in truth) return rangesOf(truth.open);
  if ("all" in truth) return truth.all.flatMap(rangesOf);
  if ("some" in truth) return truth.some.flatMap(rangesOf);
  if ("oneOf" in truth) return truth.oneOf.flatMap(rangesOf);
  return [{ of: truth.of, range: rangeOf("every" in truth ? truth.every : truth.any) }, ...rangesOf(truth.holds)];
}

/** The people or the acts that seats name, their phrases' among them. */
export const membersIn = (seats: Seats, sort: "person" | "act"): number[] =>
  Object.entries(seats).flatMap(([gap, at]) => (typeof at === "object" ? membersIn(at.seats, sort) : typeof at === "number" && (GAPS[sort] as readonly string[]).includes(gap) ? [at] : []));

/** That the person does not do the act: what each member of a phrase is said to do where the denial around it is said of each. */
const DOES_NOT: Truth = { not: { does: "P", who: "A" } };

/** Puts seats and a plain time in a truth, and adds each fact it reads to `facts`. */
function ground(truth: Truth, seats: Seats, plain: number, facts: Facts, bound: Bound = {}): Holds {
  const seat = (name: Who | Act): number | typeof IS_KIND | Phrase => {
    const at = name === "X" || name === "Y" ? bound[name] : seats[name];
    invariant(at !== undefined, `the truth names ${name}, which nothing fills`);
    return at;
  };
  const time = (when: When): number => {
    if (when === "plain") return plain;
    if (when === "T") return NAMED_TIME;
    invariant(bound.W !== undefined, "the truth names the time W, which nothing fills");
    return bound.W;
  };
  /** That a person does an act, where either may be a phrase: the phrase's own truth, said of the other. */
  const does = (who: ReturnType<typeof seat>, act: ReturnType<typeof seat>, at: number): Holds => {
    if (typeof act === "object" && act.truth === DOES_NOT && typeof who === "object") return ground(who.truth, { ...who.seats, P: act }, at, facts);
    if (typeof act === "object") return ground(act.truth, { ...act.seats, A: who }, at, facts);
    if (typeof who === "object") return ground(who.truth, { ...who.seats, P: act }, at, facts);
    invariant(who !== IS_KIND, "a kind is no person");
    return readFact(facts, act === IS_KIND ? { who, kind: true } : { who, act, time: at });
  };
  /** Whether a gap an `every` or `any` leaves out speaks of a member: it stands for the member, or its phrase names it or ranges over it. */
  const speaksOf = (gap: Gap, range: Range, member: number): Holds => {
    if (range === "time") return () => member === NAMED_TIME;
    const at = seats[gap];
    if (typeof at !== "object" || membersIn(at.seats, range).includes(member)) return () => typeof at === "object" || at === member;
    return someOf(rangesOf(at.truth).filter((one) => one.range === range).map(({ of }) => (of === "K" ? readFact(facts, { who: member, kind: true }) : () => true)));
  };
  const each = (parts: readonly Truth[]): Holds[] => parts.map((part) => ground(part, seats, plain, facts, bound));
  if ("does" in truth) return does(seat(truth.who), seat(truth.does), time(truth.when ?? "plain"));
  if ("isA" in truth) return does(seat(truth.who), IS_KIND, plain);
  if ("not" in truth) {
    const denied = truth.not;
    if ("does" in denied) {
      const [who, said, at] = [seat(denied.who), seat(denied.does), time(denied.when ?? "plain")];
      const act = typeof said === "object" && said.denied ? { ...said, truth: said.denied } : said;
      if (typeof who === "object" && who.deniesEach) return does(who, { truth: DOES_NOT, seats: { P: act }, hole: "A", deniesEach: false }, at);
      if (typeof act === "object" && act.deniesEach) return does({ truth: DOES_NOT, seats: { A: who }, hole: "P", deniesEach: false }, act, at);
      if (act !== said) return not(does(who, act, at));
    }
    return not(each([denied])[0]!);
  }
  if ("all" in truth) return allOf(each(truth.all));
  if ("some" in truth) return someOf(each(truth.some));
  if ("oneOf" in truth) return exactlyOne(each(truth.oneOf));
  if ("open" in truth) return () => true;
  const name = "every" in truth ? truth.every : "any" in truth ? truth.any : assertNever(truth);
  const range = rangeOf(name);
  const size = range === "person" ? facts.people : range === "act" ? facts.acts : SIZE.time;
  const parts = upTo(size).flatMap((member) => {
    const leftOut = (truth.but ?? []).map((gap) => speaksOf(gap, range, member));
    // A member left out whatever the world is has no part in the truth, so its facts are not read.
    if (someOf(leftOut)([])) return [];
    const holds = ground(truth.holds, seats, plain, facts, { ...bound, [name]: member });
    const inRange = [...leftOut.filter((out) => out([]) === undefined).map(not), ...(truth.of === "K" ? [readFact(facts, { who: member, kind: true })] : [])];
    return [{ inRange, holds }];
  });
  if ("every" in truth) return allOf(parts.map(({ inRange, holds }) => (inRange.length ? someOf([not(allOf(inRange)), holds]) : holds)));
  return someOf(parts.map(({ inRange, holds }) => allOf([...inRange, holds])));
}

/** A truth and the members its gaps stand for. */
export type Said = { truth: Truth; seats: Seats };

export type RightAnswer = {
  /** `clash`: the statement is true in no world. */
  verdict: "yes" | "no" | "unknown" | "clash";
  /** A world where the statement is true and the question is, and one where the question is not. */
  shows: { true?: World; false?: World };
};

/** The first world, facts false before true and the last fact changing slowest, in which a truth holds. */
function firstWorld(holds: Holds, size: number): boolean[] | undefined {
  const world: Settled = Array.from({ length: size }, () => undefined);
  const settle = (at: number): boolean => {
    const now = holds(world);
    if (now === false) return false;
    if (now === true || at < 0) return now === true;
    for (const value of [false, true]) {
      world[at] = value;
      if (settle(at - 1)) return true;
    }
    world[at] = undefined;
    return false;
  };
  return settle(size - 1) ? world.map((fact) => fact ?? false) : undefined;
}

/** The right answer to a question after a statement: whether it is true in all, none or some of the worlds where the statement is true. */
export function rightAnswer(statement: Said, question: Said): RightAnswer {
  const shows: RightAnswer["shows"] = {};
  /** One member more than the two name, so one is always unnamed. */
  const sizeOf = (sort: "person" | "act") => Math.max(SIZE[sort], ...[statement, question].flatMap(({ seats }) => membersIn(seats, sort)).map((at) => at + 2));
  const [people, acts] = [sizeOf("person"), sizeOf("act")];
  for (let plain = 0; plain < SIZE.time; plain++) {
    const facts: Facts = { list: [], at: new Map(), people, acts };
    const said = ground(statement.truth, statement.seats, plain, facts);
    const asked = ground(question.truth, question.seats, plain, facts);
    for (const [answer, holds] of [["true", allOf([said, asked])], ["false", allOf([said, not(asked)])]] as const) {
      if (shows[answer]) continue;
      const world = firstWorld(holds, facts.list.length);
      if (world) shows[answer] = { plain, facts: facts.list.map((fact, at) => ({ fact, holds: world[at]! })) };
    }
  }
  return { verdict: shows.true ? (shows.false ? "unknown" : "yes") : shows.false ? "no" : "clash", shows };
}
