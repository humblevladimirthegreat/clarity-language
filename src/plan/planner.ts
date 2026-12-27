/**
 * From a goal in Ageben to a plan in Ageben (docs/meta/plan-planner.md#command): the facts as they are now, the ways to
 * the goal, and one of them written out, with why each of its steps is there. No tool that acts is called.
 * Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { frontLeaf } from "../forms/leaf-front.js";
import { isValue, sentenceWords, type Entity } from "../generic-ui/described.js";
import type { UiHost } from "../generic-ui/host.js";
import type { UiFunction } from "../generic-ui/manifest.js";
import type { Names } from "../generic-ui/narrow.js";
import { soughtBy } from "../generic-ui/terms.js";
import { show, valueKey, type Value } from "../generic-ui/values.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { ActionEntry } from "../interpret/actions.js";
import type { Referent, ReferCtx, Session } from "../interpret/host.js";
import type { Log } from "../interpret/log.js";
import { readText } from "../interpret/read.js";
import type { Reading, Term } from "../interpret/types.js";
import { spellGloss } from "../knowledge/spell.js";
import type { ClassifyTables } from "../parse/classify.js";
import { unlessRejected } from "../parse/try-parse.js";
import { firstCopy, isPlain, type Known } from "./first-copy.js";
import type { Followed } from "./follow.js";
import { needsOf, played } from "./look-ahead.js";
import type { Methods } from "./methods.js";
import { isMet, madeBy, type Track, type Wanted } from "./relevance.js";
import { MOST_CALLS, search, type Searched, type SearchAsking } from "./search.js";
import { kindOf, saidIn, wordingOf, type Saying } from "./sayings.js";
import { tellingOf, type Telling } from "./telling.js";
import { clausesOf, revise, saidFrames, tagIn, type Fact, type Rules, type TrialCopy } from "./trial-copy.js";
import { bansIn, changedBy, namesFor, writePlan, type WriteAsking, type WrittenPlan, type WrittenStep } from "./write-plan.js";

/** What is said of the things of one application; `closed`: all there is to say, as it is now. */
export type Store = { log: Log; application: string; closed?: boolean };

export type PlannerAsking = {
  /** One plain statement in Ageben, which is to be so. */
  goal: string;
  session: Session<Entity> & { host: UiHost };
  /** The host's name word. */
  agent: string;
  functions: readonly UiFunction[];
  rules: Rules;
  /** The stored methods, made ready for `functions`. */
  methods?: Methods;
  store?: Store;
  /** The most calls that a plan may take. */
  limit?: number;
  /** Which of the ways that are level to write out, from 1; without it, the first that can be. */
  way?: number;
  /** When the plan would start, and the person's time zone. */
  when: WriteAsking["when"];
};

/** Why a step is there: without it, a later step's need would not hold, by its place in the text, or something of the goal; or only because a method has it. */
export type Reason = { step: number; need: ActionEntry } | { goal: Wanted } | { method: Track };

type Written = Extract<WrittenPlan, { kind: "written" }>;
/** One of the ways written out. `number` is its place among them, from 1; `reasons` has those of each step, as the text has them: none for a backup or a step not to take. */
export type Way = { number: number; plan: Written; reasons: Reason[][] };
/** A way that no text can say, and why. */
export type Unwritten = { number: number; why: Exclude<WrittenPlan, Written> };

export type Planned =
  /** The goal is nothing that a plan can be made for: each reason. */
  | { kind: "refused"; why: string[] }
  | {
      kind: "searched";
      goal: readonly Wanted[];
      found: Searched;
      /** Unset when there is no way, or none that can be written, or nothing to do. */
      way?: Way;
      unwritten: Unwritten[];
      telling: Telling;
      /** The tools that act, all of them. */
      tools: readonly UiFunction[];
      limit: number;
    };

