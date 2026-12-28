/**
 * How far a state of a plan is from what is wanted (docs/meta/plan-planner.md#search): the least calls of a way, what such a way
 * may still need, and what each point is of use for. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import type { Point, Relevance, Link } from "./relevance.js";
import type { TrialCopy } from "./trial-copy.js";

/** Whether a point is so in a copy; one that several ways meet at never is. */
type IsSo = (copy: TrialCopy, point: Point) => boolean;

/** How far off what nothing reaches is, among the numbers of an {@link Estimate}. */
const FAR = 2 ** 30;

/** The sides of a cut. */
const NEAR = 1;
const OUTSIDE = 2;

/** What a point is of use for, as bits: anything at all, the goal, and each instruction by its place; those past the last bit share it. */
export const USE = 1;
export const GOAL = 2;
const FIRST_BIT = 2;
const LAST_BIT = 30;
export const bitOf = (of: number): number => 1 << Math.min(FIRST_BIT + of, LAST_BIT);

/** Some of the links, by their places: those that rest on nothing, and by a point, those that rest on it. */
type Scope = { points: number[]; links: number[]; free: number[]; uses: number[][] };

/** The dearest thing on the cheapest way to each point, and by a link, the point that makes it so dear, or -1. `of`: what it was last worked out for. */
type Values = { value: Int32Array; dearest: Int32Array; of?: { isSo: (p: Point) => boolean; edition: number } | undefined };

/**
 * How many calls a state is from the goal at least, if no step ended anything (the LM-cut bound of Helmert and Domshlak,
 * 2009); `Infinity` where not even that would reach it, so that no way leads on from there. Only the links that lead to
 * something asked about are gone through: no other link is on a way to it, so the numbers are the same.
 */
export class Estimate {
  /** By a link, where it leads, how many points it rests on, and the calls it takes at least, and as far as is known: a guess is no way yet. */
  private to = new Int32Array(0);
  private rests = new Int32Array(0);
  private cost = new Int32Array(0);
  private sure = new Int32Array(0);
  private none = new Int32Array(0);
  private linked = 0;
  /** By a point, the link that stands for what nobody looked for yet. */
  private readonly guesses: number[] = [];
  /** Every link, and those of use. */
  private readonly all: Scope = { points: [], links: [], free: [], uses: [] };
  private live: Scope = { points: [], links: [], free: [], uses: [] };
  /** By a point, what it is of use for. */
  private use = new Int32Array(0);
  /** Each point asked about, with what it is of use for by itself. */
  private readonly asked = new Map<number, number>();
  /** By a point, those that keep it so. */
  private readonly keepers = new Map<number, Set<number>>();
  /** How often {@link asked} or {@link keepers} changed. */
  private asks = 0;
  /** What {@link toward} last went by. */
  private fitted = "";
  /** The points of {@link live}, and how often its links changed, and how often {@link use} did. */
  private reached: Point[] = [];
  private version = 0;
  private uses = 0;
  /** The last answers by {@link cost}, by {@link sure}, and by any other. */
  private a: Values = { value: new Int32Array(0), dearest: new Int32Array(0) };
  private b: Values = { value: new Int32Array(0), dearest: new Int32Array(0) };
  private c: Values = { value: new Int32Array(0), dearest: new Int32Array(0) };
  private left = new Int32Array(0);
  private spent = new Int32Array(0);
  private queue: number[][] = [];
  /** By a point, on which side of a cut it is. */
  private side = new Uint8Array(0);
  constructor(private readonly relevance: Relevance, private readonly off: ReadonlySet<Link>, private readonly isSo: IsSo) {}

