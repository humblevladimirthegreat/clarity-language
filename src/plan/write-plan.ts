/**
 * A way to the goal as a plan in Ageben (docs/meta/plan-planner.md#written): its steps in the order they need, each
 * thing by words that fit nothing else, then read back by the plan reader and rehearsed. A plan whose step comes back as
 * another call is not given. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { span } from "../agent/permissions/act.js";
import { HOSTED, frontLeaf, leafLabel, type LeafFront } from "../forms/leaf-front.js";
import type { Entity } from "../generic-ui/described.js";
import type { Ruling } from "../generic-ui/foresee.js";
import type { Slots, UiHost } from "../generic-ui/host.js";
import { slotAt, slotOf, type Slot } from "../generic-ui/manifest.js";
import { valueKey, written, type Value } from "../generic-ui/values.js";
import { ENDING, ROLE, VOWEL } from "../grammar/jobs.generated.js";
import type { ActionRole, ActionTag } from "../interpret/actions.js";
import type { Session } from "../interpret/host.js";
import { readText } from "../interpret/read.js";
import type { Reading, Term } from "../interpret/types.js";
import { spellGloss } from "../knowledge/spell.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { Pos } from "../parse/types.js";
import { project } from "../realize/meaning.js";
import { realize } from "../realize/realize.js";
import { leaf, nameLeaf, type Ending } from "../realize/words.js";
import type { Known } from "./first-copy.js";
import type { Followed } from "./follow.js";
import { orderOf, stepsOf, type Ordered, type Placed } from "./order.js";
import { readPlanText } from "./read-gloss.js";
import { refusalText, type PlanSentence } from "./read-plan.js";
import { rehearse, type Rehearsal, type StepRow } from "./rehearse.js";
import type { Ground } from "./relevance.js";
import type { SearchAsking } from "./search.js";
import { wordingOf, type Saying } from "./sayings.js";
import { clausesOf, truthOf } from "./trial-copy.js";
import type { PlanTree } from "./tree.js";

/** What writing a plan asks of the search it came from, and of whoever calls. */
export type WriteAsking = Pick<SearchAsking, "copy" | "goal" | "rules" | "asking" | "tools"> & {
  /** Every thing there is, with its noun, or for whoever acts, the word *you*: what one of them is called must fit no other. */
  things: readonly Known[];
  /** Things that a tool could make, each with its noun: a name has to tell a thing from one of these only where the plan makes it. */
  made?: readonly Known[];
  session: Session<Entity> & { host: UiHost };
  /** When the rehearsal starts, and the person's time zone. */
  when: { now: number; zone: string };
};

/** One step of a plan as it was written, a backup or a step not to take too, with its row of the rehearsal. */
export type WrittenStep = Placed & { row: StepRow };

export type WrittenPlan =
  /** `followed`: the methods that the plan follows, each with the places of its steps among `steps`. */
  | { kind: "written"; text: string; sentences: PlanSentence[]; ordered: Ordered; steps: WrittenStep[]; followed: Followed[]; rehearsal: Rehearsal }
  /** Nothing said of a thing tells it from the others. */
  | { kind: "alike"; thing: Value; others: Value[] }
  /** The text doesn't come back as the plan: the first step that is another one, and what it came to. */
  | { kind: "misread"; step?: Ground; why: string };

/** Something said of a thing, with the adjective for it. */
type Trait = { word: string; english: string; says: Saying };

/** The words for a thing under each front. */
type Words = (front: LeafFront) => string;

/**
 * What the things of a first copy are called: `of` by words that fit nothing else, or the things that they fit too;
 * `kind` by the name or the noun alone; `word` is the English word of its kind, for a tool that takes one. `english` is
 * for a person to read, with the thing's own key where no word tells it from another.
 */
export type Names = { of: (thing: Value) => { words: Words; english: string } | { others: Value[] }; kind: (thing: Value) => Words; word: (thing: Value) => string; english: (thing: Value) => string };

