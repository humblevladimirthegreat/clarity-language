/**
 * From a goal in Ageben to a plan in Ageben (docs/meta/plan-planner.md#command): the facts as they are now, the ways to
 * the goal, and one of them written out, with why each of its steps is there. No tool that acts is called.
 * Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { isValue, type Entity } from "../generic-ui/described.js";
import type { UiHost } from "../generic-ui/host.js";
import { heldOne, heldSet } from "../generic-ui/held.js";
import type { UiFunction } from "../generic-ui/manifest.js";
import type { Names } from "../generic-ui/narrow.js";
import { soughtBy } from "../generic-ui/terms.js";
import { FORBIDDEN } from "../generic-ui/verdicts.js";
import { show, valueKey, type Value } from "../generic-ui/values.js";
import { isEvery, type Referent, type Session } from "../interpret/host.js";
import type { Log } from "../interpret/log.js";
import type { Term } from "../interpret/types.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { ClassifyTables } from "../parse/classify.js";
import { firstCopy, type FirstCopy, type Known, type Unsure } from "./first-copy.js";
import { eachOf, factsOfOne, isAbout, namedOne, withOne, wrongForEach, type Each } from "./each.js";
import { holdingOf, listed, lookText } from "./held-goal.js";
import { idleAmong, instructedBy, wordsOf, type Instructed } from "./instructed.js";
import type { Methods } from "./methods.js";
import type { Instruction } from "./standing.js";
import { reasonsForked, reasonsOf, type Because } from "./reasons.js";
import { madeBy, type Ground, type Wanted } from "./relevance.js";
import { MOST_CALLS, type SearchAsking } from "./search.js";
import { kindOf, saidIn, wordingOf, type Saying } from "./sayings.js";
import { tellingOf, type Telling } from "./telling.js";
import { findsOf, tellsOf } from "./tells.js";
import { clausesOf, revise, saidFrames, tagIn, truthOf, type Fact, type Rules, type TrialCopy } from "./trial-copy.js";
import { searchForked, type Found } from "./unknowns.js";
import { bansIn, changedBy, namesFor, writeForked, writePlan, type WriteAsking, type WrittenPlan } from "./write-plan.js";
import { goalOf, actingIn, saysDone, termFor } from "./goal.js";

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

type Written = Extract<WrittenPlan, { kind: "written" }>;
/** One of the ways written out. `number` is its place among them, from 1; `reasons` has those of each step, as the text has them: none for a backup or a step not to take. */
export type Way = { number: number; plan: Written } & Because;
/** A way that no text can say, and why. */
export type Unwritten = { number: number; why: Exclude<WrittenPlan, Written> };

export type Planned =
  /** The goal is nothing that a plan can be made for: each reason. */
  | { kind: "refused"; why: string[] }
  | {
      kind: "searched";
      goal: readonly Wanted[];
      found: Found;
      /** What was only heard, or only may be so, and no application settled. */
      unsure: readonly Unsure[];
      /** Each query that gave no answer about a thing of the goal, and why. */
      untold: FirstCopy["untold"];
      /** The set that the goal is about every one of. */
      each?: Each;
      /** Unset when there is no way, or none that can be written, or nothing to do. */
      way?: Way;
      unwritten: Unwritten[];
      telling: Telling;
      /** The standing instructions that the plan was held to. */
      instructions: readonly Instruction<Value>[];
      /** The other ones, and of those it was held to each whose condition nothing here can bring about. */
      others: Pick<Instructed, "unread" | "logged"> & { idle: readonly Instruction<Value>[] };
      /** The tools that act, all of them. */
      tools: readonly UiFunction[];
      limit: number;
    };

