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
import { tagsIn, type ActionCall, type ActionEntry, type ActionGive, type ActionTag, type Tagged } from "../interpret/actions.js";
import type { Reading, Term } from "../interpret/types.js";
import type { Step } from "./look-ahead.js";
import { kindOf, saidIn, type Saying } from "./sayings.js";
import { saidFrames, tagIn, truthOf, type Clause, type Rules, type TrialCopy } from "./trial-copy.js";

/** Something wanted: that it is so of these things, or that it isn't. */
export type Wanted = { says: Saying; of: readonly Value[]; so: boolean };

/** One call of a tool with its things filled in. `id` is the same for the same call; `kinds`: what the call says that each tag has to be. */
export type Ground = { id: string; tool: UiFunction; call: ActionCall; kinds: ReadonlyMap<ActionTag, string>; step: Step };

/** A need that ends a way: no tool brings it about, or no fact can hold it, and then `wanted` is unset. */
export type Ended = { step: Ground; need: ActionEntry; wanted?: Wanted };

export const wantedKey = ({ says, of, so }: Wanted): string => `${so ? "+" : "-"}${says.key} ${of.map(valueKey).join("\u0000")}`;
export const opposed = (w: Wanted): Wanted => ({ ...w, so: !w.so });

/** Whether something wanted is so in a copy; with `lenient`, also where the copy can't tell. */
export function isMet(copy: TrialCopy, { says, of, so }: Wanted, lenient: boolean): boolean {
  const truth = truthOf(copy, says, of);
  return truth === "unknown" ? lenient : truth === (so ? "yes" : "no");
}

/** A node of the links: something wanted, or a point that several ways meet at. `by`: the links that lead to it. */
export type Point = { at: number; wanted?: Wanted; by: Link[]; opened: boolean; ended: Ended[]; for?: ActionEntry };
/**
 * Once every one of `from` is so, `to` can be; `step` is the call that this takes, and without one it costs nothing. A
 * `guess` stands for what nobody looked for yet: some call at least, until the point is opened.
 */
export type Link = { from: number[]; to: number; step?: Ground; guess?: true };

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
type CallShape = { call: ActionCall; tags: ReadonlySet<ActionTag>; kinds: ReadonlyMap<ActionTag, string>; slots: ReadonlyMap<ActionTag, ReturnType<typeof slotOf>> };

/** The ways to call a tool that say all of a result's act, with the tag that the result gives to a role the call has only a noun for (*pays money*, of *the money O*). */
function callsFor(tool: UiFunction, { act }: ActionGive): CallShape[] {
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
  // *Pours O on E* says more than the result of *pours O* asks for.
  return shapes.filter((s) => !shapes.some((other) => other !== s && other.tags.size < s.tags.size && [...other.tags].every((t) => s.tags.has(t))));
}

/** Whether a call of a tool can be given a thing: by its own value, or where the tool takes a word, by the word of its kind, if it `hasWord`. */
export function takesThing({ application, binding }: UiFunction, slot: ReturnType<typeof slotOf>, thing: Value, hasWord: (thing: Value) => boolean = () => true): boolean {
  const param = Object.values(binding.params).find((p) => p.from === slot);
  if (param?.word) return hasWord(thing);
  return !param || written(thing, param.as, application) !== undefined;
}

/** The tags of what a tool brings into being by the word of its kind: each is a new thing, and never one that was there. */
export const madeBy = ({ record, binding }: UiFunction, { exists }: Rules): ActionTag[] =>
  record.gives.flatMap(({ result }) => (shapeOf([result])?.lines ?? []).flatMap(({ says, of, so }) => (so && says.key === exists.key ? of.map((name) => name as ActionTag) : []))).filter((tag) => {
    const role = record.roles.find((r) => r.tag === tag);
    return !!role && Object.values(binding.params).some((p) => p.word && p.from === slotOf(role));
  });

export type RelevanceAsking = {
  tools: readonly UiFunction[];
  rules: Rules;
  /** Who acts when a tool of this application is called. */
  doer: (application: string) => Value | undefined;
  /** Whether the kind of a thing has a word, for a tool that takes one; without it, every thing's does. */
  hasWord?: (thing: Value) => boolean;
  lenient: boolean;
  /** Steps by their ids, one of which has to be taken. */
  through?: ReadonlySet<string>;
};

export type Relevance = {
  points: readonly Point[];
  links: readonly Link[];
  /** Each step that could help, in the order they were found. */
  steps: readonly { step: Ground; link: Link }[];
  /** Is so once one of {@link RelevanceAsking.through} was taken. */
  taken?: Point;
  /** The steps that can bring a point about, by themselves or as a cause of a rule. */
  bringing: (point: Point) => Ground[];
  /** Each tool with a step among the links of some ways, and what they take it for. */
  lookedAt: (ways: ReadonlySet<Link>) => ReadonlyMap<UiFunction, readonly Wanted[]>;
  /** Each other tool with a result that says something wanted, and a need that ended a step of it. */
  turned: (looked: ReadonlyMap<UiFunction, unknown>) => Ended[];
  /** The point of something wanted. */
  pointOf: (wanted: Wanted) => Point;
  /** Find what could bring a point about: each step and each rule, with what they need. */
  open: (point: Point) => void;
  /** What had to be otherwise for this to stay as it was: what the rules that ended it, between the two copies, went by. */
  keepers: (wanted: Wanted, before: TrialCopy, after: TrialCopy) => Wanted[];
  /** Points that nothing can ever make so, from the first copy on; links from one are passed over. */
  never: Set<number>;
};