/** A plan for a goal, or what stands in the way. */
export async function makePlan({ goal: text, session, agent, functions, rules, methods, store, limit = MOST_CALLS, way: picked, when }: PlannerAsking): Promise<Planned> {
  const { tables, host } = session;
  const said = goalOf(text, tables);
  if ("why" in said) return { kind: "refused", why: [said.why] };
  const acting = await actingIn(session, agent);
  const names: Names = { applications: new Set(functions.map((f) => f.application)), tables };
  const unseen = store && ((term: Term): Value | undefined => standIn(term, store.application, names));
  const tools = functions.filter((f) => !f.query);

  /** What each term of the goal is, where an application finds it now. */
  const terms = new Map<Term, Value | undefined>();
  for (const term of said.of.flatMap((s) => s.of)) {
    const to = await acting.refer(term, { reading: said.reading, session, side: "target" });
    if (to.kind === "several") return { kind: "refused", why: [`«${wordsOf(term)}» may be any of these: ${to.entities.map((e) => (isValue(e) ? `${show(e)} (${valueKey(e)})` : e.type)).join(", ")}`] };
    terms.set(term, to.kind === "one" && isValue(to.entity) ? to.entity : undefined);
  }
  const first = await firstCopy({
    host: { look: host.look, refer: acting.refer },
    functions,
    session,
    rules,
    things: [...terms].flatMap(([noun, thing]) => (thing ? [{ thing, noun }] : [])),
    ...(store ? { log: store.log, closed: !!store.closed } : {}),
    ...(unseen ? { unseen } : {}),
  });

  const inLog = new Map(first.things.map((k) => [valueKey(k.thing), k.thing]));
  for (const [term, thing] of terms) if (!thing) terms.set(term, inLog.get(valueKey(unseen?.(term) ?? { type: "string", value: "" })));
  const made = toBeMade([...nounsNeeded(tools), ...[...terms].flatMap(([term, thing]) => (thing ? [] : [term]))], { tools, rules, tables });
  for (const [term, thing] of terms) if (!thing) terms.set(term, made.find((k) => kindOf(k.noun) === kindOf(plainOf(term)))?.thing);
  const lost = [...terms].flatMap(([term, thing]) => (thing ? [] : [`nothing here is known as «${wordsOf(term)}»`]));
  if (lost.length) return { kind: "refused", why: lost };

  const { copy, clashes } = revise(first.copy, made.flatMap((k) => k.facts), rules);
  invariant(!clashes.length, "a thing that isn't there yet clashes with nothing");
  const things = knownIn(copy, first.things, { acting: acting.all, agent, changed: changedBy({ tools, rules }), tables });
  const nouns = new Set([...things, ...made].flatMap(({ thing, noun }) => (noun?.kind === "thing" ? [valueKey(thing)] : [])));
  const goal = said.of.map(({ says, of, so }): Wanted => ({ says, so, of: of.map((term) => terms.get(term)!) }));
  const asking: WriteAsking & SearchAsking = { copy, goal, rules, tools, asking: { tables }, doer: acting.doer, hasWord: (v) => nouns.has(valueKey(v)), things, made, session, when, limit, ...(methods ? { methods } : {}) };
  const found = await search({ ...asking, banned: bansIn(asking) });
  const telling = tellingOf({ tools, rules, names: namesFor(asking), tables });
  const out = { kind: "searched", goal, found, telling, tools, limit } as const;

  const [ways, followed] = found.kind === "plans" ? [found.plans, found.followed] : [[], []];
  if (picked !== undefined && !ways[picked - 1]) return { kind: "refused", why: [ways.length ? `there is no way ${picked}: ${ways.length === 1 ? "there is only one" : `they are 1 to ${ways.length}`}` : `there is no way ${picked}, since there is no plan`] };
  const unwritten: Unwritten[] = [];
  if (ways[0]?.length)
    for (const number of picked === undefined ? ways.map((_, i) => i + 1) : [picked]) {
      const plan = await writePlan(ways[number - 1]!, asking, followed[number - 1]);
      if (plan.kind === "written") return { ...out, unwritten, way: { number, plan, reasons: await reasonsOf(plan, asking) } };
      unwritten.push({ number, why: plan });
    }
  return { ...out, unwritten };
}

const wordsOf = (term: Term): string => (term.kind === "thing" ? term.head.raw : term.kind);