/** A plan for a goal, or what stands in the way. */
export async function makePlan({ goal: text, session, agent, functions, rules: lasting, methods, store, limit = MOST_CALLS, way: picked, when }: PlannerAsking): Promise<Planned> {
  const { tables, host } = session;
  const said = goalOf(text, tables);
  if ("why" in said) return { kind: "refused", why: [said.why] };
  const acting = await actingIn(session, agent);
  const names: Names = { applications: new Set(functions.map((f) => f.application)), tables };
  const unseen = store && ((term: Term): Value | undefined => standIn(term, store.application, names));
  const tools = functions.filter((f) => !f.query);

  /** What each term of the goal is, where an application finds it now. */
  const terms = new Map<Term, Value | undefined>();
  let each: Each | undefined;
  const referTo = (term: Term): Promise<Referent<Entity>> => acting.refer(term, { reading: said.reading, session, side: "target" });
  const several = (text: string, all: readonly Entity[]): Planned => ({ kind: "refused", why: [`«${text}» may be any of these: ${all.map((e) => (isValue(e) ? `${show(e)} (${valueKey(e)})` : e.type)).join(", ")}`] });
  for (const term of said.of.flatMap((s) => s.of)) {
    const set = isEvery(term);
    const held = set ? (heldSet(term, names) ?? { why: "the goal doesn't say what holds the things of its set, as «every file that notes holds» does" }) : heldOne(term, names);
    if (held) {
      const holding = await holdingOf(held, { functions, session, valueOf: async (t) => { const to = await referTo(t); return to.kind === "one" && isValue(to.entity) ? to.entity : undefined; } });
      if ("why" in holding) return { kind: "refused", why: [holding.why] };
      const now = await listed(holding, session);
      if (set && each) return { kind: "refused", why: ["a goal is about one set at most"] };
      if (set && !("why" in now && now.why.startsWith(FORBIDDEN))) {
        each = eachOf(said.reading, holding, "why" in now ? now : { members: now.values }, tables);
        terms.set(term, each.thing);
        continue;
      }
      if ("why" in now) return { kind: "refused", why: [`«${holding.text}» has to be looked up, and ${lookText(holding)} gave no answer: ${now.why}`] };
      if (now.values.length > 1) return several(holding.text, now.values);
      if (!now.values.length) return { kind: "refused", why: [`nothing here is «${holding.text}»`] };
      terms.set(term, now.values[0]);
      continue;
    }
    const to = await referTo(term);
    if (to.kind === "several") return several(wordsOf(term), to.entities);
    terms.set(term, to.kind === "one" && isValue(to.entity) ? to.entity : undefined);
  }
  const { held: all, things: named, ...rest } = await instructedBy({ session, functions, doer: acting.doer, unseen });
  const apart = all.flatMap((one) => {
    const thing = each && namedOne(one, each, acting.doer(each.holding.fit.fn.application));
    return thing ? [{ one, thing }] : [];
  });
  const held = all.filter((one) => !apart.some((a) => a.one === one));
  const others = { ...rest, unread: [...rest.unread, ...apart.map(({ one, thing }) => ({ text: one.text, why: `it names ${show(thing)}, which may be one of those that a single step is for` }))] };
  const rules: Rules = { ...lasting, instructions: held };
  const first = await firstCopy({
    host: { look: host.look, refer: acting.refer },
    functions,
    session,
    rules,
    things: [...[...terms].flatMap(([noun, thing]) => (thing && thing !== each?.thing ? [{ thing, noun }] : [])), ...named],
    ...(store ? { log: store.log, closed: !!store.closed && !each } : {}),
    ...(unseen ? { unseen } : {}),
  });

  const inLog = new Map(first.things.map((k) => [valueKey(k.thing), k.thing]));
  for (const [term, thing] of terms) if (!thing) terms.set(term, inLog.get(valueKey(unseen?.(term) ?? { type: "string", value: "" })));
  const made = toBeMade([...nounsNeeded(tools), ...[...terms].flatMap(([term, thing]) => (thing ? [] : [term]))], { tools, rules, tables });
  for (const [term, thing] of terms) if (!thing) terms.set(term, made.find((k) => kindOf(k.noun) === kindOf(plainOf(term)))?.thing);
  const lost = [...terms].flatMap(([term, thing]) => (thing ? [] : [`nothing here is known as «${wordsOf(term)}»`]));
  if (lost.length) return { kind: "refused", why: lost };

  const wanted = said.of.map(({ says, of, so }): Wanted => ({ says, so, of: of.map((term) => terms.get(term)!) }));
  // What whoever acts has done is told by the log, so an act that nothing tells of is still to be done.
  const undone = wanted.filter(({ says, of }) => says.frames.some(saysDone) && says.sites[0] === ROLE.subject && valueKey(of[0]!) === valueKey(acting.doer(of[0]!.type === "handle" ? of[0]!.application : "")) && truthOf(first.copy, says, of) === "unknown");
  const { copy, clashes } = revise(first.copy, [...made.flatMap((k) => k.facts), ...(each ? factsOfOne(each.thing, each, tables) : []), ...undone.map(({ says, of }): Fact => ({ says, of, so: "no" }))], rules);
  invariant(!clashes.length, "a thing that isn't there yet clashes with nothing");
  const things = knownIn(copy, [...first.things, ...(each ? [{ thing: each.thing }] : [])], { acting: acting.all, agent, changed: changedBy({ tools, rules }), tables });
  const nouns = new Set([...things, ...made].flatMap(({ thing, noun }) => (noun?.kind === "thing" ? [valueKey(thing)] : [])));
  const looking = { functions, session, things: first.things, isUnseen };
  const asking: WriteAsking & SearchAsking = { copy, goal: wanted, rules, tools, asking: { tables }, doer: acting.doer, hasWord: (v) => nouns.has(valueKey(v)), things, made, session, when, limit, finds: findsOf(looking), ...(methods ? { methods } : {}), ...(each ? { each } : {}) };
  const tells = tellsOf(looking);
  const bans = bansIn(asking);
  /** A step for a whole set is banned with the first of its members that a rule bans. */
  const banned = async (step: Ground): Promise<string | undefined> => {
    const ones = each && "members" in each.now && isAbout(step, each.thing) ? each.now.members.map((one) => withOne(step, each!, one)) : [];
    for (const one of [step, ...ones]) {
      const ban = await bans(one);
      if (ban !== undefined) return ban;
    }
    return undefined;
  };
  const found = await searchForked({ ...asking, banned, tells });
  const telling = tellingOf({ tools, rules, names: namesFor(asking), tables });
  const out = { kind: "searched", goal: wanted, found, unsure: first.unsure, untold: first.untold, ...(each ? { each } : {}), telling, instructions: held, others: { ...others, idle: idleAmong(held, { tools, rules, copy }) }, tools, limit } as const;

  type Writing = { write: () => Promise<WrittenPlan>; reasons: (plan: Written) => Promise<Because> };
  const waysOf = (): Writing[] => {
    if (each && found.kind === "forked") return [{ write: async () => ({ kind: "misread", why: "what isn't known may differ from one of the set to the next" }), reasons: (plan) => reasonsForked(found.forked, plan, asking) }];
    if (found.kind === "forked") return [{ write: () => writeForked(found.forked.parts, asking), reasons: (plan) => reasonsForked(found.forked, plan, asking) }];
    if (each && found.kind === "plans") return found.plans.map((plan, i) => ({ write: async () => { const why = await wrongForEach(plan, each!, { copy, goal: wanted, rules, asking: { tables }, tables }); return why === undefined ? writePlan(plan, asking, found.followed[i]) : { kind: "misread", why }; }, reasons: (written) => reasonsOf(written, asking) }));
    return found.kind === "plans" ? found.plans.map((plan, i) => ({ write: () => writePlan(plan, asking, found.followed[i]), reasons: (written) => reasonsOf(written, asking) })) : [];
  };
  const ways = waysOf();
  const isDone = found.kind === "plans" && !found.plans[0]!.length;
  if (picked !== undefined && !ways[picked - 1]) return { kind: "refused", why: [ways.length ? `there is no way ${picked}: ${ways.length === 1 ? "there is only one" : `they are 1 to ${ways.length}`}` : `there is no way ${picked}, since there is no plan`] };
  const unwritten: Unwritten[] = [];
  if (!isDone)
    for (const number of picked === undefined ? ways.map((_, i) => i + 1) : [picked]) {
      const { write, reasons } = ways[number - 1]!;
      const plan = await write();
      if (plan.kind === "written") return { ...out, unwritten, way: { number, plan, ...(await reasons(plan)) } };
      unwritten.push({ number, why: plan });
    }
  return { ...out, unwritten };
}

const UNSEEN = "unseen:";
const isUnseen = (v: Value): boolean => v.type === "handle" && v.id.startsWith(UNSEEN);
/** What stands for a thing that a store names and no application finds now, by the noun or the name it has there. */
function standIn(term: Term, application: string, names: Names): Value | undefined {
  const sought = soughtBy(term, names);
  if ("unread" in sought || sought.kind !== "look") return undefined;
  const { look } = sought;
  if ("name" in look) return { type: "handle", application, id: `${UNSEEN}${look.name}`, name: look.name };
  return look.noun === undefined || look.traits.length ? undefined : { type: "handle", application, id: `${UNSEEN}${look.noun}` };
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
