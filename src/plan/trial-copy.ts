/**
 * A trial copy of the facts (docs/meta/plan-planner.md#trial-copy), and the one way it changes: news comes in, and the
 * rules of the descriptions say what follows from it and what it ends. A copy is a value: a change makes another one.
 * Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { valueKey, type Value } from "../generic-ui/values.js";
import { VOWEL } from "../grammar/jobs.generated.js";
import { HINGE_KEYS } from "../interpret/translate-helpers.js";
import { tagAt, type ActionEntry, type ActionRecord, type ActionTag, type Tagged } from "../interpret/actions.js";
import type { Frame, Reading, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { tagOf } from "../generic-ui/query.js";
import { kindOf, saidIn, wordingOf, type Said, type Saying } from "./sayings.js";
import type { Instruction } from "./standing.js";

/** Whether something is so: `unknown` when nobody can tell from what the copy holds. */
export type Truth = "yes" | "no" | "unknown";

/** That something is so of these things, isn't, or can't be told. */
export type Fact = { says: Saying; of: readonly Value[]; so: Truth };

/** A fact that a rule left open, as it was before, and by their ids the facts that the rule's cause rests on. */
export type Doubt = { was: Fact; from: ReadonlySet<string> };

/** A time that the condition of an instruction came true, the instruction by its place in the rules. `so`: `unknown` when only the run can tell whether it did. */
export type Time = { of: number; tags: Tagged<Value>; so: Truth };

/**
 * Something that a point of a plan holds by the instructions. `owed`: an act that has still to be done. `barred`: one that
 * may not be done any more. `did`: an act that was done and that an instruction names as one to do, or not to do, before
 * something: `as` has each such instruction. Where such an act would set off something itself, that waits in `owes` and
 * `lacks`, since it asks for nothing once it turns out to be what an instruction asked for.
 */
export type Due = ({ kind: "owed" | "barred" } & Time) | { kind: "did"; as: readonly Time[]; owes: readonly Time[]; lacks: readonly Time[] };

export type TrialCopy = {
  /** What the copy does not hold is not so, since whoever gave the facts gave all of them; otherwise it can't be told. */
  closed: boolean;
  things: ReadonlyMap<string, Value>;
  /** By what is said, then by the things' keys. */
  facts: ReadonlyMap<string, ReadonlyMap<string, Fact>>;
  /** What can't be told only since a cause can't be, by the fact's id: {@link learned} settles it once the cause is known. */
  doubts: ReadonlyMap<string, Doubt>;
  /** What the standing instructions ask for by now, given the steps that led here. */
  dues: readonly Due[];
};

export const emptyCopy = (closed = false): TrialCopy => ({ closed, things: new Map(), facts: new Map(), doubts: new Map(), dues: [] });

/** What a term of a description stands for: a tag, or any one thing of a kind (*a door*), named by the kind's {@link Saying.key}. */
export type Slot = { tag: ActionTag } | { kind: string };

/** What a clause of a description says, about its tags and nouns. */
export type Clause = Said<Slot>;
type Rule = { entry: ActionEntry; result: Clause; when: readonly Clause[] };

/** A rule by its place in {@link Rules.list}, and which of its clauses; none for the kind of a noun in one. */
type Feed = { rule: number; clause?: Clause };

/**
 * The rules of some descriptions, ready to work. `causes` and `results` find the ones with a saying in either part.
 * `beyond`: each line that says something no fact of a copy can hold. `instructions`: what has to be done, or must not be, when something comes true.
 */
export type Rules = { instructions?: readonly Instruction<Value>[]; list: readonly Rule[]; causes: ReadonlyMap<string, readonly Feed[]>; results: ReadonlyMap<string, readonly number[]>; exists: Saying; beyond: readonly ActionEntry[] };

/**
 * Something the news makes so, or a rule does, that `rule` denies, or that the news also denies: what the descriptions say
 * does not fit together there. `news`: each item of news that it comes from, on either side.
 */