/** What a goal says, each a saying of its own; or why it is no goal. */
function goalOf(text: string, tables: ClassifyTables): { reading: Reading; of: NonNullable<ReturnType<typeof saidIn>> } | { why: string } {
  // fallback: the goal is the person's own words, and the answer says what is wrong with them
  const readings = unlessRejected(() => readText(text, tables));
  if (!readings) return { why: `«${text}» is no Ageben` };
  const [reading] = readings;
  if (!reading) return { why: "the goal says nothing" };
  if (readings.length > 1) return { why: `the goal is one sentence, and this is ${readings.length}` };
  const strange = reading.frames.find((f) => f.key === "lexReading:unknown");
  if (strange) return { why: `«${strange.words.map((w) => w.raw).join(" ") || text}» has a word with no reading` };
  const of = isPlain(reading) ? saidIn(reading.claim, []) : undefined;
  return of ? { reading, of } : { why: `«${sentenceWords(reading)}» is no plain statement that something is so of some things, such as that somebody holds a thing or that a door is open` };
}

/** Who acts: in each application, what the host acts as there. *I*, *you* and the host's name all mean that, unless an application knows the person. */
async function actingIn({ host, tables, ...session }: Session<Entity> & { host: UiHost }, agent: string) {
  const listener = termFor("listener", tables);
  const self: Value = { type: "string", value: agent, name: agent };
  const refer = async (term: Term, ctx: ReferCtx<Entity>): Promise<Referent<Entity>> => {
    invariant(host.refer, "the generic host refers");
    return host.refer(term, ctx);
  };
  const to = await refer(listener.term, { reading: listener.reading, session: { host, tables, ...session }, side: "target" });
  const handles = (to.kind === "one" ? [to.entity] : to.kind === "several" ? to.entities : []).filter(isValue).filter((v) => v.type === "handle");
  const doer = (application: string): Value => handles.find((v) => v.application === application) ?? self;
  return {
    all: handles.length ? handles : [self],
    doer,
    refer: async (term: Term, ctx: ReferCtx<Entity>): Promise<Referent<Entity>> => {
      const found = await refer(term, ctx);
      const isActor = term.kind === "speaker" || term.kind === "listener" || (found.kind === "one" && isValue(found.entity) && valueKey(found.entity) === valueKey(self));
      return isActor && handles.length === 1 && !(found.kind === "one" && isValue(found.entity) && found.entity.type === "handle") ? { kind: "one", entity: handles[0]! } : found;
    },
  };
}

/** The word *you*, or a noun, as a term. */
function termFor(label: string, tables: ClassifyTables): { term: Term; reading: Reading } {
  const gloss = `${frontLeaf(ROLE.subject, label)} | v-exist`;
  const spelled = spellGloss(gloss, tables);
  invariant("text" in spelled, () => `${gloss} does not spell`);
  const reading = readText(spelled.text, tables)[0]!;
  return { reading, term: reading.claim.roles.subject! };
}

/** What stands for a thing that a store names and no application finds now, by the noun or the name it has there. */
function standIn(term: Term, application: string, names: Names): Value | undefined {
  const sought = soughtBy(term, names);
  if ("unread" in sought || sought.kind !== "look") return undefined;
  const { look } = sought;
  if ("name" in look) return { type: "handle", application, id: `unseen:${look.name}`, name: look.name };
  return look.noun === undefined || look.traits.length ? undefined : { type: "handle", application, id: `unseen:${look.noun}` };
}

/** A noun without what is said of it. */
const plainOf = (term: Term): Term => (term.kind === "thing" ? { ...term, details: [] } : term);

/** Each noun that a need of a tool names a thing by, such as *a magnifier* of *A holds a magnifier*. */
const nounsNeeded = (tools: readonly UiFunction[]): Term[] =>
  tools.flatMap(({ record }) => record.needs.flatMap(({ condition, when = [] }) => [condition, ...when].flatMap((r) => (saidIn(r.claim, saidFrames(r)) ?? []).flatMap((s) => s.of.filter((term) => !tagIn(term, r))))));

/** A thing that a tool could make, by the word of its kind: it isn't there yet, and what it will be like is not known. */
type Made = { thing: Value; noun: Term; facts: Fact[] };

