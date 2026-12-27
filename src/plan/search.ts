/**
 * From a goal to the shortest ways to it (docs/meta/plan-planner.md#search): steps are tried on trial copies, the most
 * promising first, and only steps that can matter ({@link relevanceOf}). Nothing is called.
 * Browser-safe: no Node APIs.
 */
import type { UiFunction } from "../generic-ui/manifest.js";
import { valueKey } from "../generic-ui/values.js";
import type { ActionEntry } from "../interpret/actions.js";
import { invariant } from "../assert.js";
import { needsOf, played, type Asking } from "./look-ahead.js";
import { comparing } from "./specific.js";
import { isMet, relevanceOf, wantedKey, type Ended, type Ground, type Link, type Point, type Relevance, type RelevanceAsking, type Wanted } from "./relevance.js";
import type { TrialCopy } from "./trial-copy.js";

/** The most calls that a plan may take, unless the caller says otherwise. */
export const MOST_CALLS = 8;

export type SearchAsking = Omit<RelevanceAsking, "lenient" | "through"> & {
  copy: TrialCopy;
  /** What has to be so at the end, all of it. */
  goal: readonly Wanted[];
  /** What the solver is told beside the copy when it confirms the needs of a plan. */
  asking: Asking;
  limit?: number;
  /** The rule that bans a step, if one does. */
  banned?: (step: Ground) => Promise<string | undefined> | string | undefined;
};

/** Something that stayed unmet, and the step that needs it; without `wanted`, no fact of a copy can hold what the need says. */
export type Unmet = { wanted?: Wanted; for?: { step: Ground; need: ActionEntry } };
export type Ban = { step: Ground; ban: string };
/** A step that does something (`wanted`) which each of `by`, more specific than it, could do in its place. */
export type Outdone = { step: Ground; wanted: Wanted; by: readonly Ground[] };

export type Searched = {
  /** Each tool looked at, with what it was looked at for. */
  looked: ReadonlyMap<UiFunction, readonly Wanted[]>;
  /** Each tool whose result says something wanted and whose every step a need ended. */
  turned: Ended[];
  /** How many states were tried. */
  states: number;
  /** Each step that the plans leave to a more specific one. */
  outdone: Outdone[];
} & (
  /** The shortest ways that take no step where a more specific one can be taken, each in an order that works; one of no steps where the goal is so already. */
  | { kind: "plans"; plans: Ground[][] }
  /** There would be a way if these needs were known to hold. */
  | { kind: "untold"; unmet: Unmet[] }
  /** There would be a way without these bans. */
  | { kind: "banned"; bans: Ban[] }
  /** No way at all, or with `within` none of so many calls or fewer. */
  | { kind: "none"; within?: number; unmet: Unmet[] }
);

type Node = { copy: TrialCopy; calls: number; left: number; tried: number; from: { node: Node; step: Ground }[] };

/** Whether something wanted counts as so in a copy. */
type Met = (copy: TrialCopy, wanted: Wanted) => boolean;
/** Whether a point is so in a copy; one that several ways meet at never is. */
type IsSo = (copy: TrialCopy, point: Point) => boolean;

/**
 * How many calls a state is from the goal at least, if no step ended anything (the LM-cut bound of Helmert and Domshlak,
 * 2009); `Infinity` where not even that would reach it, so that no way leads on from there.
 */
class Estimate {
  private uses: number[][] = [];
  private linked = 0;
  /** The calls that each link takes at least, and as far as is known: a guess is no way yet. */
  private cost: number[] = [];
  private sure: number[] = [];
  /** The links that could still be of use. */
  private live: number[] = [];
  constructor(private readonly relevance: Relevance, private readonly off: ReadonlySet<Link>, private readonly isSo: IsSo) {}

  private grow(): void {
    const { points, links } = this.relevance;
    while (this.uses.length < points.length) this.uses.push([]);
    for (; this.linked < links.length; this.linked++) {
      this.live.push(this.linked);
      const { step, guess } = links[this.linked]!;
      this.cost.push(step || guess ? 1 : 0);
      this.sure.push(guess ? Infinity : this.cost[this.linked]!);
      for (const at of links[this.linked]!.from) this.uses[at]!.push(this.linked);
    }
    // A guess is over once somebody has looked.
    this.live = this.live.filter((i) => !links[i]!.guess || !points[links[i]!.to]!.opened);
  }

