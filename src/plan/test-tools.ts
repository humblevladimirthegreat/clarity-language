/** Small descriptions of tools, and searches over them, for the tests of the planner. */
import assert from "node:assert/strict";

import type { UiFunction } from "../generic-ui/manifest.js";
import type { Value } from "../generic-ui/values.js";
import { isRules, readActions } from "../interpret/actions.js";
import { buildLog } from "../interpret/log.js";
import { readText } from "../interpret/read.js";
import { spellGloss } from "../knowledge/spell.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { methodsFor } from "./methods.js";
import type { Wanted } from "./relevance.js";
import { search, stepText, type SearchAsking, type Searched, type Unmet } from "./search.js";
import { standingIn, withThings } from "./standing.js";
import { searchForked, type Found, type Part, type Tells } from "./unknowns.js";
import { clausesOf, emptyCopy, revise, rulesOf, type Fact, type Rules } from "./trial-copy.js";

export const tables = loadDefaultTables();
export const spelled = (gloss: string): string => {
  const line = spellGloss(gloss, tables);
  assert.ok("text" in line, gloss);
  return line.text;
};
export const thing = (id: string): Value => ({ type: "handle", application: "app", id });
export const [me, ben, ann, bell, table, door] = ["me", "ben", "ann", "bell", "table", "door"].map(thing) as [Value, Value, Value, Value, Value, Value];

export const IF = "th-CAUSE | [th-if | bl-that-clause]";
export const ONLY = "[th-only-if | bl-that-clause]";
export const HOLDS = "z-tag.A | d-tag.O | v-hold";
/** That somebody holds it. */
export const HELD = "d-tag.O | v-hold";
export const OPEN = "z-tag.O | g-openness";
export const ASLEEP = "z-tag.A | g-sleep";
export const BIG = "z-tag.O | g-big";
export const PERSON = "z-tag.E | g-person";
export const KNOWS = "z-tag.E | d-tag.O | v-knowledge";
export const RED = "z-tag.O | g-red";

/** Tools, methods and rules from `label: gloss` lines. */
export function told(lines: readonly string[], kinds?: Parameters<typeof rulesOf>[2]): Pick<SearchAsking, "tools" | "rules" | "methods"> {
  const records = readActions(lines.map((line) => `@ ${line.slice(0, line.indexOf(":"))}\n${spelled(line.slice(line.indexOf(":") + 2))}\n`).join("\n"), tables);
  assert.deepEqual(records.flatMap((r) => r.gaps), []);
  const tools = records.filter((r) => !isRules(r) && !r.hows.length).map((record): UiFunction => ({ application: "app", name: record.name, root: record.verb!, record, binding: { protocol: "test", tool: record.name, params: {} }, query: false }));
  return { tools, methods: methodsFor(records, { tools, tables }), rules: rulesOf(records, tables, kinds) };
}

/** A gives O to E, who has to be a person; A picks O up when it is not big. */
export const HANDS = [
  "give.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-give | b-tag.E",
  `give.needs: z-tag.A | d-tag.O | v-give | b-tag.E | ${ONLY} | z-←tag.A | d-←tag.O | v-hold`,
  `give.needs-person: z-tag.A | d-tag.O | v-give | b-tag.E | ${ONLY} | z-←tag.E | g-person`,
  `give.gives: z-tag.E | d-tag.O | v-hold | ${IF} | z-tag.A | d-←tag.O | v-give | b-←tag.E`,
  "carry.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-carry",
  `carry.needs-size: z-tag.A | d-tag.O | v-carry | ${ONLY} | z-←tag.O | [g-big | g-not]`,
  `carry.gives: z-tag.A | d-tag.O | v-hold | ${IF} | z-←tag.A | d-←tag.O | v-carry`,
];
export const ONE_HOLDER = `held.rule-one: z-tag.E | d-tag.O | [v-hold | v-not] | ${IF} | z-tag.A | d-←tag.O | v-hold`;
export const opener = (name: string): string[] => [`${name}.call: th-NOTIONAL-rehearse | z-tag.A | d-tag.O | v-open`, `${name}.gives: ${OPEN} | ${IF} | z-tag.A | d-←tag.O | v-open`];