/** What some act may change, by its saying's key, through the rules too. */
export function changedBy({ tools, rules }: Pick<WriteAsking, "tools" | "rules">): Set<string> {
  const out = new Set(tools.flatMap((t) => (t.query ? [] : t.record.gives.flatMap(({ result }) => (clausesOf(result) ?? []).map((c) => c.says.key)))));
  for (let size = -1; size !== out.size; ) {
    size = out.size;
    for (const { result, when } of rules.list) if (when.some((c) => out.has(c.says.key))) out.add(result.says.key);
  }
  return out;
}

const LISTENER = "listener";
const capitalized = (name: string): string => `${name.charAt(0).toUpperCase()}${name.slice(1)}`;

/** `plan`: the steps that the names are for. */
export function namesFor({ copy, rules, tools, things: there, made = [], asking: { tables } }: Pick<WriteAsking, "copy" | "rules" | "tools" | "things" | "made" | "asking">, plan: readonly Ground[] = []): Names {
  const used = new Set(plan.flatMap(({ step }) => Object.values(step.things).map(valueKey)));
  const things = [...there, ...made.filter(({ thing }) => used.has(valueKey(thing)))];
  const doers = new Set(things.flatMap(({ thing, noun }) => (noun?.kind === LISTENER ? [valueKey(thing)] : [])));
  const nouns = new Map([...there, ...made].flatMap(({ thing, noun }) => (noun?.kind === "thing" ? [[valueKey(thing), noun] as const] : [])));
  const termOf = (thing: Value): Term & { kind: "thing" } => {
    const noun = nouns.get(valueKey(thing));
    invariant(noun, () => `nothing says what kind of thing ${valueKey(thing)} is`);
    return noun;
  };
  const nounOf = (thing: Value): string => termOf(thing).root;
  const englishFor = (root: string): string => {
    const word = tables.published.get(root)?.concrete ?? tables.compounds.get(root)?.concrete;
    invariant(word, () => `the root ${root} has no English word`);
    return word;
  };
  const names = new Map(things.flatMap(({ thing }) => (thing.name === undefined ? [] : [[valueKey(thing), thing.name] as const])));
  const changed = changedBy({ tools, rules });
  /** What is said of a thing that no act changes, each by its adjective. */
  const traitsOf = (thing: Value): Trait[] =>
    [...copy.facts.values()].flatMap((of) => {
      const fact = of.get(valueKey(thing));
      const quality = fact?.so === "yes" && fact.of.length === 1 && !changed.has(fact.says.key) ? fact.says.claim.predicate[0] : undefined;
      const word = quality?.kind === "thing" && quality.root !== nounOf(thing) ? leaf(ROLE.adjective, quality.root, ENDING.concrete, tables) : undefined;
      return word === undefined ? [] : [{ word, english: leafLabel(word), says: fact!.says }];
    });
  const wordsOf = (root: string, traits: readonly Trait[]): Words => (front) => {
    const noun = leaf(front, root, ENDING.concrete, tables);
    invariant(noun, () => `the noun ${root} has no word under ${front}`);
    return traits.length ? `[${[noun, ...traits.map((t) => t.word)].join(" | ")}]` : noun;
  };
  const kind: Names["kind"] = (thing) => {
    if (doers.has(valueKey(thing))) return (front) => frontLeaf(front, LISTENER);
    const name = names.get(valueKey(thing));
    if (name === undefined) return wordsOf(nounOf(thing), []);
    return (front) => {
      const word = nameLeaf(front, name, tables);
      invariant(word, () => `${name} is no name word`);
      return word;
    };
  };
  const isNew = new Set(made.map(({ thing }) => valueKey(thing)));
  /** What an application calls a thing is better English than the word of its root. */
  const the = (thing: Value, traits: readonly Trait[]): string => {
    const label = thing.label ?? there.find((k) => k.noun?.kind === "thing" && k.noun.root === nouns.get(valueKey(thing))?.root)?.thing.label;
    const own = /^(?:an?|some|the) (.+)$/.exec(label ?? "")?.[1];
    return [isNew.has(valueKey(thing)) ? "a new" : "the", ...(own && !traits.length ? [own] : [...traits.map((t) => t.english), englishFor(nounOf(thing))])].join(" ");
  };
  const out: Names = {
    kind,
    word: (thing) => englishFor(nounOf(thing)),
    english: (thing) => {
      const called = out.of(thing);
      const name = names.get(valueKey(thing));
      // A new thing is told from the old ones by being new.
      if (isNew.has(valueKey(thing))) return the(thing, []);
      return "english" in called ? called.english : `${name === undefined ? the(thing, []) : capitalized(name)} (${valueKey(thing)})`;
    },
    of: (thing) => {
      const own = valueKey(thing);
      const name = names.get(own);
      if (doers.has(own)) return { words: kind(thing), english: name === undefined ? "you" : capitalized(name) };
      /** A thing with a name may have no noun; then what is said of it tells whether it is one. */
      const isOne = (v: Value, noun: Term & { kind: "thing" }): boolean => {
        const said = nouns.has(valueKey(v)) ? undefined : wordingOf(tables).kind(noun);
        return said ? truthOf(copy, said, [v]) === "yes" : nouns.get(valueKey(v))?.root === noun.root;
      };
      const isLike = (v: Value): boolean => valueKey(v) !== own && (name === undefined ? isOne(v, termOf(thing)) : v.name === name);
      const like = things.map((k) => k.thing).filter(isLike);
      /** The others that may be all of this too: what can't be told of one doesn't rule it out. */
      const fitting = (some: readonly Trait[]): Value[] => like.filter((v) => some.every(({ says }) => truthOf(copy, says, [v]) !== "no"));
      if (!like.length || name !== undefined) return like.length ? { others: like } : { words: kind(thing), english: name === undefined ? the(thing, []) : capitalized(name) };
      const traits = traitsOf(thing).filter((t) => fitting([t]).length < like.length);
      const some = traits.reduce<Trait[][]>((all, t) => [...all, ...all.map((had) => [...had, t])], [[]]).sort((a, b) => a.length - b.length);
      const found = some.find((s) => !fitting(s).length);
      return found ? { words: wordsOf(nounOf(thing), found), english: the(thing, found) } : { others: fitting(traits) };
    },
  };
  return out;
}

