/**
 * What can matter to a goal (docs/meta/plan-planner.md#search): worked back from what is wanted and not so, through the
 * results of the tools and the rules, down to the needs of each step that could bring it about. A tool is looked at only
 * when a result of it says something that is missing. The links hold in any state, and grow as more states are asked about.
 * Browser-safe: no Node APIs.
 */
import type { UiFunction } from "../generic-ui/manifest.js";
import { slotOf } from "../generic-ui/manifest.js";
import { valueKey, written, type Value } from "../generic-ui/values.js";
import { VOWEL } from "../grammar/jobs.generated.js";
import { tagsIn, type ActionCall, type ActionEntry, type ActionGive, type ActionRole, type ActionTag, type Tagged } from "../interpret/actions.js";
import type { Reading, Term } from "../interpret/types.js";
import type { Step } from "./look-ahead.js";
import type { Fitted, Methods, Name, Use } from "./methods.js";
import { filledBy, namedIn, setAlone } from "./owed.js";
import { kindOf, saidIn, type Saying } from "./sayings.js";
import { saidFrames, tagIn, truthOf, type Clause, type Fact, type Rules, type Time, type TrialCopy } from "./trial-copy.js";

/** Something wanted: that it is so of these things, or that it isn't. */
export type Wanted = { says: Saying; of: readonly Value[]; so: boolean };

/** One call of a tool with its things filled in. `id` is the same for the same call; `kinds`: what the call says that each tag has to be. */
export type Ground = { id: string; tool: UiFunction; call: ActionCall; kinds: ReadonlyMap<ActionTag, string>; step: Step };

/** A need that ends a way: no tool brings it about, or no fact can hold it, and then `wanted` is unset. */
export type Ended = { step: Ground; need: ActionEntry; wanted?: Wanted };

/**
 * A method with its things filled in. `before` has the steps that come before each one, by their places; a `not` is a call
 * that is not taken once every step of `after` is done, and what `gives` says comes about then. `wanted`: what it was found for.
 */
export type Track = {
  id: string;
  method: Fitted;
  things: Readonly<Record<Name, Value>>;
  steps: readonly { step: Ground; backups: readonly Ground[]; before: readonly number[] }[];
  nots: readonly { step: Ground; after: readonly number[] }[];
  gives: readonly { facts: readonly Fact[]; after: readonly number[] }[];
  wanted: Wanted;
};
/** A method that says something wanted and is of no use here: what it lacks, or the need that ends a step of it. */
export type LeftOut = { method: ActionEntry; why: string } | { method: ActionEntry; ended: Ended };

export const wantedKey = ({ says, of, so }: Wanted): string => `${so ? "+" : "-"}${says.key} ${of.map(valueKey).join("\u0000")}`;
export const opposed = (w: Wanted): Wanted => ({ ...w, so: !w.so });

/** Whether something wanted is so in a copy; with `lenient`, also where the copy can't tell. */
export function isMet(copy: TrialCopy, { says, of, so }: Wanted, lenient: boolean): boolean {
  const truth = truthOf(copy, says, of);
  return truth === "unknown" ? lenient : truth === (so ? "yes" : "no");
}

/** A node of the links: something wanted, or a point that several ways meet at. `by`: the links that lead to it. `part`: a step of a method is done as the method has it, or all of them are; `duty`: the act that an instruction asks for is done, and `later`: one of those that it will ask for. */
export type Point = { at: number; wanted?: Wanted; duty?: Time; later?: true; by: Link[]; opened: boolean; ended: Ended[]; for?: ActionEntry; part?: { track: Track; at: number | "all" } };
/**
 * Once every one of `from` is so, `to` can be; `step` is the call that this takes, and without one it costs nothing. A
 * `guess` stands for what nobody looked for yet: some call at least, until the point is opened. `at`: its place among the links.
 */
export type Link = { at: number; from: number[]; to: number; step?: Ground; guess?: true };

/** Things by the names of a shape: its tags, and a name of its own for each noun. */
type Bound = Readonly<Record<string, Value>>;
type Line = { says: Saying; of: readonly string[]; so: boolean };
/** Clauses with a name in place of each tag and noun; `nouns` has the kind of each noun's name. */
type Shape = { lines: readonly Line[]; nouns: ReadonlyMap<string, string> };

const DOER = VOWEL.open;
const isNoun = (name: string): boolean => name.startsWith("#");

/** Clauses of descriptions as one shape: a noun that two of them share is one thing. */
function shapeOf(readings: readonly Reading[]): Shape | undefined {
  const nouns = new Map<string, string>();
  const names = new Map<Term, string>();
  const lines: Line[] = [];
  for (const reading of readings) {
    const said = saidIn(reading.claim, saidFrames(reading));
    if (!said) return undefined;
    for (const { says, of, so } of said) {
      const named = of.map((term) => {
        const tag = tagIn(term, reading) ?? names.get(term);
        if (tag) return tag;
        const kind = kindOf(term);
        if (kind === undefined) return undefined;
        const name = `#${nouns.size}`;
        nouns.set(name, kind);
        names.set(term, name);
        return name;
      });
      if (!named.every((n) => n !== undefined)) return undefined;
      lines.push({ says, of: named, so });
    }
  }
  return { lines, nouns };
}