export type Clash = { fact: Fact; rule?: ActionEntry; news: readonly Fact[] };

export type Revised = { copy: TrialCopy; clashes: readonly Clash[] };

const MADE_BY = "overlay:cause:stance";
const NEW_NOUN = "slot:newMember";
const LIST_DENIAL = "joinSeries:not";

/** Whether a frame only says that a noun is new, or holds a denial that the claim says too. */
export const addsNothing = ({ key }: Frame): boolean => key === NEW_NOUN || key === LIST_DENIAL;

/** The frames that are part of what a line of a description says, and not of how the line is built. */
export const saidFrames = ({ frames }: Reading): Frame[] => frames.filter((f) => f.key !== MADE_BY && !addsNothing(f) && !HINGE_KEYS.has(f.key));

/** The tag of a term of a description, its own or the one that names it (*the money O*). */
export const tagIn = (term: Term, reading: Reading): ActionTag | undefined => tagAt(term) ?? (tagOf(term, reading) as ActionTag | undefined);

/** What a clause of a description says, about its tags and its nouns; undefined when no fact can hold all of it. */
export function clausesOf(reading: Reading): Clause[] | undefined {
  const said = saidIn(reading.claim, saidFrames(reading));
  const out = said?.map(({ says, of, so }) => {
    const slots = of.flatMap((term): Slot[] => {
      const tag = tagIn(term, reading);
      if (tag) return [{ tag }];
      const kind = kindOf(term);
      return kind === undefined ? [] : [{ kind }];
    });
    return slots.length === of.length ? { says, of: slots, so } : undefined;
  });
  return out?.every((c) => c !== undefined) ? out : undefined;
}

/** `kinds`: each says that one kind is inside another (*a penguin is a bird*), so that what is of the first is of the second. */
export function rulesOf(records: readonly Pick<ActionRecord, "rules">[], tables: ClassifyTables, kinds: readonly { id: string; text: string; readings: readonly Reading[] }[] = []): Rules {
  const list: Rule[] = kinds.flatMap(({ id, text, readings }) => {
    const [reading] = readings;
    const [said, ...more] = (reading && saidIn(reading.claim, saidFrames(reading))) ?? [];
    const inner = said && wordingOf(tables).kind(said.of[0]!);
    invariant(reading && said?.so && inner && !more.length && kindOf(said.of[0]!) !== said.says.key, () => `${id} does not say that a kind is inside another: ${text}`);
    const thing: Pick<Clause, "of" | "so"> = { of: [{ tag: VOWEL.open }], so: true };
    return [{ entry: { label: id, name: id, part: "rule", text, reading }, result: { says: said.says, ...thing }, when: [{ says: inner, ...thing }] }];
  });
  const beyond: ActionEntry[] = [];
  for (const { entry, result, when } of records.flatMap((r) => r.rules)) {
    const [results, causes] = [clausesOf(result), when.map(clausesOf)];
    // *A holds a bell* does not say which one.
    if (!results?.every((r) => r.of.every((slot) => "tag" in slot)) || !causes.every((c) => c !== undefined)) beyond.push(entry);
    else for (const one of results) list.push({ entry, result: one, when: causes.flat() });
  }
  const causes = new Map<string, Feed[]>();
  const results = new Map<string, number[]>();
  const add = <T>(to: Map<string, T[]>, key: string, one: T): void => void (to.get(key)?.push(one) ?? to.set(key, [one]));
  list.forEach(({ result, when }, rule) => {
    add(results, result.says.key, rule);
    for (const clause of when) {
      add(causes, clause.says.key, { rule, clause });
      for (const slot of clause.of) if ("kind" in slot) add(causes, slot.kind, { rule });
    }
  });
  return { list, causes, results, exists: wordingOf(tables).exists, beyond };
}

const keyOf = (of: readonly Value[]): string => of.map(valueKey).join("\u0000");
export const opposite = (so: Truth): Truth => (so === "yes" ? "no" : so === "no" ? "yes" : so);
/** The truth of two things together. */
export const both = (a: Truth, b: Truth): Truth => (a === "no" || b === "no" ? "no" : a === "yes" ? b : a);

