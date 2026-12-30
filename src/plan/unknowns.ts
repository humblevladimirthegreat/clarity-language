/**
 * Plans where something isn't known (docs/meta/plan-planner.md#unknown): one that works however it is, one that finds out
 * first, one that tries a step whose refusal does no harm, and one that asks the person. Each is played in every world
 * that the unknown facts leave open before it is given, and nothing is called.
 * Browser-safe: no Node APIs.
 */
import { valueKey, type Value } from "../generic-ui/values.js";
import { VOWEL } from "../grammar/jobs.generated.js";
import { isClear } from "./owed.js";
import { needsOf, played } from "./look-ahead.js";
import { isMet, opposed, takesWord, wantedKey, type Ground, type Wanted } from "./relevance.js";
import { MOST_CALLS, search, searching, type Searched, type SearchAsking, type Unmet } from "./search.js";
import { clausesOf, learned, stateKey, truthOf, waysIn, type Clause, type Fact, type TrialCopy } from "./trial-copy.js";

/** Steps to try, and those to take instead when the application refuses one of them: their first may be refused, the rest can't be. */
export type Tried = { steps: readonly Ground[]; backup: readonly Ground[] };

/** A question to the person, whose answer stands in the place `at` of what is asked. In the steps after it that thing is `answer`; `could`: everything that it may turn out to be. */
export type Asked = { asks: Wanted; at: number; answer: Value; could: readonly Value[] };

/**
 * One part of a plan, taken where every one of `if` is so at its turn; what comes after goes on either way. In the text a
 * condition is said of one step, so each step asks all of `if` again. `steps` come after what is `tried`, whichever way
 * that went.
 */
export type Part = { kind: "steps"; if: readonly Wanted[]; tried?: Tried; steps: readonly Ground[] } | ({ kind: "asks" } & Asked);

/** How a plan deals with what isn't known, the first that can be: it works however it is, finds out, tries, or asks. */
export const HOWS = ["anyway", "looks", "tries", "asks"] as const;
export type How = (typeof HOWS)[number];

/** Something that isn't known, and how a plan deals with it. */
export type Open = { fact: Wanted; how: How };

/** `full`: the goal is reached in every world that `open` leaves; otherwise some have no way, and there no step is taken that rests on it. */
export type Forked = { parts: readonly Part[]; open: readonly Open[]; full: boolean };

type About = Omit<Searched, "kind">;
/** `behind`: what isn't known and leaves the needs of `unmet` open. */
export type Found = Exclude<Searched, { kind: "untold" }> | (Extract<Searched, { kind: "untold" }> & { behind: Wanted[] }) | (Pick<About, "looked" | "turned" | "states" | "outdone" | "leftOut"> & { kind: "forked"; forked: Forked; unmet: Unmet[] });

/** When a query can tell that something is so, or for a denied one that it isn't: `now`, or only `later`, since it was asked and could not. */
export type When = "now" | "later" | undefined;
export type Tells = (fact: Wanted) => When | Promise<When>;
export type UnknownAsking = SearchAsking & { tells: Tells };

/** How many unknown facts one plan may turn on, one inside the other. */
const MOST_FORKS = 2;
/** How many of the ways that rest on something unknown, and of the facts that each rests on, are gone into. */
const MOST_WAYS = 3;
const MOST_FACTS = 5;
/** How many more calls than the way that rests on something unknown a plan may take in any world: in one with no way, a search of the full length would try everything there is. */
const MOST_MORE = 2;
/** How often ways are looked for that do without what nobody can tell. */
const MOST_ROUNDS = 3;

/** What stands for the thing that the person names, in the steps after the question. */
const ANSWER = "answer";
/** What stands for the thing that a question of the plan finds out. */
export const answerIn = (application: string): Value => ({ type: "handle", application, id: ANSWER });
export const isAnswer = (v: Value): boolean => v.type === "handle" && v.id === ANSWER;

const asFact = ({ says, of, so }: Wanted, is = true): Fact => ({ says, of, so: so === is ? "yes" : "no" });
const factKey = (w: Wanted): string => wantedKey({ ...w, so: true });
const isSame = (a: Ground | undefined, b: Ground | undefined): boolean => a !== undefined && a.id === b?.id;
const plain = (steps: readonly Ground[]): Part[] => (steps.length ? [{ kind: "steps", if: [], steps }] : []);
/** The steps of a plan that has no fork. */
const plainOf = ({ parts }: Pick<Forked, "parts">): readonly Ground[] | undefined => {
  if (!parts.length) return [];
  const [only, more] = parts;
  return !more && only!.kind === "steps" && !only!.if.length && !only!.tried ? only!.steps : undefined;
};
/** The most calls that a plan can make: each part counts, though two of them may never both be taken. */
export const callsOf = (parts: readonly Part[]): number => parts.reduce((n, p) => n + (p.kind === "asks" ? 0 : p.steps.length + (p.tried ? p.tried.steps.length + p.tried.backup.length : 0)), 0);

