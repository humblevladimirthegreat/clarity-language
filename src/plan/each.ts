/**
 * A goal about every one of a set (docs/meta/plan-planner.md#sets). One thing stands for any of them, and only what the
 * goal's words say of it is known, so what works for it works for each, however many there are. Browser-safe: no Node APIs.
 */
import type { ResourceKind } from "../agent/permissions/act.js";
import { invariant } from "../assert.js";
import { frontLeaf, type LeafFront } from "../forms/leaf-front.js";
import { heldSet } from "../generic-ui/held.js";
import type { Names as Applications } from "../generic-ui/narrow.js";
import { termAt } from "../generic-ui/sites.js";
import { kindNoun, pathIn, valueKey, type Value } from "../generic-ui/values.js";
import type { Reading, Term } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { project } from "../realize/meaning.js";
import { realize } from "../realize/realize.js";
import { linesOf } from "./first-copy.js";
import { lookText, type Holding } from "./held-goal.js";
import { played, type Asking } from "./look-ahead.js";
import { isMet, type Ground, type Wanted } from "./relevance.js";
import { unconfirmed } from "./search.js";
import { wordingOf } from "./sayings.js";
import type { Instruction } from "./standing.js";
import { revise, type Fact, type Rules, type TrialCopy } from "./trial-copy.js";

/** A set of a goal. `thing` stands for any one of it, and `other` for a second one. */
export type Each = {
  thing: Value;
  other: Value;
  text: string;
  english: string;
  /** Its words under a front, as gloss. */
  words: (front: LeafFront) => string;
  holding: Holding;
  /** What is in it now, or why nobody can say before the run. */
  now: { members: readonly Value[] } | { why: string };
};