type Facts = Pick<TrialCopy, "closed" | "things" | "facts">;

/** How it is with what a copy does not hold. */
const unsaid = ({ closed }: Facts): Truth => (closed ? "no" : "unknown");

export const truthOf = (copy: Facts, says: Pick<Saying, "key">, of: readonly Value[]): Truth => copy.facts.get(says.key)?.get(keyOf(of))?.so ?? unsaid(copy);

/** Whether the copy itself holds how it is with a fact, and does not only leave it out. */
export const holdsFact = ({ facts }: Facts, { says, of }: Pick<Fact, "says" | "of">): boolean => !!facts.get(says.key)?.has(keyOf(of));

/** The facts the copy holds of these things: about nothing else with `every`, and with `some` about any of them. */
export function* factsOn({ facts }: Facts, things: readonly Value[], match: "every" | "some"): Generator<Fact> {
  const named = new Set(things.map(valueKey));
  for (const of of facts.values()) for (const fact of of.values()) if (fact.of[match]((v) => named.has(valueKey(v)))) yield fact;
}

const asSaid = ({ so }: Clause): Truth => (so ? "yes" : "no");

/** What `tags` and `clause` make of a fact it fits: two tags are two things. */
export function fitting({ of }: Clause, things: readonly Value[], tags: Tagged<Value>): Tagged<Value> | undefined {
  // Most facts fail at a tag that is filled, so that is looked at before anything is copied.
  for (let i = 0; i < of.length; i++) {
    const slot = of[i]!;
    const now = "tag" in slot ? tags[slot.tag] : undefined;
    if (now && valueKey(now) !== valueKey(things[i]!)) return undefined;
  }
  const out = { ...tags };
  for (const [i, slot] of of.entries()) {
    if (!("tag" in slot)) continue;
    const thing = things[i]!;
    const now = out[slot.tag];
    if (now ? valueKey(now) !== valueKey(thing) : Object.values(out).some((v) => valueKey(v) === valueKey(thing))) return undefined;
    out[slot.tag] = thing;
  }
  return out;
}

/** Each way to put things to a clause's nouns, with whether each is of the kind. */
function* named(copy: Facts, { of }: Clause, tags: Tagged<Value>): Generator<{ things: Value[]; ofKind: Truth }> {
  const fill = function* (i: number, things: Value[], ofKind: Truth): Generator<{ things: Value[]; ofKind: Truth }> {
    const slot = of[i];
    if (!slot) return yield { things, ofKind };
    if ("tag" in slot) return yield* fill(i + 1, [...things, tags[slot.tag]!], ofKind);
    for (const { of: [thing], so } of copy.facts.get(slot.kind)?.values() ?? []) if (so !== "no") yield* fill(i + 1, [...things, thing!], both(ofKind, so));
  };
  yield* fill(0, [], "yes");
}

/** Whether a clause holds with every tag of it filled: with a noun, when it does of any one thing of the kind, and its denial when it does of none. */
export function holdsIn(copy: Facts, clause: Clause, tags: Tagged<Value>): Truth {
  if (clause.of.every((slot) => "tag" in slot)) {
    const so = truthOf(copy, clause.says, clause.of.map((slot) => tags[slot.tag]!));
    return clause.so ? so : opposite(so);
  }
  // A copy that is not closed may not know of every thing of the kind.
  let any: Truth = unsaid(copy);
  for (const { things, ofKind } of named(copy, clause, tags)) {
    const so = both(ofKind, truthOf(copy, clause.says, things));
    if (so !== "no" && any !== "yes") any = so;
  }
  return clause.so ? any : opposite(any);
}

/** The tags of a clause that nothing stands for yet. */
export const openTags = ({ of }: Clause, tags: Tagged<Value>): ActionTag[] => [...new Set(of.flatMap((slot) => ("tag" in slot && !tags[slot.tag] ? [slot.tag] : [])))];