/** The copy where something unknown is as it is given; undefined where the rules leave no such world. */
function worldOf(copy: TrialCopy, news: readonly Fact[], { rules }: Pick<SearchAsking, "rules">): TrialCopy | undefined {
  const { copy: world, clashes } = learned(copy, news, rules);
  return clashes.length || news.some((f) => truthOf(world, f.says, f.of) !== f.so) ? undefined : world;
}

/** Every world that some unknown facts leave open. */
export const worldsOf = (copy: TrialCopy, open: readonly Wanted[], asking: Pick<SearchAsking, "rules">): TrialCopy[] =>
  open.reduce<TrialCopy[]>((worlds, w) => worlds.flatMap((had) => (truthOf(had, w.says, w.of) !== "unknown" ? [had] : [true, false].flatMap((is) => worldOf(had, [asFact(w, is)], asking) ?? []))), [copy]);

/** A step with another thing in place of one. */
const withThing = (step: Ground, from: Value, to: Value): Ground => {
  const things = Object.fromEntries(Object.entries(step.step.things).map(([tag, v]) => [tag, valueKey(v) === valueKey(from) ? to : v]));
  return { ...step, id: `${step.id} ${valueKey(from)}=${valueKey(to)}`, step: { ...step.step, things } };
};
const partWith = (part: Part, from: Value, to: Value): Part => {
  if (part.kind === "asks") return part;
  const all = (steps: readonly Ground[]): Ground[] => steps.map((s) => withThing(s, from, to));
  return { ...part, steps: all(part.steps), ...(part.tried ? { tried: { steps: all(part.tried.steps), backup: all(part.tried.backup) } } : {}) };
};

type Playing = Pick<SearchAsking, "rules" | "asking">;

/** The copies that a step leads to, by whether the application takes it: both where the need of a step on trial is not known. `against`: it might, and a standing instruction is against that. */
async function taken(copy: TrialCopy, step: Ground, { rules, asking }: Playing): Promise<{ done?: TrialCopy; refused: boolean; against?: true }> {
  const so = (await needsOf(copy, step.step, asking)).map((n) => n.so);
  if (so.includes("no")) return { refused: true };
  const { copy: after, clashes, lacks, barred } = played(copy, step.step, rules);
  if (lacks.length || barred.length) return { refused: false, against: true };
  return { ...(clashes.length ? {} : { done: after }), refused: so.includes("unknown") };
}

/** Where the steps lead from a copy; undefined when one of them is not known to be taken, or `given` no longer holds at its turn. */
async function through(copy: TrialCopy, steps: readonly Ground[], playing: Playing, given: readonly Wanted[] = []): Promise<TrialCopy | undefined> {
  let at: TrialCopy | undefined = copy;
  for (const step of steps) {
    if (!given.every((w) => isMet(at!, w, false))) return undefined;
    const { done, refused }: Awaited<ReturnType<typeof taken>> = await taken(at, step, playing);
    if (!done || refused) return undefined;
    at = done;
  }
  return at;
}

/** One way that a plan can go: the copy it starts from, with the person's answer in it, the one it ends in, and the steps it takes, each by its place in the text. */
export type End = { from: TrialCopy; copy: TrialCopy; taken: readonly { at: number; step: Ground }[] };
/** Where a way is before a part: the place in the text of the part's first step, and `met`, the conditions of the parts taken so far. */
type Way = End & { next: number; met: ReadonlySet<string> };
const stepsOf = (part: Part): readonly Ground[] => (part.kind === "asks" ? [] : [...(part.tried ? [...part.tried.steps, ...part.tried.backup] : []), ...part.steps]);
/** Every step of a plan in the order of its text. */
export const allSteps = (parts: readonly Part[]): Ground[] => parts.flatMap(stepsOf);

/**
 * Every way that a plan can go from one world; undefined where it isn't sound there: a condition that can't be told at its
 * turn, or that a step of its own way ends before the last of them, a step whose needs are not all known to hold and that
 * isn't on trial, a step that a standing instruction is against, or the way for the opposite of a condition whose own way was taken.
 */