  /** Take in the links found since the last time. */
  private grow(): void {
    const { points, links } = this.relevance;
    for (let at = this.all.uses.length; at < points.length; at++) this.all.uses.push([]), this.all.points.push(at), this.live.uses.push([]);
    if (links.length > this.to.length) {
      const wider = (had?: Int32Array): Int32Array<ArrayBuffer> => {
        const now = new Int32Array(links.length * 2);
        if (had) now.set(had);
        return now;
      };
      [this.to, this.rests, this.cost, this.sure] = [wider(this.to), wider(this.rests), wider(this.cost), wider(this.sure)];
      [this.none, this.left, this.spent] = [wider(), wider(), wider()];
      for (const v of [this.a, this.b, this.c]) Object.assign(v, { dearest: new Int32Array(links.length * 2), of: undefined });
    }
    if (points.length > this.side.length) {
      this.side = new Uint8Array(points.length * 2);
      for (const v of [this.a, this.b, this.c]) Object.assign(v, { value: new Int32Array(points.length * 2), of: undefined });
    }
    for (; this.linked < links.length; this.linked++) {
      const [i, { from, to, step, guess }] = [this.linked, links[this.linked]!];
      this.to[i] = to;
      this.rests[i] = from.length;
      this.cost[i] = step || guess ? 1 : 0;
      this.sure[i] = guess ? FAR : this.cost[i]!;
      this.all.links.push(i);
      if (guess) this.guesses[to] = i;
      if (!from.length) this.all.free.push(i);
      for (const at of from) this.all.uses[at]!.push(i);
    }
  }

  /** Whether a link counts: a guess is over once somebody has looked. */
  private isOpen = (l: Link): boolean => !this.off.has(l) && !(l.guess && this.relevance.points[l.to]!.opened);

  /** Ask about a point: for the goal, unless it is about an act that an instruction asks for, or keeps another one so. */
  ask({ at, duty, later }: Point, keeps?: Point): void {
    const bits = (this.asked.get(at) ?? 0) | (duty || later || keeps ? USE : USE | GOAL);
    if (this.asked.get(at) !== bits) this.asked.set(at, bits), this.asks++;
    if (!keeps || this.keepers.get(keeps.at)?.has(at)) return;
    this.keepers.set(keeps.at, (this.keepers.get(keeps.at) ?? new Set()).add(at));
    this.asks++;
  }

  /** Keep to the links that lead to these, or to what was asked about before, and rest on nothing that is never so. */
  private toward(some: readonly Point[]): void {
    for (const p of some) if (!this.asked.has(p.at)) this.ask(p);
    const { points, links, never } = this.relevance;
    const now = [points.length, links.length, this.relevance.opened, never.size, this.off.size, this.asks].join();
    if (this.fitted === now) return;
    this.fitted = now;
    this.grow();
    const was = this.use;
    this.use = new Int32Array(points.length);
    const next: number[] = [];
    const add = (at: number, bits: number): void => {
      const { duty } = points[at]!;
      const all = this.use[at]! | bits | (duty ? bitOf(duty.of) : 0);
      if (all === this.use[at]) return;
      this.use[at] = all;
      next.push(at);
    };
    const isUsable = (l: Link): boolean => this.isOpen(l) && !never.has(l.to) && !l.from.some((at) => never.has(at));
    /** By a reached point, the links to it. */
    const into = new Map<number, Link[]>();
    for (const [at, bits] of this.asked) add(at, bits);
    for (let at; (at = next.pop()) !== undefined; ) {
      const bits = this.use[at]!;
      const guess = this.guesses[at];
      const by = into.get(at) ?? (guess === undefined ? points[at]!.by : [links[guess]!, ...points[at]!.by]).filter(isUsable);
      into.set(at, by);
      for (const l of by) for (const one of l.from) add(one, bits);
      this.keepers.get(at)?.forEach((one) => add(one, bits));
    }
    const had = this.live;
    const { uses } = had;
    for (const at of had.points) uses[at]!.length = 0;
    const inOrder = (all: number[]): number[] => all.sort((a, b) => a - b);
    this.live = { points: inOrder([...into.keys()]), links: inOrder([...into.values()].flatMap((by) => by.map((l) => l.at))), free: [], uses };
    for (const i of this.live.links) {
      if (!this.rests[i]) this.live.free.push(i);
      for (const at of links[i]!.from) uses[at]!.push(i);
    }
    const isSame = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((n, i) => n === b[i]);
    if (!isSame(had.points, this.live.points) || !isSame(had.links, this.live.links)) this.version++;
    if (!this.use.every((bits, at) => bits === (was[at] ?? 0))) this.uses++;
    this.reached = this.live.points.map((at) => points[at]!);
  }
  /** A number that stays the same while the links of use do, and with them every answer about a state. */
  get edition(): number {
    this.toward([]);
    return this.version;
  }

