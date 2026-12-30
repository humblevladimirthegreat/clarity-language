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
import { following, type Followed } from "./follow.js";
import { isClear, lifting, owedIn, type Obeyed } from "./owed.js";
import { comparing, isTrack, type Doer } from "./specific.js";
import { isMet, relevanceOf, wantedKey, type Ended, type Ground, type Link, type Point, type LeftOut, type Relevance, type RelevanceAsking, type Track, type Wanted } from "./relevance.js";
import { stateKey, type Fact, type Time, type TrialCopy } from "./trial-copy.js";
import { Estimate, GOAL, bitOf, USE } from "./estimate.js";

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
/**
 * An instruction, by its place in the rules, that a way without it would break: at `step` it asks for an act, or forbids
 * the step itself (`bars`). `ends`: what is against the act, nothing at all where no tool does such a thing; unset where the act can be
 * done by itself. `or`: the step has this backup, and the instruction comes true at one of the two alone, so no plan can tell whether the act is owed.
 */
export type Held = { of: number; step: Ground; bars?: true; or?: Ground; ends?: { bans: Ban[]; unmet: Unmet[] } };
/** A step or a method that does something (`wanted`) which each of `by`, more specific than it, could do in its place. */
export type Outdone = { step: Doer; wanted: Wanted; by: readonly Doer[] };

type About = {
  /** Each tool looked at, with what it was looked at for. */
  looked: ReadonlyMap<UiFunction, readonly Wanted[]>;
  /** Each tool whose result says something wanted and whose every step a need ended. */
  turned: Ended[];
  /** How many states were tried. */
  states: number;
  /** Each step and method that the plans leave to a more specific one. */
  outdone: Outdone[];
  /** Each method that says something wanted and can't be used, with why. */
  leftOut: LeftOut[];
};
type Rest =
  /** The shortest ways that take no step where a more specific one can be taken, each in an order that works; one of no steps where the goal is so already. `followed` has the methods that each of them follows. */
  | { kind: "plans"; plans: Ground[][]; followed: Followed[][] }
  /** There would be a way if these needs were known to hold. `ways`: the shortest ones that rest on them, none where nothing brings the goal about and it may be so already. */
  | { kind: "untold"; unmet: Unmet[]; ways: Ground[][] }
  /** There would be a way without these bans. */
  | { kind: "banned"; bans: Ban[] }
  /** There would be a way without these instructions, if `bans` were not there either and the needs of `unmet` were known to hold; with `within`, one may also be longer than so many calls. */
  | { kind: "held"; by: Held[]; bans: Ban[]; unmet: Unmet[]; within?: number }
  /** No way at all, or with `within` none of so many calls or fewer. */
  | { kind: "none"; within?: number; unmet: Unmet[] };
export type Searched = About & Rest;

/**
 * A step, by its place, that is taken in a state only since an instruction asks for such an act, and does no harm there: it
 * stands for each other step that would do the same. `asked`: how many points were looked at for one that it ends.
 */
type Stand = { at: number; after: TrialCopy; asked: number };
/**
 * `tried`: how many of the steps were tried there. `again` has those to try after all, and `passed` those passed over: for a stand, or since nothing asks for them there.
 * `late` has those that are tried only once no way of so many calls is found without them, with what they were of use for: nothing, where they led to `idle`, a copy that is no better there. `isLate`: it takes such a step to get there.
 */
type Node = { copy: TrialCopy; calls: number; left: number; tried: number; again: number[]; stands: Stand[]; passed: { at: number; by?: Stand }[]; late: { at: number; use: number; idle?: TrialCopy }[]; isLate?: boolean; from: { node: Node; step: Ground }[] };
const untried = (): Pick<Node, "left" | "tried" | "again" | "stands" | "passed" | "late"> => ({ left: 0, tried: 0, again: [], stands: [], passed: [], late: [] });

/** Whether something wanted counts as so in a copy. */
type Met = (copy: TrialCopy, wanted: Wanted) => boolean;
/** Which step could be done by a more specific one, and `over`: each step to leave out so that one of those does it. */
type Rivalry = Outdone & { over: readonly Doer[] };

/** What a search was after when it ended, and what was in the way. */
type Told = Pick<Searched, "looked" | "turned" | "leftOut"> & { unmet: Unmet[] };
type Ran = Pick<Searched, "states"> & { plans: Ground[][]; followed: Followed[][]; doubts: Unmet[]; doubtful: Ground[][]; within?: number; told: () => Promise<Told>; bans: Ban[]; rivalries: Rivalry[]; endOf: (time: Time) => Promise<Held["ends"]>; uneven: Held[] };
/**
 * One search that can go on to a higher limit. `isFit`: whether it can still answer for a limit as a new search would, which it
 * can't once it went past that limit, or once `told` or `endOf` was asked and it would have to go on: those look into more points.
 */
type Run = { isFit: (limit: number) => boolean; upTo: (limit: number) => Promise<Ran> };

type How = {
  /** What can't be told counts as it is wanted. */
  lenient?: boolean;
  /** The ids of steps that are not taken, and of methods that are not followed. */
  without?: ReadonlySet<string>;
  /** Of each, one of `by` has to be taken. */
  through?: readonly Outdone[];
  narrower?: ReturnType<typeof comparing>;
};

/** How far a state is with the methods that count: the steps done of each, a bit for each step, or -1 once a step not to take was taken; `taken`, a bit for each of {@link How.through}. */
type Progress = { taken: number; done: ReadonlyMap<Track, number> };
const NONE: Progress = { taken: 0, done: new Map() };
const hasAll = (done: number, places: readonly number[]): boolean => places.every((i) => (done >> i) & 1);
const wholeOf = ({ steps }: Track): number => (1 << steps.length) - 1;