export const endsOf = (world: TrialCopy, parts: readonly Part[], playing: Playing): Promise<End[] | undefined> => endsFrom({ from: world, copy: world, taken: [], next: 0, met: new Set() }, parts, playing);

async function endsFrom(way: Way, parts: readonly Part[], playing: Playing): Promise<End[] | undefined> {
  const [part, ...rest] = parts;
  const { copy: world, met, next } = way;
  if (!part) return [{ from: way.from, copy: world, taken: way.taken }];
  if (part.kind === "asks") {
    const { asks, at, answer, could } = part;
    const out: End[] = [];
    for (const one of could) {
      const said = worldOf(world, [asFact({ ...asks, of: asks.of.map((v, i) => (i === at ? one : v)) })], playing);
      const ends = said && (await endsFrom({ ...way, from: said, copy: said }, rest.map((p) => partWith(p, answer, one)), playing));
      if (!ends) return undefined;
      out.push(...ends);
    }
    return out;
  }
  const past = next + stepsOf(part).length;
  // The first condition that is not so ends it, and nothing is asked after that.
  const failing = part.if.findIndex((w) => !isMet(world, w, false));
  if (failing >= 0) return truthOf(world, part.if[failing]!.says, part.if[failing]!.of) === "unknown" ? undefined : endsFrom({ ...way, next: past }, rest, playing);
  if (part.if.some((w) => met.has(wantedKey(opposed(w))))) return undefined;
  const placed = (steps: readonly Ground[], first: number): End["taken"] => steps.map((step, i) => ({ at: first + i, step }));
  const starts: Pick<End, "copy" | "taken">[] = [];
  let first = next;
  if (!part.tried) starts.push({ copy: world, taken: [] });
  else {
    const { steps, backup } = part.tried;
    const { done, refused, against } = await taken(world, steps[0]!, playing);
    if (against) return undefined;
    for (const [from, then, all, at] of [...(done ? [[done, steps.slice(1), steps, next] as const] : []), ...(refused ? [[world, backup, backup, next + steps.length] as const] : [])]) {
      const after = await through(from, then, playing);
      if (!after) return undefined;
      starts.push({ copy: after, taken: placed(all, at) });
    }
    first += steps.length + backup.length;
  }
  const out: End[] = [];
  for (const start of starts) {
    const after = await through(start.copy, part.steps, playing, part.if);
    const ends = after && (await endsFrom({ from: way.from, copy: after, taken: [...way.taken, ...start.taken, ...placed(part.steps, first)], next: past, met: new Set([...met, ...part.if.map(wantedKey)]) }, rest, playing));
    if (!ends) return undefined;
    out.push(...ends);
  }
  return out;
}

/** A plan held to every world that its unknown facts leave open: undefined where it isn't sound in one, leaves something undone there that an instruction asks for, or reaches the goal in none. */
async function heldTo(copy: TrialCopy, { parts, open }: Omit<Forked, "full">, { goal, ...asking }: SearchAsking): Promise<Forked | undefined> {
  if (!parts.every(isSayable) || parts.slice(1).some((p) => p.kind === "asks")) return undefined;
  let reached = 0;
  let missed = 0;
  // An answer of the person settles what is asked; that it is so of nothing at all is no answer, and the way ends there.
  const worlds = parts[0]?.kind === "asks" ? [copy] : worldsOf(copy, open.map((o) => o.fact), asking);
  for (const world of worlds) {
    const ends = await endsOf(world, parts, asking);
    if (!ends?.every((end) => isClear(end.copy))) return undefined;
    for (const end of ends) goal.every((w) => isMet(end.copy, w, false)) ? reached++ : missed++;
  }
  // Whatever the person may answer has to help.
  if (parts[0]?.kind === "asks" && missed) return undefined;
  return reached ? { parts, open, full: !missed && parts[0]?.kind !== "asks" } : undefined;
}

/** Whether the text of a plan can say a part: a condition on a joining is said of its last step alone, so a step with a backup has none. */
export const isSayable = (part: Part): boolean => part.kind === "asks" || !part.tried || !part.if.length;

/** A part under one more condition. */
const under = (w: Wanted, part: Part): Part => (part.kind === "asks" ? part : { ...part, if: [w, ...part.if] });