/** `tags` with each of `open` as any thing that none of the others is. */
function* anyThing(copy: Facts, open: readonly ActionTag[], tags: Tagged<Value>): Generator<Tagged<Value>> {
  const [tag, ...rest] = open;
  if (tag === undefined) return yield tags;
  const taken = new Set(Object.values(tags).map(valueKey));
  for (const [key, thing] of copy.things) if (!taken.has(key)) yield* anyThing(copy, rest, { ...tags, [tag]: thing });
}

/** Each way to fill a clause's open tags in which it holds, or with `maybe` in which it is not known to fail. */
function* fits(copy: Facts, clause: Clause, tags: Tagged<Value>, maybe: boolean): Generator<{ tags: Tagged<Value>; so: Truth }> {
  const passes = (so: Truth): boolean => (maybe ? so !== "no" : so === "yes");
  const open = openTags(clause, tags);
  if (!open.length) {
    const so = holdsIn(copy, clause, tags);
    if (passes(so)) yield { tags, so };
    return;
  }
  const said = asSaid(clause);
  // Only the facts the copy holds can pass, unless what it does not hold passes too.
  if (clause.of.every((slot) => "tag" in slot) && !passes(clause.so ? unsaid(copy) : opposite(unsaid(copy)))) {
    for (const { of, so } of copy.facts.get(clause.says.key)?.values() ?? []) {
      const filled = so === said || (maybe && so === "unknown") ? fitting(clause, of, tags) : undefined;
      if (filled) yield { tags: filled, so: so === said ? "yes" : "unknown" };
    }
    return;
  }
  for (const filled of anyThing(copy, open, tags)) {
    const so = holdsIn(copy, clause, filled);
    if (passes(so)) yield { tags: filled, so };
  }
}

/**
 * Each way the clauses hold together with `tags` filled further, or with `maybe` each way they are not known to fail.
 * Two tags are never one thing.
 */
export function* waysIn(copy: Facts, when: readonly Clause[], tags: Tagged<Value>, maybe = false, so: Truth = "yes"): Generator<{ tags: Tagged<Value>; so: Truth }> {
  if (!when.length) return yield { tags, so };
  // The clause that leaves the least open first, and one that says a thing is so before one that denies it.
  let next = when[0]!;
  let least = Infinity;
  for (const clause of when) {
    const open = clause.of.reduce((n, slot) => ("tag" in slot && !tags[slot.tag] ? n + 1 : n), 0);
    const cost = open && !clause.so ? open * 2 + 1 : open * 2;
    if (cost < least) [next, least] = [clause, cost];
    if (!cost) break;
  }
  const rest = when.filter((c) => c !== next);
  for (const fit of fits(copy, next, tags, maybe)) yield* waysIn(copy, rest, fit.tags, maybe, both(so, fit.so));
}

/** What this change settled: news rests on nothing, and what a rule made rests on the facts that were its cause. `was`: how it was before. */
type Settled = { fact: Fact; was: Truth; from: readonly string[] };

const idOf = ({ key }: Saying, of: readonly Value[]): string => `${key} ${keyOf(of)}`;

/** A fact that keeps changing back and forth more often than this is one the rules never settle. */
const TURNS = 20;

/**
 * The copy with news in it, and all that follows from it by the rules; `copy` stays as it is. The rules are worked in
 * their order, from the first again after each change, and only from what is new: what a rule or an act once made stays
 * until something ends it. Where a cause can't be told, what the rule would end can't be told from then on. A thing first
 * named in the news exists, unless the news says that it doesn't.
 */
export const revise = (copy: TrialCopy, news: readonly Fact[], rules: Rules): Revised => revised(copy, news, rules, false);

/**
 * The copy once it is known how it is with something that could not be told. Nothing has changed, so what a rule left open
 * only since that could not be told is as it was before, or as the rules have it now.
 */
export const learned = (copy: TrialCopy, news: readonly Fact[], rules: Rules): Revised => revised(copy, news, rules, true);