/** A step with the point where its needs are met, and each need's own; or the need that ended it. */
type Grounded = { step: Ground; done?: Point; needs?: readonly { need: ActionEntry; point: Point }[]; ended?: Ended };

export function relevanceOf(first: TrialCopy, { tools, rules, doer, lenient, through, hasWord }: RelevanceAsking): Relevance {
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
    if (!point.opened) links.push({ from: [], to: point.at, guess: true });
    return point;
  };
  const pointOf = (wanted: Wanted): Point => {
    const id = wantedKey(wanted);
    const point = byId.get(id) ?? newPoint({ wanted });
    byId.set(id, point);
    return point;
  };
  const link = (from: readonly Point[], to: Point, step?: Ground): Link => {
    const one: Link = { from: [...new Set(from.map((p) => p.at))], to: to.at, ...(step ? { step } : {}) };
    links.push(one);
    to.by.push(one);
    return one;
  };

  const taken = through && newPoint({ opened: true });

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

  /** A step with its needs, asked once: a need that no tool can meet ends it before any other is worked back from. */
  function grounded(tool: UiFunction, shape: CallShape, filled: Bound): Grounded {
    const { call, tags, kinds } = shape;
    const own = Object.fromEntries([...tags].map((tag) => [tag, filled[tag]!])) as Tagged<Value>;
    const id = JSON.stringify([tool.application, tool.name, call.entry.label, [...tags].sort().map((tag) => [tag, valueKey(own[tag]!)])]);
    const known = grounds.get(id);
    if (known) return known;
    const step: Ground = { id, tool, call, kinds, step: { act: tool.record, things: own } };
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
    if (taken && through.has(id)) link([done], taken);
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

  function openPoint(point: Point): void {
    point.opened = true;
    const { wanted } = point;
    if (!wanted) return;
    for (const { tool, line, calls } of bringers.get(keyOf(wanted.says, wanted.so)) ?? []) {
      const self = doer(tool.application);
      const made = madeBy(tool, rules);
      const tags = self && matched(line, wanted.of, { [DOER]: self });
      if (!tags) continue;
      for (const shape of calls) {
        const isOpen = [...shape.tags].some((tag) => !tags[tag]);
        // What the result leaves open is each thing that the call takes and that meets the needs no tool can change.
        const fixed = tool.record.needs.flatMap(({ reading, condition, when }) => (when || tagsIn(reading).some((t) => !shape.tags.has(t)) ? [] : (shapeOf([condition])?.lines.filter((l) => l.so && !isBrought(l) && !l.of.some(isNoun)) ?? [])));
        const fill: Shape = { lines: isOpen ? fixed : [], nouns: new Map() };
        for (const some of ways(fill, tags, false))
          for (const all of everyFill(some, [...shape.tags])) {
            // A thing of another kind, or one that the call can't be given, is not looked at.
            if (![...shape.kinds].every(([tag, kind]) => ofKind(kind).some((v) => valueKey(v) === valueKey(all[tag]!)))) continue;
            if (![...shape.slots].every(([tag, slot]) => tag === DOER || takesThing(tool, slot, all[tag]!, hasWord))) continue;
            if (made.some((tag) => all[tag] && truthOf(first, rules.exists, [all[tag]!]) === "yes")) continue;
            const one = grounded(tool, shape, all);
            if (one.ended) {
              point.ended.push(one.ended);
              if (!endedAt.has(tool)) endedAt.set(tool, one.ended);
              continue;
            }
            helped(point, one);
          }
      }
    }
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

  const bringing = (point: Point): Ground[] => {
    const stepTo = new Map(steps.map(({ step, link: { to } }) => [to, step]));
    const out = new Set<Ground>();
    const back = new Set([point]);
    for (const p of back)
      for (const { from } of p.by) {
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
    for (const l of ways) for (const at of l.from) if (used.has(at) && points[l.to] !== taken) add(out, used.get(at)!, points[l.to]!.wanted!);
    return new Map([...out].map(([tool, wanted]) => [tool, [...new Set(wanted)]]));
  };
  const turned = (looked: ReadonlyMap<UiFunction, unknown>): Ended[] => {
    const later = [...grounds.values()].flatMap(({ step, needs = [] }): [UiFunction, Ended][] => {
      const no = needs.find(({ point }) => never.has(point.at));
      return no ? [[step.tool, { step, need: no.need, ...(no.point.wanted ? { wanted: no.point.wanted } : {}) }]] : [];
    });
    return [...new Map([...later, ...endedAt])].flatMap(([tool, ended]) => (looked.has(tool) ? [] : [ended]));
  };

  return { points, links, steps, ...(taken ? { taken } : {}), bringing, lookedAt, turned, pointOf, open, keepers: (w, before, after) => keepers(w, before, after), never };
}