function shapeOfClauses(clauses: readonly Clause[]): Shape {
  const nouns = new Map<string, string>();
  const lines = clauses.map(({ says, of, so }) => ({
    says,
    so,
    of: of.map((slot) => {
      if ("tag" in slot) return slot.tag;
      nouns.set(`#${nouns.size}`, slot.kind);
      return `#${nouns.size - 1}`;
    }),
  }));
  return { lines, nouns };
}

/** A result of a tool, ready to be matched; `call` is a way to call it that names all its act does. */
type Bringer = { tool: UiFunction; give: ActionGive; line: Line; when: Shape | undefined; calls: readonly CallShape[] };
/** A way to call a tool. `kinds`: what each tag has to be, and `slots` where its thing goes. */
export type CallShape = { call: ActionCall; tags: ReadonlySet<ActionTag>; kinds: ReadonlyMap<ActionTag, string>; slots: ReadonlyMap<ActionTag, ReturnType<typeof slotOf>> };

/** The ways to call a tool that say all of a result's act, with the tag that the result gives to a role the call has only a noun for (*pays money*, of *the money O*). */
function callsFor(tool: UiFunction, { act }: Pick<ActionGive, "act">): CallShape[] {
  const wanted = tagsIn(act);
  const shapes = tool.record.calls.flatMap(({ entry, reading, roles }): CallShape[] => {
    const tags = new Set(roles.flatMap((r) => r.tag ?? []));
    if (!tags.has(DOER) || reading.frames.some((f) => f.content?.length)) return [];
    const kinds = new Map<ActionTag, string>();
    const slots = new Map<ActionTag, ReturnType<typeof slotOf>>();
    const spare = wanted.filter((t) => !tags.has(t));
    for (const role of roles) {
      const kind = kindOf(role.term);
      // *That Azozon walks* is no thing.
      const tag = role.tag ?? (kind === undefined ? undefined : spare.shift());
      if (!tag) return [];
      tags.add(tag);
      slots.set(tag, slotOf(role));
      if (kind !== undefined) kinds.set(tag, kind);
    }
    return wanted.every((t) => tags.has(t)) ? [{ call: { entry, reading, roles }, tags, kinds, slots }] : [];
  });
  return leastOf(shapes);
}
/** The ways to call a tool that say no more than another of them: *pours O on E* says more than *pours O*. */
const leastOf = (shapes: readonly CallShape[]): CallShape[] => shapes.filter((s) => !shapes.some((other) => other !== s && other.tags.size < s.tags.size && [...other.tags].every((t) => s.tags.has(t))));

/** Every way to call a tool that names all that some result of it, or the call itself, is about. */
export function shapesOf(tool: UiFunction): CallShape[] {
  const acts = [...tool.record.gives, ...tool.record.calls.map(({ reading }) => ({ act: reading }))];
  return [...new Map(acts.flatMap((one) => callsFor(tool, one)).map((s) => [`${s.call.entry.label} ${[...s.tags].sort().join()}`, s])).values()];
}

/** Whether a call of a tool can be given a thing: by its own value, or where the tool takes a word, by the word of its kind, if it `hasWord`. */
export function takesThing({ application, binding }: UiFunction, slot: ReturnType<typeof slotOf>, thing: Value, hasWord: (thing: Value) => boolean = () => true): boolean {
  const param = Object.values(binding.params).find((p) => p.from === slot);
  if (param?.word) return hasWord(thing);
  return !param || written(thing, param.as, application) !== undefined;
}

/** Whether a tool is given the word of a role's thing, and not the thing. */
export const takesWord = ({ binding }: UiFunction, role: ActionRole): boolean => Object.values(binding.params).some((p) => p.word && p.from === slotOf(role));

/** The tags of what a tool brings into being by the word of its kind: each is a new thing, and never one that was there. */
export const madeBy = (tool: UiFunction, { exists }: Rules): ActionTag[] =>
  tool.record.gives.flatMap(({ result }) => (shapeOf([result])?.lines ?? []).flatMap(({ says, of, so }) => (so && says.key === exists.key ? of.map((name) => name as ActionTag) : []))).filter((tag) => {
    const role = tool.record.roles.find((r) => r.tag === tag);
    return !!role && takesWord(tool, role);
  });

export type RelevanceAsking = {
  tools: readonly UiFunction[];
  rules: Rules;
  /** Who acts when a tool of this application is called. */
  doer: (application: string) => Value | undefined;
  /** Whether the kind of a thing has a word, for a tool that takes one; without it, every thing's does. */
  hasWord?: (thing: Value) => boolean;
  lenient: boolean;
  /** The ways that somebody has worked out, beside the tools. */
  methods?: Methods;
  /** Steps and methods by their ids: of each set, one has to be taken. */
  through?: readonly ReadonlySet<string>[];
};

