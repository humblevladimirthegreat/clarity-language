/**
 * What the standing instructions ask for at each point of a plan (docs/meta/plan-planner.md): which of them a step sets
 * off, what is owed from then on, and which acts no longer may be done. What is owed is part of the trial copy, so that
 * whatever plays a step has it. Browser-safe: no Node APIs.
 */
import { valueKey, type Value } from "../generic-ui/values.js";
import type { ActionRecord, ActionTag, RolePlace, Tagged } from "../interpret/actions.js";
import { verbKey } from "./sayings.js";
import type { Deed, Filler, Instruction } from "./standing.js";
import { both, fitting, opposite, truthOf, waysIn, type Clause, type Due, type Fact, type Time, type TrialCopy, type Truth } from "./trial-copy.js";

/** What a step comes to by the instructions. It can't be taken where `lacks` has what had to be done before it, or `barred` what forbids it. `set`: each time that it makes an act owed. */
export type Obeyed = { dues: readonly Due[]; set: readonly Time[]; lacks: readonly Time[]; barred: readonly Time[] };

type Done = { act: ActionRecord; things: Tagged<Value> };
type Asked = Instruction<Value>;

/** Whether nothing is left to do for the instructions. */
export const isClear = ({ dues }: Pick<TrialCopy, "dues">): boolean => dues.every((d) => (d.kind === "did" ? !d.owes.length && !d.lacks.length : d.kind !== "owed"));

const isSame = (a: Value, b: Value): boolean => valueKey(a) === valueKey(b);
const placeKey = (place: RolePlace): string => ("role" in place ? place.role : JSON.stringify([place.detail, { ...place.values, onLeft: undefined }]));
const ofKind = (copy: TrialCopy, kind: string, thing: Value): Truth => truthOf(copy, { key: kind }, [thing]);
/** Whether no tag stands for one thing in one and for another in the other. */
const agree = (a: Tagged<Value>, b: Tagged<Value>): boolean => Object.entries(a).every(([tag, v]) => !b[tag as keyof typeof b] || isSame(v, b[tag as keyof typeof b]!));
const without = <T>(all: readonly T[], one: T): T[] => all.filter((x) => x !== one);

/** What the tags stand for once a step is the act that an instruction names; undefined when it isn't that act. */
export function filledBy(copy: TrialCopy, { verb, places }: Deed<Filler<Value>>, { act, things }: Done, tags: Tagged<Value>): Tagged<Value> | undefined {
  if (verb !== undefined && !act.calls.some(({ reading: { claim } }) => claim.verb && verbKey(claim.verb) === verb)) return undefined;
  const out = { ...tags };
  for (const { place, by } of places) {
    const tag = act.roles.find((r) => placeKey(r.place) === placeKey(place))?.tag;
    const thing = tag && things[tag];
    if (!thing) return undefined;
    if ("one" in by) {
      if (!isSame(by.one, thing)) return undefined;
    } else if ("kind" in by) {
      if (by.kind !== undefined && ofKind(copy, by.kind, thing) === "no") return undefined;
    } else {
      const had = out[by.tag];
      if (had && !isSame(had, thing)) return undefined;
      out[by.tag] = thing;
    }
  }
  return out;
}

type Parts = Asked["condition"]["parts"];
/** One way to read a condition: `same` has the tags that stand for one thing with another tag there. */
type Form = { parts: Parts; same: readonly (readonly [tag: ActionTag, as: ActionTag])[] };