/** What is unknown behind each need of a step that can't be told: the facts it asks about, and through the rules what those come from. */
function openFacts(copy: TrialCopy, needs: Awaited<ReturnType<typeof needsOf>>, { step }: Ground, { rules }: Pick<SearchAsking, "rules">): Wanted[] {
  const out = new Map<string, Wanted>();
  const ofKind = (kind: string): Value[] => [...(copy.facts.get(kind)?.values() ?? [])].flatMap((f) => (f.so === "no" ? [] : [f.of[0]!]));
  const note = (clauses: readonly Clause[], tags: Parameters<typeof waysIn>[2]): void => {
    for (const way of waysIn(copy, clauses, tags, true))
      for (const { says, of, so } of clauses) {
        const filled = of.reduce<Value[][]>((some, slot) => some.flatMap((had) => ("tag" in slot ? (way.tags[slot.tag] ? [way.tags[slot.tag]!] : []) : ofKind(slot.kind)).map((v) => [...had, v])), [[]]);
        for (const things of filled) {
          const fact: Wanted = { says, of: things, so };
          if (out.has(factKey(fact)) || truthOf(copy, says, things) !== "unknown") continue;
          out.set(factKey(fact), fact);
          for (const rule of rules.list) {
            if (rule.result.says.key !== says.key) continue;
            const own = Object.fromEntries(rule.result.of.flatMap((slot, i) => ("tag" in slot ? [[slot.tag, things[i]!]] : [])));
            note(rule.when, own);
          }
        }
      }
  };
  for (const { need, so } of needs) if (so === "unknown") note([need.condition, ...(need.when ?? [])].flatMap((r) => clausesOf(r) ?? []), step.things);
  return [...out.values()];
}

/** The first step of a way with a need that can't be told, what is unknown behind it, and the copy at its turn. */
type Gap = { at: number; copy: TrialCopy; facts: Wanted[] };
async function gapsIn(copy: TrialCopy, way: readonly Ground[], asking: SearchAsking): Promise<Gap[]> {
  const gaps: Gap[] = [];
  let now = copy;
  for (const [at, step] of way.entries()) {
    const needs = await needsOf(now, step.step, asking.asking);
    if (needs.some((n) => n.so !== "yes")) gaps.push({ at, copy: now, facts: openFacts(now, needs, step, asking) });
    now = played(now, step.step, asking.rules).copy;
  }
  return gaps;
}

/** How a plan ranks beside another: the goal in every world, then the way it deals with what is unknown, then its calls. */
const rankOf = ({ full, open, parts }: Forked): number[] => [full ? 0 : 1, Math.max(0, ...open.map((o) => HOWS.indexOf(o.how))), open.length, callsOf(parts)];
const byRank = (a: Forked, b: Forked): number => {
  const [x, y] = [rankOf(a), rankOf(b)];
  const i = x.findIndex((n, j) => n !== y[j]);
  return i < 0 ? 0 : x[i]! - y[i]!;
};

/** What isn't known in a copy and is a case of what some step or rule does. */
function casesIn(copy: TrialCopy, { tools, rules }: Pick<SearchAsking, "tools" | "rules">): Wanted[] {
  const cases = [...tools.flatMap((t) => (t.query ? [] : t.record.gives.flatMap((g) => (g.when ?? []).flatMap((r) => clausesOf(r) ?? [])))), ...rules.list.flatMap((r) => r.when)];
  return [...new Set(cases.map((c) => c.says.key))].flatMap((key) => [...(copy.facts.get(key)?.values() ?? [])].flatMap(({ says, of, so }) => (so === "unknown" ? [{ says, of, so: true }] : [])));
}

type Add = (one: Omit<Forked, "full">) => Promise<boolean>;

/** Every plan found from one copy, the best first; those of {@link search} where nothing unknown is in the way. */
class Forks {
  private readonly known = new Map<string, Promise<Forked[]>>();
  constructor(private readonly asking: UnknownAsking) {}

  from(copy: TrialCopy, limit: number, forks: number): Promise<Forked[]> {
    if (limit < 0) return Promise.resolve([]);
    const key = `${limit} ${forks}\n${stateKey(copy, this.asking.copy)}`;
    const had = this.known.get(key) ?? this.found(copy, limit, forks);
    this.known.set(key, had);
    return had;
  }

  private async found(copy: TrialCopy, limit: number, forks: number): Promise<Forked[]> {
    const found = await search({ ...this.asking, copy, limit });
    if (found.kind === "plans") return found.plans.map((steps) => ({ parts: plain(steps), open: [], full: true }));
    return found.kind === "untold" ? this.over(copy, found.ways, limit, forks) : found.kind === "none" && found.within === undefined ? (await this.byCase(copy, limit, forks)).plans : [];
  }