/** Each role of a step's call but the doer's, with its thing: a role with only a noun has the tag that the call leaves out. */
function rolesOf({ call, step: { things } }: Ground): { role: ActionRole; thing: Value }[] {
  const named = new Set(call.roles.map((r) => r.tag));
  const spare = (Object.keys(things) as ActionTag[]).filter((tag) => !named.has(tag));
  return call.roles.flatMap((role) => {
    const tag = role.tag ?? spare.shift();
    const thing = tag && things[tag];
    invariant(thing, () => `${call.entry.label} has a role that nothing stands for`);
    return tag === VOWEL.open ? [] : [{ role, thing }];
  });
}

const takesWord = ({ tool }: Ground, role: ActionRole): boolean => Object.values(tool.binding.params).some((p) => p.word && p.from === slotOf(role));

/** The values that a step gives its tool, by where they sit in the call. */
const slotsOf = (step: Ground, names: Names): Slots =>
  Object.fromEntries(rolesOf(step).map(({ role, thing }) => [slotOf(role), takesWord(step, role) ? { type: "string", value: names.word(thing) } : thing] satisfies [Slot, Value]));

/** The gloss of a step's clause, its things called by `wordsOf`. */
function clauseOf(step: Ground, names: Names, wordsOf: (thing: Value) => Words, tables: ClassifyTables): string {
  const { reading } = step.call;
  const { verb } = reading.claim;
  invariant(verb?.kind === "thing", () => `${step.call.entry.label} has no verb`);
  const said = new Map(rolesOf(step).map(({ role, thing }): [Slot, string] => {
    const front = "role" in role.place ? role.place.role : HOSTED;
    return [slotOf(role), takesWord(step, role) ? span(front as Pos, names.word(thing)) : wordsOf(thing)(front)];
  }));
  const act = leaf(ROLE.verb, verb.root, verb.values!["ending"] as Ending, tables);
  const place = said.get("place");
  const at = (role: typeof ROLE.object | typeof ROLE.extraNoun): string | undefined => said.get(slotAt(role));
  const parts = [at(ROLE.object), act, at(ROLE.extraNoun), ...(place === undefined ? [] : [`[${hookOf(reading, tables)} | ${place}]`])];
  return parts.filter((p) => p !== undefined).join(BETWEEN);
}