  /** Pass over the links that rest on something that is never so, or lead only to that. */
  prune(): void {
    this.grow();
    const { links, never } = this.relevance;
    this.live = links.flatMap((l, i) => (this.off.has(l) || (l.guess && this.relevance.points[l.to]!.opened) || never.has(l.to) || l.from.some((at) => never.has(at)) ? [] : [i]));
    this.uses.forEach((of) => (of.length = 0));
    for (const i of this.live) for (const at of links[i]!.from) this.uses[at]!.push(i);
    this.linked = links.length;
  }

  /** The dearest thing on the cheapest way to each point, and the point that makes each link so dear. */
  private values(met: (p: Point) => boolean, cost: readonly number[]): { value: number[]; dearest: number[] } {
    const { points, links } = this.relevance;
    const value: number[] = new Array(points.length).fill(Infinity);
    const dearest: number[] = new Array(links.length).fill(-1);
    const missing: number[] = new Array(links.length).fill(0);
    for (const i of this.live) missing[i] = links[i]!.from.length;
    const done: boolean[] = new Array(points.length).fill(false);
    const queue: number[][] = [[]];
    const reach = (at: number, v: number): void => {
      if (v >= value[at]!) return;
      value[at] = v;
      (queue[v] ??= []).push(at);
    };
    const usable = (i: number): boolean => !this.off.has(links[i]!);
    for (const p of points) if (met(p)) reach(p.at, 0);
    for (const i of this.live) if (!links[i]!.from.length && usable(i)) reach(links[i]!.to, cost[i]!);
    for (let v = 0; v < queue.length; v++)
      for (const at of queue[v] ?? []) {
        if (done[at]) continue;
        done[at] = true;
        for (const i of this.uses[at]!) if (!--missing[i]! && usable(i)) (dearest[i] = at), reach(links[i]!.to, v + cost[i]!);
      }
    return { value, dearest };
  }

  private so = new WeakMap<TrialCopy, boolean[]>();
  /** Whether a point is so in a copy, asked of the copy once. */
  soIn = (copy: TrialCopy): ((p: Point) => boolean) => {
    const known = this.so.get(copy) ?? [];
    this.so.set(copy, known);
    return (point) => (known[point.at] ??= this.isSo(copy, point));
  };

  /** The points that nothing can make so from this copy, whatever a step ends. */
  hopeless(copy: TrialCopy): number[] {
    this.grow();
    const { points, links } = this.relevance;
    const { value } = this.values(this.soIn(copy), links.map(() => 0));
    return points.filter((p) => value[p.at] === Infinity).map((p) => p.at);
  }

  /**
   * The links that a way of so many calls to these could take, by what is known of them, from where `isSo` says how it is,
   * and the points on it that nobody has looked into. Of several things that a way needs together, one is followed at a time: nothing is
   * asked about the next before the one at hand is known to have a way, so a way that ends, or that takes more calls than
   * are left, has nothing else of it asked.
   */
  within(from: readonly Point[], isSo: (p: Point) => boolean, calls: number): { links: Link[]; unopened: Point[] } {
    this.grow();
    const { points, never } = this.relevance;
    const { value } = this.values(isSo, this.cost);
    const { value: known } = this.values(isSo, this.sure);
    const out = { links: [] as Link[], unopened: [] as Point[] };
    const seen = new Set<number>();
    let next = [...from];
    for (let back = 0; next.length; back++) {
      const further: Point[] = [];
      for (const point of next) {
        if (seen.has(point.at) || never.has(point.at) || isSo(point) || back + value[point.at]! > calls) continue;
        seen.add(point.at);
        if (!point.opened) out.unopened.push(point);
        for (const l of point.by) {
          const own = l.step ? 1 : 0;
          if (l.guess || this.off.has(l) || l.from.some((at) => never.has(at) || back + own + value[at]! > calls)) continue;
          out.links.push(l);
          const needs = l.from.map((at) => points[at]!).filter((q) => !isSo(q));
          const first = needs.find((q) => known[q.at] === Infinity);
          (own ? further : next).push(...(first ? [first] : needs));
        }
      }
      next = further;
    }
    return out;
  }