  /** The plans where what a step or a rule does turns on something unknown, so that no way is known to reach the goal; `turnsOn`: each such fact with a way in one of its worlds. */
  async byCase(copy: TrialCopy, limit: number, forks: number): Promise<{ plans: Forked[]; turnsOn: Wanted[] }> {
    const plans: Forked[] = [];
    const turnsOn: Wanted[] = [];
    if (!forks) return { plans, turnsOn };
    for (const fact of casesIn(copy, this.asking).slice(0, MOST_FACTS)) {
      const found = await this.overFact(copy, fact, limit, forks);
      if (found.some) turnsOn.push(fact);
      plans.push(...found.plans);
    }
    return { plans: plans.sort(byRank), turnsOn };
  }

  /** The plans over some ways that rest on what isn't known, and where none of them can be used, over others that do without it. */
  async over(copy: TrialCopy, ways: readonly (readonly Ground[])[], limit: number, forks: number): Promise<Forked[]> {
    if (!forks || !ways.length) return [];
    const most = Math.min(limit, ways[0]!.length + MOST_MORE);
    let next = ways;
    let without = copy;
    for (let round = 0; round < MOST_ROUNDS && next.length; round++) {
      const all: Forked[] = [];
      const lost: Fact[] = [];
      for (const way of next.slice(0, MOST_WAYS)) {
        const gaps = await gapsIn(copy, way, this.asking);
        all.push(...(await this.overOne(copy, way, gaps, most, forks)));
        for (const w of gaps[0]?.facts ?? []) if (!(await this.told(w))) lost.push(asFact(w, false));
      }
      if (all.length || !lost.length) return all.sort(byRank);
      // As if that were not so: a way found then is still held to what is known.
      const doubted = worldOf(without, lost, this.asking);
      if (!doubted) return [];
      without = doubted;
      const other = await search({ ...this.asking, copy: without, limit: most });
      next = other.kind === "plans" ? other.plans : other.kind === "untold" ? other.ways : [];
    }
    return [];
  }

  private async overOne(copy: TrialCopy, way: readonly Ground[], gaps: readonly Gap[], limit: number, forks: number): Promise<Forked[]> {
    const [first] = gaps;
    if (!first) return [];
    const facts = [...new Map(gaps.flatMap((g) => g.facts).filter((w) => truthOf(copy, w.says, w.of) === "unknown").map((w) => [factKey(w), w])).values()].slice(0, MOST_FACTS);
    const out: Forked[] = [];
    const add = this.adding(copy, out);
    const before = way.slice(0, first.at);
    const lost: Wanted[] = [];
    for (const fact of facts) {
      // Behind a fact that no plan can deal with, only what would settle that one is of use to this way.
      if (lost.length && !this.settles(copy, fact, lost)) continue;
      // With no way where it isn't so, and nothing to tell it by, no plan can deal with it.
      if (!(await this.told(fact)) && (await this.inWorld(copy, opposed(fact), limit, forks))?.length === 0) {
        lost.push(fact);
        continue;
      }
      const { plans } = await this.overFact(copy, fact, limit, forks);
      if (plans[0]?.open[0]?.how === "anyway") return plans;
      out.push(...plans);
      // What could not be told a moment ago may be once some steps are done.
      if (before.length && (await this.told(fact)) === "later") await this.looking(first.copy, fact, await this.either(first.copy, fact, limit - before.length, forks).then(([[a], [b]]) => [a, b] as const), before, add);
    }
    if (!out.length) await this.asked(copy, way, first, add);
    return out;
  }

  /** Whether to know one fact would settle all of some others, however it is or only one way. */
  private settles(copy: TrialCopy, fact: Wanted, others: readonly Wanted[]): boolean {
    return [fact, opposed(fact)].some((one) => {
      const world = worldOf(copy, [asFact(one)], this.asking);
      return world && others.every((w) => truthOf(world, w.says, w.of) !== "unknown");
    });
  }

  /** When a query can tell whether a fact is so, though perhaps only the one or the other. */
  private async told(fact: Wanted): Promise<When> {
    const [is, isnt] = [await this.asking.tells(fact), await this.asking.tells(opposed(fact))];
    return is === "now" || isnt === "now" ? "now" : (is ?? isnt);
  }

  /** Takes a plan in, if it is sound in every world. */
  private adding(copy: TrialCopy, out: Forked[]): Add {
    return async (one) => {
      const held = await heldTo(copy, one, this.asking);
      if (held) out.push(held);
      return !!held;
    };
  }