function toBeMade(nouns: readonly Term[], { tools, rules, tables }: { tools: readonly UiFunction[]; rules: Rules; tables: ClassifyTables }): Made[] {
  const changed = changedBy({ tools, rules });
  const natures = new Map<string, Saying>();
  for (const { says, of } of [...tools.flatMap(({ record }) => record.needs.flatMap(({ condition, when = [] }) => [condition, ...when].flatMap((r) => clausesOf(r) ?? []))), ...rules.list.flatMap((r) => r.when)])
    if (of.length === 1 && !changed.has(says.key)) natures.set(says.key, says);
  const out = new Map<string, Made>();
  for (const { application } of tools.filter((t) => madeBy(t, rules).length))
    for (const term of nouns) {
      const noun = plainOf(term);
      const says = noun.kind === "thing" ? wordingOf(tables).kind(noun) : undefined;
      if (!says || noun.kind !== "thing" || term.kind !== "thing" || term.details.length) continue;
      const thing: Value = { type: "handle", application, id: `new:${noun.root}` };
      const like = [...natures.values()].filter((n) => n.key !== says.key).map((n): Fact => ({ says: n, of: [thing], so: "unknown" }));
      out.set(valueKey(thing), { thing, noun, facts: [{ says, of: [thing], so: "yes" }, { says: rules.exists, of: [thing], so: "no" }, ...like] });
    }
  return [...out.values()];
}

/** Every thing with the noun that it can be called by. A thing with a name gets the one kind that it alone is, when there is one; whoever acts is *you*. */
function knownIn(copy: TrialCopy, things: readonly Known[], { acting, agent, changed, tables }: { acting: readonly Value[]; agent: string; changed: ReadonlySet<string>; tables: ClassifyTables }): Known[] {
  const doers = new Set(acting.map(valueKey));
  const you = termFor("listener", tables).term;
  const ownKind = (thing: Value): Term | undefined => {
    for (const of of copy.facts.values()) {
      const fact = of.get(valueKey(thing));
      const quality = fact?.so === "yes" && fact.of.length === 1 && !changed.has(fact.says.key) ? fact.says.claim.predicate[0] : undefined;
      if (quality?.kind === "thing" && ![...of.values()].some((f) => f !== fact && f.so !== "no")) return plainOf(quality);
    }
    return undefined;
  };
  const all = [...things, ...acting.filter((v) => !things.some((k) => valueKey(k.thing) === valueKey(v))).map((thing): Known => ({ thing }))];
  return all.map(({ thing, noun: known }) => {
    if (doers.has(valueKey(thing))) return { thing: { ...thing, name: agent }, noun: you };
    const noun = known && kindOf(known) !== undefined ? known : ownKind(thing);
    return { thing, ...(noun ? { noun } : {}) };
  });
}

/** Why each step is there: what would no longer hold if it alone were left out, and a method not done with it. */
async function reasonsOf({ steps, followed }: Written, { copy: first, goal, rules, asking }: Pick<SearchAsking, "copy" | "goal" | "rules" | "asking">): Promise<Reason[][]> {
  const isTaken = ({ at }: WrittenStep): boolean => typeof at === "number";
  /** What the methods say comes about once `step` is done too. */
  const newsOf = ({ track, at }: Followed, step: number, done: ReadonlySet<number>): Fact[] =>
    track.gives.flatMap(({ facts, after }) => (after.some((j) => at[j] === step) && after.every((j) => done.has(at[j]!)) ? facts : []));
  return Promise.all(steps.map(async (left, i) => {
    if (!isTaken(left)) return [];
    let copy = first;
    const out: Reason[] = [];
    const done = new Set<number>();
    for (const [at, one] of steps.entries()) {
      if (one === left || !isTaken(one)) continue;
      if (at > i) for (const { need, so } of await needsOf(copy, one.step.step, asking)) if (so !== "yes") out.push({ step: at, need: need.entry });
      done.add(at);
      const news = followed.flatMap((f) => newsOf(f, at, done));
      copy = played(copy, one.step.step, rules).copy;
      if (news.length) copy = revise(copy, news, rules).copy;
    }
    out.push(...goal.filter((w) => !isMet(copy, w, false)).map((w) => ({ goal: w })));
    return out.length ? out : followed.filter((f) => f.at.includes(i)).map(({ track }) => ({ method: track }));
  }));
}