  /** Look for what brings about each of these that is not so in the copy, as far back as a way of so many calls can reach. */
  open(from: readonly Point[], copy: TrialCopy, calls: number): void {
    for (let next: Point[]; (next = this.within(from, this.soIn(copy), calls).unopened).length; ) next.forEach((p) => this.relevance.open(p));
  }

  /** The estimate. One call may turn out to be all of several guesses, or a step that is counted, so guesses are never added up: only the longest chain counts them. */
  least(goals: readonly Point[], copy: TrialCopy): number {
    this.grow();
    const { points, links } = this.relevance;
    const met = points.map(this.soIn(copy));
    const { value: chain } = this.values((p) => met[p.at]!, this.cost);
    const longest = Math.max(...goals.map((g) => chain[g.at]!));
    if (longest === Infinity) return Infinity;
    const cost = this.cost.map((c, i) => (links[i]!.guess ? 0 : c));
    for (let total = 0; ; total++) {
      const { value, dearest } = this.values((p) => met[p.at]!, cost);
      const goal = goals.reduce((a, b) => (value[b.at]! > value[a.at]! ? b : a));
      if (value[goal.at] === Infinity) return Infinity;
      if (value[goal.at] === 0) return Math.max(total, longest);
      // The points that lead to the goal at no cost, and then the steps that lead into them from outside.
      const near = new Set([goal.at]);
      for (const at of near) for (const l of points[at]!.by) if (!this.off.has(l)) void this.nearer(l, links, cost, dearest, near);
      const outside = new Set(points.flatMap((p) => (met[p.at] && !near.has(p.at) ? [p.at] : [])));
      const cut = new Set<number>();
      const cross = (i: number): void => void (near.has(links[i]!.to) ? cut.add(i) : outside.add(links[i]!.to));
      for (const i of this.live) if (!links[i]!.from.length && !this.off.has(links[i]!)) cross(i);
      for (const at of outside) for (const i of this.uses[at]!) if (dearest[i] === at) cross(i);
      invariant([...cut].some((i) => cost[i]! > 0), "a goal that is not so takes a step");
      for (const i of cut) cost[i] = 0;
    }
  }

  private index = new Map<Link, number>();
  private nearer(l: Link, links: readonly Link[], cost: readonly number[], dearest: readonly number[], near: Set<number>): void {
    for (; this.index.size < links.length; ) this.index.set(links[this.index.size]!, this.index.size);
    const i = this.index.get(l)!;
    if (cost[i] === 0 && dearest[i]! >= 0) near.add(dearest[i]!);
  }
}

/** A state by what it holds otherwise than the first copy. */
export function stateKey(copy: TrialCopy, first: TrialCopy): string {
  const out: string[] = [];
  for (const [key, of] of copy.facts) {
    const was = first.facts.get(key);
    if (of === was) continue;
    for (const [id, { so }] of of) if (so !== (was?.get(id)?.so ?? (first.closed ? "no" : "unknown"))) out.push(`${key} ${id} ${so}`);
  }
  return out.sort().join("\n");
}

/** Which step could be done by a more specific one, and `over`: each step to leave out so that one of those does it. */
type Rivalry = Outdone & { over: readonly Ground[] };

type Ran = Pick<Searched, "looked" | "turned" | "states"> & { plans: Ground[][]; within?: number; unmet: Unmet[]; bans: Ban[]; rivalries: Rivalry[] };

type How = {
  /** What can't be told counts as it is wanted. */
  lenient?: boolean;
  /** The ids of steps that are not taken. */
  without?: ReadonlySet<string>;
  /** One of `by` has to be taken. */
  through?: Outdone;
  narrower?: ReturnType<typeof comparing>;
};