  /** The plans over one fact as things are now: one that works either way, or one that looks. `some`: whether there is a way in one of its worlds. */
  private async overFact(copy: TrialCopy, fact: Wanted, limit: number, forks: number): Promise<{ plans: Forked[]; some: boolean }> {
    const [yes, no] = await this.either(copy, fact, limit, forks);
    const some = yes.length + no.length > 0;
    for (const one of [...yes, ...no]) {
      const held = plainOf(one) && (await heldTo(copy, { parts: one.parts, open: merged([{ fact, how: "anyway" }], one.open) }, this.asking));
      if (held && held.full) return { plans: [held], some };
    }
    const plans: Forked[] = [];
    if ((await this.told(fact)) === "now") await this.looking(copy, fact, [yes[0], no[0]], [], this.adding(copy, plans));
    if (!plans.some((p) => p.full)) await this.trying(fact, [yes, no], limit, this.adding(copy, plans));
    return { plans, some };
  }

  /** The plans where something is so, and where it isn't. */
  private async either(copy: TrialCopy, fact: Wanted, limit: number, forks: number): Promise<[Forked[], Forked[]]> {
    const [yes, no] = await Promise.all([fact, opposed(fact)].map((one) => this.inWorld(copy, one, limit, forks)));
    return [yes ?? [], no ?? []];
  }

  /** The plans where something is so; undefined where the rules leave no such world. */
  private async inWorld(copy: TrialCopy, fact: Wanted, limit: number, forks: number): Promise<Forked[] | undefined> {
    const world = worldOf(copy, [asFact(fact)], this.asking);
    return world && this.from(world, limit, forks - 1);
  }

  /** Find out first: from `copy`, each of two ways under its condition, between the steps that both begin with and those that both end in. The way that leaves the other's condition as it was comes first. */
  private async looking(copy: TrialCopy, fact: Wanted, [yes, no]: readonly [Forked | undefined, Forked | undefined], before: readonly Ground[], add: Add): Promise<void> {
    const ways: { w: Wanted; one: Forked }[] = [];
    for (const [w, one] of [[fact, yes], [opposed(fact), no]] as const) if (one && (await this.asking.tells(w))) ways.push({ w, one });
    if (!ways.length) return;
    const open = merged([{ fact, how: "looks" }], ...ways.map(({ one }) => one.open));
    const [a, b] = ways.map(({ one }) => (one.parts[0]?.kind === "steps" && !one.parts[0].if.length && !one.parts[0].tried ? one.parts[0].steps : []));
    const shared = a && b ? a.findIndex((s, i) => !isSame(s, b[i])) : 0;
    for (const same of new Set([shared < 0 ? a!.length : shared, 0])) {
      const first = same ? a!.slice(0, same) : [];
      const start = plain([...before, ...first]);
      const cut = ways.map(({ one: { parts: [head, ...more] } }) => (head?.kind === "steps" ? [...(head.steps.length > same ? [{ ...head, steps: head.steps.slice(same) }] : []), ...more] : head ? [head, ...more] : []));
      // What both end in needs no condition: *open the door if it isn't open, and then paint it*.
      const [x, y] = cut.map((parts) => plainOf({ parts }));
      let ending = 0;
      while (x && y && ending < Math.min(x.length, y.length) && isSame(x.at(-1 - ending), y.at(-1 - ending))) ending++;
      const asked = ending ? [] : ways.map(({ w }, i) => this.askedLast(copy, w, first, [x, y][i]));
      // What an instruction asks for after one of the ways has no condition that still holds then, and does no harm after the other.
      const ends = [[ending, ending], [0, 0], ...asked.flatMap((n, i) => (n ? [asked.map((_, j) => (i === j ? n : 0))] : []))].filter(([a, b], i) => i !== 1 || a !== ending || b !== ending);
      for (const lasts of ends) {
        const branches = await Promise.all(ways.map(async ({ w }, i) => {
          const steps = plainOf({ parts: cut[i]! });
          return (steps && (await this.eachUnder(copy, w, first, steps.slice(0, steps.length - lasts[i]!)))) ?? (lasts[i] ? undefined : cut[i]!.map((p) => under(w, p)));
        }));
        if (!branches.every((b) => b !== undefined)) continue;
        const at = lasts.findIndex((n) => n);
        const end = plain(at < 0 ? [] : [x, y][at]!.slice(-lasts[at]!));
        for (const order of [branches, [...branches].reverse()]) if (await add({ parts: [...start, ...order.flat(), ...end], open })) return;
      }
    }
  }

