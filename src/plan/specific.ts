/**
 * Which of two steps or methods is the more specific (docs/meta/plan-planner.md#which-way): the one that takes less. Both
 * are tried on a copy where nothing is known but that the needs of one of them hold.
 * Browser-safe: no Node APIs.
 */
import { valueKey, type Value } from "../generic-ui/values.js";
import { tagsIn, type ActionNeed, type ActionTag, type Tagged } from "../interpret/actions.js";
import { played } from "./look-ahead.js";
import type { Ground, Track } from "./relevance.js";
import { clausesOf, emptyCopy, holdsIn, openTags, revise, truthOf, type Clause, type Fact, type Rules, type Slot, type TrialCopy } from "./trial-copy.js";

/** A need with its case, as clauses about the things of its step. */
type Asked = { condition: readonly Clause[]; when: readonly Clause[]; id: string };

/** What does something in a plan: one call, or a method. */
export type Doer = Ground | Track;
export const isTrack = (doer: Doer): doer is Track => "method" in doer;

const thingsOf = (doer: Doer): Value[] => Object.values(isTrack(doer) ? doer.things : doer.step.things);
/** The calls of a doer, in an order that it can have. */
const callsOf = (doer: Doer): Ground[] => (isTrack(doer) ? doer.steps.map((s) => s.step) : [doer]);
/** What a doer is known by: a method by its label, and a call by its tool. */
export const doerName = (doer: Doer): string => (isTrack(doer) ? doer.method.entry.label : doer.tool.name);
const ownOf = (doer: Doer): unknown => (isTrack(doer) ? doer.method.entry : doer.tool);

/** Whether `a` is more specific than `b`, for two that do the same: everything that a takes, b takes too, but not the other way round. What a method takes is what its steps need that no step of it before them brings about. */
export function comparing(rules: Rules): (a: Doer, b: Doer) => boolean {
  const kindFact = (kind: string, thing: Value): Fact => ({ says: { ...rules.exists, key: kind }, of: [thing], so: "yes" });

  /** What clauses say, as facts: a tag that nothing stands for and a noun are each some new thing. A denial of a noun is about no one thing, and gives none. */
  const assumed = (clauses: readonly Clause[], tags: Tagged<Value>): Fact[] => {
    let nouns = 0;
    const some = (name: string): Value => ({ type: "handle", application: "", id: name });
    return clauses.flatMap(({ says, of, so }): Fact[] => {
      if (!so && of.some((slot) => "kind" in slot)) return [];
      const kinds: Fact[] = [];
      const things = of.map((slot) => {
        if ("tag" in slot) return tags[slot.tag] ?? some(slot.tag);
        const thing = some(`${slot.kind} ${nouns++}`);
        kinds.push(kindFact(slot.kind, thing));
        return thing;
      });
      return [...kinds, { says, of: things, so: so ? "yes" : "no" }];
    });
  };

  const needsOn = ({ step: { act, things } }: Ground): Asked[] =>
    act.needs.flatMap(({ reading, condition, when = [] }: ActionNeed): Asked[] => {
      if (tagsIn(reading).some((tag) => !things[tag])) return [];
      const [asks, cases] = [clausesOf(condition), when.map(clausesOf)];
      // No fact of a copy can hold it, so no step with it is ever taken.
      if (!asks || !cases.every((c) => c !== undefined)) return [];
      const slotId = (slot: Slot): string => ("kind" in slot ? slot.kind : things[slot.tag] ? valueKey(things[slot.tag]!) : slot.tag);
      const idOf = (clauses: readonly Clause[]): string[] => clauses.map(({ says, of, so }) => JSON.stringify([says.key, of.map(slotId), so])).sort();
      return [{ condition: asks, when: cases.flat(), id: JSON.stringify([idOf(asks), idOf(cases.flat())]) }];
    });

  const kindsOf = (doer: Doer): Fact[] => (isTrack(doer) ? [...doer.method.kinds].map(([name, kind]) => kindFact(kind, doer.things[name]!)) : [...doer.kinds].map(([tag, kind]) => kindFact(kind, doer.step.things[tag]!)));
  const holds = (copy: TrialCopy, clause: Clause, tags: Tagged<Value>): boolean => !openTags(clause, tags).length && holdsIn(copy, clause, tags) === "yes";

  /** A copy that holds only what a doer needs, and the ids of its needs. */
  const givenBy = (doer: Doer): { copy: TrialCopy; ids: ReadonlySet<string> } => {
    const facts = callsOf(doer).flatMap((c) => kindsOf(c));
    facts.push(...kindsOf(doer));
    const ids = new Set<string>();
    const calls = callsOf(doer);
    calls.forEach((call, i) => {
      // What the steps before it bring about is not asked of anybody.
      const before = i ? calls.slice(0, i).reduce((copy, { step }) => played(copy, step, rules).copy, revise(emptyCopy(), facts, rules).copy) : emptyCopy();
      for (const { condition, when, id } of needsOn(call)) {
        if (i && !when.length && condition.every((clause) => holds(before, clause, call.step.things))) continue;
        ids.add(id);
        if (!when.length) facts.push(...assumed(condition, call.step.things));
      }
    });
    return { copy: revise(emptyCopy(), facts, rules).copy, ids };
  };

  /** Whether `wide` takes whatever `narrow` does. */
  const takesAll = (wide: Doer, narrow: Doer): boolean => {
    const own = new Set(thingsOf(narrow).map(valueKey));
    if (thingsOf(wide).some((v) => !own.has(valueKey(v)))) return false;
    const { copy: given, ids: same } = givenBy(narrow);
    const isKind = ({ says, of }: Fact): boolean => truthOf(given, says, of) === "yes";
    if (!kindsOf(wide).every(isKind)) return false;
    let now = given;
    return callsOf(wide).every((call) => {
      const { things } = call.step;
      const takes =
        kindsOf(call).every(isKind) &&
        needsOn(call).every(({ condition, when, id }) => {
          if (same.has(id)) return true;
          // That two nouns are one thing is not in the clauses.
          if (condition.flatMap(({ of }) => of.filter((slot) => "kind" in slot)).length > 1) return false;
          const copy = when.length ? revise(now, assumed(when, things), rules).copy : now;
          const open = Object.fromEntries(when.flatMap((c) => openTags(c, things)).map((tag): [ActionTag, Value] => [tag, { type: "handle", application: "", id: tag }]));
          return condition.every((clause) => holds(copy, clause, { ...open, ...things }));
        });
      now = played(now, call.step, rules).copy;
      return takes;
    });
  };

  const known = new Map<string, boolean>();
  return (a, b) => {
    const id = `${a.id}\n${b.id}`;
    const so = known.get(id) ?? (ownOf(a) !== ownOf(b) && takesAll(b, a) && !takesAll(a, b));
    known.set(id, so);
    return so;
  };
}