/** The words of a term that says *every*, taken from the gloss of its sentence. */
function wordsIn(reading: Reading, tables: ClassifyTables): Each["words"] {
  const line = realize(project([reading], tables)[0]!, tables);
  const gloss = "gloss" in line ? line.gloss : undefined;
  const start = /\[(?:[a-z]+)-everything \| /.exec(gloss ?? "");
  invariant(gloss !== undefined && start, () => `no gloss says the set of ${gloss}`);
  let [depth, end] = [0, start.index];
  do depth += gloss[end] === "[" ? 1 : gloss[end] === "]" ? -1 : 0;
  while (depth && ++end < gloss.length);
  const rest = gloss.slice(start.index, end + 1).replace(/^\[[a-z]+-everything/, "");
  return (front) => `[${frontLeaf(front, "everything")}${rest}`;
}

/** The set that a term of a goal says, with what is in it now. */
export function eachOf(reading: Reading, holding: Holding, now: Each["now"], tables: ClassifyTables): Each {
  const { fit: { fn }, slots, noun, text } = holding;
  const { lines, params, returns } = fn.binding;
  const resource = lines && ([...new Set(Object.values(lines.kinds))].find((kind: ResourceKind) => kindNoun(kind, tables).root === noun));
  const folder = lines?.under === undefined ? undefined : slots[params[lines.under]!.from];
  const one = (n: string): Value => {
    if (folder?.type === "string") return { type: "string", value: pathIn(folder.value, `\u2026${n}`), ...(resource ? { resource } : {}) };
    return returns === "handle" ? { type: "handle", application: fn.application, id: `each:${text}${n}` } : { type: "string", value: `\u2026${n}` };
  };
  const word = noun === undefined ? "thing" : (resource ?? tables.published.get(noun)?.concrete ?? "thing");
  return { thing: one(""), other: one("2"), text, english: `every ${word} that ${lookText(holding)} gives`, words: wordsIn(reading, tables), holding, now };
}

/** What the goal's words say of one of the set. */
export function factsOfOne(thing: Value, { holding: { fit, slots, claim } }: Each, tables: ClassifyTables): Fact[] {
  const noun = termAt(claim, fit.site);
  const kind = noun?.kind === "thing" ? wordingOf(tables).kind(kindOfNoun(noun)) : undefined;
  const held = linesOf(fit.fn, tables).flatMap((line): Fact[] => {
    const at = new Map<Term, Value>([[termAt(line.question.claim, line.fit.site)!, thing], ...[...line.fit.inputs].flatMap(([slot, site]) => (slots[slot] ? [[termAt(line.question.claim, site)!, slots[slot]] as const] : []))]);
    const of = line.says.of.map((term) => at.get(term));
    return of.every((v) => v !== undefined) ? [{ says: line.says.says, of, so: "yes" }] : [];
  });
  return [...(kind ? [{ says: kind, of: [thing], so: "yes" } satisfies Fact] : []), ...held];
}
const kindOfNoun = (noun: Term & { kind: "thing" }): Term => ({ ...noun, values: { ending: "concrete" }, details: [] });

/** A step with another thing in the place of the one that stands for all. */
export const withOne = (step: Ground, { thing }: Pick<Each, "thing">, one: Value): Ground => ({
  ...step,
  id: step.id.replaceAll(valueKey(thing), valueKey(one)),
  step: { ...step.step, things: Object.fromEntries(Object.entries(step.step.things).map(([tag, v]) => [tag, v && valueKey(v) === valueKey(thing) ? one : v])) },
});
export const isAbout = (step: Ground, thing: Value): boolean => Object.values(step.step.things).some((v) => v && valueKey(v) === valueKey(thing));

/** What an instruction names that may be one of the set, so that the one step for all of them may set it off unseen. */
export function namedOne({ deed, condition }: Instruction<Value>, { thing, holding: { slots } }: Each, doer: Value): Value | undefined {
  const apart = new Set([doer, ...Object.values(slots)].map(valueKey));
  const named = [...deed.places.flatMap(({ by }) => ("one" in by ? [by.one] : [])), ...Object.values(condition.named).filter((v) => v !== undefined)];
  return named.find((v) => v.type === thing.type && !apart.has(valueKey(v)));
}

/**
 * Why a way for the one that stands for all can't be said of the whole set, if it can't: with no member the other steps
 * have to work, and with two, neither one's step may undo what the other needs or what the goal says of it.
 */
export async function wrongForEach(way: readonly Ground[], each: Each, { copy, goal, rules, asking, tables }: { copy: TrialCopy; goal: readonly Wanted[]; rules: Rules; asking: Asking; tables: ClassifyTables }): Promise<string | undefined> {
  const own = way.filter((s) => isAbout(s, each.thing));
  if (own.length !== 1) return `it takes ${own.length} steps with each one, and one step is said of a whole set`;
  const about = goal.map((w) => ({ ...w, of: w.of.map((v) => (valueKey(v) === valueKey(each.thing) ? each.other : v)) }));
  const both = revise(copy, [...factsOfOne(each.other, each, tables), ...about.flatMap((w): Fact[] => (isMet(copy, w, true) ? [] : [{ says: w.says, of: w.of, so: w.so ? "no" : "yes" }]))], rules).copy;
  const ways: [string, Ground[], readonly Wanted[]][] = [
    ["with none of them", way.filter((s) => s !== own[0]), []],
    ["with two of them", way.flatMap((s) => (s === own[0] ? [s, withOne(s, each, each.other)] : [s])), [...goal, ...about]],
  ];
  for (const [when, steps, wanted] of ways) {
    const last = steps.reduce((now, s) => played(now, s.step, rules).copy, both);
    if ((await unconfirmed(both, steps, { rules, asking })).length || !wanted.every((w) => isMet(last, w, false))) return `${when}, its steps are not known to work`;
  }
  return undefined;
}

/** Why a step's words don't say the set, if they don't. */
export const wrongSet = (reading: Reading, { text }: Each, names: Applications): string | undefined => {
  const said = Object.values(reading.claim.roles).flatMap((term) => heldSet(term, names) ?? []);
  return said.some((s) => "text" in s && s.text === text) ? undefined : `it doesn't say «${text}»`;
};