  /** How many steps a way ends in that are there only for an instruction. */
  private askedLast(copy: TrialCopy, w: Wanted, shared: readonly Ground[], steps: readonly Ground[] | undefined): number {
    let here = worldOf(copy, [asFact(w)], this.asking);
    let n = 0;
    for (const { step } of here && steps ? [...shared, ...steps] : []) {
      const { copy: after, does } = played(here!, step, this.asking.rules);
      n = does.length ? n + 1 : 0;
      here = after;
    }
    return Math.min(n, steps?.length ?? 0);
  }

  /**
   * The steps of a way each under a condition: that something is so, or once a step before has ended that, a need of the
   * step itself which holds only where this way was taken and which a query can tell. Undefined where a step has none.
   */
  private async eachUnder(copy: TrialCopy, w: Wanted, shared: readonly Ground[], steps: readonly Ground[]): Promise<Part[] | undefined> {
    const { rules, tells } = this.asking;
    const after = (from: TrialCopy | undefined, all: readonly Ground[]): TrialCopy | undefined => from && all.reduce((at, s) => played(at, s.step, rules).copy, from);
    let here = after(worldOf(copy, [asFact(w)], this.asking), shared);
    const other = after(worldOf(copy, [asFact(w, false)], this.asking), shared);
    if (!here) return undefined;
    const out: { if: Wanted[]; steps: Ground[] }[] = [];
    for (const step of steps) {
      let given: Wanted | undefined = isMet(here, w, false) ? w : undefined;
      for (const { condition } of given ? [] : step.tool.record.needs)
        for (const { says, of, so } of clausesOf(condition) ?? []) {
          const things = of.flatMap((slot) => ("tag" in slot && step.step.things[slot.tag] ? [step.step.things[slot.tag]!] : []));
          const need: Wanted = { says, of: things, so };
          if (!given && things.length === of.length && isMet(here, need, false) && !(other && isMet(other, need, false)) && (await tells(need))) given = need;
        }
      if (!given) return undefined;
      const last = out.at(-1);
      if (last && wantedKey(last.if[0]!) === wantedKey(given)) last.steps.push(step);
      else out.push({ if: [given], steps: [step] });
      here = played(here, step.step, rules).copy;
    }
    return out.map((p): Part => ({ kind: "steps", ...p }));
  }

  /** Try the step that sets the way of one world apart from the way of the other, which is its backup, in either order. */
  private async trying(fact: Wanted, [yes, no]: readonly [Forked[], Forked[]], limit: number, add: Add): Promise<void> {
    const [is, isnt] = [yes, no].map((all) => all.slice(0, MOST_WAYS));
    const pairs = [[is!, isnt!], [isnt!, is!]].flatMap(([some, others]) => some!.flatMap((a) => others!.flatMap((b) => {
      const [way, other] = [plainOf(a), plainOf(b)];
      if (!way || !other) return [];
      const at = way.findIndex((s, i) => !isSame(s, other[i]));
      return at < 0 || other.length + 1 > limit ? [] : [{ parts: onTrial(way.slice(0, at), way[at]!, way.slice(at + 1), other.slice(at)), open: merged([{ fact, how: "tries" }], a.open, b.open) }];
    })));
    await firstOf(pairs, add);
  }

  /** Ask the person which thing it is so of, where the plan works with every one that it may be. */
  private async asked(copy: TrialCopy, way: readonly Ground[], { at, facts }: Gap, add: Add): Promise<void> {
    const step = way[at]!;
    const [fact, ...more] = facts;
    if (!fact || more.length || !fact.so) return;
    const said = new Set(step.call.roles.flatMap((r) => (r.tag && r.tag !== VOWEL.open ? [valueKey(step.step.things[r.tag]!)] : [])));
    // No tool takes the word of a thing that nobody has named yet.
    const words = new Set(step.call.roles.flatMap((r) => (r.tag && takesWord(step.tool, r) ? [valueKey(step.step.things[r.tag]!)] : [])));
    for (const [i, thing] of fact.of.entries()) {
      if (thing.type !== "handle" || !said.has(valueKey(thing)) || words.has(valueKey(thing))) continue;
      const answer = answerIn(thing.application);
      const could = [...copy.things.values()].filter((v) => v.type === "handle" && truthOf(copy, fact.says, fact.of.map((o, j) => (j === i ? v : o))) !== "no");
      const bans = await Promise.all(could.map((one) => this.asking.banned?.(withThing(step, thing, one))));
      if (bans.some((ban) => ban !== undefined)) continue;
      if (await add({ parts: [{ kind: "asks", asks: fact, at: i, answer, could }, ...plain(way.map((s) => withThing(s, thing, answer)))], open: [{ fact, how: "asks" }] })) return;
    }
  }
}