export type Relevance = {
  points: readonly Point[];
  links: readonly Link[];
  /** How many points were asked about. */
  readonly opened: number;
  /** Each step that could help, in the order they were found. */
  steps: readonly { step: Ground; link: Link }[];
  /** Each is so once one of its set of {@link RelevanceAsking.through} was taken. */
  taken: readonly Point[];
  /** The methods with their things filled in, in the order they were found. */
  tracks: readonly Track[];
  /** Those whose steps are counted, since what they bring about comes from the method alone, or since one of them has to be taken. */
  live: ReadonlySet<Track>;
  /** Find the methods that say what no step of theirs brings about, and count their steps from now on. Says whether there were any. */
  enliven: () => boolean;
  /** The methods that bring a point about, by themselves or as a cause of a rule. */
  tracksTo: (point: Point) => Track[];
  /** Each method that says something wanted and can't be used, with one reason. */
  leftOut: () => LeftOut[];
  /** The acts that a step does for the instructions, by the points of those that were asked about; nothing where something else takes it too. */
  onlyFor: (step: Link) => ReadonlySet<Point> | undefined;
  /** What a step that was looked at needs. */
  needsFor: (step: Ground) => readonly Point[];
  /** The steps that can bring a point about, by themselves or as a cause of a rule. */
  bringing: (point: Point) => Ground[];
  /** Each tool with a step among the links of some ways, and what they take it for: nothing where only an instruction asks for it. */
  lookedAt: (ways: ReadonlySet<Link>) => ReadonlyMap<UiFunction, readonly Wanted[]>;
  /** Each other tool with a result that says something wanted, and a need that ended a step of it. */
  turned: (looked: ReadonlyMap<UiFunction, unknown>) => Ended[];
  /** The point of something wanted. */
  pointOf: (wanted: Wanted) => Point;
  /** The point of an act that an instruction asks for. */
  dutyOf: (time: Time) => Point;
  /** By their places, the instructions that a step found so far sets off whatever the state: the links of those steps, and a point that is so once one of the acts asked for then is done. `acts`: the links of all steps that may be such an act. */
  setters: () => ReadonlyMap<number, { links: ReadonlySet<Link>; point: Point; acts: ReadonlySet<Link> }>;
  /** By the place of an instruction, the links of the steps that may be its act; {@link setters} takes in those found since. */
  acts: readonly ReadonlySet<Link>[];
  /** Whether a step is an act that an instruction was seen to ask for. */
  isFor: (step: Link, of: number) => boolean;
  /** Find what could bring a point about: each step and each rule, with what they need. */
  open: (point: Point) => void;
  /** What had to be otherwise for this to stay as it was: what the rules that ended it, between the two copies, went by. */
  keepers: (wanted: Wanted, before: TrialCopy, after: TrialCopy) => Wanted[];
  /** Points that nothing can ever make so, from the first copy on; links from one are passed over. */
  never: Set<number>;
};

/** A step with the point where its needs are met, and each need's own; or the need that ended it. */
type Grounded = { step: Ground; done?: Point; needs?: readonly { need: ActionEntry; point: Point }[]; ended?: Ended };