/** One search. */
async function searched({ copy: first, goal, limit = MOST_CALLS, banned, ...asking }: SearchAsking, { lenient = false, without, through, narrower }: How): Promise<Ran> {
  const by = through && new Set(through.by.map((s) => s.id));
  const relevance = relevanceOf(first, { ...asking, lenient, ...(by ? { through: by } : {}) });
  const { points, steps, never, taken } = relevance;
  const goals = [...goal.map(relevance.pointOf), ...(taken ? [taken] : [])];
  if (through) relevance.open(relevance.pointOf(through.wanted));
  /** The copies in which one of `through` was taken. */
  const took = new WeakSet<TrialCopy>();
  const off = new Set<Link>();
  // The goal has to be known to hold, whatever else is taken for granted.
  const ends = new Set(goal.map(wantedKey));
  const met: Met = (copy, wanted) => isMet(copy, wanted, lenient && !ends.has(wantedKey(wanted)));
  const estimate = new Estimate(relevance, off, (copy, p) => (p === taken ? took.has(copy) : !!p.wanted && met(copy, p.wanted)));
  const bans: Ban[] = [];
  const judged = new Set<string>();
  const root: Node = { copy: first, calls: 0, left: 0, tried: 0, from: [] };
  const nodes = new Map<string, Node>([["", root]]);
  const isOver = ({ copy }: Node): boolean => goal.every((w) => met(copy, w)) && (!through || took.has(copy));

  /** What would keep a step from ending something, and the state it would have to be so in. */
  const kept = new Map<string, { point: Point; node: Node }>();
  /** Each step tried: the state it was taken in, and the state it led to. */
  const trials: { node: Node; after: TrialCopy }[] = [];
  /** What would keep a step from ending something is wanted too, where a way that could still follow needs that. */
  const spare = ({ node, after }: { node: Node; after: TrialCopy }): void => {
    const [before, now] = [estimate.soIn(node.copy), estimate.soIn(after)];
    const needed = estimate.within(goals, (p) => before(p) || now(p), bound - node.calls - 1).links.flatMap((l) => l.from.map((at) => points[at]!));
    for (const p of new Set([...goals, ...needed]))
      if (before(p) && !now(p)) for (const w of relevance.keepers(p.wanted!, node.copy, after)) if (!met(node.copy, w)) kept.set(`${wantedKey(w)} ${ids.get(node)}`, { point: relevance.pointOf(w), node });
  };
  const ids = new Map<Node, number>([[root, 0]]);
  /** The least calls of a way that sees to one of them first, and then takes the step. */
  const callsOf = ({ point, node }: { point: Point; node: Node }): number => node.calls + 1 + estimate.least([point], node.copy);
  /** The most calls that the ways under trial take: raised by one when none of so many is left. */
  let bound = 0;
  const isNear = (node: Node): boolean => node.calls + node.left <= bound;
  /** Bring every state up to date with the steps found so far; asking about one may find more. */
  let known = "";
  const settle = (): void => {
    for (let now = ""; (now = [bound, steps.length, off.size, kept.size, trials.length].join()) !== known; ) {
      known = now;
      // What a state is from the goal only grows as more is known, so one that is too far already is let be.
      for (const node of nodes.values()) if (isNear(node)) estimate.open(goals, node.copy, bound - node.calls);
      for (const trial of trials) if (isNear(trial.node)) spare(trial);
      for (const { point, node } of kept.values()) estimate.open([point], node.copy, bound - node.calls - 1);
      for (const at of estimate.hopeless(first)) never.add(at);
      estimate.prune();
      for (const node of nodes.values()) if (isNear(node)) node.left = estimate.least(goals, node.copy);
    }
  };
  const isReady = ({ from }: Link, copy: TrialCopy): boolean =>
    from.every((at) => {
      const { wanted, by } = points[at]!;
      return wanted ? met(copy, wanted) : by.some((l) => isReady(l, copy));
    });
  let found = false;
  /** Whether a way may be longer than the last bound. */
  let isCut = false;
  for (;;) {
    if (isOver(root)) break;
    settle();
    let next: Node | undefined;
    for (const node of nodes.values()) {
      if (node.tried === steps.length || node.calls + node.left > bound || isOver(node)) continue;
      const by = next && node.calls + node.left - (next.calls + next.left);
      if (by === undefined || by < 0 || (by === 0 && node.calls > next!.calls)) next = node;
    }
    if (!next) {
      const further = Math.min(...[...[...nodes.values()].flatMap((n) => (isOver(n) ? [] : [n.calls + n.left])), ...[...kept.values()].map(callsOf)].filter((f) => f > bound), Infinity);
      isCut = further !== Infinity;
      if (found || Math.max(bound + 1, further) > limit || further === Infinity) break;
      bound = further;
      continue;
    }
    const { copy, calls } = next;
    for (; next.tried < steps.length; next.tried++) {
      const { step, link } = steps[next.tried]!;
      if (without?.has(step.id)) off.add(link);
      if (off.has(link) || !isReady(link, copy)) continue;
      const ban = judged.has(step.id) ? undefined : await banned?.(step);
      judged.add(step.id);
      if (ban !== undefined) {
        bans.push({ step, ban });
        off.add(link);
        continue;
      }
      const { copy: after, clashes } = played(copy, step.step, asking.rules);
      if (clashes.length) continue;
      if (by && (took.has(copy) || by.has(step.id))) took.add(after);
      trials.push({ node: next, after });
      const key = `${stateKey(after, first)}${took.has(after) ? "\ntaken" : ""}`;
      const had = nodes.get(key);
      if (had && had.calls < calls + 1) continue;
      if (had && had.calls === calls + 1) had.from.push({ node: next, step });
      else {
        const node: Node = { copy: after, calls: calls + 1, left: 0, tried: 0, from: [{ node: next, step }] };
        nodes.set(key, node);
        ids.set(node, ids.size);
        estimate.open(goals, after, bound - node.calls);
        node.left = estimate.least(goals, after);
        found ||= isOver(node);
      }
    }
  }
  const over = [...nodes.values()].filter(isOver);
  const least = Math.min(...over.map((n) => n.calls));
  const plans = waysTo(over.filter((n) => n.calls === least));
  const nearest = [...nodes.values()].reduce((a, b) => (b.left < a.left ? b : a));
  const ways = [...[...nodes.values()].map((n) => estimate.within(goals, estimate.soIn(n.copy), bound - n.calls)), ...[...kept.values()].map(({ point, node }) => estimate.within([point], estimate.soIn(node.copy), bound - node.calls - 1))];
  const looked = relevance.lookedAt(new Set(ways.flatMap((w) => w.links)));

  /** What each step of a plan does for the ones after it and for the goal. */
  const doneBy = (plan: readonly Ground[]): { step: Ground; wanted: Wanted }[] => {
    const copies = [first];
    for (const { step } of plan) copies.push(played(copies.at(-1)!, step, asking.rules).copy);
    const linkOf = new Map(steps.map(({ step, link }) => [step.id, link]));
    // Of the ways to meet a need, those that were met.
    const asks = (link: Link, copy: TrialCopy): Wanted[] => link.from.flatMap((at) => points[at]!.wanted ?? points[at]!.by.filter((l) => isReady(l, copy)).flatMap((l) => asks(l, copy)));
    let after = [...goal];
    return plan
      .map((step, i) => ({ step, before: copies[i]! }))
      .reverse()
      .flatMap(({ step, before }) => {
        const made = after.filter((w) => !met(before, w));
        after = [...after.filter((w) => met(before, w)), ...asks(linkOf.get(step.id)!, before)];
        return made.map((wanted) => ({ step, wanted }));
      });
  };
  const open = narrower ? steps.filter(({ link }) => !off.has(link) && !link.from.some((at) => never.has(at))).map((s) => s.step) : [];
  const rivalries = plans
    .filter((plan) => plan.some((step) => open.some((other) => narrower!(other, step))))
    .flatMap(doneBy)
    .flatMap(({ step, wanted }): Rivalry[] => {
      const able = relevance.bringing(relevance.pointOf(wanted)).filter((s) => open.includes(s));
      const better = able.filter((s) => narrower!(s, step));
      return better.length ? [{ step, wanted, by: better, over: [step, ...able.filter((s) => s.id !== step.id && !better.includes(s) && better.some((b) => narrower!(b, s)))] }] : [];
    });
  return { looked, turned: relevance.turned(looked), states: nodes.size, plans, rivalries, bans, ...(isCut ? { within: limit } : {}), unmet: plans.length ? [] : isCut ? await lackingIn(relevance, goals, nearest.copy, { met, rules: asking.rules, asking: asking.asking }) : unmetIn(relevance, goals, nearest.copy, met) };
}