/** A step on trial after some others, what comes after it and what is taken instead, their common end said once; no parts where the step may not be tried or nothing is taken instead. */
function onTrial(before: readonly Ground[], step: Ground, then: readonly Ground[], instead: readonly Ground[]): Part[] {
  if (!step.tool.binding.try || !instead.length) return [];
  let same = 0;
  while (same < then.length && same < instead.length - 1 && isSame(then.at(-1 - same), instead.at(-1 - same))) same++;
  return [...plain(before), { kind: "steps", if: [], tried: { steps: [step, ...then.slice(0, then.length - same)], backup: instead.slice(0, instead.length - same) }, steps: instead.slice(instead.length - same) }];
}

/** Take in the plan of the fewest calls that can be. */
async function firstOf(plans: readonly Omit<Forked, "full">[], add: Add): Promise<void> {
  for (const one of plans.filter((p) => p.parts.length).sort((a, b) => callsOf(a.parts) - callsOf(b.parts))) if (await add(one)) return;
}

/** What several plans deal with, each once: where they do it in more than one way, by the last of {@link HOWS}. */
function merged(...lists: readonly (readonly Open[])[]): Open[] {
  const out = new Map<string, Open>();
  for (const one of lists.flat()) {
    const had = out.get(factKey(one.fact));
    if (!had || HOWS.indexOf(one.how) > HOWS.indexOf(had.how)) out.set(factKey(one.fact), had ? { fact: had.fact, how: one.how } : one);
  }
  return [...out.values()];
}

const idsOf = (ways: readonly (readonly Ground[])[]): string => ways.map((way) => way.map((s) => s.id).join()).join("\n");

/**
 * {@link search}, and where the ways it finds rest on what can't be told, a plan that finds out, tries or asks. Where
 * none of that can be, the answer stays `untold` and names what isn't known.
 */
export async function searchForked(asking: UnknownAsking): Promise<Found> {
  const limit = asking.limit ?? MOST_CALLS;
  const forks = new Forks(asking);
  const upTo = searching(asking);
  let tried = "";
  // To know that no sure way is as long as the limit takes trying them all, so a short plan that deals with what isn't known is looked for first.
  if (!asking.copy.closed || [...asking.copy.facts.values()].some((of) => [...of.values()].some((f) => f.so === "unknown")))
    for (let calls = 1; calls < limit; calls++) {
      let short = await upTo(calls);
      const most = short.kind === "untold" && short.ways.length ? Math.min(limit, short.ways[0]!.length + MOST_MORE) : calls;
      if (most > calls) short = await upTo(most);
      if (short.kind === "plans") return short.whole();
      if (short.kind === "none" && short.within === undefined) break;
      if (short.kind !== "untold") continue;
      const [best] = await forks.over(asking.copy, short.ways, limit, MOST_FORKS);
      if (best) {
        const whole = await short.whole();
        return forkedAs(best, whole.unmet, whole);
      }
      tried = idsOf(short.ways);
      break;
    }
  const found = await (await upTo(limit)).whole();
  const { looked, turned, states, outdone, leftOut } = found;
  let best: Forked | undefined;
  let unmet: Unmet[] = [];
  if (found.kind === "untold" && idsOf(found.ways) !== tried) [[best], unmet] = [await forks.over(asking.copy, found.ways, limit, MOST_FORKS), found.unmet];
  else if (found.kind === "none" && found.within === undefined) {
    const { plans, turnsOn } = await forks.byCase(asking.copy, limit, MOST_FORKS);
    [[best], unmet] = [plans, turnsOn.map((wanted) => ({ wanted }))];
    if (!best && unmet.length) return { kind: "untold", unmet, ways: [], behind: turnsOn, looked, turned, states, outdone, leftOut };
  }
  if (best) return forkedAs(best, unmet, found);
  if (found.kind !== "untold") return found;
  const gaps = (await Promise.all(found.ways.slice(0, MOST_WAYS).map((way) => gapsIn(asking.copy, way, asking)))).flatMap(([gap]) => gap?.facts ?? []);
  return { ...found, behind: [...new Map(gaps.map((w) => [factKey(w), w])).values()] };
}

const forkedAs = (forked: Forked, unmet: Unmet[], { looked, turned, states, outdone, leftOut }: Searched): Found => ({ kind: "forked", forked, unmet, looked, turned, states, outdone, leftOut });