const tagsOf = ({ said, deed }: Parts[number]): ActionTag[] => [...said.flatMap(({ of }) => of.flatMap((slot) => ("tag" in slot ? [slot.tag] : []))), ...(deed?.places ?? []).map(({ by }) => by.tag)];
const formsMade = new WeakMap<Asked["condition"], Form[]>();
/** The forms of a condition. Two tags of a trial copy are two things, but *somebody* in one sentence may be who another sentence names. */
function formsOf(condition: Asked["condition"]): Form[] {
  const known = formsMade.get(condition);
  if (known) return known;
  const formsFrom = (form: Form): Form[] => {
    const tags = [...new Set(form.parts.flatMap(tagsOf))];
    const pairs = tags.flatMap((tag, i) => tags.flatMap((as, j) => (i !== j && !condition.named[tag] && (condition.named[as] || j < i) && !form.parts.some((p) => tagsOf(p).includes(tag) && tagsOf(p).includes(as)) ? [[tag, as] as const] : [])));
    return [form, ...pairs.flatMap(([tag, as]) => {
      const put = <S extends object>(slot: S): S => ("tag" in slot && slot.tag === tag ? { ...slot, tag: as } : slot);
      const parts = form.parts.map((p) => ({ ...p, said: p.said.map((c) => ({ ...c, of: c.of.map(put) })), ...(p.deed ? { deed: { ...p.deed, places: p.deed.places.map((at) => ({ ...at, by: put(at.by) })) } } : {}) }));
      return formsFrom({ parts, same: [[tag, as], ...form.same] });
    })];
  };
  const forms = formsFrom({ parts: condition.parts, same: [] });
  formsMade.set(condition, forms);
  return forms;
}
const withSame = (tags: Tagged<Value>, { same }: Form): Tagged<Value> => same.reduce((all, [tag, as]) => ({ ...all, [tag]: all[as]! }), tags);

/** Whether each thing that a noun of the condition names is of that kind. */
const kindsOf = (copy: TrialCopy, { condition: { kinds } }: Asked, tags: Tagged<Value>): Truth =>
  Object.entries(kinds).reduce<Truth>((so, [tag, kind]) => both(so, ofKind(copy, kind, tags[tag as keyof typeof tags]!)), "yes");

/** Whether the condition is so in a copy, whatever was done; an act that no fact can hold is not. */
function isSo(copy: TrialCopy, asked: Asked, tags: Tagged<Value>): Truth {
  if (asked.condition.parts.some((p) => !p.said.length)) return "no";
  let any: Truth = "no";
  for (const form of formsOf(asked.condition))
    for (const way of waysIn(copy, form.parts.flatMap((p) => p.said), tags, true)) {
      const all = withSame(way.tags, form);
      const so = agree(all, tags) ? both(way.so, kindsOf(copy, asked, all)) : "no";
      if (so === "yes") return so;
      if (so === "unknown") any = so;
    }
  return any;
}

const RANK: Record<Truth, number> = { no: 0, unknown: 1, yes: 2 };
/** Each fact that a step changed, and how it was. */
const changedBetween = (was: TrialCopy, now: TrialCopy): { fact: Fact; before: Truth }[] =>
  [...now.facts].flatMap(([key, of]) => (of === was.facts.get(key) ? [] : [...of.values()].map((fact) => ({ fact, before: truthOf(was, fact.says, fact.of) })).filter(({ fact, before }) => fact.so !== before)));

/** Each way that the condition of an instruction comes true at a step: something of it rises, by the act or by what the act brings about, and nothing of it is known to fail. `byAct`: some of it is so by the act alone. */
function timesOf(was: TrialCopy, now: TrialCopy, step: Done, asked: Asked, of: number, changed: ReturnType<typeof changedBetween>): { time: Time; byAct: boolean }[] {
  const out = new Map<string, { time: Time; byAct: boolean }>();
  for (const form of formsOf(asked.condition)) timesIn(form, was, now, step, asked, of, changed, out);
  return [...out.values()];
}