/** Every way to some states, one for each choice of steps: the same steps in another order are the same way. */
function waysTo(ends: readonly Node[]): Ground[][] {
  const known = new Map<Node, Map<string, Ground[]>>();
  const to = (node: Node): Map<string, Ground[]> => {
    const had = known.get(node);
    if (had) return had;
    const ways = new Map<string, Ground[]>(node.from.length ? [] : [["", []]]);
    known.set(node, ways);
    for (const { node: before, step } of node.from)
      for (const way of to(before).values()) {
        const all = [...way, step];
        const id = idOfWay(all);
        if (!ways.has(id)) ways.set(id, all);
      }
    return ways;
  };
  return [...new Map(ends.flatMap((end) => [...to(end)])).values()];
}

/** The needs that every way back ends in, or the goal itself where the ways end in none. */
function unmetIn({ points, never }: Relevance, goals: readonly Point[], copy: TrialCopy, met: Met): Unmet[] {
  const out = new Map<string, Unmet>();
  const missing = (p: Point): boolean => !p.wanted || !met(copy, p.wanted);
  const seen = new Set<Point>();
  const next = goals.filter(missing);
  const note = ({ step, need, wanted }: Ended): void => void out.set(wanted ? wantedKey(wanted) : need.label, { ...(wanted ? { wanted } : {}), for: { step, need } });
  for (const p of next) {
    if (seen.has(p)) continue;
    seen.add(p);
    p.ended.forEach(note);
    const back = p.by.flatMap((l) => l.from.map((at) => points[at]!)).filter((q) => missing(q) && (never.has(q.at) || !never.has(p.at)));
    if (p.wanted && !p.by.length && !p.ended.length) out.set(wantedKey(p.wanted), { wanted: p.wanted });
    next.push(...back);
  }
  return out.size ? [...out.values()] : goals.filter(missing).map((p) => ({ wanted: p.wanted! }));
}