  /** What a step is of use for, as bits; 0 where nothing asked about needs it, by what is known. */
  usesOf({ to }: Link): number {
    return this.use[to] ?? 0;
  }
  /** The points that something asked about may need. */
  ofUse(): readonly Point[] {
    this.toward([]);
    return this.reached;
  }
  usesOfPoint({ at }: Point): number {
    return this.use[at] ?? 0;
  }
  /** A number that stays the same while what each point is of use for does. */
  get basis(): number {
    this.toward([]);
    return this.uses;
  }

  private values(out: Values, scope: Scope, isSo: (p: Point) => boolean, cost: Int32Array, without?: ReadonlySet<Link>): void {
    const { points, links } = this.relevance;
    const { points: among, free, uses } = scope;
    const { value, dearest } = out;
    const { to, left, queue } = this;
    // The links of use are without those that are out already.
    const isOut = scope === this.all ? (i: number): boolean => !this.isOpen(links[i]!) : without && ((i: number): boolean => without.has(links[i]!));
    value.fill(FAR, 0, points.length);
    dearest.fill(-1, 0, links.length);
    left.set(this.rests.subarray(0, links.length));
    for (const q of queue) q.length = 0;
    const reach = (at: number, v: number): void => {
      if (v >= value[at]!) return;
      value[at] = v;
      while (queue.length <= v) queue.push([]);
      queue[v]!.push(at);
    };
    for (const at of among) if (isSo(points[at]!)) reach(at, 0);
    for (const i of free) if (!isOut?.(i)) reach(to[i]!, cost[i]!);
    for (let v = 0; v < queue.length; v++) {
      const now = queue[v]!;
      for (let k = 0; k < now.length; k++) {
        const at = now[k]!;
        // It was reached for less.
        if (value[at]! < v) continue;
        const of = uses[at]!;
        for (let j = 0; j < of.length; j++) {
          const i = of[j]!;
          if (--left[i]! || isOut?.(i)) continue;
          dearest[i] = at;
          reach(to[i]!, v + cost[i]!);
        }
      }
    }
  }

  /** The same over the links of use, kept until it is asked of another state, or those links change. */
  private valuesOf(out: Values, isSo: (p: Point) => boolean, cost: Int32Array): void {
    if (out.of?.isSo === isSo && out.of.edition === this.version) return;
    this.values(out, this.live, isSo, cost);
    out.of = { isSo, edition: this.version };
  }

  private so = new WeakMap<TrialCopy, (p: Point) => boolean>();
  /** Whether a point is so in a copy, asked of the copy once. */
  soIn = (copy: TrialCopy): ((p: Point) => boolean) => {
    const had = this.so.get(copy);
    if (had) return had;
    const known: boolean[] = [];
    const isSo = (point: Point): boolean => (known[point.at] ??= this.isSo(copy, point));
    this.so.set(copy, isSo);
    return isSo;
  };

  /** The points that nothing can make so from this copy, whatever a step ends. */
  hopeless(copy: TrialCopy): number[] {
    this.grow();
    this.values(this.c, this.all, this.soIn(copy), this.none);
    return this.all.points.filter((at) => this.c.value[at] === FAR);
  }