function timesIn(form: Form, was: TrialCopy, now: TrialCopy, step: Done, asked: Asked, of: number, changed: ReturnType<typeof changedBetween>, out: Map<string, { time: Time; byAct: boolean }>): void {
  const { parts } = form;
  const { named } = asked.condition;
  const take = (left: Parts, tags: Tagged<Value>): void => {
    if (left.some((p) => !p.said.length)) return;
    for (const way of waysIn(now, left.flatMap((p) => p.said), tags, true)) {
      const all = withSame(way.tags, form);
      const so = both(way.so, kindsOf(now, asked, all));
      const key = JSON.stringify(Object.entries(all).map(([tag, v]) => [tag, valueKey(v)]).sort());
      const had = out.get(key);
      if (so !== "no") out.set(key, { time: had?.time.so === "yes" ? had.time : { of, tags: all, so }, byAct: left.length < parts.length || !!had?.byAct });
    }
  };
  /** Each choice of the parts that are so by the act itself. */
  const byAct = (at: number, tags: Tagged<Value>, left: Parts): void => {
    const part = parts[at];
    if (!part) return void (left.length < parts.length && take(left, tags));
    const filled = part.deed && filledBy(now, part.deed, step, tags);
    if (filled) byAct(at + 1, filled, left);
    byAct(at + 1, tags, [...left, part]);
  };
  byAct(0, named, []);
  const start = ({ says, so, of: slots }: Clause): void => {
    for (const { fact, before } of changed) {
      if (fact.says.key !== says.key || RANK[so ? fact.so : opposite(fact.so)] <= RANK[so ? before : opposite(before)]) continue;
      const tags = fitting({ says, so, of: slots }, fact.of, named);
      if (tags) take(parts, tags);
    }
  };
  for (const part of parts) part.said.forEach(start);
}

/** What is owed and barred once a step is done, and what stands against the step. An act that settles something owed asks for nothing itself. */
export function obeying(was: TrialCopy, now: TrialCopy, step: Done, instructions: readonly Asked[]): Obeyed {
  let dues = [...was.dues];
  const barred: Time[] = [];
  /** The instructions that name this act as one to do, or not to do, before something. */
  const as: Time[] = [];
  let isAskedFor = false;
  instructions.forEach((asked, of) => {
    const { requires, when, deed, condition } = asked;
    if (requires && when !== "before") {
      const settles = (d: Time): boolean => d.of === of && !!filledBy(was, deed, step, d.tags);
      const due = dues.find((d) => (d.kind === "owed" ? settles(d) : d.kind === "did" && d.owes.some(settles)));
      if (!due) return;
      isAskedFor = true;
      dues = due.kind === "did" ? dues.map((d) => (d === due ? { ...due, owes: without(due.owes, due.owes.find(settles)!) } : d)) : without(dues, due);
      return;
    }
    const tags = filledBy(was, deed, step, condition.named);
    if (!tags) return;
    if (when === "before") as.push({ of, tags, so: "yes" });
    else {
      const so = isSo(was, asked, tags);
      if (so !== "no") barred.push({ of, tags, so });
      else barred.push(...dues.flatMap((d) => (d.kind === "barred" && d.of === of && agree(d.tags, tags) ? [d] : [])));
    }
  });

  const [owes, lacks]: [Time[], Time[]] = [[], []];
  const changed = isAskedFor ? [] : changedBetween(was, now);
  if (!isAskedFor)
    instructions.forEach((asked, of) => {
      const { requires, when } = asked;
      for (const { time, byAct } of timesOf(was, now, step, asked, of, changed)) {
        if (when === "before") {
          const isThis = (t: Time): boolean => t.of === of && agree(t.tags, time.tags);
          const did = dues.find((d) => d.kind === "did" && d.as.some(isThis));
          if (!requires) barred.push(...(did ? [time] : []));
          else if (did?.kind !== "did") lacks.push(time);
          else dues = dues.flatMap((d): Due[] => (d !== did ? [d] : did.as.length > 1 ? [{ kind: "did", as: did.as.filter((t) => !isThis(t)), owes: [], lacks: [] }] : []));
        } else if (requires) owes.push(time);
        // An *if* about how things are forbids the act only while they are so.
        else if ((when === "after" || byAct) && !dues.some((d) => d.kind === "barred" && d.of === of && agree(d.tags, time.tags) && agree(time.tags, d.tags))) dues.push({ kind: "barred", ...time });
      }
    });
  if (as.some(({ of }) => instructions[of]!.requires)) return { dues: [...dues, { kind: "did", as, owes, lacks }], set: owes, lacks: [], barred };
  return { dues: [...dues, ...(as.length ? [{ kind: "did", as, owes: [], lacks: [] } as const] : []), ...owes.map((t) => ({ kind: "owed", ...t }) as const)], set: owes, lacks, barred };
}