/** Where the calls ran out: what the steps that bring the goal about still lack in the state nearest to it, or the goal itself where they lack nothing. */
async function lackingIn({ bringing }: Relevance, goals: readonly Point[], copy: TrialCopy, { met, ...given }: Pick<SearchAsking, "rules" | "asking"> & { met: Met }): Promise<Unmet[]> {
  const missing = goals.filter((p) => !p.wanted || !met(copy, p.wanted));
  const steps = new Map(missing.flatMap(bringing).map((s) => [s.id, s]));
  const out = (await Promise.all([...steps.values()].map((step) => unconfirmed(copy, [step], given)))).flat();
  return out.length ? out : missing.flatMap(({ wanted }) => (wanted ? [{ wanted }] : []));
}

/** Each need of a plan that the solver does not say yes to, asked of the copy at the step's turn. */
export async function unconfirmed(first: TrialCopy, plan: readonly Ground[], { rules, asking }: Pick<SearchAsking, "rules" | "asking">): Promise<Unmet[]> {
  let copy = first;
  const out: Unmet[] = [];
  for (const step of plan) {
    for (const { need, so } of await needsOf(copy, step.step, asking)) if (so !== "yes") out.push({ for: { step, need: need.entry } });
    copy = played(copy, step.step, rules).copy;
  }
  return out;
}

/**
 * The shortest ways that take no step where a more specific one can be taken (`plan-planner.md#which-way`). `outdone`
 * steps are left out one after the other, and one stays where no way does without it.
 */