function revised(copy: TrialCopy, news: readonly Fact[], rules: Rules, learning: boolean): Revised {
  const things = new Map(copy.things);
  const facts = new Map<string, ReadonlyMap<string, Fact>>(copy.facts);
  const now: Facts = { closed: copy.closed, things, facts };
  const settled = new Map<string, Settled>();
  /** What rests on each fact, by its id, or by a kind's key when it rests on which things are of that kind. */
  const restsOn = new Map<string, Set<string>>();
  const turns = new Map<string, number>();
  const doubts = new Map(copy.doubts);
  const clashes: Clash[] = [];
  const work: Map<string, Tagged<Value>>[] = rules.list.map(() => new Map());
  const put = (rule: number, tags: Tagged<Value> | undefined): void => void (tags && work[rule]!.set(JSON.stringify(Object.entries(tags).map(([tag, v]) => [tag, valueKey(v)])), tags));

  const written = new Map<string, Map<string, Fact>>();
  /** What is left of the doubts that rest on a fact once it is written: a change leaves an old one open for good, and what is learned takes it back. */
  const settleDoubts = ({ so }: Fact, changed: readonly string[]): void => {
    if (learning && so === "unknown") return;
    for (const [id, { was, from }] of learning ? [...doubts] : copy.doubts) {
      if (!changed.some((key) => from.has(key)) || !doubts.delete(id) || !learning) continue;
      write(was);
      again(was);
    }
  };
  let untold = [...facts.values()].some((of) => [...of.values()].some((f) => f.so === "unknown"));
  const write = (fact: Fact): void => {
    const { key } = fact.says;
    const id = idOf(fact.says, fact.of);
    const own = written.get(key) ?? new Map(facts.get(key));
    written.set(key, own);
    facts.set(key, own.set(keyOf(fact.of), fact));
    untold ||= fact.so === "unknown";
    doubts.delete(id);
    turns.set(id, (turns.get(id) ?? 0) + 1);
    for (const { rule, clause } of rules.causes.get(key) ?? []) put(rule, clause ? fitting(clause, fact.of, {}) : {});
    for (const one of [...(restsOn.get(id) ?? []), ...(restsOn.get(key) ?? [])]) withdraw(one, [id, key]);
    settleDoubts(fact, [id, key]);
  };
  /** Work each rule again that says how it is with a fact. */
  const again = ({ says, of }: Fact): void => {
    for (const rule of rules.results.get(says.key) ?? []) put(rule, fitting(rules.list[rule]!.result, of, {}));
  };
  const restsUpon = (id: string, on: string, seen = new Set<string>()): boolean => id === on || (!seen.has(id) && !!seen.add(id) && !!settled.get(id)?.from.some((key) => restsUpon(key, on, seen)));
  /** Take back what a rule made in this change from a cause that this same change ended, unless that is what ended the cause: a holder who is gone holds it no more. */
  const withdraw = (id: string, changed: readonly string[]): void => {
    const made = settled.get(id);
    if (!made?.from.some((key) => changed.includes(key)) || restsUpon(changed[0]!, id)) return;
    settled.delete(id);
    const { fact, was } = made;
    if (was !== fact.so) write({ ...fact, so: was });
    again(fact);
  };
  const settle = (fact: Fact, from: readonly string[]): void => {
    const id = idOf(fact.says, fact.of);
    const was = truthOf(now, fact.says, fact.of);
    settled.set(id, { fact, was, from });
    for (const key of from) (restsOn.get(key) ?? restsOn.set(key, new Set()).get(key)!).add(id);
    if (was !== fact.so) write(fact);
  };

  const factOf = ({ says, of, so }: Clause, tags: Tagged<Value>): Fact => ({ says, of: of.map((slot) => tags[(slot as { tag: ActionTag }).tag]!), so: so ? "yes" : "no" });
  /** The facts a clause rests on with its tags filled. */
  const groundsOf = (clause: Clause, tags: Tagged<Value>): string[] => [
    ...[...named(now, clause, tags)].map(({ things: of }) => idOf(clause.says, of)),
    ...clause.of.flatMap((slot) => ("kind" in slot ? [slot.kind] : [])),
  ];
  const groundsFor = ({ when }: Rule, tags: Tagged<Value>): string[] => when.flatMap((c) => groundsOf(c, tags));
  /** The news that facts come from, by their ids. */
  const newsBehind = (ids: readonly string[], seen = new Set<string>()): Fact[] =>
    ids.flatMap((id) => {
      const one = seen.has(id) ? undefined : settled.get(id);
      seen.add(id);
      return !one ? [] : one.from.length ? newsBehind(one.from, seen) : [one.fact];
    });
  /** Each rule that makes something so of these things, as they are now, and what fills it. */
  const makersOf = function* ({ says, of }: Fact, so: Truth, as: Facts = now): Generator<{ rule: Rule; tags: Tagged<Value> }> {
    for (const at of rules.results.get(says.key) ?? []) {
      const rule = rules.list[at]!;
      const tags = asSaid(rule.result) === so ? fitting(rule.result, of, {}) : undefined;
      const way = tags && waysIn(as, rule.when, tags).next().value;
      if (way) yield { rule, tags: way.tags };
    }
  };
  /** Whether a rule makes something so from causes that would stand without it: *in the hall* and *at the hall* each make the other so, and neither says that both still are. */
  const isMade = (fact: Fact, so: Truth): boolean => {
    const { says, of } = fact;
    const without: Facts = { ...now, facts: new Map([...facts, [says.key, new Map(facts.get(says.key)).set(keyOf(of), { says, of, so: opposite(so) })]]) };
    for (const { rule, tags } of makersOf(fact, so)) {
      const causes = rule.when.filter((c) => c.of.every((slot) => "tag" in slot)).map((c) => factOf(c, tags));
      if (causes.every((c) => settled.has(idOf(c.says, c.of)) || makersOf(c, opposite(c.so), without).next().done)) return true;
    }
    return false;
  };
  const weaken = (fact: Fact, grounds: () => readonly string[]): void => {
    const id = idOf(fact.says, fact.of);
    const so = truthOf(now, fact.says, fact.of);
    const had = doubts.get(id);
    if (had && had.was.so !== fact.so) doubts.set(id, { ...had, from: new Set([...had.from, ...grounds()]) });
    if (so === fact.so || so === "unknown" || settled.has(id) || isMade(fact, so)) return;
    write({ ...fact, so: "unknown" });
    doubts.set(id, { was: { ...fact, so }, from: new Set(grounds()) });
  };

  const fire = (rule: Rule, tags: Tagged<Value>): void => {
    const { entry, result, when } = rule;
    const said = asSaid(result);
    /** The ways to begin that lead to a fact the copy has otherwise. */
    const against = (): Tagged<Value>[] => {
      const held = facts.get(result.says.key);
      // With every tag filled, one fact alone can be it.
      if (result.of.every((slot) => "tag" in slot && tags[slot.tag])) {
        const one = held?.get(keyOf(factOf(result, tags).of));
        return one && one.so !== said ? [{ ...tags }] : [];
      }
      return [...(held?.values() ?? [])].flatMap((f) => (f.so === said ? [] : (fitting(result, f.of, tags) ?? [])));
    };
    /** What the rule makes, a tag that its result alone names being anything. */
    const made = (way: Tagged<Value>): Fact[] => [...anyThing(now, openTags(result, way), way)].map((filled) => factOf(result, filled));
    // What the copy leaves out is so already where the rule says no more than that.
    for (const start of unsaid(now) === said ? against() : [tags])
      for (const way of [...waysIn(now, when, start)])
        for (const fact of made(way.tags)) {
          const id = idOf(fact.says, fact.of);
          if (settled.has(id) || !when.every((c) => holdsIn(now, c, way.tags) === "yes")) continue;
          const grounds = groundsFor(rule, way.tags);
          if ((turns.get(id) ?? 0) > TURNS) clashes.push({ fact, rule: entry, news: newsBehind([id, ...grounds]) });
          else settle(fact, grounds);
        }
    if (now.closed && !untold) return;
    for (const start of unsaid(now) === opposite(said) ? [tags] : against())
      for (const way of [...waysIn(now, when, start, true)]) if (way.so === "unknown") for (const fact of made(way.tags)) weaken(fact, () => groundsFor(rule, way.tags));
  };

  const told = new Map(news.filter((f) => f.so !== "unknown").map((f) => [idOf(f.says, f.of), f]));
  for (const f of news) if (f.so !== "unknown" && told.get(idOf(f.says, f.of))!.so !== f.so) clashes.push({ fact: f, news: [f, told.get(idOf(f.says, f.of))!] });
  const added = new Map(news.flatMap((f) => f.of.map((v) => [valueKey(v), v] as const)).filter(([key]) => !things.has(key)));
  for (const [key, thing] of added) {
    things.set(key, thing);
    const id = idOf(rules.exists, [thing]);
    if (!told.has(id) && !news.some((f) => idOf(f.says, f.of) === id)) told.set(id, { says: rules.exists, of: [thing], so: "yes" });
    // What a closed copy does not hold is a cause too, and no fact ever brings it in.
    if (now.closed)
      rules.list.forEach(({ result, when }, rule) => {
        if (result.so && when.every((c) => !c.so)) for (const tag of new Set([...when, result].flatMap((c) => openTags(c, {})))) put(rule, { [tag]: thing });
      });
  }
  for (const fact of told.values()) settle(fact, []);
  // News is news even when the copy had it: what follows from it may be missing there.
  for (const { says, of } of told.values()) for (const { rule, clause } of rules.causes.get(says.key) ?? []) put(rule, clause ? fitting(clause, of, {}) : {});
  for (const f of news) {
    const id = idOf(f.says, f.of);
    if (f.so !== "unknown" || settled.has(id)) continue;
    // Nothing settles what the news itself leaves open.
    doubts.delete(id);
    if (truthOf(now, f.says, f.of) !== "unknown") write(f);
  }

  for (let rule = 0; rule >= 0 && !clashes.length; rule = work.findIndex((w) => w.size)) {
    const next = work[rule]?.entries().next().value;
    if (!next) continue;
    work[rule]!.delete(next[0]);
    fire(rules.list[rule]!, next[1]);
  }

  for (const [id, { fact }] of settled) {
    const maker = makersOf(fact, opposite(fact.so)).next().value;
    if (maker) clashes.push({ fact, rule: maker.rule.entry, news: newsBehind([id, ...groundsFor(maker.rule, maker.tags)]) });
  }
  return { copy: { closed: copy.closed, things, facts, doubts, dues: copy.dues }, clashes };
}

const timeKey = ({ of, tags, so }: Time): string => `${of} ${so} ${Object.entries(tags).map(([tag, v]) => `${tag}=${valueKey(v)}`).sort().join(" ")}`;
/** What a point of a plan holds by the instructions, as one text, for two points to be told apart by. */
const duesKey = (dues: readonly Due[]): string[] =>
  dues.map((d) => (d.kind === "did" ? `did ${[d.as, d.owes, d.lacks].map((all) => all.map(timeKey).sort().join(" & ")).join(" / ")}` : `${d.kind} ${timeKey(d)}`)).sort();

/** A state by what it holds otherwise than the first copy. */
export function stateKey(copy: TrialCopy, first: TrialCopy): string {
  const out: string[] = [];
  for (const [key, of] of copy.facts) {
    const was = first.facts.get(key);
    if (of === was) continue;
    for (const [id, { so }] of of) if (so !== (was?.get(id)?.so ?? (first.closed ? "no" : "unknown"))) out.push(`${key} ${id} ${so}`);
  }
  return [...out.sort(), ...duesKey(copy.dues)].join("\n");
}