const BETWEEN = " | ";

/** The hook before the place of an act (*toward* in *goes to a room*), as its gloss. */
function hookOf(reading: Reading, tables: ClassifyTables): string {
  const line = realize(project([reading], tables)[0]!, tables);
  const gloss = "gloss" in line ? line.gloss : undefined;
  const [, hook] = new RegExp(`\\[([^[\\]| ]+) \\| \\[*${frontLeaf(HOSTED, "")}`).exec(gloss ?? "") ?? [];
  invariant(hook, () => `the place in ${gloss} has no hook`);
  return hook;
}

const COMMAND = frontLeaf(ROLE.act, "command");
const JOINS = { order: frontLeaf(ROLE.joiner, "and-then"), anyOrder: frontLeaf(ROLE.joiner, "and.open"), backup: frontLeaf(ROLE.joiner, "or-else"), thenNot: frontLeaf(ROLE.joiner, "and-then-not") } as const;

/** The gloss of a plan: what comes after all before it is a sentence of its own. */
function glossOf(ordered: Ordered, clause: (step: Ground) => string): string {
  const inner = (one: Ordered): string => (one.kind === "step" ? clause(one.step) : one.members.map((m) => (m.kind === "step" ? inner(m) : `[${inner(m)}]`)).join([BETWEEN, JOINS[one.kind], BETWEEN].join("")));
  const rows = ordered.kind === "order" ? ordered.members : [ordered];
  return rows.map((row, i) => [COMMAND, ...(i ? [JOINS.order] : []), row.kind === "step" ? inner(row) : `[${inner(row)}]`].join(BETWEEN)).join(" . ");
}

/** The order that a plan's text has, by the numbers of its steps, in the form that {@link shapeOf} gives an {@link Ordered}. */
function shapeRead(sentences: readonly PlanSentence[]): string {
  let n = 0;
  const shape = (tree: PlanTree): string => (tree.kind === "step" ? String(n++) : tree.kind === "join" ? `${tree.run}(${tree.members.map(shape).join(" ")})` : tree.kind);
  const rows = sentences.map((s, i) => `${i && !s.after ? "loose " : ""}${s.tree ? shape(s.tree) : "asks"}`);
  return rows.length > 1 ? `order(${rows.join(" ")})` : rows[0]!;
}
function shapeOf(ordered: Ordered): string {
  let n = 0;
  const shape = (one: Ordered): string => (one.kind === "step" ? String(n++) : `${one.kind === "order" ? "sequence" : one.kind}(${one.members.map(shape).join(" ")})`);
  return ordered.kind === "order" ? `order(${ordered.members.map(shape).join(" ")})` : shape(ordered);
}

