/**
 * A way to the goal as a plan in Ageben (docs/meta/plan-planner.md#written): its steps in the order they need, each
 * thing by words that fit nothing else, then read back by the plan reader and rehearsed. A plan whose step comes back as
 * another call, or under another condition, is not given. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { span } from "../agent/permissions/act.js";
import { HOSTED, frontLeaf, leafLabel, type LeafFront } from "../forms/leaf-front.js";
import { isValue, type Entity } from "../generic-ui/described.js";
import type { Ruling } from "../generic-ui/foresee.js";
import type { Slots, UiHost } from "../generic-ui/host.js";
import { slotAt, slotOf, type Slot } from "../generic-ui/manifest.js";
import type { Site } from "../generic-ui/sites.js";
import { show, valueKey, written, type Value } from "../generic-ui/values.js";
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
import { isAbout, withOne, wrongSet, type Each } from "./each.js";
import { answeredSites, rehearse, type Rehearsal, type StepRow } from "./rehearse.js";
import { takesWord, type Ground, type Wanted } from "./relevance.js";
import type { SearchAsking } from "./search.js";
import { glossOfSaid, saidIn, wordingOf, type Saying } from "./sayings.js";
import type { Finds } from "./tells.js";
import { clausesOf, truthOf } from "./trial-copy.js";
import type { PlanTree } from "./tree.js";
import { answerIn, isAnswer, type Asked, type Part } from "./unknowns.js";

/** What writing a plan asks of the search it came from, and of whoever calls. */
export type WriteAsking = Pick<SearchAsking, "copy" | "goal" | "rules" | "asking" | "tools"> & {
  /** Every thing there is, with its noun, or for whoever acts, the word *you*: what one of them is called must fit no other. */
  things: readonly Known[];
  /** Things that a tool could make, each with its noun: a name has to tell a thing from one of these only where the plan makes it. */
  made?: readonly Known[];
  /** The set that the goal is about every one of. */
  each?: Each;
  /** Which queries can find a thing; without it, a thing that no adjective tells from another has no words. */
  finds?: Finds;
  session: Session<Entity> & { host: UiHost };
  /** When the rehearsal starts, and the person's time zone. */
  when: { now: number; zone: string };
};

/** One step of a plan as it was written, a backup or a step not to take too, with its row of the rehearsal. */
export type WrittenStep = Placed & { row: StepRow };

/** The question that comes before a plan's steps: to the person, or, with `finds`, one that a query answers with that thing. */
export type AskedFirst = Asked & { finds?: Value };
/** A plan to write: its steps, and the question before them. */
type Rows = { ordered: Ordered; asked?: AskedFirst };

export type WrittenPlan =
  /** `followed`: the methods that the plan follows, each with the places of its steps among `steps`. */
  | ({ kind: "written"; text: string; sentences: PlanSentence[]; steps: WrittenStep[]; followed: Followed[]; rehearsal: Rehearsal } & Rows)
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
export type Names = { of: (thing: Value) => { words: Words; english: string } | { others: Value[] }; kind: (thing: Value) => Words; word: (thing: Value) => string; english: (thing: Value) => string; isDoer: (thing: Value) => boolean; isAnswer: (thing: Value) => boolean };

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
/** The tag of the thing that the person names, as the question gives it and as a later step recalls it. */
const ANSWER = { given: "tag.E", recalled: "←tag.E" } as const;
/** What the person names, in English. */
export const NAMED = "the one you name";
const capitalized = (name: string): string => `${name.charAt(0).toUpperCase()}${name.slice(1)}`;