/** A tells E, who then has heard it. */
export const TELLING = ["tell.call: th-NOTIONAL-rehearse | z-tag.A | v-tell | b-tag.E", `tell.gives: z-tag.E | v-hear | ${IF} | z-tag.A | v-tell | b-←tag.E`];
export const SLEEPING = ["sleep.call: th-NOTIONAL-rehearse | z-tag.A | v-sleep", `sleep.gives: ${ASLEEP} | ${IF} | z-←tag.A | v-sleep`];
const PEOPLE: Record<string, Value> = { ezuyo: me, alazu: ben, ahela: ann };
/** Rules with standing instructions, each a sentence of Ageben, in which *Ezuyon* is me, *Alazun* ben and *Ahelan* ann. */
export async function heldTo(texts: readonly string[], rules: Rules): Promise<Rules> {
  const { instructions, unread } = standingIn(buildLog(texts.map((text, at) => ({ speaker: "a", at, text })), tables));
  assert.deepEqual([instructions.length, unread], [texts.length, []]);
  const bound = await Promise.all(instructions.map((i) => withThings(i, ({ term }) => Promise.resolve(term.kind === "thing" ? PEOPLE[term.root] : undefined))));
  return { ...rules, instructions: bound.map((b) => (assert.ok("deed" in b), b)) };
}

export const wanted = (gloss: string, of: readonly Value[], so = true): Wanted => ({ says: clausesOf(readText(spelled(gloss), tables)[0]!)![0]!.says, of, so });
export const fact = (gloss: string, ...of: Value[]): Fact => ({ ...wanted(gloss, of), so: "yes" });
/** Something that may be so or not. */
export const open = (gloss: string, ...of: Value[]): Fact => ({ ...wanted(gloss, of), so: "unknown" });

export const find = (lines: readonly string[], facts: readonly Fact[], goal: readonly Wanted[], more: Partial<SearchAsking> & { closed?: boolean; kinds?: Parameters<typeof rulesOf>[2] } = {}): Promise<Searched> => {
  const { closed = true, kinds, ...rest } = more;
  const at = told(lines, kinds);
  return search({ ...at, copy: revise(emptyCopy(closed), facts, at.rules).copy, goal, doer: () => me, asking: { tables }, ...rest });
};
/** {@link find}, with what to do about what isn't known. `tries`: the tools whose refusal does no harm; `tells`: when a query can tell each of these, by its gloss; `keeps`: the standing instructions, as {@link heldTo} has them. */
export const findForked = async (lines: readonly string[], facts: readonly Fact[], goal: readonly Wanted[], { tries = [], tells = {}, keeps = [], limit }: { tries?: readonly string[]; tells?: Readonly<Record<string, ReturnType<Tells>>>; keeps?: readonly string[]; limit?: number } = {}): Promise<Found> => {
  const own = told(lines);
  const at = { ...own, rules: await heldTo(keeps, own.rules) };
  const tools = at.tools.map((t) => (tries.includes(t.name) ? { ...t, binding: { ...t.binding, try: true as const } } : t));
  const by = new Map(Object.entries(tells).map(([gloss, when]) => [wanted(gloss, []).says.key, when]));
  return searchForked({ ...at, tools, copy: revise(emptyCopy(true), facts, at.rules).copy, goal, doer: () => me, asking: { tables }, tells: ({ says }) => by.get(says.key), ...(limit === undefined ? {} : { limit }) });
};
const NAMED = Object.entries({ HOLDS, HELD, OPEN, BIG, PERSON, KNOWS, RED });
const idOf = (v: Value): string => (v.type === "handle" ? v.id : String(v.value));
/** A condition as one line: `big bell`, or `not big bell`. */
export const wantedText = ({ says, of, so }: Wanted): string => `${so ? "" : "not "}${NAMED.find(([, gloss]) => wanted(gloss, []).says.key === says.key)?.[0].toLowerCase() ?? says.key} ${of.map(idOf).join(" ")}`;
/** Each part of a plan as one line. */
export const partText = (part: Part): string => {
  if (part.kind === "asks") return `who? ${wantedText({ ...part.asks, of: part.asks.of.map((v, i) => (i === part.at ? part.answer : v)) })} of ${part.could.map(idOf).join(", ")}`;
  const { tried, steps } = part;
  const all = [...(tried ? [`try ${tried.steps.map(stepText).join(", ")} or else ${tried.backup.map(stepText).join(", ")}`] : []), ...steps.map(stepText)].join(", ");
  return part.if.length ? `${part.if.map(wantedText).join(" and ")}: ${all}` : all;
};
export const plansOf = (found: Searched): string[] => {
  assert.equal(found.kind, "plans");
  return found.kind === "plans" ? found.plans.map((plan) => plan.map(stepText).join(", ")).sort() : [];
};
export const namesOf = (unmet: readonly Unmet[]): string[] => unmet.map((u) => u.for?.need.label ?? "the goal").sort();
export const lookedAt = (found: Searched): string[] => [...found.looked.keys()].map((tool) => tool.name).sort();
export const HERE = [fact(PERSON, ben), fact(PERSON, me), fact(BIG, table), fact(BIG, door)];