async function chosen(asking: SearchAsking): Promise<{ ways: Sure[]; ran: Ran[]; outdone: Outdone[] }> {
  const narrower = comparing(asking.rules);
  const ran: Ran[] = [];
  const run = async (how: How): Promise<Sure> => {
    const found = await searched(asking, { ...how, narrower });
    ran.push(found);
    const doubts = await Promise.all(found.plans.map((plan) => unconfirmed(asking.copy, plan, asking)));
    return { ...found, plans: found.plans.filter((_, i) => !doubts[i]!.length), doubts: doubts.flat() };
  };
  /** The ways left without what `one` outdoes, where one of the more specific steps can be taken instead. */
  const leaving = async (one: Rivalry, without: ReadonlySet<string>): Promise<Sure | undefined> => {
    const rest = await run({ without });
    const isTaken = ({ plans }: Sure): boolean => plans.some((plan) => plan.some((s) => one.by.some((b) => b.id === s.id)));
    return isTaken(rest) || (rest.plans.length && isTaken(await run({ without, through: one }))) ? rest : undefined;
  };
  const outdone = new Map<string, Outdone>();
  const idOf = ({ step, wanted }: Outdone): string => `${step.id} ${wantedKey(wanted)}`;
  const ways: Sure[] = [];
  const begun = new Set<string>();
  const from: { way: Sure; without: ReadonlySet<string> }[] = [{ way: await run({}), without: new Set() }];
  for (let { way, without } of from) {
    const stays = new Set<string>();
    for (let one: Rivalry | undefined; (one = way.rivalries.find((r) => !stays.has(idOf(r)))); ) {
      const over = one.over.map((s) => s.id);
      const all = new Set([...without, ...over]);
      begun.add([...all].sort().join("\n"));
      const rest = await leaving(one, all);
      if (rest) {
        outdone.set(idOf(one), { step: one.step, wanted: one.wanted, by: one.by });
        [way, without] = [rest, all];
        continue;
      }
      stays.add(idOf(one));
      // One choice may be in the way of another: then each of them is made without the other.
      const alone = without.size && !begun.has(over.sort().join("\n")) ? await leaving(one, new Set(over)) : undefined;
      begun.add(over.sort().join("\n"));
      if (alone) from.push({ way: alone, without: new Set(over) });
    }
    ways.push(way);
  }
  return { ways, ran, outdone: [...outdone.values()] };
}

/** A search whose plans the solver says yes to, and what it doubts in the others. */
type Sure = Ran & { doubts: Unmet[] };

const idOfWay = (plan: readonly Ground[]): string => plan.map((s) => s.id).sort().join("\n");

/**
 * The ways to the goal that {@link chosen} leaves, or why there is none. What can't be told never counts as met: where a
 * way rests on it, the answer is the needs that nobody can tell, and where a ban alone is in the way, the ban.
 */
export async function search(asking: SearchAsking): Promise<Searched> {
  const { ways, ran, outdone } = await chosen(asking);
  const [first] = ran;
  const looked = new Map<UiFunction, Wanted[]>();
  for (const one of ran) for (const [tool, of] of one.looked) looked.set(tool, [...new Map([...(looked.get(tool) ?? []), ...of].map((w) => [wantedKey(w), w])).values()]);
  const about = { looked, turned: first!.turned.filter((e) => !looked.has(e.step.tool)), states: ran.reduce((sum, r) => sum + r.states, 0), outdone };
  const plans = ways.flatMap((w) => w.plans);
  const least = Math.min(...plans.map((plan) => plan.length));
  if (plans.length) return { kind: "plans", plans: [...new Map(plans.filter((plan) => plan.length === least).map((plan) => [idOfWay(plan), plan])).values()], ...about };
  if (first!.plans.length) return { kind: "untold", unmet: ways.flatMap((w) => w.doubts), ...about };
  const { banned: _, ...free } = asking;
  if (first!.bans.length) {
    const [way] = (await searched(free, {})).plans;
    const bans = first!.bans.filter(({ step }) => way?.some((s) => s.id === step.id));
    if (bans.length) return { kind: "banned", bans, ...about };
  }
  if (asking.copy.closed && ![...asking.copy.facts.values()].some((of) => [...of.values()].some((f) => f.so === "unknown"))) return { kind: "none", ...(first!.within === undefined ? {} : { within: first!.within }), unmet: first!.unmet, ...about };
  const hoped = await searched(asking, { lenient: true });
  const [way] = hoped.plans;
  if (way) return { kind: "untold", unmet: await unconfirmed(asking.copy, way, asking), ...about };
  // Nothing brings the goal about, and it may be so already.
  const unsure = asking.goal.filter((w) => !isMet(asking.copy, w, false) && isMet(asking.copy, w, true));
  if (unsure.length) return { kind: "untold", unmet: unsure.map((wanted) => ({ wanted })), ...about };
  return { kind: "none", ...(hoped.within === undefined ? {} : { within: hoped.within }), unmet: hoped.unmet, ...about };
}

/** A step as one line: its tool, and its things by their keys. */
export const stepText = ({ tool, step }: Ground): string => `${tool.name}(${Object.values(step.things).map((v) => (v.type === "handle" ? v.id : valueKey(v))).join(", ")})`;