/** `plan`: the steps that the names are for. */
export function namesFor({ copy, rules, tools, things: there, made = [], each, asking: { tables } }: Pick<WriteAsking, "copy" | "rules" | "tools" | "things" | "made" | "asking" | "each">, plan: readonly Ground[] = []): Names {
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
  /** A text such as a path, which is said as it is written. */
  const textOf = (thing: Value): string | undefined => (thing.type === "string" && !doers.has(valueKey(thing)) && !names.has(valueKey(thing)) ? thing.value : undefined);
  const isEach = (thing: Value): boolean => !!each && valueKey(each.thing) === valueKey(thing);
  const kind: Names["kind"] = (thing) => {
    if (isEach(thing)) return each!.words;
    if (doers.has(valueKey(thing))) return (front) => frontLeaf(front, LISTENER);
    const text = textOf(thing);
    if (text !== undefined) return (front) => span(front as Pos, text);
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
    isDoer: (thing) => doers.has(valueKey(thing)),
    isAnswer,
    english: (thing) => {
      const called = out.of(thing);
      const name = names.get(valueKey(thing));
      // A new thing is told from the old ones by being new.
      if (isNew.has(valueKey(thing))) return the(thing, []);
      return "english" in called ? called.english : `${name === undefined ? the(thing, []) : capitalized(name)} (${valueKey(thing)})`;
    },
    of: (thing) => {
      if (isAnswer(thing)) return { words: (front) => frontLeaf(front, ANSWER.recalled), english: NAMED };
      const own = valueKey(thing);
      if (isEach(thing)) return { words: kind(thing), english: each!.english };
      const text = textOf(thing);
      if (text !== undefined) return { words: kind(thing), english: text };
      const name = names.get(own);
      if (doers.has(own)) return { words: kind(thing), english: name === undefined ? "you" : capitalized(name) };
      /** A thing with a name may have no noun; then what is said of it tells whether it is one. */
      const isOne = (v: Value, noun: Term & { kind: "thing" }): boolean => {
        const said = nouns.has(valueKey(v)) ? undefined : wordingOf(tables).kind(noun);
        return said ? truthOf(copy, said, [v]) === "yes" : nouns.get(valueKey(v))?.root === noun.root;
      };
      const isLike = (v: Value): boolean => valueKey(v) !== own && (name === undefined ? isOne(v, termOf(thing)) : v.name === name);
      const like = things.map((k) => k.thing).filter((v) => textOf(v) === undefined && isLike(v));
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

/** The names for a plan whose first question finds a thing: each step points back to the answer. */
const withFound = (names: Names, found: Value): Names => {
  const isFound = (v: Value): boolean => isAnswer(v) || valueKey(v) === valueKey(found);
  return { ...names, isAnswer: isFound, of: (thing) => (isFound(thing) ? { words: (front) => frontLeaf(front, ANSWER.recalled), english: names.english(thing) } : names.of(thing)) };
};

/**
 * The question that finds a thing which no adjective tells from another, such as *what does the guard hold?*. The thing
 * alone fits it, as things are before the first step, when it is asked; the steps then have the thing itself, so what
 * they change of it is no matter.
 */
async function questionFor(thing: Value, names: Names, { copy, finds }: Pick<WriteAsking, "copy" | "finds">): Promise<AskedFirst | undefined> {
  if (!finds || thing.type !== "handle") return undefined;
  const own = valueKey(thing);
  for (const fact of [...copy.facts.values()].flatMap((of) => [...of.values()])) {
    const at = fact.of.findIndex((v) => valueKey(v) === own);
    const others = fact.of.filter((_, i) => i !== at);
    if (fact.so !== "yes" || at < 0 || !others.length || !others.every((v) => valueKey(v) !== own && "words" in names.of(v))) continue;
    const mayFit = (v: Value): boolean => valueKey(v) !== own && truthOf(copy, fact.says, fact.of.map((o, i) => (i === at ? v : o))) !== "no";
    if ([...copy.things.values()].some(mayFit)) continue;
    const asks: Wanted = { says: fact.says, of: fact.of, so: true };
    if (await finds(asks, at)) return { asks, at, answer: answerIn(thing.application), could: [thing], finds: thing };
  }
  return undefined;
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

/** The values that a step gives its tool, by where they sit in the call. */
const slotsOf = (step: Ground, names: Names): Slots =>
  Object.fromEntries(rolesOf(step).map(({ role, thing }) => [slotOf(role), takesWord(step.tool, role) ? { type: "string", value: names.word(thing) } : thing] satisfies [Slot, Value]));

/** The gloss of a step's clause, its things called by `wordsOf`. */
function clauseOf(step: Ground, names: Names, wordsOf: (thing: Value) => Words, tables: ClassifyTables): string {
  const { reading } = step.call;
  const { verb } = reading.claim;
  invariant(verb?.kind === "thing", () => `${step.call.entry.label} has no verb`);
  const said = new Map(rolesOf(step).map(({ role, thing }): [Slot, string] => {
    const front = "role" in role.place ? role.place.role : HOSTED;
    return [slotOf(role), takesWord(step.tool, role) ? span(front as Pos, names.word(thing)) : wordsOf(thing)(front)];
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

const QUESTION = frontLeaf(ROLE.act, "question");
const IF = `[${frontLeaf(ROLE.stance, "if")} | ${frontLeaf(HOSTED, "that-clause")}]`;

/** What is said of some things as gloss; the blank stands where the answer to a question goes. */
function saidGloss(wanted: Wanted, wordsOf: (thing: Value) => Words, tables: ClassifyTables): string {
  const gloss = glossOfSaid(wanted, tables, (thing, front) => (isAnswer(thing) ? `[${frontLeaf(front, "wh")} | ${frontLeaf(front, ANSWER.given)}]` : wordsOf(thing)(front)));
  invariant(gloss, () => `no gloss says ${wanted.says.key}`);
  return gloss;
}

/** What a question asks, with the answer where the person's word goes. */
const askedOf = ({ asks, at, answer }: Asked): Wanted => ({ ...asks, of: asks.of.map((v, i) => (i === at ? answer : v)) });

/** The gloss of a plan: what comes after all before it is a sentence of its own, and a condition is said of one step. */
function glossOf({ ordered, asked }: Rows, clause: (step: Ground) => string, said: (wanted: Wanted) => string): string {
  const under = (given: readonly Wanted[]): string[] => (given.length ? [IF, given.length > 1 ? `[${given.map(said).join([BETWEEN, JOINS.anyOrder, BETWEEN].join(""))}]` : said(given[0]!)] : []);
  // Clauses are joined from the left, so only the first member can be a joining without a scope around it.
  const inner = (one: Ordered): string =>
    one.kind === "step" ? [clause(one.step), ...under(one.if ?? [])].join(BETWEEN) : one.members.map((m, i) => (m.kind === "step" ? inner(m) : `${i ? "SCOPE" : ""}[${inner(m)}]`)).join([BETWEEN, JOINS[one.kind], BETWEEN].join(""));
  const rows = ordered.kind === "order" ? ordered.members : [ordered];
  return [
    ...(asked ? [[QUESTION, said(askedOf(asked))].join(BETWEEN)] : []),
    ...rows.map((row, i) => [COMMAND, ...(i ? [JOINS.order] : []), row.kind === "step" ? inner(row) : `[${inner(row)}]`].join(BETWEEN)),
  ].join(" . ");
}

/** The parts of a plan that deals with what isn't known, as rows: each step of a way asks its conditions anew. */
function rowsOf(parts: readonly Part[]): Rows {
  let n = 0;
  const inOrder = (members: readonly Ordered[]): Ordered => (members.length === 1 ? members[0]! : { kind: "order", members });
  const all = (steps: readonly Ground[], given: readonly Wanted[] = []): Ordered[] => steps.map((step): Ordered => ({ kind: "step", step, at: n++, ...(given.length ? { if: given } : {}) }));
  const members = parts.flatMap((part): Ordered[] => {
    if (part.kind === "asks") return [];
    const { if: given, tried, steps } = part;
    // The steps that are tried come first in the text, so they are counted first.
    const trial = tried ? [inOrder(all(tried.steps))] : [];
    const backup = tried ? [inOrder(tried.backup.map((step, i): Ordered => (n++, { kind: "step", step, at: "backup", ...(i ? { more: true } : {}) })))] : [];
    return [...(tried ? [{ kind: "backup", members: [...trial, ...backup] } as const] : []), ...all(steps, given)];
  });
  const asked = parts.find((p) => p.kind === "asks");
  return { ordered: inOrder(members), ...(asked ? { asked } : {}) };
}

/** The order that a plan's text has, by the numbers of its steps, in the form that {@link shapeOf} gives {@link Rows}. What a condition says is held to the plan by itself. */
function shapeRead(sentences: readonly PlanSentence[]): string {
  let n = 0;
  const shape = (tree: PlanTree): string => {
    if (tree.kind === "step") return String(n++);
    if (tree.kind === "condition") return `${tree.sense} ${shape(tree.yes)}`;
    if (tree.kind === "each") return `each ${shape(tree.body)}`;
    return `${tree.run}(${tree.members.map(shape).join(" ")})`;
  };
  const [first, ...more] = sentences;
  const steps = first?.asks ? more : sentences;
  const rows = steps.map((s, i) => `${i && !s.after ? "loose " : ""}${s.tree ? shape(s.tree) : "asks"}`);
  return `${first?.asks ? "asks " : ""}${rows.length === 1 ? rows[0]! : `order(${rows.join(" ")})`}`;
}
function shapeOf({ ordered, asked }: Rows, each: Each | undefined): string {
  let n = 0;
  const shape = (one: Ordered): string => (one.kind === "step" ? `${"if ".repeat(one.if?.length ?? 0)}${each && isAbout(one.step, each.thing) ? "each " : ""}${n++}` : `${one.kind === "order" ? "sequence" : one.kind}(${one.members.map(shape).join(" ")})`);
  return `${asked ? "asks " : ""}${ordered.kind === "order" ? `order(${ordered.members.map(shape).join(" ")})` : shape(ordered)}`;
}

/** Why a condition or a question says something else than the planner meant, if it does. A thing that no application finds yet can't be looked up. */
async function wrongSaid({ claim, ...reading }: Reading, { says, of, so }: Wanted, names: Names, session: WriteAsking["session"]): Promise<string | undefined> {
  const [said, ...more] = saidIn(claim, says.frames) ?? [];
  if (!said || more.length || said.so !== so || said.says.key !== says.key) return `it says ${said ? `${said.so ? "" : "not "}${said.says.key}` : "nothing that can be told apart"}, and ${so ? "" : "not "}${says.key} was meant`;
  for (const [i, term] of said.of.entries()) {
    const thing = of[i]!;
    if (isAnswer(thing) !== (term.kind === "blank")) return `its blank is not where the answer goes`;
    if (term.kind === "blank" || names.isDoer(thing)) {
      if (names.isDoer(thing) !== (term.kind === "listener")) return `it is not about ${names.english(thing)}`;
      continue;
    }
    const to = await session.host.refer!(term, { reading: { claim, ...reading }, session, side: "target" });
    const found = to.kind === "one" ? [to.entity] : to.kind === "several" ? to.entities : [];
    if (found.length && !(found.length === 1 && isValue(found[0]!) && valueKey(found[0]) === valueKey(thing))) return `${names.english(thing)} was meant, and it may be about ${found.map((v) => (isValue(v) ? `${show(v)} (${valueKey(v)})` : v.type)).join(", ")}`;
  }
  return undefined;
}

/** Why a step of the rehearsal is not the call that the planner meant, if it isn't. A thing that is found only once an earlier step is done can't be looked up yet. */
function wrongIn({ step, at, row: { ahead } }: WrittenStep, names: Names, answered: ReadonlySet<Site>): string | undefined {
  const uses = rolesOf(step).flatMap(({ role, thing }) => (names.isAnswer(thing) && !takesWord(step.tool, role) ? ["role" in role.place ? role.place.role : "place"] : []));
  if (uses.length !== answered.size || uses.some((site) => !answered.has(site as Site))) return "it does not use the answer where it was meant to";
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
export function bansIn(asking: Pick<WriteAsking, "copy" | "rules" | "tools" | "things" | "made" | "asking" | "session" | "each">): (step: Ground) => Promise<string | undefined> {
  const { tables } = asking.asking;
  const { session } = asking;
  const names = namesFor(asking);
  const known = new Map<string, string | undefined>();
  return async (step) => {
    if (known.has(step.id)) return known.get(step.id);
    const spelled = spellGloss([COMMAND, clauseOf(step, names, names.kind, tables)].join(BETWEEN), tables);
    invariant("text" in spelled, () => `the step ${step.id} does not spell: ${clauseOf(step, names, names.kind, tables)}: ${"why" in spelled ? spelled.why : ""}`);
    const ruling: Ruling = await session.host.rulingOn(step.tool, readText(spelled.text, tables)[0]!.claim, slotsOf(step, names), session);
    known.set(step.id, ruling.kind === "banned" ? ruling.rules.join(" ") : undefined);
    return known.get(step.id);
  };
}

/** A way to the goal, given in an order that works with the methods it follows, as a plan that was read back and rehearsed. Nothing that acts is called. */
export const writePlan = async (plan: readonly Ground[], asking: WriteAsking, followed: readonly Followed[] = []): Promise<WrittenPlan> => asWritten({ ordered: await orderOf(plan, asking, followed) }, asking, followed);

/**
 * A plan that deals with what isn't known, as {@link writePlan} gives one. Its steps stay in the order that every world was
 * played in, since no single copy says which other orders reach the goal.
 */
export const writeForked = (parts: readonly Part[], asking: WriteAsking): Promise<WrittenPlan> => asWritten(rowsOf(parts), asking, []);

/** Why a step for a set is not what the planner meant, if it isn't: its words say the set, and what they come to now is one call for each member. */
function wrongFor(each: Each, applications: ReadonlySet<string>, tables: ClassifyTables) {
  return (one: WrittenStep, rows: readonly StepRow[], names: Names, reading: Reading): string | undefined => {
    const why = wrongSet(reading, each, { applications, tables });
    if (why !== undefined) return why;
    const members = "members" in each.now ? each.now.members : [];
    if (!members.length) return undefined;
    if (rows.length !== members.length) return `it comes to ${rows.length} calls, and there are ${members.length} of them`;
    return members.map((v, i) => wrongIn({ ...one, step: withOne(one.step, each, v), row: rows[i]! }, names, new Set())).find((w) => w !== undefined);
  };
}

/** Every thing that a plan's text calls by words: in a step, but where the tool takes the word of its kind, and in a condition or a question. */
const thingsOf = ({ ordered, asked }: Rows): Value[] => {
  const placed = stepsOf(ordered);
  const said = [...(asked ? [askedOf(asked)] : []), ...placed.flatMap((p) => p.if ?? [])];
  return [...placed.flatMap(({ step }) => rolesOf(step).flatMap(({ role, thing }) => (takesWord(step.tool, role) ? [] : [thing]))), ...said.flatMap((w) => w.of)];
};

/** Whether the host finds this and other things by the words for it: one that nothing else speaks of is not among the things that a name is held to. */
async function isOneOfSeveral(thing: Value, names: Names, { session, asking: { tables } }: WriteAsking): Promise<boolean> {
  const called = names.of(thing);
  if (!("words" in called) || names.isAnswer(thing) || names.isDoer(thing)) return false;
  const spelled = spellGloss([called.words(ROLE.subject), "v-exist"].join(BETWEEN), tables);
  invariant("text" in spelled, () => `the words for ${valueKey(thing)} do not spell`);
  const reading = readText(spelled.text, tables)[0]!;
  const to = await session.host.refer!(reading.claim.roles.subject!, { reading, session, side: "target" });
  return to.kind === "several" && to.entities.some((v) => isValue(v) && valueKey(v) === valueKey(thing));
}

/** The plan as {@link tried} writes it, or, where its steps don't come back since the words for a thing fit another too, with a question that finds the thing. */
async function asWritten(rows: Rows, asking: WriteAsking, followed: readonly Followed[]): Promise<WrittenPlan> {
  const out = await tried(rows, asking, followed);
  if (out.kind !== "misread" || !out.step || rows.asked) return out;
  const names = namesFor(asking, stepsOf(rows.ordered).map(({ step }) => step));
  for (const thing of new Map(thingsOf(rows).map((v) => [valueKey(v), v])).values()) {
    const asked = (await isOneOfSeveral(thing, names, asking)) ? await questionFor(thing, names, asking) : undefined;
    const again = asked && (await tried({ ...rows, asked }, asking, followed));
    if (again?.kind === "written") return again;
  }
  return out;
}

async function tried(rows: Rows, asking: WriteAsking, followed: readonly Followed[]): Promise<WrittenPlan> {
  const { session, when, each, asking: { tables } } = asking;
  const wrongInSet = each && wrongFor(each, new Set(asking.tools.map((t) => t.application)), tables);
  const { ordered } = rows;
  let { asked } = rows;
  const placed = stepsOf(ordered);
  const all = placed.map(({ step }) => step);
  let names = namesFor(asking, all);
  if (asked?.finds) names = withFound(names, asked.finds);
  for (const thing of thingsOf(rows)) {
    const called = names.of(thing);
    if (!("others" in called)) continue;
    // A plan has one question.
    const found = asked ? undefined : await questionFor(thing, names, asking);
    if (!found) return { kind: "alike", thing, others: called.others };
    asked = found;
    names = withFound(names, thing);
  }
  const words = (thing: Value): Words => {
    const called = names.of(thing);
    invariant("words" in called, "each thing of the plan has words of its own");
    return called.words;
  };
  const whole: Rows = { ordered, ...(asked ? { asked } : {}) };
  const gloss = glossOf(whole, (step) => clauseOf(step, names, words, tables), (wanted) => saidGloss(wanted, words, tables));
  const spelled = spellGloss(gloss, tables);
  if (!("text" in spelled)) return { kind: "misread", why: `${gloss} does not spell: ${spelled.why}` };
  const { text } = spelled;
  const read = readPlanText(text, tables);
  if (!("sentences" in read)) return { kind: "misread", why: "why" in read ? read.why : read.refusals.map(refusalText).join("; ") };
  const { sentences } = read;
  if (shapeRead(sentences) !== shapeOf(whole, each)) return { kind: "misread", why: `the steps read back as ${shapeRead(sentences)}, not as ${shapeOf(whole, each)}` };
  const asks = asked && (await wrongSaid(sentences[0]!.reading, askedOf(asked), names, session));
  if (asks !== undefined) return { kind: "misread", why: asks };
  const rehearsal = await rehearse(sentences, session, when);
  // A step for a set has a row for each member that is there now, or one for all when nobody can say.
  const rowsAt = placed.map((_, i) => rehearsal.steps.filter(({ number }) => number === i + 1));
  const steps = placed.map((one, i): WrittenStep => ({ ...one, row: rowsAt[i]![0]! }));
  const readSteps = sentences.flatMap((sentence) => sentence.steps.map((step) => ({ step, sentence })));
  for (const [i, one] of steps.entries()) {
    const { step, sentence } = readSteps[i]!;
    const conditions = await Promise.all((one.if ?? []).map((wanted, j) => wrongSaid(step.conditions[j]!, wanted, names, session)));
    const why = wrongInSet && isAbout(one.step, each.thing) ? wrongInSet(one, rowsAt[i]!, names, step.reading) : wrongIn(one, names, new Set(answeredSites(step.reading, sentence).keys())) ?? conditions.find((c) => c !== undefined);
    if (why !== undefined) return { kind: "misread", step: one.step, why };
  }
  const placeOf = new Map(steps.map(({ at }, i) => [at, i]));
  return { kind: "written", text, sentences, ...whole, steps, followed: followed.map(({ track, at }) => ({ track, at: at.map((i) => placeOf.get(i)!) })), rehearsal };
}
