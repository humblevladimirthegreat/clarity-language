/**
 * Which of two steps is the more specific (docs/meta/plan-planner.md#which-way): the one whose tool takes less. Both are
 * tried on a copy where nothing is known but that the needs of one of them hold.
 * Browser-safe: no Node APIs.
 */
import { valueKey, type Value } from "../generic-ui/values.js";
import { tagsIn, type ActionNeed, type ActionTag, type Tagged } from "../interpret/actions.js";
import type { Ground } from "./relevance.js";
import { clausesOf, emptyCopy, holdsIn, openTags, revise, truthOf, type Clause, type Fact, type Rules, type Slot, type TrialCopy } from "./trial-copy.js";

/** A need with its case, as clauses about the things of its step. */
type Asked = { condition: readonly Clause[]; when: readonly Clause[]; id: string };

const thingsOf = ({ step }: Ground): Value[] => Object.values(step.things);

/** Whether `a` is more specific than `b`, for two steps that do the same: everything that a's tool takes, b's takes too, but not the other way round. */
export function comparing(rules: Rules): (a: Ground, b: Ground) => boolean {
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

  /** Whether the tool of `wide` takes whatever the tool of `narrow` does. */
  const takesAll = (wide: Ground, narrow: Ground): boolean => {
    const own = new Set(thingsOf(narrow).map(valueKey));
    if (thingsOf(wide).some((v) => !own.has(valueKey(v)))) return false;
    const needs = needsOn(narrow);
    const kinds = [...narrow.kinds].map(([tag, kind]) => kindFact(kind, narrow.step.things[tag]!));
    const given = revise(emptyCopy(), [...kinds, ...needs.flatMap((n) => (n.when.length ? [] : assumed(n.condition, narrow.step.things)))], rules).copy;
    const same = new Set(needs.map((n) => n.id));
    const { things } = wide.step;
    const holds = (copy: TrialCopy, clause: Clause, tags: Tagged<Value>): boolean => !openTags(clause, tags).length && holdsIn(copy, clause, tags) === "yes";
    return (
      [...wide.kinds].every(([tag, kind]) => truthOf(given, kindFact(kind, things[tag]!).says, [things[tag]!]) === "yes") &&
      needsOn(wide).every(({ condition, when, id }) => {
        if (same.has(id)) return true;
        // That two nouns are one thing is not in the clauses.
        if (condition.flatMap(({ of }) => of.filter((slot) => "kind" in slot)).length > 1) return false;
        const copy = when.length ? revise(given, assumed(when, things), rules).copy : given;
        const open = Object.fromEntries(when.flatMap((c) => openTags(c, things)).map((tag): [ActionTag, Value] => [tag, { type: "handle", application: "", id: tag }]));
        return condition.every((clause) => holds(copy, clause, { ...open, ...things }));
      })
    );
  };

  const known = new Map<string, boolean>();
  return (a, b) => {
    const id = `${a.id}\n${b.id}`;
    const so = known.get(id) ?? (a.tool !== b.tool && takesAll(b, a) && !takesAll(a, b));
    known.set(id, so);
    return so;
  };
}