/** Why a step of the rehearsal is not the call that the planner meant, if it isn't. A thing that is found only once an earlier step is done can't be looked up yet. */
function wrongIn({ step, at, row: { ahead } }: WrittenStep, names: Names): string | undefined {
  if ((at === "not") !== (ahead.kind === "keeps")) return at === "not" ? "it would be taken, and it is a step not to take" : "it would not be taken";
  if (ahead.kind === "keeps") return undefined;
  if (ahead.kind === "later") return undefined;
  if (ahead.kind !== "call") return "why" in ahead ? [ahead.why].flat().join("; ") : "nothing is found for it now";
  const { tool } = step;
  const slots = slotsOf(step, names);
  const meant = Object.fromEntries(Object.entries(tool.binding.params).flatMap(([param, { from, as }]) => (slots[from] ? [[param, written(slots[from], as, tool.application)]] : [])));
  const [is, was] = [[ahead.application, ahead.name, ahead.args], [tool.application, tool.name, meant]].map((c) => JSON.stringify(c, (_, v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v)));
  return is === was ? undefined : `it comes to ${is}, and ${was} was meant`;
}

/** The gate's word on the steps of a search, as {@link SearchAsking.banned} asks for it: the rules that ban a step. */
export function bansIn(asking: Pick<WriteAsking, "copy" | "rules" | "tools" | "things" | "made" | "asking" | "session">): (step: Ground) => Promise<string | undefined> {
  const { tables } = asking.asking;
  const { session } = asking;
  const names = namesFor(asking);
  const known = new Map<string, string | undefined>();
  return async (step) => {
    if (known.has(step.id)) return known.get(step.id);
    const spelled = spellGloss([COMMAND, clauseOf(step, names, names.kind, tables)].join(BETWEEN), tables);
    invariant("text" in spelled, () => `the step ${step.id} does not spell`);
    const ruling: Ruling = await session.host.rulingOn(step.tool, readText(spelled.text, tables)[0]!.claim, slotsOf(step, names), session);
    known.set(step.id, ruling.kind === "banned" ? ruling.rules.join(" ") : undefined);
    return known.get(step.id);
  };
}

/** A way to the goal, given in an order that works with the methods it follows, as a plan that was read back and rehearsed. Nothing that acts is called. */
export async function writePlan(plan: readonly Ground[], asking: WriteAsking, followed: readonly Followed[] = []): Promise<WrittenPlan> {
  const { session, when, asking: { tables } } = asking;
  const ordered = await orderOf(plan, asking, followed);
  const placed = stepsOf(ordered);
  const all = placed.map(({ step }) => step);
  const names = namesFor(asking, all);
  for (const { thing } of all.flatMap((step) => rolesOf(step).filter(({ role }) => !takesWord(step, role)))) {
    const called = names.of(thing);
    if ("others" in called) return { kind: "alike", thing, others: called.others };
  }
  const words = (thing: Value): Words => {
    const called = names.of(thing);
    invariant("words" in called, "each thing of the plan has words of its own");
    return called.words;
  };
  const gloss = glossOf(ordered, (step) => clauseOf(step, names, words, tables));
  const spelled = spellGloss(gloss, tables);
  if (!("text" in spelled)) return { kind: "misread", why: `${gloss} does not spell: ${spelled.why}` };
  const { text } = spelled;
  const read = readPlanText(text, tables);
  if (!("sentences" in read)) return { kind: "misread", why: "why" in read ? read.why : read.refusals.map(refusalText).join("; ") };
  const { sentences } = read;
  if (shapeRead(sentences) !== shapeOf(ordered)) return { kind: "misread", why: `the steps read back as ${shapeRead(sentences)}, not as ${shapeOf(ordered)}` };
  const rehearsal = await rehearse(sentences, session, when);
  const steps = placed.map(({ step, at }, i): WrittenStep => ({ step, at, row: rehearsal.steps[i]! }));
  for (const one of steps) {
    const why = wrongIn(one, names);
    if (why !== undefined) return { kind: "misread", step: one.step, why };
  }
  const placeOf = new Map(steps.map(({ at }, i) => [at, i]));
  return { kind: "written", text, sentences, ordered, steps, followed: followed.map(({ track, at }) => ({ track, at: at.map((i) => placeOf.get(i)!) })), rehearsal };
}