/** One search. With `narrower`, a plan that the solver doesn't say yes to is left out, and what it doubts is in `doubts`. */
function running({ copy: first, goal, limit: _, banned, ...asking }: SearchAsking, { lenient = false, without, through = [], narrower }: How): Run {
  const by = through.map((one) => new Set(one.by.map((s) => s.id)));
  const relevance = relevanceOf(first, { ...asking, lenient, through: by });
  const { points, steps, never, taken } = relevance;
  const goals = [...goal.map(relevance.pointOf), ...taken];
  for (const { wanted } of through) relevance.open(relevance.pointOf(wanted));
  const progress = new WeakMap<TrialCopy, Progress>();
  const progressOf = (copy: TrialCopy): Progress => progress.get(copy) ?? NONE;
  const isTaken = (copy: TrialCopy, i: number): boolean => hasAll(progressOf(copy).taken, [i]);
  const off = new Set<Link>();
  // The goal has to be known to hold, whatever else is taken for granted.
  const ends = new Set(goal.map(wantedKey));
  const met: Met = (copy, wanted) => isMet(copy, wanted, lenient && !ends.has(wantedKey(wanted)));
  const estimate = new Estimate(relevance, off, (copy, p) => {
    if (p.wanted) return met(copy, p.wanted);
    if (!p.part) return taken.includes(p) && isTaken(copy, taken.indexOf(p));
    const { track, at } = p.part;
    const done = progressOf(copy).done.get(track) ?? 0;
    return done > 0 && (at === "all" ? done === wholeOf(track) : hasAll(done, [at]));
  });
  const bans: Ban[] = [];
  const judged = new Map<string, string | undefined>();
  const banOn = async (step: Ground): Promise<string | undefined> => {
    if (!judged.has(step.id)) judged.set(step.id, await banned?.(step));
    return judged.get(step.id);
  };
  const root: Node = { copy: first, calls: 0, ...untried(), from: [] };
  const nodes = new Map<string, Node>([["", root]]);
  const isOver = ({ copy }: Pick<Node, "copy">): boolean => isClear(copy) && goal.every((w) => met(copy, w)) && through.every((_, i) => isTaken(copy, i));
  /** What has to come about from a copy on: the goal, each act that an instruction asks for there, and one that it will ask for on every way to the goal. */
  const goalsIn = (copy: TrialCopy): Point[] => {
    const owed = owedIn(copy);
    const isSeenTo = (of: number): boolean => owed.some((t) => t.of === of) || copy.dues.some((d) => d.kind === "did" && d.as.some((t) => t.of === of));
    const later = [...relevance.setters()].flatMap(([of, { links, point }]) => (!isSeenTo(of) && estimate.isShut(goals, copy, links) ? [point] : []));
    return [...goals, ...owed.map(relevance.dutyOf), ...later];
  };
  const lastGoals = new WeakMap<TrialCopy, { edition: string; goals: Point[] }>();
  /** {@link goalsIn}, worked out again only once what is known has changed. */
  const goalsAt = (copy: TrialCopy): Point[] => {
    if (!asking.rules.instructions?.length) return goalsIn(copy);
    const had = lastGoals.get(copy);
    const now = (): string => `${steps.length} ${estimate.edition}`;
    if (had?.edition === now()) return had.goals;
    const to = goalsIn(copy);
    lastGoals.set(copy, { edition: now(), goals: to });
    return to;
  };
  /** Look for the ways on from a copy. What the instructions ask for is of no use where nothing leads to the goal. */
  const openFrom = (copy: TrialCopy, calls: number): void => {
    estimate.open(goals, copy, calls);
    if (asking.rules.instructions?.length && !estimate.isShut(goals, copy)) estimate.open(goalsAt(copy), copy, calls);
  };
  /** The estimate for a state. One act does for one time of an instruction, those still to come too, and what was done before something may have to be followed by it. */
  const leastFrom = (copy: TrialCopy): number => {
    if (isOver({ copy })) return 0;
    const times = new Map<number, number>();
    for (const { of } of owedIn(copy)) times.set(of, (times.get(of) ?? 0) + 1);
    const to = goalsAt(copy);
    const doneFirst = (one: number): number => copy.dues.filter((d) => d.kind === "did" && d.as.some(({ of }) => of === one)).length;
    const each = [...relevance.setters()].map(([of, by]) => (times.get(of) ?? 0) - doneFirst(of) + estimate.least(to, copy, by));
    return Math.max(1, ...times.values(), estimate.least(to, copy), ...each);
  };

  /** What would let a step be taken, or keep it from ending something, and the state it would have to be so in; `more`: the calls after it at least. */
  type Kept = { point: Point; node: Node; more: number };
  const kept = new Map<string, Kept>();
  const keep = (point: Point, node: Node, more = 1): void => {
    const key = `${point.at} ${ids.get(node)}`;
    if (kept.get(key)?.more !== more) kept.set(key, { point, node, more });
  };
  /** A step that the instructions don't let be taken in a state: an act has to be done before it, or what forbids it has to end. */
  const hold = (node: Node, { lacks, barred }: Pick<Obeyed, "lacks" | "barred">): void => {
    for (const time of lacks) keep(relevance.dutyOf(time), node);
    for (const time of barred) for (const w of lifting(node.copy, asking.rules.instructions![time.of]!, time)) if (!met(node.copy, w)) estimate.ask(relevance.pointOf(w)), keep(relevance.pointOf(w), node);
  };
  /** An act that was done before something, and what it asks for by itself where that doesn't follow. */
  const holdDone = (before: Node, node: Node): void => {
    for (const due of node.copy.dues) if (due.kind === "did") due.owes.forEach((time) => keep(relevance.dutyOf(time), node, 0)), hold(before, { lacks: due.lacks, barred: [] });
  };
  /** Each step tried: the state it was taken in, and the state it led to. */
  const trials: { node: Node; after: TrialCopy }[] = [];
  /** What would keep a step from ending something is wanted too, where a way that could still follow needs that. */
  const spare = ({ node, after }: { node: Node; after: TrialCopy }): void => {
    const [before, now] = [estimate.soIn(node.copy), estimate.soIn(after)];
    if (!estimate.ofUse().some((p) => before(p) && !now(p))) return;
    const needed = estimate.within(goalsAt(after), (p) => before(p) || now(p), bound - node.calls - 1).links.flatMap((l) => l.from.map((at) => points[at]!));
    for (const p of new Set([...goals, ...needed]))
      if (before(p) && !now(p)) for (const w of relevance.keepers(p.wanted!, node.copy, after)) if (!met(node.copy, w)) estimate.ask(relevance.pointOf(w), p), keep(relevance.pointOf(w), node);
  };
  /** Whether a step does each act that another one does, which is there for nothing else. */
  const covers = (at: number, other: number): boolean => {
    const [own, acts] = [at, other].map((i) => relevance.onlyFor(steps[i]!.link));
    return !!own && !!acts && [...acts].every((p) => own.has(p));
  };
  /** Whether a stand ends nothing in its state that anybody has asked about. */
  const isIdle = (stand: Stand, { copy }: Node): boolean => {
    const [before, now] = [estimate.soIn(copy), estimate.soIn(stand.after)];
    for (; stand.asked < points.length; stand.asked++) if (points[stand.asked]!.wanted && before(points[stand.asked]!) && !now(points[stand.asked]!)) return false;
    return true;
  };
  /** Whether nothing that anybody asked about is so in a copy that was not in the one before. */
  const isNoBetter = (copy: TrialCopy, after: TrialCopy): boolean => {
    const [before, now] = [estimate.soIn(copy), estimate.soIn(after)];
    return !estimate.ofUse().some((p) => now(p) && !before(p));
  };
  /** Try what was passed over in a state, where by what is known since then it is of use, or its stand is not as good. */
  const takeUp = (node: Node): void => {
    const isAsIt = ({ at, use, idle }: Node["late"][number]): boolean => (idle ? isNoBetter(node.copy, idle) : estimate.usesOf(steps[at]!.link) === use);
    node.again.push(...node.late.filter((l) => !isAsIt(l)).map((l) => l.at));
    node.late = node.late.filter(isAsIt);
    if (!node.passed.length) return;
    node.stands = node.stands.filter((s) => isIdle(s, node));
    const isPassed = ({ at, by }: Node["passed"][number]): boolean => (by ? node.stands.includes(by) && covers(by.at, at) : !!relevance.onlyFor(steps[at]!.link));
    node.again.push(...node.passed.filter((p) => !isPassed(p)).map((p) => p.at));
    node.passed = node.passed.filter(isPassed);
  };
  let linked = 0;
  const ids = new Map<Node, number>([[root, 0]]);
  /** The least calls of a way that sees to one of them first, and then takes the step. */
  const callsOf = ({ point, node, more }: Kept): number => node.calls + more + estimate.least([point], node.copy);
  /** The most calls that the ways under trial take: raised by one when none of so many is left. */
  let bound = 0;
  const isNear = (node: Node): boolean => node.calls + node.left <= bound;
  let found = false;
  /** What everything that is known of the points and the links goes by. */
  const allKnown = (): string => [bound, points.length, relevance.links.length, steps.length, relevance.opened, relevance.tracks.length, relevance.live.size, never.size, off.size].join();
  /** What the answers about a state go by, beside the state: the links that are on no way to anything asked about change none of them. */
  const ofUse = (): string => `${bound} ${estimate.edition}`;
  /** An act for a state, done again only once what it goes by is another than the last time. What it finds itself counts too, so it goes on until it finds nothing. */
  const anew = <T extends object>(act: (one: T) => void, basis = ofUse): ((one: T) => void) => {
    const last = new WeakMap<T, string>();
    return (one) => {
      const now = basis();
      if (last.get(one) === now) return;
      last.set(one, now);
      act(one);
    };
  };
  const openOn = anew((node: Node) => openFrom(node.copy, bound - node.calls));
  const measure = anew((node: Node) => void (node.left = leastFrom(node.copy)));
  const spareOn = anew(spare);
  const openKept = anew(({ point, node, more }: Kept) => estimate.open([point], node.copy, bound - node.calls - more));
  const prune = anew(() => estimate.hopeless(first).forEach((at) => never.add(at)), allKnown);
  /** Bring every state up to date with the steps found so far; asking about one may find more. */
  let known = "";
  const settle = (): void => {
    for (let now = ""; (now = [bound, steps.length, off.size, kept.size, trials.length, relevance.tracks.length, relevance.live.size].join()) !== known; ) {
      known = now;
      // What a state is from the goal only grows as more is known, so one that is too far already is let be.
      for (const node of nodes.values()) if (isNear(node)) openOn(node);
      for (const trial of trials) if (isNear(trial.node)) spareOn(trial);
      for (const one of kept.values()) openKept(one);
      if (relevance.enliven()) {
        // The steps taken so far were not counted for it.
        Object.assign(root, untried());
        nodes.clear();
        nodes.set("", root);
        trials.length = 0;
        kept.clear();
        found = false;
        continue;
      }
      prune(estimate);
      for (const node of nodes.values()) if (isNear(node)) measure(node);
    }
    if (linked !== estimate.basis) nodes.forEach(takeUp);
    linked = estimate.basis;
  };
  const isReady = ({ from }: Link, copy: TrialCopy): boolean =>
    from.every((at) => {
      const { wanted, by } = points[at]!;
      return wanted ? met(copy, wanted) : by.some((l) => isReady(l, copy));
    });
  const isSo = (point: Point, copy: TrialCopy): boolean => (point.wanted ? met(copy, point.wanted) : point.by.some((l) => isReady(l, copy)));
  /** What the methods say of a step: how far each one is then, and what comes about once it is done. Nothing where a method that is done says not to take it. */
  const counted = async (step: Ground, before: TrialCopy): Promise<{ progress: Progress; news: Fact[] } | undefined> => {
    const was = progressOf(before);
    const done = new Map(was.done);
    let { taken: marks } = was;
    const mark = (id: string): void => by.forEach((ids, i) => ids.has(id) && (marks |= 1 << i));
    const news: Fact[] = [];
    for (const track of relevance.live) {
      const had = done.get(track) ?? 0;
      if (had < 0 || without?.has(track.id)) continue;
      if (track.nots.some((n) => n.step.id === step.id && hasAll(had, n.after))) {
        if (had === wholeOf(track)) return undefined;
        done.set(track, -1);
        continue;
      }
      const at = track.steps.findIndex((s, i) => s.step.id === step.id && !hasAll(had, [i]) && hasAll(had, s.before));
      if (at < 0 || !(await areGood(track.steps[at]!, before))) continue;
      const now = had | (1 << at);
      done.set(track, now);
      news.push(...track.gives.flatMap(({ facts, after: places }) => (hasAll(now, places) && !hasAll(had, places) ? facts : [])));
      if (now === wholeOf(track)) mark(track.id);
    }
    mark(step.id);
    return { progress: { taken: marks, done }, news };
  };
  const uneven = new Map<string, Held>();
  /** Whether the instructions ask for the same once either of two steps is taken, and are against neither. */
  const areEven = (step: Ground, or: Ground, before: TrialCopy): boolean => {
    const [a, b] = [step, or].map((s) => {
      const { copy, set, lacks, barred } = played(before, s.step, asking.rules);
      return { key: stateKey({ ...before, dues: copy.dues }, before), of: new Set([...set, ...lacks, ...barred].map((t) => t.of)), isLet: !lacks.length && !barred.length };
    });
    if (a!.isLet && b!.isLet && a!.key === b!.key) return true;
    for (const of of [...a!.of, ...b!.of]) if (!(a!.of.has(of) && b!.of.has(of))) uneven.set(`${of} ${step.id} ${or.id}`, { of, step, or });
    return false;
  };
  /** Whether each backup of a step could be taken here, and asks for the same as the step by the instructions: nothing in a plan can tell which of them it was. */
  const areGood = async ({ step, backups }: Track["steps"][number], copy: TrialCopy): Promise<boolean> => {
    for (const other of backups) if (!relevance.needsFor(other).every((p) => isSo(p, copy)) || (await banOn(other)) !== undefined || !areEven(step, other, copy)) return false;
    return true;
  };
  /** The key of a state, with how far the methods are there. */
  const keyOf = (copy: TrialCopy): string => {
    const { taken: marks, done } = progressOf(copy);
    return [stateKey(copy, first), ...(marks ? [`taken ${marks}`] : []), ...[...relevance.live].flatMap((t, i) => (done.get(t) ? [`${i} ${done.get(t)}`] : []))].join("\n");
  };
  /** Whether an act that is there for an instruction forbids nothing from then on, stops no method, and is known to be one that can be done. What it would ask for by itself doesn't matter, since what it is there for follows it. */
  const isAlone = async (step: Ground, { copy }: Node, after: TrialCopy, { as }: Pick<Obeyed, "as">): Promise<boolean> =>
    as.every(({ of }) => asking.rules.instructions![of]!.requires) &&
    after.dues.every((d) => copy.dues.includes(d) || d.kind !== "barred") &&
    [...progressOf(after).done].every(([track, done]) => done === (progressOf(copy).done.get(track) ?? 0)) &&
    !(lenient && (await unconfirmed(copy, [step], asking)).length);
  /** What comes of a step in a state; nothing where a method, a rule or an instruction is against it. */
  const afterOf = async (step: Ground, copy: TrialCopy): Promise<ReturnType<typeof played> | undefined> => {
    const as = await counted(step, copy);
    const after = as && played(copy, step.step, asking.rules, as.news);
    if (!after || after.clashes.length || after.lacks.length || after.barred.length) return undefined;
    progress.set(after.copy, as.progress);
    return after;
  };
  /** The instructions that any of several acts would do for, whatever set them off. */
  const loose = (asking.rules.instructions ?? []).flatMap(({ requires, deed, condition: { named } }, of) => (requires && !deed.places.some(({ by }) => "tag" in by && !named[by.tag]) ? [of] : []));
  /**
   * The instructions that an act does for which can be done in a state as things are, and ends nothing there that the goal needs, as bits. With such an act at
   * hand, nothing has to be done first for another one. `now`: those acts, by their places, that are asked for there.
   */
  const atHand = async (node: Node): Promise<{ bits: number; now: Set<number> }> => {
    const out = { bits: 0, now: new Set<number>() };
    const { copy } = node;
    const owed = new Set(owedIn(copy).map((t) => t.of));
    for (const of of loose)
      for (const [at, { step, link }] of steps.entries()) {
        if (estimate.usesOf(link) & GOAL || !relevance.isFor(link, of) || off.has(link) || without?.has(step.id) || !isReady(link, copy) || (await banOn(step)) !== undefined) continue;
        const taken = await afterOf(step, copy);
        if (!taken || !(await isAlone(step, node, taken.copy, taken))) continue;
        const { copy: after } = taken;
        const [before, now] = [estimate.soIn(copy), estimate.soIn(after)];
        if (points.some((p) => estimate.usesOfPoint(p) & GOAL && before(p) && !now(p))) continue;
        out.bits |= bitOf(of);
        if (owed.has(of) || asking.rules.instructions![of]!.when === "before") out.now.add(at);
        break;
      }
    return out;
  };
  /** Whether a step that is of no use by itself may still save a call: it sets off an instruction whose act is taken for something else too, and that act, once it is asked for, sets off nothing itself. */
  const hasBait = (): boolean => (relevance.setters(), relevance.acts.some((all, of) => [...all].some((l) => estimate.usesOf(l) & ~(USE | bitOf(of)))));
  /** What the conditions of the instructions are about, whoever or whatever it is. */
  const watched = new Set((asking.rules.instructions ?? []).flatMap((i) => [...Object.values(i.condition.kinds), ...i.condition.parts.flatMap((p) => p.said.map((c) => c.says.key))]));
  /**
   * Whether a step is of no use in a state: nothing that anybody asked about is so after it that was not before, it is no act that is asked for, no method gets
   * further, and no instruction goes by what it changed. Whatever can be done after it can be done without it, so no shortest way has it there.
   */
  const isIdleStep = ({ copy }: Node, after: TrialCopy, { does, as }: Pick<Obeyed, "does" | "as">): boolean => {
    if (!asking.rules.instructions?.length) return false;
    return !does.length && !as.length && progressOf(after).taken === progressOf(copy).taken && [...progressOf(after).done].every(([track, done]) => done === (progressOf(copy).done.get(track) ?? 0)) && ![...watched].some((key) => after.facts.get(key) !== copy.facts.get(key)) && isNoBetter(copy, after);
  };
  /** Whether a step that was passed over leads to a state that nobody has looked at. No shorter way goes through it, but whether a longer one does was not tried, so it is not said that there is none. */
  const leadsOn = async (): Promise<boolean> => {
    for (const { copy, left, late } of nodes.values())
      if (left !== Infinity)
        for (const { at, idle } of late) {
          const { step, link } = steps[at]!;
          const after = idle ?? (off.has(link) || (await banOn(step)) !== undefined ? undefined : (await afterOf(step, copy))?.copy);
          if (after && !nodes.has(keyOf(after)) && leastFrom(after) !== Infinity) return true;
        }
    return false;
  };
  /** Whether what was left for last is tried now. */
  let isWide = false;
  /** Try what was left for last in the states that a way of so many calls may lead through. */
  const widen = (): void => {
    isWide = true;
    const bait = hasBait();
    for (const node of nodes.values()) {
      if (!isNear(node) || isOver(node)) continue;
      const more = node.late.filter(({ use }) => use || bait);
      if (!more.length) continue;
      node.again.push(...more.map((l) => l.at).reverse());
      node.late = node.late.filter((l) => !more.includes(l));
    }
  };
  /** Whether a way may be longer than the last bound. */
  let isCut = false;
  /** The least calls of a way that the last bound left out; unset before the first bound is done with. */
  let further: number | undefined;
  /** What the search came to where it stands, but for what goes by the limit. */
  let last: Omit<Ran, "within" | "endOf"> | undefined;
  let lastTold: Promise<Told> | undefined;
  /** Whether the search would go on, had it this limit. */
  const isShort = (limit: number): boolean => !found && further !== Infinity && (further === undefined || further <= limit);
  /** Raise the bound as far as the limit lets it. Nothing else goes by the limit, so a search that goes on from a lower one is as it would be from the start. */
  const goOn = async (limit: number): Promise<void> => {
    if (!isShort(limit)) return;
    last = undefined;
    bound = further ?? bound;
    for (;;) {
      if (isOver(root)) {
        found = true;
        return;
      }
      settle();
      let next: Node | undefined;
      for (const node of nodes.values()) {
        if ((node.isLate && !isWide) || (node.tried === steps.length && !node.again.length) || node.calls + node.left > bound || isOver(node)) continue;
        const by = next && node.calls + node.left - (next.calls + next.left);
        if (by === undefined || by < 0 || (by === 0 && node.calls > next!.calls)) next = node;
      }
      if (!next) {
        if (!found && !isWide) {
          widen();
          continue;
        }
        isWide = false;
        further = Math.min(...[...[...nodes.values()].flatMap((n) => (isOver(n) ? [] : [n.calls + n.left])), ...[...kept.values()].map(callsOf)].filter((f) => f > bound), Infinity);
        isCut = further !== Infinity || (await leadsOn());
        if (!isShort(limit)) return;
        bound = further;
        continue;
      }
      const { copy, calls } = next;
      const spare = loose.length ? await atHand(next) : undefined;
      while (next.again.length || next.tried < steps.length) {
        const at = next.again.pop() ?? next.tried++;
        const { step, link } = steps[at]!;
        if (without?.has(step.id)) off.add(link);
        if (off.has(link) || !isReady(link, copy)) continue;
        const use = estimate.usesOf(link);
        // What leads to nothing asked about, or only to an act that another one can be done for as things are, comes last: some shortest way is most often without it.
        let isLate = !use || (!!spare && !(use & ~(USE | spare.bits)) && !spare.now.has(at));
        if (isLate && (!isWide || (!use && !hasBait()))) {
          next.late.push({ at, use });
          continue;
        }
        const by = next.stands.find((s) => covers(s.at, at));
        if (by) {
          next.passed.push({ at, by });
          continue;
        }
        const ban = await banOn(step);
        if (ban !== undefined) {
          bans.push({ step, ban });
          off.add(link);
          continue;
        }
        const as = await counted(step, copy);
        if (!as) continue;
        const { copy: after, clashes, ...obeyed } = played(copy, step.step, asking.rules, as.news);
        if (clashes.length) continue;
        if (obeyed.lacks.length || obeyed.barred.length) {
          hold(next, obeyed);
          continue;
        }
        progress.set(after, as.progress);
        if (isIdleStep(next, after, obeyed)) {
          if (!isWide || !hasBait()) {
            next.late.push({ at, use: 0, idle: after });
            continue;
          }
          isLate = true;
        }
        if (relevance.onlyFor(link)) {
          if (![...obeyed.does, ...obeyed.as].some(({ of }) => asking.rules.instructions![of]!.requires)) {
            next.passed.push({ at });
            continue;
          }
          const stand: Stand = { at, after, asked: 0 };
          if (isIdle(stand, next) && (await isAlone(step, next, after, obeyed))) next.stands.push(stand);
        }
        trials.push({ node: next, after });
        const key = keyOf(after);
        const had = nodes.get(key);
        if (had && had.calls < calls + 1) continue;
        if (had && had.calls === calls + 1) had.from.push({ node: next, step }), (had.isLate &&= isLate || !!next.isLate);
        else {
          const node: Node = { copy: after, calls: calls + 1, ...untried(), isLate: isLate || !!next.isLate, from: [{ node: next, step }] };
          nodes.set(key, node);
          ids.set(node, ids.size);
          openOn(node);
          measure(node);
          holdDone(next, node);
          found ||= isOver(node);
        }
      }
    }
  };

  const outcome = async (): Promise<Omit<Ran, "within" | "endOf">> => {
    const over = [...nodes.values()].filter(isOver);
    const least = Math.min(...over.map((n) => n.calls));
    const all = waysTo(over.filter((n) => n.calls === least));
    const told = async (): Promise<Told> => {
      const nearest = [...nodes.values()].reduce((a, b) => (b.left < a.left ? b : a));
      const ways = [...[...nodes.values()].map((n) => estimate.within(goalsAt(n.copy), estimate.soIn(n.copy), bound - n.calls)), ...[...kept.values()].map(({ point, node, more }) => estimate.within([point], estimate.soIn(node.copy), bound - node.calls - more))];
      const looked = relevance.lookedAt(new Set(ways.flatMap((w) => w.links)));
      const unmet = all.length ? [] : isCut ? await lackingIn(relevance, goalsAt(nearest.copy), nearest.copy, { met, rules: asking.rules, asking: asking.asking }) : unmetIn(relevance, goals, nearest.copy, met);
      return { looked, turned: relevance.turned(looked), leftOut: relevance.leftOut(), unmet };
    };
    const at = bound;
    const tell = (): Promise<Told> => {
      invariant(at === bound, "a search was asked what it came to before it went on");
      return (lastTold ??= told());
    };
    // Where there are ways, the search is over, and what follows looks into more points.
    if (all.length) await tell();

    const usable: Track[] = [];
    if (narrower && all.length)
      for (const track of relevance.tracks) {
        const calls = track.steps.flatMap((s) => [s.step, ...s.backups]);
        const bansOn = await Promise.all(calls.map(banOn));
        if (!without?.has(track.id) && bansOn.every((b) => b === undefined) && !calls.some((step) => relevance.needsFor(step).some((p) => never.has(p.at)))) usable.push(track);
      }
    const doubts: Unmet[] = [];
    const doubtful: Ground[][] = [];
    const confirmed: { plan: Ground[]; followed: Followed[] }[] = [];
    for (const plan of all) {
      const forced = by.flatMap((ids) => usable.filter((t) => ids.has(t.id)));
      const as = usable.length && plan.length ? await following(plan, { first: [...new Set([...forced, ...usable.filter((t) => relevance.live.has(t))])], others: usable }, { copy: first, goal, rules: asking.rules, asking: asking.asking }) : undefined;
      const isThrough = by.every((ids) => plan.some((s) => ids.has(s.id)) || as?.followed.some((f) => ids.has(f.track.id)));
      if (as && isThrough) {
        confirmed.push({ plan: as.steps, followed: as.followed });
        continue;
      }
      const own = narrower ? await unconfirmed(first, plan, asking) : [];
      doubts.push(...own);
      if (own.length) doubtful.push(plan);
      if (!own.length && (isThrough || !narrower)) confirmed.push({ plan, followed: [] });
    }
    const plans = confirmed.map((k) => k.plan);

    /** What each step of a plan, or the method it is a step of, does for the ones after it and for the goal. */
    const doneBy = ({ plan, followed }: (typeof confirmed)[number]): { step: Doer; wanted: Wanted }[] => {
      const copies = [first];
      plan.forEach(({ step }, i) => {
        const news = followed.flatMap(({ track, at }) => track.gives.flatMap(({ facts, after }) => (after.some((j) => at[j] === i) && after.every((j) => at[j]! <= i) ? facts : [])));
        copies.push(played(copies.at(-1)!, step, asking.rules, news).copy);
      });
      const linkOf = new Map(steps.map(({ step, link }) => [step.id, link]));
      // Of the ways to meet a need, those that were met.
      const asks = (link: Link, copy: TrialCopy): Wanted[] => link.from.flatMap((at) => points[at]!.wanted ?? points[at]!.by.filter((l) => isReady(l, copy)).flatMap((l) => asks(l, copy)));
      let after = [...goal];
      return plan
        .map((step, i) => ({ step, i, before: copies[i]! }))
        .reverse()
        .flatMap(({ step, i, before }) => {
          const made = after.filter((w) => !met(before, w));
          after = [...after.filter((w) => met(before, w)), ...asks(linkOf.get(step.id)!, before)];
          const method = followed.find(({ at }) => at.includes(i))?.track;
          return made.map((wanted) => ({ step: method && relevance.tracksTo(relevance.pointOf(wanted)).includes(method) ? method : step, wanted }));
        });
    };
    const open: Doer[] = narrower ? [...steps.filter(({ link }) => !off.has(link) && !link.from.some((at) => never.has(at))).map((s) => s.step), ...usable] : [];
    const rivalries = confirmed
      .filter(({ plan }) => usable.length || plan.some((step) => open.some((other) => narrower!(other, step))))
      .flatMap(doneBy)
      .flatMap(({ step, wanted }): Rivalry[] => {
        const point = relevance.pointOf(wanted);
        const able = [...relevance.bringing(point), ...relevance.tracksTo(point)].filter((s) => open.includes(s));
        const better = able.filter((s) => narrower!(s, step));
        return better.length ? [{ step, wanted, by: better, over: [step, ...able.filter((s) => s.id !== step.id && !better.includes(s) && better.some((b) => narrower!(b, s)))] }] : [];
      });
    return { uneven: [...uneven.values()], told: tell, states: nodes.size, plans, followed: confirmed.map((k) => k.followed), doubts, doubtful, rivalries, bans: [...bans] };
  };
  /** What keeps the act that an instruction asks for from being done at all; nothing where it could be. */
  const endOf = async (time: Time, { told }: Pick<Ran, "told">, limit: number): Promise<Held["ends"]> => {
    await told();
    const point = relevance.dutyOf(time);
    estimate.open([point], first, limit);
    for (const at of estimate.hopeless(first)) never.add(at);
    const able = relevance.bringing(point);
    const bansOn: Ban[] = [];
    for (const step of able) {
      const ban = await banOn(step);
      if (ban !== undefined) bansOn.push({ step, ban });
    }
    if (able.some((step) => !bansOn.some((b) => b.step === step) && !relevance.needsFor(step).some((p) => never.has(p.at)))) return undefined;
    return { bans: bansOn, unmet: unmetIn(relevance, [point], first, met) };
  };
  return {
    isFit: (limit) => bound <= limit && !(lastTold && isShort(limit)),
    upTo: async (limit) => {
      await goOn(limit);
      const now = (last ??= await outcome());
      return { ...now, ...(isCut ? { within: limit } : {}), endOf: (time) => endOf(time, now, limit) };
    },
  };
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
  return out.size ? [...out.values()] : goals.filter(missing).flatMap(({ wanted }) => (wanted ? [{ wanted }] : []));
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
async function chosen(search: (how: How) => Promise<Ran>): Promise<{ ways: Ran[]; ran: Ran[]; outdone: Outdone[] }> {
  const ran: Ran[] = [];
  const run = async (how: How): Promise<Ran> => {
    const found = await search(how);
    ran.push(found);
    return found;
  };
  type Choice = { without: ReadonlySet<string>; through: readonly Outdone[] };
  /** The ways left without what `one` outdoes, where one of the more specific steps can be taken instead. */
  const leaving = async (one: Rivalry, { without, through }: Choice): Promise<Ran | undefined> => {
    const rest = await run({ without, through });
    const isTaken = ({ plans }: Ran): boolean => plans.some((plan) => plan.some((s) => one.by.some((b) => b.id === s.id)));
    return isTaken(rest) || (rest.plans.length && isTaken(await run({ without, through: [...through, one] }))) ? rest : undefined;
  };
  const outdone = new Map<string, Outdone>();
  const idOf = ({ step, wanted }: Outdone): string => `${step.id} ${wantedKey(wanted)}`;
  const ways: Ran[] = [];
  const begun = new Set<string>();
  const from: (Choice & { way: Ran })[] = [{ way: await run({}), without: new Set(), through: [] }];
  for (let { way, without, through } of from) {
    const stays = new Set<string>();
    for (let one: Rivalry | undefined; (one = way.rivalries.find((r) => !stays.has(idOf(r)))); ) {
      if ([one.step, ...one.by].some(isTrack)) {
        // A method may hold the very step that it does better than, so nothing is left out: one of the better ones is taken.
        const more = [...through, one];
        const rest = await run({ without, through: more });
        stays.add(idOf(one));
        if (!rest.plans.length) continue;
        outdone.set(idOf(one), { step: one.step, wanted: one.wanted, by: one.by });
        [way, through] = [rest, more];
        continue;
      }
      const over = one.over.map((s) => s.id);
      const all = new Set([...without, ...over]);
      begun.add([...all].sort().join("\n"));
      const rest = await leaving(one, { without: all, through });
      if (rest) {
        outdone.set(idOf(one), { step: one.step, wanted: one.wanted, by: one.by });
        [way, without] = [rest, all];
        continue;
      }
      stays.add(idOf(one));
      // One choice may be in the way of another: then each of them is made without the other.
      const alone = without.size && !begun.has(over.sort().join("\n")) ? await leaving(one, { without: new Set(over), through: [] }) : undefined;
      begun.add(over.sort().join("\n"));
      if (alone) from.push({ way: alone, without: new Set(over), through: [] });
    }
    ways.push(way);
  }
  return { ways, ran, outdone: [...outdone.values()] };
}

/** The same search without the instructions. */
const freed = (asking: SearchAsking): SearchAsking => ({ ...asking, rules: { ...asking.rules, instructions: [] } });

/** The instructions that a way found without them would break, with what is against the act that each asks for: all of them where nothing is against any. */
async function heldOn(way: readonly Ground[], { copy: first, rules }: SearchAsking, { endOf, uneven }: Ran): Promise<Held[]> {
  const out = new Map<string, Held>();
  let copy = first;
  for (const step of way) {
    const { copy: after, set, lacks, barred } = played(copy, step.step, rules);
    for (const time of [...set, ...lacks]) {
      const ends = await endOf(time);
      out.set(`${time.of} ${step.id}`, { of: time.of, step, ...(ends ? { ends } : {}) });
    }
    for (const { of } of barred) out.set(`${of} ${step.id}`, { of, step, bars: true });
    copy = after;
  }
  const all = [...out.values()];
  const against = all.filter((h) => h.ends ?? h.bars);
  return against.length ? against : [...all, ...uneven];
}

const idOfWay = (plan: readonly Ground[]): string => plan.map((s) => s.id).sort().join("\n");

type Whole<R extends Rest> = () => Promise<About & R>;
/** What a search comes to with some limit: `barred` where bans or instructions are in the way. `whole` works out the rest of the answer, and is asked before the search goes on. */
export type Outcome =
  | { kind: "plans"; whole: Whole<Extract<Rest, { kind: "plans" }>> }
  | { kind: "untold"; ways: Ground[][]; whole: Whole<Extract<Rest, { kind: "untold" }>> }
  | { kind: "barred"; whole: Whole<Rest> }
  | { kind: "none"; within?: number; whole: Whole<Rest> };

/**
 * The ways to the goal that {@link chosen} leaves, or why there is none, with one limit after the other: what was tried with
 * a lower one is not tried again. What can't be told never counts as met: where a way rests on it, the answer is the needs
 * that nobody can tell, and where a ban alone is in the way, the ban.
 */
export function searching(asking: SearchAsking): (limit: number) => Promise<Outcome> {
  const strange = asking.methods?.fitted.find((m) => m.steps.some(({ use }) => !asking.tools.includes(use.tool)));
  invariant(!strange, () => `${strange!.entry.label} was made ready for other tools than the search has`);
  const { banned: _, ...free } = asking;
  /** The question itself, without the instructions, without the bans, and without either. */
  const askings = { own: asking, freed: freed(asking), free, bare: freed(free) };
  const narrower = comparing(askings.freed.rules);
  const hasAsked = !!asking.rules.instructions?.length;
  const isSure = asking.copy.closed && ![...asking.copy.facts.values()].some((of) => [...of.values()].some((f) => f.so === "unknown"));
  const runs = new Map<string, Run>();
  const run = (of: keyof typeof askings, how: How, limit: number): Promise<Ran> => {
    const { lenient = false, without = [], through = [] } = how;
    const key = JSON.stringify([of, lenient, !!how.narrower, [...without].sort(), through.map(({ step, wanted, by }) => [step.id, wantedKey(wanted), by.map((s) => s.id)])]);
    const had = runs.get(key);
    const one = had?.isFit(limit) ? had : running(askings[of], how);
    runs.set(key, one);
    return one.upTo(limit);
  };

  return async (limit) => {
    const { ways, ran, outdone } = await chosen((how) => run("own", { ...how, narrower }, limit));
    const first = ran[0]!;
    /** The rest of an answer, with what every answer tells of the search. */
    const whole = <R extends Rest>(rest: () => Promise<R>): Whole<R> => async () => {
      const looked = new Map<UiFunction, Wanted[]>();
      for (const one of ran) for (const [tool, of] of (await one.told()).looked) looked.set(tool, [...new Map([...(looked.get(tool) ?? []), ...of].map((w) => [wantedKey(w), w])).values()]);
      const { leftOut, turned } = await first.told();
      return { ...(await rest()), leftOut, looked, turned: turned.filter((e) => !looked.has(e.step.tool)), states: ran.reduce((sum, r) => sum + r.states, 0), outdone };
    };
    const plans = ways.flatMap((w) => w.plans.map((plan, i) => ({ plan, followed: w.followed[i]! })));
    const least = Math.min(...plans.map(({ plan }) => plan.length));
    if (plans.length) {
      // The same calls are one way, given as a method has it.
      const each = new Map<string, (typeof plans)[number]>();
      for (const one of plans) if (one.plan.length === least && (each.get(idOfWay(one.plan))?.followed.length ?? -1) < one.followed.length) each.set(idOfWay(one.plan), one);
      return { kind: "plans", whole: whole(async () => ({ kind: "plans", plans: [...each.values()].map((e) => e.plan), followed: [...each.values()].map((e) => e.followed) })) };
    }
    const untold = (found: Ground[][], unmet: () => Promise<Unmet[]>): Outcome => ({ kind: "untold", ways: found, whole: whole(async () => ({ kind: "untold", unmet: await unmet(), ways: found })) });
    const barred = (rest: () => Promise<Rest>): Outcome => ({ kind: "barred", whole: whole(rest) });
    if (first.doubts.length) return untold(ways.flatMap((w) => w.doubtful), async () => ways.flatMap((w) => w.doubts));
    const bansOn = (way: readonly Ground[] | undefined): Ban[] => first.bans.filter(({ step }) => way?.some((s) => s.id === step.id));
    /** The most calls that ways were looked for with. What the instructions ask for has no end, so none of any length is told from the ways without them. */
    const upTo = (...tried: readonly Pick<Ran, "within">[]): { within?: number } => (tried.some((r) => r.within === undefined) ? {} : { within: tried[0]!.within! });
    const hoping = async (): Promise<{ hoped: Ran; rests?: Outcome }> => {
      const hoped = await run("own", { lenient: true }, limit);
      const [way] = hoped.plans;
      return { hoped, ...(way ? { rests: untold(hoped.plans, () => unconfirmed(asking.copy, way, asking)) } : {}) };
    };
    // Where a way that keeps every instruction only rests on what can't be told, no instruction is in the way.
    const early = hasAsked && !isSure ? await hoping() : undefined;
    if (early?.rests) return early.rests;
    const alone = hasAsked ? await run("freed", {}, limit) : undefined;
    const [kept] = alone?.plans ?? [];
    if (kept) return barred(async () => ({ kind: "held", by: await heldOn(kept, asking, first), bans: [], unmet: [], ...upTo(first) }));
    if (first.bans.length) {
      const [way] = hasAsked ? (await run("bare", {}, limit)).plans : [];
      const bansAlone = async (): Promise<Ban[]> => bansOn((await run("free", {}, limit)).plans[0]);
      if (way || (await bansAlone()).length)
        return barred(async () => {
          const by = way ? await heldOn(way, asking, first) : [];
          const bans = by.some((h) => h.ends ?? h.bars) ? [] : await bansAlone();
          return bans.length ? { kind: "banned", bans } : { kind: "held", by, bans: bansOn(way), unmet: [], ...upTo(first) };
        });
    }
    const none = (of: Ran, others: readonly Ran[]): Outcome => {
      const within = upTo(of, ...others);
      return { kind: "none", ...within, whole: whole(async () => ({ kind: "none", ...within, unmet: (await of.told()).unmet })) };
    };
    if (isSure) return none(first, alone ? [alone] : []);
    const { hoped, rests } = early ?? (await hoping());
    if (rests) return rests;
    const hopedAlone = hasAsked ? await run("freed", { lenient: true }, limit) : undefined;
    const [other] = hopedAlone?.plans ?? [];
    if (other) return barred(async () => ({ kind: "held", by: await heldOn(other, asking, first), bans: [], unmet: await unconfirmed(asking.copy, other, asking), ...upTo(first) }));
    // Nothing brings the goal about, and it may be so already.
    const unsure = asking.goal.filter((w) => !isMet(asking.copy, w, false) && isMet(asking.copy, w, true));
    if (unsure.length) return untold([], async () => unsure.map((wanted) => ({ wanted })));
    return none(hoped, hopedAlone ? [hopedAlone] : []);
  };
}

/** The whole answer of {@link searching} with the limit that is asked for. */
export const search = async (asking: SearchAsking): Promise<Searched> => (await searching(asking)(asking.limit ?? MOST_CALLS)).whole();

/** A step as one line: its tool, and its things by their keys. */
export const stepText = ({ tool, step }: Ground): string => `${tool.name}(${Object.values(step.things).map((v) => (v.type === "handle" ? v.id : valueKey(v))).join(", ")})`;
