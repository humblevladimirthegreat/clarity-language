// The small worlds of the truth check (docs/meta/solver.md#truth-check): their members, what a truth says of them, and the
// right answer to a question, by counting. No parser, reader or solver has a part in it.
import { assertNever, invariant } from "../assert.js";
import type { Act, Gap, Truth, When, Who } from "./truth.js";

/** How many people and acts a statement and its question may name between them. */
export const NAMED = { person: 3, act: 3 } as const;
/** How many people, acts and times a world has: one person and one act more than the two sentences may name, so one of each is always unnamed. */
export const SIZE = { person: NAMED.person + 1, act: NAMED.act + 1, time: 2 } as const;
/** The time `{T}` names. The plain time is this one or the other, in turn. */
export const NAMED_TIME = 0;

/** Which member of the world each gap of a pattern stands for. `{T}` and `{K}` have one member each. */
export type Seats = Partial<Record<Gap, number>>;

/** One yes-or-no fact of a world: a person does an act at a time, or is of the kind. */
export type Fact = { who: number; act: number; time: number } | { who: number; kind: true };

/** A world as far as two truths read it: the time a plain sentence is about, and each fact they read. */
export type World = { plain: number; facts: { fact: Fact; holds: boolean }[] };

/** The facts read so far; a fact's place in the list is its bit in a world's number. */
type Facts = { list: Fact[]; at: Map<string, number> };

/** A truth with its seats and its plain time put in: whether it holds in the world whose facts are the bits of `world`. */
type Holds = (world: number) => boolean;

function readFact(facts: Facts, fact: Fact): Holds {
  const key = JSON.stringify(fact);
  let at = facts.at.get(key);
  if (at === undefined) {
    facts.at.set(key, (at = facts.list.length));
    facts.list.push(fact);
  }
  const bit = 1 << at;
  return (world) => (world & bit) !== 0;
}

type Bound = { X?: number; Y?: number; W?: number };

const upTo = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** Puts seats and a plain time in a truth, and adds each fact it reads to `facts`. */
function ground(truth: Truth, seats: Seats, plain: number, facts: Facts, bound: Bound = {}): Holds {
  const seat = (name: Who | Act): number => {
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
  const each = (parts: readonly Truth[]): Holds[] => parts.map((part) => ground(part, seats, plain, facts, bound));
  const allOf = (parts: Holds[]): Holds => (world) => parts.every((part) => part(world));
  const someOf = (parts: Holds[]): Holds => (world) => parts.some((part) => part(world));
  if ("does" in truth) return readFact(facts, { who: seat(truth.who), act: seat(truth.does), time: time(truth.when ?? "plain") });
  if ("isA" in truth) return readFact(facts, { who: seat(truth.who), kind: true });
  if ("not" in truth) {
    const [part] = each([truth.not]);
    return (world) => !part!(world);
  }
  if ("all" in truth) return allOf(each(truth.all));
  if ("some" in truth) return someOf(each(truth.some));
  if ("oneOf" in truth) {
    const parts = each(truth.oneOf);
    return (world) => parts.filter((part) => part(world)).length === 1;
  }
  if ("open" in truth) return () => true;
  const name = "every" in truth ? truth.every : "any" in truth ? truth.any : assertNever(truth);
  const size = name === "X" ? SIZE.person : name === "Y" ? SIZE.act : SIZE.time;
  const out = new Set<number>((truth.but ?? []).map((gap) => (gap === "T" ? NAMED_TIME : seat(gap))));
  const parts = upTo(size).filter((member) => !out.has(member)).map((member): { of?: Holds; holds: Holds } => {
    const holds = ground(truth.holds, seats, plain, facts, { ...bound, [name]: member });
    return truth.of === "K" ? { of: readFact(facts, { who: member, kind: true }), holds } : { holds };
  });
  if ("every" in truth) return allOf(parts.map(({ of, holds }) => (of ? (world) => !of(world) || holds(world) : holds)));
  return someOf(parts.map(({ of, holds }) => (of ? (world) => of(world) && holds(world) : holds)));
}

/** A truth and the members its gaps stand for. */
export type Said = { truth: Truth; seats: Seats };

export type RightAnswer = {
  /** `clash`: the statement is true in no world. */
  verdict: "yes" | "no" | "unknown" | "clash";
  /** A world where the statement is true and the question is, and one where the question is not. */
  shows: { true?: World; false?: World };
};

/** The right answer to a question after a statement: whether it is true in all, none or some of the worlds where the statement is true. */
export function rightAnswer(statement: Said, question: Said): RightAnswer {
  const shows: RightAnswer["shows"] = {};
  for (let plain = 0; plain < SIZE.time; plain++) {
    const facts: Facts = { list: [], at: new Map() };
    const said = ground(statement.truth, statement.seats, plain, facts);
    const asked = ground(question.truth, question.seats, plain, facts);
    for (let world = 0; world < 1 << facts.list.length && !(shows.true && shows.false); world++) {
      if (!said(world)) continue;
      const answer = asked(world) ? "true" : "false";
      shows[answer] ??= { plain, facts: facts.list.map((fact, at) => ({ fact, holds: (world & (1 << at)) !== 0 })) };
    }
  }
  return { verdict: shows.true ? (shows.false ? "unknown" : "yes") : shows.false ? "no" : "clash", shows };
}