export function relevanceOf(first: TrialCopy, { tools, rules, doer, lenient, through = [], hasWord, methods }: RelevanceAsking): Relevance {
  const points: Point[] = [];
  const links: Link[] = [];
  const steps: { step: Ground; link: Link }[] = [];
  const byId = new Map<string, Point>();
  const grounds = new Map<string, Grounded>();
  const never = new Set<number>();
  const endedAt = new Map<UiFunction, Ended>();
  const newPoint = (rest: Partial<Point> = {}): Point => {
    const point: Point = { at: points.length, by: [], opened: false, ended: [], ...rest };
    points.push(point);
    if (!point.opened) links.push({ at: links.length, from: [], to: point.at, guess: true });
    return point;
  };
  const pointOf = (wanted: Wanted): Point => {
    const id = wantedKey(wanted);
    const point = byId.get(id) ?? newPoint({ wanted });
    byId.set(id, point);
    return point;
  };
  const dutyOf = (time: Time): Point => {
    const id = `duty ${time.of} ${JSON.stringify(Object.entries(time.tags).map(([tag, v]) => [tag, valueKey(v)]).sort())}`;
    const point = byId.get(id) ?? newPoint({ duty: time });
    byId.set(id, point);
    return point;
  };
  /** By a point, those that some link leads to from it. */
  const onward: Set<Point>[] = [];
  const link = (from: readonly Point[], to: Point, step?: Ground): Link => {
    const one: Link = { at: links.length, from: [...new Set(from.map((p) => p.at))], to: to.at, ...(step ? { step } : {}) };
    for (const at of one.from) (onward[at] ??= new Set()).add(to);
    links.push(one);
    to.by.push(one);
    return one;
  };

  const taken = through.map(() => newPoint({ opened: true }));

  const bringers = new Map<string, Bringer[]>();
  const keyOf = (says: Saying, so: boolean): string => `${so ? "+" : "-"}${says.key}`;
  const add = <K, T>(to: Map<K, T[]>, key: K, one: T): void => void (to.get(key)?.push(one) ?? to.set(key, [one]));
  for (const tool of tools)
    if (!tool.query)
      for (const give of tool.record.gives) {
        const said = shapeOf([give.result]);
        const calls = callsFor(tool, give);
        if (!said || !calls.length) continue;
        const when = shapeOf(give.when ?? []);
        for (const line of said.lines) if (when) add(bringers, keyOf(line.says, line.so), { tool, give, line, when, calls });
      }
  const shapes = rules.list.map((rule) => shapeOfClauses(rule.when));
  /** What some tool can bring about, by itself or through the rules; anything else stays as it is. */
  const changes = new Set(bringers.keys());
  for (let size = -1; size !== changes.size; ) {
    size = changes.size;
    rules.list.forEach(({ result }, i) => {
      if (shapes[i]!.lines.some((c) => changes.has(keyOf(c.says, c.so)))) changes.add(keyOf(result.says, result.so));
    });
  }
  /** Whether some tool can make this so: anything else that is not so now never is. */
  const isBrought = ({ says, so }: Pick<Line, "says" | "so">): boolean => changes.has(keyOf(says, so));
  /** Whether no tool changes this either way. What none brings about but one can end is still to be kept. */
  const isFixed = ({ says, so }: Pick<Line, "says" | "so">): boolean => !changes.has(keyOf(says, so)) && !changes.has(keyOf(says, !so));

  const things = [...first.things.values()];
  const ofKind = (kind: string): Value[] => [...(first.facts.get(kind)?.values() ?? [])].flatMap((f) => (f.so === "yes" || (lenient && f.so === "unknown") ? [f.of[0]!] : []));
  const put = (bound: Bound, name: string, thing: Value): Bound | undefined => {
    const now = bound[name];
    if (now) return valueKey(now) === valueKey(thing) ? bound : undefined;
    // Two tags are two things.
    if (!isNoun(name) && Object.entries(bound).some(([other, v]) => !isNoun(other) && valueKey(v) === valueKey(thing))) return undefined;
    return { ...bound, [name]: thing };
  };
  const matched = (line: Line, of: readonly Value[], bound: Bound): Bound | undefined => line.of.reduce<Bound | undefined>((had, name, i) => had && put(had, name, of[i]!), bound);
  /** Each way to give the tags of `among` that are open any thing. */
  const everyFill = (bound: Bound, among: readonly ActionTag[]): Bound[] =>
    among.reduce((some: Bound[], tag) => some.flatMap((had): Bound[] => (had[tag] ? [had] : things.map((v) => put(had, tag, v)).filter((b) => b !== undefined))), [bound]);
  /** What a line says once its names are filled: with a noun in a denial, that it is so of none of the kind. */
  const filled = ({ says, of, so }: Line, { nouns }: Shape, bound: Bound): Wanted[] =>
    of.reduce<Value[][]>((some, name) => (bound[name] ? some.map((had) => [...had, bound[name]!]) : some.flatMap((had) => ofKind(nouns.get(name)!).map((v) => [...had, v]))), [[]]).map((all) => ({ says, of: all, so }));

  /** Each way to fill the names of a shape in which all that no tool brings about is as the shape has it. */
  function* ways(shape: Shape, bound: Bound, fixedOnly = true): Generator<Bound> {
    const open = (line: Line): string[] => line.of.filter((name) => !bound[name] && !(isNoun(name) && !line.so));
    const given = shape.lines.find((line) => line.so && open(line).length && !isBrought(line));
    if (given) {
      for (const { of, so } of first.facts.get(given.says.key)?.values() ?? []) {
        const next = so === "yes" || (lenient && so === "unknown") ? matched(given, of, bound) : undefined;
        if (next && given.of.every((name) => !isNoun(name) || ofKind(shape.nouns.get(name)!).some((v) => valueKey(v) === valueKey(next[name]!)))) yield* ways(shape, next, fixedOnly);
      }
      return;
    }
    const name = shape.lines.flatMap(open).sort((a, b) => Number(isNoun(b)) - Number(isNoun(a)))[0];
    if (name !== undefined) {
      for (const thing of isNoun(name) ? ofKind(shape.nouns.get(name)!) : things) {
        const next = put(bound, name, thing);
        if (next) yield* ways(shape, next, fixedOnly);
      }
      return;
    }
    if (!fixedOnly || shape.lines.every((line) => isBrought(line) || filled(line, shape, bound).every((w) => isMet(first, w, lenient)))) yield bound;
  }
  const moving = (shape: Shape, bound: Bound): Wanted[] => shape.lines.flatMap((line) => (isFixed(line) ? [] : filled(line, shape, bound)));

  const needShapes = new Map<ActionEntry, { condition: Shape; when: Shape } | undefined>();
  type Instance = { options: Wanted[][]; lacks?: Wanted };
  /** Each thing that a need asks of a step: one of `options` has to be so. It is about each thing that its case fits, and a case that is not so asks for nothing. */
  function instancesOf(need: Ground["step"]["act"]["needs"][number], tags: Bound): Instance[] | undefined {
    const { entry } = need;
    if (!needShapes.has(entry)) {
      const [condition, when] = [shapeOf([need.condition]), shapeOf(need.when ?? [])];
      needShapes.set(entry, condition && when && { condition, when });
    }
    const shape = needShapes.get(entry);
    if (!shape) return undefined;
    return [...ways(shape.when, tags)].flatMap((way): Instance[] => {
      const met = [...ways(shape.condition, way)].map((full) => moving(shape.condition, full));
      if (met.some((all) => !all.length)) return [];
      const spared = moving(shape.when, way).flatMap((w) => (isBrought(opposed(w)) || isMet(first, opposed(w), lenient) ? [[opposed(w)]] : []));
      const options = [...met, ...spared];
      if (options.length) return [{ options }];
      const [lacks] = [...ways(shape.condition, way, false)].flatMap((full) => shape.condition.lines.filter((line) => !isBrought(line)).flatMap((line) => filled(line, shape.condition, full)).filter((w) => !isMet(first, w, lenient)));
      return [{ options: [], ...(lacks ? { lacks } : {}) }];
    });
  }

  /** Whether every part of a need is out of the tools' hands, so that it holds now or never. */
  const isSettled = (options: readonly Instance[] | undefined): boolean => !options || options.some((i) => !i.options.length);

  const groundFor = (tool: UiFunction, { call, tags, kinds }: CallShape, filled: Bound): Ground => {
    const own = Object.fromEntries([...tags].map((tag) => [tag, filled[tag]!])) as Tagged<Value>;
    const id = JSON.stringify([tool.application, tool.name, call.entry.label, [...tags].sort().map((tag) => [tag, valueKey(own[tag]!)])]);
    return { id, tool, call, kinds, step: { act: tool.record, things: own } };
  };

  /** A step with its needs, asked once: a need that no tool can meet ends it before any other is worked back from. */
  function grounded(tool: UiFunction, shape: CallShape, filled: Bound): Grounded {
    const { call, kinds } = shape;
    const step = groundFor(tool, shape, filled);
    const { id, step: { things: own } } = step;
    const known = grounds.get(id);
    if (known) return known;
    const out: Grounded = { step };
    grounds.set(id, out);
    for (const [tag, kind] of kinds) if (!ofKind(kind).some((v) => valueKey(v) === valueKey(own[tag]!))) {
      out.ended = { step, need: call.entry };
      return out;
    }
    const instances: { need: ActionEntry; options: Wanted[][] }[] = [];
    for (const need of tool.record.needs) {
      if (tagsIn(need.reading).some((tag) => !own[tag])) continue;
      const found = instancesOf(need, own as Bound);
      if (isSettled(found)) {
        const lacks = found?.find((i) => !i.options.length)?.lacks;
        out.ended = { step, need: need.entry, ...(lacks ? { wanted: lacks } : {}) };
        return out;
      }
      instances.push(...found!.map(({ options }) => ({ need: need.entry, options })));
    }
    const done = newPoint({ opened: true });
    out.needs = instances.map(({ need, options }) => {
      const [only] = options;
      if (options.length === 1 && only!.length === 1) return { need, point: pointOf(only![0]!) };
      const either = newPoint({ opened: true, for: need });
      for (const all of options) link(all.map(pointOf), either);
      return { need, point: either };
    });
    out.done = done;
    steps.push({ step, link: link(out.needs.map((n) => n.point), done, step) });
    taken.forEach((point, i) => through[i]!.has(id) && link([done], point));
    return out;
  }

  /** What a step brings about, matched to each point that wants it. */
  const helps = new Map<Point, Set<string>>();
  function helped(point: Point, { step, done }: { step: Ground; done?: Point }): void {
    const seen = helps.get(point) ?? new Set<string>();
    helps.set(point, seen);
    if (!done || seen.has(step.id)) return;
    seen.add(step.id);
    const { says, of, so } = point.wanted!;
    for (const { tool, give, line, when } of bringers.get(keyOf(says, so)) ?? []) {
      const tags = step.step.things as Bound;
      const bound = tool === step.tool && tagsIn(give.act).every((tag) => tags[tag]) ? matched(line, of, tags) : undefined;
      if (bound) for (const way of ways(when!, bound)) link([done, ...moving(when!, way).map(pointOf)], point);
    }
  }

  /** Each way to give the open tags of a call the things that it takes and that meet the needs no tool can change. */
  function* fillsOf(tool: UiFunction, shape: CallShape, tags: Bound): Generator<Bound> {
    const made = madeBy(tool, rules);
    const isOpen = [...shape.tags].some((tag) => !tags[tag]);
    const fixed = tool.record.needs.flatMap(({ reading, condition, when }) => (when || tagsIn(reading).some((t) => !shape.tags.has(t)) ? [] : (shapeOf([condition])?.lines.filter((l) => l.so && !isBrought(l) && !l.of.some(isNoun)) ?? [])));
    const fill: Shape = { lines: isOpen ? fixed : [], nouns: new Map() };
    for (const some of ways(fill, tags, false))
      for (const all of everyFill(some, [...shape.tags])) {
        // A thing of another kind, or one that the call can't be given, is not looked at.
        if (![...shape.kinds].every(([tag, kind]) => isKind(kind, all[tag]!))) continue;
        if (![...shape.slots].every(([tag, slot]) => tag === DOER || takesThing(tool, slot, all[tag]!, hasWord))) continue;
        if (made.some((tag) => all[tag] && truthOf(first, rules.exists, [all[tag]!]) === "yes")) continue;
        yield all;
      }
  }

  const isKind = (kind: string, thing: Value): boolean => ofKind(kind).some((v) => valueKey(v) === valueKey(thing));

  const tracks = new Map<string, Track>();
  /** By a method's label, why one of its forms came to nothing. */
  const failed = new Map<string, LeftOut>();
  /** The methods that say something wanted, each way to fill them in for which no need ends a step. */
  function findTracks(wanted: Wanted): void {
    const says = (said: Fitted["result"]): Fitted["result"] => said.filter((s) => keyOf(s.says, s.so) === keyOf(wanted.says, wanted.so));
    for (const { entry, why, result } of methods?.unfit ?? []) if (says(result).length && !failed.has(entry.label)) failed.set(entry.label, { method: entry, why });
    for (const method of methods?.fitted ?? [])
      for (const line of says(method.result)) {
        const self = doer(method.steps[0]!.use.tool.application);
        const bound = self && line.of.reduce<Bound | undefined>((had, name, i) => had && named(had, name, wanted.of[i]!, method), { [method.doer]: self });
        if (bound) for (const things of filledTracks(method, bound)) addTrack(method, things, wanted);
      }
  }
  /** One more thing of a method, unless it is of another kind, or two names that are each another thing would be one. */
  const named = (bound: Bound, name: Name, thing: Value, { apart, kinds }: Fitted): Bound | undefined => {
    const now = bound[name];
    if (now) return valueKey(now) === valueKey(thing) ? bound : undefined;
    const kind = kinds.get(name);
    if (kind !== undefined && !isKind(kind, thing)) return undefined;
    return apart.some((names) => names.includes(name) && names.some((other) => bound[other] && valueKey(bound[other]) === valueKey(thing))) ? undefined : { ...bound, [name]: thing };
  };
  const tagsOf = ({ names }: Use, bound: Bound): Bound => Object.fromEntries([...names].flatMap(([tag, name]) => (bound[name] ? [[tag, bound[name]]] : [])));
  function* filledTracks(method: Fitted, bound: Bound, at = 0): Generator<Bound> {
    const uses = [...method.steps.flatMap(({ use, backups }) => [use, ...backups].map((u) => ({ use: u, isTaken: true }))), ...method.nots.map(({ use }) => ({ use, isTaken: false }))];
    const one = uses[at];
    if (!one) {
      yield bound;
      return;
    }
    const { use: { tool, shape, names }, isTaken } = one;
    const fills = isTaken || [...names.values()].some((n) => !bound[n]) ? fillsOf(tool, shape, tagsOf(one.use, bound)) : [tagsOf(one.use, bound)];
    for (const all of fills) {
      const next = [...names].reduce<Bound | undefined>((had, [tag, name]) => had && named(had, name, all[tag]!, method), bound);
      if (!next) continue;
      const { ended } = isTaken ? grounded(tool, shape, all) : {};
      if (ended) failed.set(method.entry.label, { method: method.entry, ended });
      else yield* filledTracks(method, next, at + 1);
    }
  }
  function addTrack(method: Fitted, things: Bound, wanted: Wanted): void {
    const id = JSON.stringify([method.entry.label, method.steps.map(({ use }) => `${use.tool.name} ${use.shape.call.entry.label}`), Object.entries(things).sort().map(([name, v]) => [name, valueKey(v)])]);
    if (tracks.has(id)) return;
    const groundOf = (use: Use): Ground => groundFor(use.tool, use.shape, tagsOf(use, things));
    const track: Track = {
      id,
      method,
      things,
      wanted,
      steps: method.steps.map(({ use, backups, before }) => ({ step: groundOf(use), backups: backups.map(groundOf), before })),
      nots: method.nots.map(({ use, after }) => ({ step: groundOf(use), after })),
      gives: method.gives.map(({ said, after }) => ({ after, facts: said.map(({ says, of, so }): Fact => ({ says, so: so ? "yes" : "no", of: of.map((name) => things[name]!) })) })),
    };
    tracks.set(id, track);
    if (through.some((set) => set.has(id))) count(track);
  }

  const live = new Set<Track>();
  const needsFor = (step: Ground): Point[] => (grounds.get(step.id)?.needs ?? []).map((n) => n.point);
  /** Count the steps of a method: its own points and links, so that what it says comes about once all of it is done. */
  function count(track: Track): void {
    live.add(track);
    const done = track.steps.map((_, at) => newPoint({ opened: true, part: { track, at } }));
    track.steps.forEach(({ step, backups, before }, i) => link([grounds.get(step.id)!.done!, ...before.map((j) => done[j]!), ...backups.flatMap(needsFor)], done[i]!));
    const all = newPoint({ opened: true, part: { track, at: "all" } });
    link(done, all);
    for (const { facts, after } of track.gives) for (const { says, of, so } of facts) link(after.map((i) => done[i]!), pointOf({ says, of, so: so === "yes" }));
    taken.forEach((point, i) => through[i]!.has(track.id) && link([all], point));
  }
  const enliven = (): boolean => {
    const more = [...tracks.values()].filter((t) => !live.has(t) && !bringing(pointOf(t.wanted), true).some((s) => t.steps.some(({ step }) => step.id === s.id)));
    more.forEach(count);
    return more.length > 0;
  };
  const tracksTo = (point: Point): Track[] => {
    const back = new Set([point]);
    for (const p of back) for (const { from } of p.by) if (!from.some((at) => points[at]!.part || !points[at]!.wanted)) from.forEach((at) => back.add(points[at]!));
    const wanted = new Set([...back].flatMap((p) => (p.wanted ? [wantedKey(p.wanted)] : [])));
    return [...tracks.values()].filter((t) => t.gives.some(({ facts }) => facts.some(({ says, of, so }) => wanted.has(wantedKey({ says, of, so: so === "yes" })))));
  };
  const leftOut = (): LeftOut[] => {
    const usable = new Set<string>();
    for (const { method, steps: own } of tracks.values()) {
      const ends = own.flatMap(({ step, backups }) => [step, ...backups]).flatMap((step) => (grounds.get(step.id)!.needs ?? []).flatMap(({ need, point }) => (never.has(point.at) ? [{ step, need, ...(point.wanted ? { wanted: point.wanted } : {}) }] : [])));
      if (ends.length) failed.set(method.entry.label, { method: method.entry, ended: ends[0]! });
      else usable.add(method.entry.label);
    }
    return [...failed.values()].filter(({ method }) => !usable.has(method.label));
  };

  /** Each call that is the act an instruction asks for. */
  function openDuty(point: Point, { of, tags }: Time): void {
    const { deed } = rules.instructions![of]!;
    for (const tool of tools) {
      const self = doer(tool.application);
      const named = namedIn(deed, tool.record, tags);
      if (!self || !named || tool.query) continue;
      const bound = [...named].reduce<Bound>((all, [tag, thing]) => (thing ? { ...all, [tag]: thing } : all), { [DOER]: self });
      if (valueKey(bound[DOER]!) !== valueKey(self)) continue;
      for (const shape of leastOf(shapesOf(tool).filter((s) => [...named.keys()].every((tag) => s.tags.has(tag)))))
        for (const all of fillsOf(tool, shape, bound)) {
          if (!filledBy(first, deed, { act: tool.record, things: all as Tagged<Value> }, tags, true)) continue;
          const { done, ended } = grounded(tool, shape, all);
          if (done) link([done], point);
          else noteEnd(point, tool, ended!);
        }
    }
  }
  const onlyFor = ({ to }: Link): ReadonlySet<Point> | undefined => {
    const on = onward[to];
    return on && [...on].every((p) => p.duty) ? on : undefined;
  };
  const setBy = new Map<number, { links: Set<Link>; point: Point; acts: Set<Link> }>();
  const actsOf = (rules.instructions ?? []).map(() => new Set<Link>());
  /** Whether a step is an act that an instruction asks for, or may be later on, where what a thing is can change. */
  const mayDo = ({ requires, deed, condition: { named } }: NonNullable<Rules["instructions"]>[number], step: Step): boolean =>
    requires && (!!filledBy(first, deed, step, named) || (deed.places.some(({ by }) => "kind" in by && by.kind !== undefined && changes.has(`+${by.kind}`)) && !!namedIn(deed, step.act, named)));
  let looked = 0;
  function setters(): typeof setBy {
    const asked = rules.instructions ?? [];
    for (; looked < steps.length; looked++) {
      const { step: { step }, link: own } = steps[looked]!;
      // An act that some instruction asks for may be there for that one, and then sets nothing off.
      const does = asked.flatMap((i, of) => (mayDo(i, step) ? [of] : []));
      does.forEach((of) => actsOf[of]!.add(own));
      if (does.length) continue;
      asked.forEach((one, of) => {
        const tags = one.requires && !Object.values(one.condition.kinds).some((key) => changes.has(`-${key}`)) ? setAlone(first, one, step) : undefined;
        if (!tags) return;
        const had = setBy.get(of) ?? { links: new Set(), point: newPoint({ opened: true, later: true }), acts: actsOf[of]! };
        setBy.set(of, had);
        had.links.add(own);
        link([dutyOf({ of, tags, so: "yes" })], had.point);
        never.delete(had.point.at);
      });
    }
    return setBy;
  }
  const noteEnd = (point: Point, tool: UiFunction, ended: Ended): void => {
    point.ended.push(ended);
    if (!endedAt.has(tool)) endedAt.set(tool, ended);
  };

  let opened = 0;
  function openPoint(point: Point): void {
    point.opened = true;
    opened++;
    const { wanted, duty } = point;
    if (duty) openDuty(point, duty);
    if (!wanted) return;
    for (const { tool, line, calls } of bringers.get(keyOf(wanted.says, wanted.so)) ?? []) {
      const self = doer(tool.application);
      const tags = self && matched(line, wanted.of, { [DOER]: self });
      if (!tags) continue;
      for (const shape of calls)
        for (const all of fillsOf(tool, shape, tags)) {
          const one = grounded(tool, shape, all);
          if (one.ended) noteEnd(point, tool, one.ended);
          else helped(point, one);
        }
    }
    findTracks(wanted);
    // A step taken in for something else may bring this about too.
    for (const one of [...grounds.values()]) helped(point, one);
    for (const at of rules.results.get(wanted.says.key) ?? []) {
      const { result } = rules.list[at]!;
      if (result.so !== wanted.so) continue;
      const bound = matched({ ...result, of: result.of.map((slot) => (slot as { tag: ActionTag }).tag) }, wanted.of, {});
      const shape = shapes[at]!;
      if (bound) for (const way of ways(shape, bound)) link(moving(shape, way).map(pointOf), point);
    }
  }

  function open(point: Point): void {
    if (point.opened) return;
    const known = steps.length;
    openPoint(point);
    // A new step may help what was opened before it.
    for (const { step } of steps.slice(known)) for (const p of points) if (p.wanted && p.opened) helped(p, grounds.get(step.id)!);
  }

  const keepers = (wanted: Wanted, before: TrialCopy, after: TrialCopy, seen = new Set<string>()): Wanted[] => {
    const ended = opposed(wanted);
    if (seen.has(wantedKey(ended))) return [];
    seen.add(wantedKey(ended));
    return (rules.results.get(ended.says.key) ?? []).flatMap((at) => {
      const { result } = rules.list[at]!;
      const bound = result.so === ended.so ? matched({ ...result, of: result.of.map((slot) => (slot as { tag: ActionTag }).tag) }, ended.of, {}) : undefined;
      if (!bound) return [];
      return [...ways(shapes[at]!, bound)].flatMap((way) => {
        const causes = moving(shapes[at]!, way);
        // A cause may be what the rule itself ended.
        if (!causes.every((c) => isMet(after, c, true) || isMet(before, c, true))) return [];
        return causes.flatMap((c) => (isMet(before, c, false) ? [opposed(c)] : [opposed(c), ...keepers(opposed(c), before, after, seen)]));
      });
    });
  };

  const bringing = (point: Point, hopeful = false): Ground[] => {
    const stepTo = new Map(steps.map(({ step, link: { to } }) => [to, step]));
    const out = new Set<Ground>();
    const back = new Set([point]);
    for (const p of back)
      for (const { from } of p.by) {
        // What a method says for itself is no step's doing.
        if (from.some((at) => points[at]!.part || (hopeful && never.has(at)))) continue;
        const by = from.flatMap((at) => stepTo.get(at) ?? []);
        by.forEach((step) => out.add(step));
        // What a step needs to be so beside it is not what brings it about.
        if (!by.length) from.forEach((at) => back.add(points[at]!));
      }
    return [...out];
  };

  const lookedAt = (ways: ReadonlySet<Link>): Map<UiFunction, Wanted[]> => {
    const out = new Map<UiFunction, Wanted[]>();
    const used = new Map([...ways].flatMap((l) => (l.step ? [[l.to, l.step.tool] as const] : [])));
    for (const l of ways) for (const at of l.from) {
      const { wanted, part, duty } = points[l.to]!;
      const to = wanted ?? part?.track.wanted;
      const tool = used.get(at);
      if (tool && to) add(out, tool, to);
      if (tool && duty && !out.has(tool)) out.set(tool, []);
    }
    return new Map([...out].map(([tool, wanted]) => [tool, [...new Set(wanted)]]));
  };
  const turned = (looked: ReadonlyMap<UiFunction, unknown>): Ended[] => {
    const later = [...grounds.values()].flatMap(({ step, needs = [] }): [UiFunction, Ended][] => {
      const no = needs.find(({ point }) => never.has(point.at));
      return no ? [[step.tool, { step, need: no.need, ...(no.point.wanted ? { wanted: no.point.wanted } : {}) }]] : [];
    });
    return [...new Map([...later, ...endedAt])].flatMap(([tool, ended]) => (looked.has(tool) ? [] : [ended]));
  };

  return { points, links, get opened() { return opened; }, steps, taken, get tracks() { return [...tracks.values()]; }, live, enliven, tracksTo, leftOut, onlyFor, needsFor, bringing: (point) => bringing(point), lookedAt, turned, pointOf, dutyOf, setters, acts: actsOf, isFor: ({ to }, of) => [...(onward[to] ?? [])].some((p) => p.duty?.of === of), open, keepers: (w, before, after) => keepers(w, before, after), never };
}