  /** Whether no way leads from a copy to all of these, by what is known, or none that does `without` some links. */
  isShut(goals: readonly Point[], copy: TrialCopy, without?: ReadonlySet<Link>): boolean {
    this.toward(goals);
    this.values(this.c, this.live, this.soIn(copy), this.none, without);
    return goals.some((g) => this.c.value[g.at] === FAR);
  }

  /**
   * The links that a way of so many calls to these could take, by what is known of them, from where `isSo` says how it is,
   * and the points on it that nobody has looked into. Of several things that a way needs together, one is followed at a time: nothing is
   * asked about the next before the one at hand is known to have a way, so a way that ends, or that takes more calls than
   * are left, has nothing else of it asked.
   */
  within(from: readonly Point[], isSo: (p: Point) => boolean, calls: number): { links: Link[]; unopened: Point[] } {
    this.toward(from);
    const { points, never } = this.relevance;
    this.valuesOf(this.a, isSo, this.cost);
    this.valuesOf(this.b, isSo, this.sure);
    const [{ value }, { value: known }] = [this.a, this.b];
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
          const first = needs.find((q) => known[q.at] === FAR);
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

  /**
   * The estimate. One call may turn out to be all of several guesses, or a step that is counted, so guesses are never added up: only the longest chain counts them.
   * With `by`, the calls that a way takes without the acts that one instruction asks for, and one more for each step that sets it off.
   */
  least(goals: readonly Point[], copy: TrialCopy, by?: { links: ReadonlySet<Link>; acts: ReadonlySet<Link> }): number {
    this.toward(goals);
    const { points, links } = this.relevance;
    const isSo = this.soIn(copy);
    const { free, uses, points: among } = this.live;
    this.valuesOf(this.a, isSo, this.cost);
    const longest = Math.max(...goals.map((g) => this.a.value[g.at]!));
    const { c: { value, dearest }, spent: cost, side } = this;
    if (longest === FAR) return Infinity;
    cost.set(this.cost.subarray(0, links.length));
    const price = (i: number): void => void (cost[i] = links[i]!.guess || by?.acts.has(links[i]!) ? 0 : cost[i]! + (by?.links.has(links[i]!) ? 1 : 0));
    this.live.links.forEach(price);
    for (let total = 0; ; ) {
      this.values(this.c, this.live, isSo, cost);
      const goal = goals.reduce((a, b) => (value[b.at]! > value[a.at]! ? b : a));
      if (value[goal.at] === FAR) return Infinity;
      if (value[goal.at] === 0) return by ? total : Math.max(total, longest);
      // The points that lead to the goal at no cost, and then the steps that lead into them from outside.
      side.fill(0, 0, points.length);
      const put = (at: number, on: number, all: number[]): void => {
        if (side[at]) return;
        side[at] = on;
        all.push(at);
      };
      const near: number[] = [];
      put(goal.at, NEAR, near);
      for (const at of near) for (const l of points[at]!.by) if (cost[l.at] === 0 && dearest[l.at]! >= 0) put(dearest[l.at]!, NEAR, near);
      const outside: number[] = [];
      for (const at of among) if (!side[at] && isSo(points[at]!)) put(at, OUTSIDE, outside);
      const cut: number[] = [];
      // Each link is crossed from one point alone.
      const cross = (i: number): void => void (side[this.to[i]!] === NEAR ? cut.push(i) : put(this.to[i]!, OUTSIDE, outside));
      free.forEach(cross);
      for (const at of outside) for (const i of uses[at]!) if (dearest[i] === at) cross(i);
      const calls = cut.reduce((least, i) => (cost[i]! > 0 ? Math.min(least, cost[i]!) : least), FAR);
      invariant(calls !== FAR, "a goal that is not so takes a step");
      total += calls;
      for (const i of cut) cost[i] = Math.max(0, cost[i]! - calls);
    }
  }
}
