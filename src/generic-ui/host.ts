/**
 * The generic UI host (docs/meta/generic-ui.md): an interpreter host with no verbs of its own. Its handlers and queries
 * come from the applications' manifests, its values from their adapters, and every call goes through the permissions
 * check. The loop (src/interpret/run.ts) dispatches; this file reads readings only.
 */
import { classClaim, KIND_SENSES } from "../agent/permissions/act.js";
import { checkPermission, type PermissionResult, type Silence } from "../agent/permissions/check.js";
import type { CommandCall, RoleValue } from "../agent/permissions/command.js";
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";
import { plan, joinMembers, joinReadings, stepVerb, type PlanNode } from "../interpret/evaluate.js";
import { blankSites, isEvery, passThrough, type Action, type Answer, type Asking, type Bound, type Effect, type HandlerResult, type Held, type HeldRefusal, type Host, type ListTerm, type MembersFound, type ReferCtx, type Referent, type Refusal, type Session, type Verdict } from "../interpret/host.js";
import { firstPlace } from "../interpret/steps.js";
import { statementKind } from "../interpret/kinds.js";
import type { Turn } from "../interpret/log.js";
import type { Match } from "../interpret/ask.js";
import { whichOneDraft } from "../interpret/reply.js";
import { commandBeyond, commandFrames, defaultVerdict, forceOf } from "../interpret/run.js";
import { positive } from "../interpret/solve-questions.js";
import type { Claim, Frame, Reading, Term } from "../interpret/types.js";
import { invariant } from "../assert.js";
import { throughAntecedent } from "../interpret/steps.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";
import type { ClassifyTables } from "../parse/classify.js";
import { rootOf as publishedRoot } from "../realize/words.js";
import { PURE, type Adapter, type CallResult, type Look, type WrittenAs } from "./adapter.js";
import { describedBy, isValue, type Described, type Description, type Entity, type Open } from "./described.js";
import { foreseer, rulingOf, type CallTaken, type Foreseen, type HostParts, type Judged, type Lookup, type ResultFound, type Ruling, type StepAhead } from "./foresee.js";
import { heldSet } from "./held.js";
import { requiredSlots, slotAt, slotOf, type Manifest, type Slot, type UiFunction } from "./manifest.js";
import { holderIn, namesIn, namesOn, needDenied, preferred, whichApplication, withoutNamed, type Names } from "./narrow.js";
import { claimAsCall, kindFits, queryCall, queryFit, type QueryFit } from "./query.js";
import { sameValues, sitesOf, termAt, type Site } from "./sites.js";
import { soughtBy, unreadIn } from "./terms.js";
import { FORBIDDEN, NOT_ALLOWED, deciding, forbidding } from "./verdicts.js";
import { answerLeaf, isNameWord, linesOf, nameTerm, nothingLeaf, roleValue, show, valueKey, valueOf, written, type Value } from "./values.js";

/**
 * An application: its manifest, an adapter for each protocol its binding names, and in `self` the handle of the thing
 * there that the host acts as, when there is one: a game's player.
 */
export type Application = { manifest: Manifest; adapters: Readonly<Record<string, Adapter>>; readonly self?: string };

export type UiHostOptions = {
  applications: readonly Application[];
  tables: ClassifyTables;
  /** The host's own name word: the agent of the permissions check, which grants and bans name. */
  name: string;
  /** The person's name word, for *I* and *me*; unset, a role that says *me* refers to what the host acts as in an application (`Application.self`), or to no one. */
  person?: string;
  /** The standing policy, before the conversation's own turns. */
  policy?: readonly Turn[];
  silence?: Silence;
};

/**
 * One call, as an effect's `data`: what ran (the manifest's function, by `name`, and its tool), with what, the check's
 * basis (`agreed` for the person's yes to its *may I?*), what an action's tool said of it, and each rule (a norm or a
 * requirement, or a turn of the policy) that the check could not read, so that a ban it missed is never silent.
 */
export type CallMade = { application: string; name: string; tool: string; args: Record<string, string | number>; basis: string; text?: string; unreadRules?: UnreadRule[] };

/** A rule that changed no verdict: its text, and why the check did not read it. */
export type UnreadRule = { text: string; why: string[] };

/**
 * One step of a dry run: the call it would make, and what each role refers to. A query that finds a described role is a
 * step before its act. `tied` stands in for the call when several applications could make it: running it would ask which.
 */
export type RehearsedStep = { path: string; application?: string; tool?: string; tied?: string[]; roles: SiteReferents };

/** What the terms of a claim refer to, by where each sits. */
type SiteReferents = Partial<Record<Site, Referent<Entity>>>;

/** The host, which can also say what one step would do, and what one did, for whoever runs a plan (docs/meta/generic-ui.md#foresee). */
export type UiHost = Host<Entity> & {
  /** The standing policy that the gate goes by, before the conversation's own turns. */
  policy: readonly Turn[];
  /** What a step would do, without doing it; `lookups` takes each query that called. */
  foresee: (step: StepAhead, session: Session<Entity>, lookups?: CallMade[]) => Promise<Foreseen>;
  /** What of a step no application takes, `later` holding the sites whose thing the run found itself. The loop asks `accepts` this of a whole turn; a step of a plan is asked when it comes. */
  stepBeyond: (step: Pick<StepAhead, "reading" | "sentence" | "later">, session: Session<Entity>) => string[];
  /** The gate on a call that nobody has named yet, such as a step a planner tries: `claim` is its command's, and `slots` has its values. Nothing is called. */
  rulingOn: (fn: UiFunction, claim: Claim, slots: Slots, session: Session<Entity>) => Promise<Ruling>;
  /** What a query answers that nobody asked for, such as one that a planner needs the facts of. */
  look: Lookup;
  /** What each result that a call's tool claims comes to now, by the `data` of the call's effect. */
  resultsOf: (made: CallMade, session: Session<Entity>) => Promise<ResultFound[]>;
  /** Whether making a call a second time does no more than making it once: its tool is `pure`, or its binding says so with `repeat`. */
  mayRepeat: (call: Pick<CallMade, "application" | "name">) => boolean;
  /** This host's own object for a value, such as one read from a record: referents are compared by identity. */
  remember: (value: Value) => Value;
  /** A call that an earlier program made for a step, by what its record holds, so that `resultsOf` can look up its results. `claim` is the step's. */
  retake: (made: Omit<CallMade, "text">, claim: Claim) => CallMade;
};

export type Slots = Partial<Record<Slot, Value>>;
export type Filled = Partial<Record<Slot, readonly Entity[]>>;
type Step = Extract<PlanNode<Entity>, { kind: "step" }>;

/** Who wants a call: the person said it, or the host does, to find what a command describes, and then before or after the person's yes. */
type Asker = "person" | "host" | "agreed";

/** The act word a rehearsed act is planned under, in place of its imagining frame: the scene is of the host doing it, so the walk reads it as the command. */
const actWord = (imagining: Frame): Frame => ({ family: "force", construction: imagining.construction, key: "edge:force", anchor: imagining.anchor, words: [], values: { series: SERIES.rankMore, ending: ENDING.concrete } });

/** A reading with its act word and its imagining frame taken off, in each clause of a clause join too. */
function unframed(reading: Reading): Reading {
  const off = new Set(reading.frames.filter((f) => f.family === "force" || f.key === "overlay:notional:stance"));
  const clause = (t: Term): Term => (t.kind === "clause" ? { ...t, reading: unframed(t.reading) } : t.kind === "list" ? { ...t, members: t.members.map(clause) } : t);
  const { clauses } = reading.claim;
  return {
    ...reading,
    frames: reading.frames.filter((f) => !off.has(f)),
    order: reading.order.filter((o) => !off.has(o.over) && !off.has(o.under)),
    claim: { ...reading.claim, ...(clauses ? { clauses: clause(clauses) } : {}) },
  };
}

/** A scenario as the command it rehearses. */
function rehearsed(reading: Reading): Reading {
  const imagining = clausesOf(reading)[0]!.frames.find((f) => f.key === "overlay:notional:stance");
  invariant(imagining, () => `${reading.id} rehearses nothing`);
  const act = unframed(reading);
  return { ...act, frames: [actWord(imagining), ...act.frames] };
}

/** The clauses of a command that each run as a step. */
function clausesOf(reading: Reading): Reading[] {
  const group = reading.claim.clauses ? joinMembers(reading.claim.clauses) : undefined;
  return group ? joinReadings(group) : [reading];
}

function stepsOf(node: PlanNode<Entity>): Step[] {
  if (node.kind === "step") return [node];
  return node.kind === "condition" ? stepsOf(node.yes) : node.members.flatMap(stepsOf);
}

const slotName = (slot: Slot): string => (slot === "place" ? "the place" : `/${slot}/`);
/** What a referent may turn out to be: each value of a role that waits on the application, or the referent's own. */
const entities = (r: Referent<Entity> | undefined): (Value | Described)[] => {
  const all = r?.kind === "one" ? [r.entity] : r?.kind === "several" ? r.entities : [];
  return all.flatMap((e) => (e.type !== "open" ? [e] : e.value ? [e.value] : e.values));
};
/** The members of `list` that pass, or all of it when none does: what rules out every application tells none apart. */
const telling = <T>(list: readonly T[], test: (x: T) => boolean): T[] => {
  const left = list.filter(test);
  return left.length ? left : [...list];
};
const referentOf = <E>(found: E[]): Referent<E> => (found.length === 0 ? { kind: "none" } : found.length === 1 ? { kind: "one", entity: found[0]! } : { kind: "several", entities: found });
const rootOf = (reading: Reading): string | undefined => (reading.claim.verb?.kind === "thing" ? reading.claim.verb.root : undefined);

const twoHave = (what: "act" | "question", fns: readonly UiFunction[]): string => `two applications have this ${what}: ${fns.map((f) => `${f.application} ${f.name}`).join(", ")}`;
const SLOTS_OF: readonly Slot[] = ["d", "b", "place"];
/** The call a rehearsed step would make, or the applications it would ask about. */
const callOf = (fns: readonly UiFunction[]): Pick<RehearsedStep, "application" | "tool" | "tied"> => (fns.length === 1 ? { application: fns[0]!.application, tool: fns[0]!.binding.tool } : { tied: fns.map((f) => f.application) });

/** A first mention: any one of its kind answers a yes / no question. */
const firstMention = (t: Term | undefined): boolean => t?.kind === "thing" && !t.named && t.values?.["ending"] === ENDING.concrete;

/** The generic host over some applications, for one conversation; throws on a name that is no name word, two applications of one name, or a protocol with no adapter. */
export function createUiHost(options: UiHostOptions): UiHost {
  const { applications, tables, name, person, policy = [], silence } = options;
  for (const word of [name, ...(person === undefined ? [] : [person])]) if (!isNameWord(word, tables)) throw new Error(`${word} is no name word`);
  const functions = applications.flatMap((a) => a.manifest.functions);
  const byName = new Map(applications.map((a) => [a.manifest.application, a]));
  if (byName.size !== applications.length) throw new Error("two applications have one name");
  const adapterOf = (fn: UiFunction): Adapter => {
    const adapter = byName.get(fn.application)!.adapters[fn.binding.protocol];
    if (!adapter) throw new Error(`${fn.application} has no adapter for the protocol ${fn.binding.protocol} (${fn.name})`);
    return adapter;
  };
  functions.forEach(adapterOf);
  const names: Names = { applications: new Set(byName.keys()), tables };
  const hostTerm = nameTerm(name, tables)!;

  // One object per value, since the walk compares referents by identity. It is the host's own: a name found later is put into it.
  const known = new Map<string, Value>();
  const intern = (v: Value): Value => {
    const key = valueKey(v);
    const same = known.get(key);
    if (same) return Object.assign(same, { ...v, ...same });
    const own = { ...v };
    known.set(key, own);
    return own;
  };
  const self: Value = intern({ type: "string", value: name, name });

  // ── Which application ──

  /** Every application's action on a root. */
  const actionsOn = (root: string | undefined): UiFunction[] => functions.filter((f) => f.root === root && !f.query);

  /** The application the person named in answer to the host's ask, by the command it asked about. */
  const answered = new WeakMap<Reading, string>();

  /**
   * The actions a command's clause may mean, in the order of generic-ui.md#two-applications: the one it names, else those
   * that its roles and the log do not rule out, else of these the one the person said they want. `slots` holds what the
   * roles refer to, once known.
   */
  function actsFor(clause: Reading, slots: Filled, session: Session<Entity>, sentence: Reading = clause): UiFunction[] {
    const root = stepVerb(clause, sentence)?.root;
    const all = actionsOn(root);
    if (all.length < 2) return all;
    const { claim } = clause;
    const among = (named: ReadonlySet<string>): UiFunction[] => all.filter((fn) => named.has(fn.application));
    const named = among(namesIn(claim, names));
    if (named.length) return named;
    const said = answered.get(sentence);
    const answer = said === undefined ? [] : among(new Set([said]));
    if (answer.length) return answer;
    const given = (slot: Slot): Term | undefined => (slot === "place" ? firstPlace(claim)?.hosted : CLAIM_ROLES.flatMap((r) => (memberText("form.roleLetter", r) === slot ? (claim.roles[r] ?? []) : []))[0]);
    let left = telling(all, (fn) => partsBeyond(fn, clause).length === 0 && requiredSlots(fn).every(given));
    left = telling(left, (fn) => fn.record.roles.every((role) => slotOf(role) === "z" || kindFits(role, given(slotOf(role)), tables)));
    left = telling(left, (fn) => (Object.entries(slots) as [Slot, readonly Entity[]][]).every(([slot, vs]) => !vs.length || vs.some((v) => takes(fn, slot, v))));
    left = telling(left, (fn) => !needDenied(fn, claim, hostTerm, session.log, session.speaker));
    return wanted(left, root, session);
  }

  /** Of what is left, what the person said they want, when they did: of a question with no verb, nothing says it. */
  const wanted = (left: UiFunction[], root: string | undefined, session: Session<Entity>): UiFunction[] => {
    const want = left.length > 1 && root !== undefined ? preferred(root, session.log, session.speaker, names) : undefined;
    return telling(left, (fn) => fn.application === want);
  };

  /** The queries that may find a described role for an act: those named, else those the act can use, its own application's first. */
  function queriesFor(d: Extract<Described, { fits: QueryFit[] }>, acts: readonly UiFunction[], slot: Slot, session: Session<Entity>): QueryFit[] {
    if (d.fits.length < 2) return d.fits;
    const named = d.fits.filter((f) => d.named.has(f.fn.application));
    if (named.length) return named;
    const { claim } = d.reading;
    let left = telling(d.fits, (f) => acts.some((a) => gives(f.fn, a, slot)));
    left = telling(left, (f) => !needDenied(f.fn, claimAsCall(f, claim), hostTerm, session.log, session.speaker));
    left = telling(left, (f) => acts.some((a) => a.application === f.fn.application));
    const want = wanted(left.map((f) => f.fn), rootOf(d.reading), session);
    return left.filter((f) => want.includes(f.fn));
  }

  /** *Which application?*, over functions no step told apart: the reply names one as what holds the thing. */
  function askApplication(fns: readonly UiFunction[], act: Reading): Asking<Entity> {
    const candidates = fns.map((f) => intern({ type: "string", value: f.application, name: f.application }));
    const pick = (reply: Reading): Entity | undefined => {
      const clauses = clausesOf(reply).filter((c) => rootOf(c) === rootOf(act));
      const said = new Set(clauses.flatMap((c) => [...namesIn(c.claim, names)]));
      const fits = candidates.filter((c) => said.has(c.name!));
      return fits.length === 1 ? fits[0] : undefined;
    };
    return { ok: false, ask: { kind: "which", about: twoHave("act", fns), candidates, pick, ...whichApplication(fns.map((f) => f.application), tables) } };
  }

  // ── What a term refers to ──

  /** What is looked for, in every application or the one named `of`. */
  async function lookUp(look: Look, of?: string): Promise<Value[]> {
    if ("name" in look && look.name === name) return [self];
    const out = new Set<Value>();
    for (const { manifest, adapters } of applications.filter((a) => of === undefined || a.manifest.application === of))
      for (const adapter of Object.values(adapters))
        for (const { own, ...raw } of (await adapter.find?.(look)) ?? []) out.add(intern(valueOf(raw, own ? "handle" : typeof raw.value === "number" ? "number" : "string", manifest.application)));
    return [...out];
  }

  const paramAt = (fn: UiFunction, slot: Slot) => Object.values(fn.binding.params).find((p) => p.from === slot);
  /** Whether an action takes what a query's binding says it returns. */
  const gives = (query: UiFunction, act: UiFunction, slot: Slot): boolean => {
    const as = paramAt(act, slot)?.as;
    const { returns } = query.binding;
    return as === undefined || (returns === "handle" ? as === "handle" && query.application === act.application : as === "string" || as === returns);
  };
  /** Whether a function takes a value; one still to be found is judged by its queries. */
  const takes = (fn: UiFunction, slot: Slot, v: Entity): boolean => {
    const param = paramAt(fn, slot);
    if (!param) return true;
    if (v.type === "open") return v.values.some((x) => takes(fn, slot, x));
    if (isValue(v)) return written(v, param.as, fn.application) !== undefined;
    return "fits" in v && v.fits.some((f) => gives(f.fn, fn, slot));
  };

  // The readings of the turn at hand, which the log does not hold until the turn is accepted.
  let atHand: readonly Reading[] = [];
  const describes = (term: Term, session: Session<Entity>) => describedBy(term, [...session.log.entries.flatMap((e) => e.readings), ...atHand], names);

  /** A term's referent when a sentence describes it: the queries that can find it, or why there is none (generic-ui.md#described). */
  function described(term: Term, session: Session<Entity>): Described | undefined {
    const d = describes(term, session);
    return d && fitted(d, term, session);
  }

  /** The queries that can find what a description says, or why there is none; `term` is the word that wants it. */
  function fitted(d: Description, term: Term, session: Session<Entity>): Described {
    const { text } = d;
    const no = (why: string): Described => ({ type: "described", text, why });
    if ("why" in d) return no(d.why);
    const { claim } = d.reading;
    const fits = functions.flatMap((fn) => queryFit(fn, claim, d.role, tables) ?? []);
    const fit = fits[0];
    if (!fit) return no(`nothing yields ${slotName(memberText("form.roleLetter", d.role) as Slot)} of «${text}»`);
    for (const site of fit.inputs.values()) {
      const input = termAt(claim, site)!;
      const sought = soughtBy(input, names);
      const why = describes(input, session) ? "is described too, and would need a query of its own" : "unread" in sought ? `is ${sought.unread}` : undefined;
      if (why) return no(`${slotName(slotAt(site))} of «${text}» ${why}`);
    }
    return { type: "described", text, reading: d.reading, fits, named: new Set([...namesIn(claim, names), ...namesOn(term, names)]) };
  }

  /** What a term refers to. In a command's role, what the command's tool can take comes before what it cannot. */
  async function refer(term: Term, ctx: ReferCtx<Entity>): Promise<Referent<Entity>> {
    const found = !ctx.side && ctx.session ? described(term, ctx.session) : undefined;
    if (found) return { kind: "one", entity: found };
    const r = await lookedUp(term, ctx);
    // An *every* runs over each thing; any other role that several things fit waits for the application first.
    if (r.kind !== "several" || ctx.side || !ctx.session || !ctx.reading || isEvery(term)) return r;
    const tied = actsFor(ctx.reading, { [slotAt(siteOf(ctx))]: r.entities }, ctx.session, ctx.sentence).length > 1;
    return tied ? { kind: "one", entity: { type: "open", term, values: r.entities } } : r;
  }
  const siteOf = (ctx: ReferCtx<Entity>): Site => ctx.role ?? "place";

  /** The sets whose query waits on the person, by the words that say them. */
  const setsAsked = new WeakMap<Term, Described>();

  /** A set that its words bound by what holds its members, as a description of each (held.ts); undefined for any other term. */
  function describedSet(term: Term | undefined, at: Reading, session: Session<Entity>): Described | undefined {
    const set = heldSet(term, names);
    if (!set) return undefined;
    if ("why" in set) return { type: "described", text: "", why: set.why };
    return fitted({ text: set.text, reading: { ...at, claim: set.claim }, role: ROLE.object }, term!, session);
  }

  /** The members of such a set: its query, gated as one that nobody asked for, and called each time the set is run. */
  async function members(set: ListTerm, ctx: ReferCtx<Entity>, answer?: Answer<Entity>): Promise<MembersFound<Entity> | undefined> {
    const { reading, sentence, session } = ctx;
    if (!reading || !session) return undefined;
    const d = (answer && setsAsked.get(set)) ?? describedSet(set, reading, session);
    if (!d) return undefined;
    setsAsked.set(set, d);
    const found = await candidatesOf(d, slotAt(siteOf(ctx)), { reading, session, ...(answer ? { answer } : {}) }, actsFor(reading, {}, session, sentence));
    if ("ok" in found) return found;
    return { ok: true, members: found, effects: [{ kind: "call", data: d.made! }] };
  }

  /** What the host acts as, in each application that says. */
  const selves = (): Value[] => applications.flatMap((a) => (a.self === undefined ? [] : [intern(valueOf({ value: a.self }, "handle", a.manifest.application))]));

  /** What a term refers to by itself, with no query of its own; `by` is the query it is an input of, when that is known. */
  async function lookedUp(term: Term, ctx: ReferCtx<Entity>, by?: QueryFit): Promise<Referent<Value>> {
    const sought = soughtBy(term, names);
    if ("unread" in sought) return { kind: "none" };
    let found: Value[];
    if (sought.kind === "host") found = [self];
    else if (sought.kind === "value") found = [intern(valueOf({ value: sought.value }, typeof sought.value === "number" ? "number" : "string", name))];
    else if (sought.kind === "look") found = await lookUp(sought.look, sought.of);
    else {
      found = person === undefined ? [] : await lookUp({ name: person });
      if (person !== undefined && !found.length) found = [intern({ type: "string", value: person, name: person })];
    }
    const acts = ctx.side || !ctx.reading || !ctx.session ? [] : actsFor(ctx.reading, {}, ctx.session, ctx.sentence);
    // In a question or a condition, what its query can take comes before what it cannot, as in a command.
    const fits = by ? [by] : ctx.side === "query" && ctx.reading && ctx.session ? queriesOf(ctx.reading, ctx.session) : [];
    const slots = fits.flatMap((f) => [...f.inputs].flatMap(([slot, site]) => (site === siteOf(ctx) ? [{ fn: f.fn, slot }] : [])));
    const byAct = (v: Value): boolean => acts.some((fn) => takes(fn, slotAt(siteOf(ctx)), v));
    const byQuery = (v: Value): boolean => slots.some(({ fn, slot }) => takes(fn, slot, v));
    // *You*, and *I* when the host knows no person, may be what the host acts as, where no function takes the name. In what a log says, no function is at hand.
    if ((sought.kind === "host" || (sought.kind === "person" && person === undefined)) && !found.some((v) => byAct(v) || byQuery(v))) {
      const listed = (v: Value): boolean => fits.some(({ fn, site }) => site === siteOf(ctx) && fn.binding.returns === "handle" && v.type === "handle" && v.application === fn.application);
      const acting = selves().filter((v) => ctx.side === "target" || byAct(v) || byQuery(v) || listed(v));
      if (acting.length) found = acting;
    }
    if (acts.length) found = telling(found, byAct);
    if (slots.length) found = telling(found, byQuery);
    return referentOf(found);
  }

  /** The step a planner would add before `fn`, when it cannot take a value; undefined when it can take each. */
  function missingStep(fn: UiFunction, slots: Filled): string | undefined {
    for (const [slot, values] of Object.entries(slots) as [Slot, readonly Entity[]][]) {
      const v = values[0];
      if (!v || values.some((x) => takes(fn, slot, x))) continue;
      if (v.type === "open") return missingStep(fn, { [slot]: v.values });
      if (!isValue(v) && "why" in v) return v.why;
      const query = isValue(v) ? undefined : v.fits[0]!.fn;
      const [type, from] = isValue(v) ? [v.type, v.type === "handle" ? v.application : ""] : [query!.binding.returns!, query!.application];
      const is = type === "handle" ? `a handle of ${from}` : `a ${type}`;
      const as = paramAt(fn, slot)!.as;
      return `${slotName(slot)} ${isValue(v) ? show(v) : `from ${query!.name}`} is ${is}: a step that turns it into ${as === "handle" ? `a handle of ${fn.application}` : `a ${as}`} for ${fn.name} is missing`;
    }
    return undefined;
  }

  /** The tool's arguments from the values in the call's slots, or why there are none. */
  function argsOf(fn: UiFunction, slots: Slots): { args: Record<string, string | number> } | { why: string } {
    const lacks = requiredSlots(fn).find((slot) => !slots[slot]);
    if (lacks) return { why: `${fn.name} needs ${slotName(lacks)}` };
    const missing = missingStep(fn, Object.fromEntries(Object.entries(slots).map(([slot, v]) => [slot, [v]])));
    if (missing) return { why: missing };
    const args: Record<string, string | number> = {};
    for (const [param, p] of Object.entries(fn.binding.params)) {
      const v = slots[p.from];
      if (v) args[param] = written(v, p.as, fn.application)!;
    }
    return { args };
  }

  /**
   * A value as the check takes it, once for each spelling when it is a path: a rule holds one path in the spelling it
   * uses, and each spelling comes with every folder in every spelling. The function's own adapter says them, or when it
   * knows no paths every adapter that does.
   */
  async function roleValues(fn: UiFunction, v: Value, resource = v.resource): Promise<RoleValue[]> {
    const value = roleValue(v, resource);
    if (!("payload" in value) || v.type !== "string" || (resource !== "file" && resource !== "folder")) return [value];
    const own = adapterOf(fn);
    const known = own.spellings ? [own] : applications.flatMap((a) => Object.values(a.adapters));
    const given = await Promise.all(known.flatMap((a) => a.spellings?.(v.value) ?? []));
    if (!given.length) return [value];
    const folders = [...new Set([...(v.folders ?? []), ...given.flatMap((g) => g.folders)])];
    return [...new Set([value.payload, ...given.flatMap((g) => g.paths)])].map((payload) => ({ ...value, payload, folders }));
  }

  /**
   * What a role was said with, for the one value a call has there. A set is done one member at a time, so it is the kind
   * that *every* runs over, or the items of the list that the value can be: a rule about a kind holds for each of a set too.
   */
  async function itemsFor(term: Term | undefined, v: Value): Promise<(Term | undefined)[]> {
    if (term?.kind !== "list") return [term];
    const { members } = term;
    const held = heldSet(term, names);
    if (held) {
      // A set that a query found says its members' kind by its noun, or else the query's answer does.
      const root = "why" in held ? undefined : (held.noun ?? kindOf(v));
      return [root === undefined ? term : { kind: "thing", head: term.sharedDetails![0]!.words[0]!, root, named: false, values: { ending: ENDING.concrete }, details: [] }];
    }
    if (isEvery(term)) {
      const sought = soughtBy(term, names);
      const word = term.sharedDetails?.find((d) => d.values["role"] === "kind")?.words[0];
      if (!word || "unread" in sought || sought.kind !== "look" || !("noun" in sought.look) || sought.look.noun === undefined) return [term];
      return [{ kind: "thing", head: word, root: sought.look.noun, named: false, values: { ending: ENDING.concrete }, details: [] }];
    }
    const items: Term[] = [];
    for (const item of members) {
      const sought = soughtBy(throughAntecedent(item), names);
      if (!("unread" in sought) && sought.kind === "look" && (await lookUp(sought.look, sought.of)).includes(v)) items.push(item);
    }
    return items.length ? items : [term];
  }

  /**
   * The acts a call is asked about, each with every spelling of each path in its roles: its own claim, and the act that a
   * query's input names in the binding (`act`).
   */
  async function actsOf(fn: UiFunction, claim: Claim, slots: Slots): Promise<CommandCall[][]> {
    let acts: CommandCall[] = [{ claim, agent: name }];
    for (const role of [ROLE.object, ROLE.extraNoun] as const) {
      const slot = slotAt(role);
      const v = slots[slot];
      if (!v) continue;
      const items = await itemsFor(claim.roles[role], v);
      acts = acts.flatMap((act) => items.map((item) => ({ ...act, claim: { ...act.claim, roles: { ...act.claim.roles, ...(item ? { [role]: item } : {}) } } })));
      const said = claim.roles[role] && soughtBy(claim.roles[role], names);
      // The host is its name to a rule, whatever handle an application gave it.
      const values = said && "kind" in said && said.kind === "host" ? [{ name }] : await roleValues(fn, v, v.resource ?? paramAt(fn, slot)?.resource);
      acts = acts.flatMap((act) => values.map((value) => ({ ...act, roles: { ...act.roles, [role]: value } })));
    }
    // The check knows a place by its words alone, so it is asked about each: as it was said, as the one of a set that the value is, and by the value's name.
    const place = firstPlace(claim);
    if (place && slots.place) {
      const own = slots.place.name === undefined ? undefined : nameTerm(slots.place.name, tables);
      const words = new Set([place.hosted!, ...(await itemsFor(place.hosted, slots.place)).map((item) => item!), ...(own ? [own] : [])]);
      acts = acts.flatMap((act) => [...words].map((hosted) => ({ ...act, claim: { ...act.claim, details: act.claim.details.map((d) => (d === place ? { ...d, hosted } : d)) } })));
    }
    const named: CommandCall[][] = [];
    for (const { from, act, resource } of Object.values(fn.binding.params)) {
      const v = slots[from];
      if (!act || !v) continue;
      const role = slotAt(ROLE.object) === act.role ? ROLE.object : ROLE.extraNoun;
      named.push((await roleValues(fn, v, v.resource ?? resource)).map((value) => ({ claim: classClaim(act.class, name, tables), agent: name, roles: { [role]: value } })));
    }
    return [acts, ...named];
  }

  // ── The gate, and one call ──

  /** What the permissions check says of a call, over each act it is asked about (verdicts.ts). */
  async function judge(fn: UiFunction, claim: Claim, slots: Slots, session: Session<Entity>): Promise<Judged> {
    const turns = [...policy, ...session.log.entries].map(({ speaker, text }, at) => ({ speaker, at, text }));
    // What nobody asked for is put to the person, unless the host was told what silence means.
    const onSilence = silence ?? (session.unasked ? "ask" : undefined);
    const byAct: PermissionResult[][] = [];
    for (const spelled of await actsOf(fn, claim, slots)) {
      const checked: PermissionResult[] = [];
      for (const act of spelled) checked.push(await checkPermission(turns, act, { tables, ...(onSilence ? { silence: onSilence } : {}) }));
      byAct.push(checked);
    }
    const ban = byAct.flatMap((r) => forbidding(r) ?? [])[0];
    const results = byAct.flat();
    const isRule = (at: number): boolean => at < policy.length || session.log.entries[at - policy.length]!.readings.some((r) => statementKind(r).some((k) => k === "norm" || k === "requirement"));
    // The same turns were read for each act, and one act can miss a rule that another did not.
    const unread = new Map(results.flatMap((r) => r.unread).map((u) => [u.at, u]));
    const unreadRules = [...unread.values()].filter((u) => isRule(u.at)).sort((a, b) => a.at - b.at).map(({ text, why }) => ({ text, why }));
    return { ...(ban ? { ban } : {}), settling: ban ?? deciding(results), unreadRules };
  }

  /**
   * The check's basis for a call of the host's. A person's own command or question is held back only by `forbidden`; a
   * call the person did not name runs only on *allow*, and asks *may I?* when the check does.
   */
  async function gate(fn: UiFunction, claim: Claim, slots: Slots, session: Session<Entity>, asker: Asker): Promise<Pick<CallMade, "basis" | "unreadRules"> | Refusal | Asking<Entity>> {
    const { ban, settling, unreadRules } = await judge(fn, claim, slots, session);
    const named = ({ act }: PermissionResult): string => (act === undefined ? "" : `: ${act}`);
    if (ban) return { ok: false, reason: `${FORBIDDEN}${named(ban)}` };
    const { verdict, basis, question } = settling;
    if (asker === "host" && verdict !== "allow") {
      if (verdict === "deny") return { ok: false, reason: `${NOT_ALLOWED}${named(settling)}` };
      const gloss = question && "gloss" in question ? { gloss: question.gloss } : {};
      return { ok: false, ask: { kind: "may", about: `${NOT_ALLOWED} yet${named(settling)}`, ...gloss, english: `May I use ${fn.name} of ${fn.application}?` } };
    }
    return { basis: asker === "agreed" && verdict !== "allow" ? "agreed" : basis, ...(unreadRules.length ? { unreadRules } : {}) };
  }

  /** Who stands behind a call that a step or a question names: the person, unless nobody asked for what runs here ({@link Session.unasked}), and then their *yes* to `may`. */
  const askerOf = (session: Session<Entity>, answer: Answer<Entity> | undefined, may: boolean): Asker => (!session.unasked ? "person" : may && answer?.kind === "may" && answer.yes ? "agreed" : "host");

  /** Gate and make one call. */
  async function callTool(fn: UiFunction, claim: Claim, slots: Slots, session: Session<Entity>, asker: Asker): Promise<{ made: CallMade; values: Value[] } | Refusal | Asking<Entity>> {
    const given = argsOf(fn, slots);
    if ("why" in given) return { ok: false, reason: given.why };
    const gated = await gate(fn, claim, slots, session, asker);
    if ("ok" in gated) return gated;
    const { tool, returns, lines } = fn.binding;
    const call: Effect = { kind: fn.query ? "query" : "call", data: { application: fn.application, name: fn.name, tool, args: given.args, ...gated } satisfies CallMade };
    // What the watch gives is an answer it heard from this adapter.
    const told = (await session.watch?.before(call)) as CallResult | undefined;
    const answer = told ?? (await adapterOf(fn).call(tool, given.args, returns));
    if (!told) await session.watch?.answered(call, answer);
    const result = answer.ok && lines ? linesOf(answer.values ?? [], lines, given.args) : answer;
    if (!result.ok) return { ok: false, reason: `${fn.application} ${tool}: ${result.reason}` };
    const values = returns ? (result.values ?? []).map((raw) => intern(valueOf(raw, returns, fn.application))) : [];
    return { made: { application: fn.application, name: fn.name, tool, args: given.args, ...gated, ...(result.text === undefined ? {} : { text: result.text }) }, values };
  }

  /** The candidate a short reply names in the asked slot of the step's clause: by the text it is shown by, or by what the word refers to. */
  async function pickFrom(candidates: Value[], slot: Slot, { reading, sentence }: Action<Entity>, reply: Reading, session: Session<Entity>): Promise<Value | undefined> {
    // After a clause join, the reply reads as the last clause alone with its word put in.
    const said = clausesOf(reply);
    const clause = said[clausesOf(sentence).indexOf(reading)] ?? said.at(-1);
    const term = clause && (slot === "place" ? firstPlace(clause.claim)?.hosted : CLAIM_ROLES.flatMap((r) => (memberText("form.roleLetter", r) === slot ? (clause.claim.roles[r] ?? []) : []))[0]);
    if (!term || rootOf(clause) !== rootOf(reading) || describes(term, session)) return undefined;
    const sought = soughtBy(term, names);
    const text = "kind" in sought && sought.kind === "value" ? String(sought.value) : undefined;
    const meant = text === undefined ? entities(await lookedUp(term, { reading: clause, side: "query", session })) : [];
    const fits = candidates.filter((c) => (text === undefined ? meant.includes(c) : show(c) === text));
    return fits.length === 1 ? fits[0] : undefined;
  }

  /** The root of the noun for what a value is, when its application said that. */
  const kindOf = ({ resource }: Value): string | undefined => resource && publishedRoot({ sense: KIND_SENSES[resource] }, tables);

  /** Whether a value is of the kind a noun names (*a file*, of all that a folder holds); undefined when nothing says what kind it is. */
  function isOfKind(v: Value, noun: Term | undefined): boolean | undefined {
    const kind = kindOf(v);
    return kind === undefined ? undefined : kindFits({ kind }, noun, tables);
  }

  /** What a description's query lists, gated and called once: its call goes in `made`. `slot` is where `acts` would take one of the values. */
  async function candidatesOf(d: Described, slot: Slot, { reading, answer, session }: Pick<Action<Entity>, "reading" | "answer" | "session">, acts: readonly UiFunction[]): Promise<Value[] | Refusal | Asking<Entity>> {
    if ("why" in d) return { ok: false, reason: d.why };
    const { asked, text } = d;
    delete d.asked;
    if (asked === "application" && answer?.kind === "which" && isValue(answer.entity)) d.named = new Set([answer.entity.name!]);
    const queries = queriesFor(d, acts, slot, session);
    if (queries.length > 1) {
      d.asked = "application";
      return askApplication(queries.map((f) => f.fn), reading);
    }
    const fit = queries[0]!;
    const { fn } = fit;
    const bound = await inputsBound(d.reading, fit, session);
    for (const site of fit.inputs.values()) if (bound[site]!.kind !== "one") return { ok: false, reason: `${slotName(slotAt(site))} of «${text}»: ${bound[site]!.kind === "none" ? "no referent" : "several referents"}` };
    const slots = firstOf(inputsOf(fit, bound));
    const done = await callTool(fn, queryCall(fit, d.reading.claim), slots, session, asked === "may" ? "agreed" : "host");
    if ("ok" in done) {
      if ("ask" in done) d.asked = "may";
      return done;
    }
    d.made = done.made;
    // The description's noun may name one kind of what the query lists.
    const noun = termAt(d.reading.claim, fit.site);
    return [...new Set(done.values)].filter((v) => isOfKind(v, noun) !== false);
  }

  /** The value of a described role: its query's one candidate, and *which one?* over several. */
  async function resolve(d: Described, slot: Slot, action: Action<Entity>, act: UiFunction): Promise<Value | Refusal | Asking<Entity>> {
    if (d.value) return d.value;
    const { answer } = action;
    const { text } = d;
    if (d.asked === "which" && answer?.kind === "which" && isValue(answer.entity)) {
      delete d.asked;
      return (d.value = answer.entity);
    }
    const candidates = await candidatesOf(d, slot, action, [act]);
    if ("ok" in candidates) return candidates;
    if (!candidates.length) return { ok: false, reason: `nothing fits «${text}»` };
    if (candidates.length === 1) return (d.value = candidates[0]!);
    d.asked = "which";
    return askWhichOne(`${slotName(slot)}: several fit «${text}»`, candidates, slot, action);
  }

  function askWhichOne(about: string, candidates: Value[], slot: Slot, action: Action<Entity>): Asking<Entity> {
    const role = CLAIM_ROLES.find((r) => memberText("form.roleLetter", r) === (slot === "place" ? memberText("form.roleLetter", ROLE.extraNoun) : slot))!;
    return { ok: false, ask: { kind: "which", about, candidates, role, pick: (reply, s) => pickFrom(candidates, slot, action, reply, s), ...whichOneDraft(role) } };
  }

  /** The value of a role that waited on the application: what `act` takes, its own application's first, and *which one?* over several. */
  async function settle(open: Open, slot: Slot, action: Action<Entity>, act: UiFunction): Promise<Value | Asking<Entity>> {
    if (open.value) return open.value;
    const { answer } = action;
    const { asked } = open;
    delete open.asked;
    if (asked === "which" && answer?.kind === "which" && isValue(answer.entity)) return (open.value = answer.entity);
    const sought = soughtBy(open.term, names);
    const own = "look" in sought ? await lookUp(sought.look, act.application) : [];
    const left = telling(telling(open.values, (v) => takes(act, slot, v)), (v) => own.includes(v));
    if (left.length === 1) return (open.value = left[0]!);
    open.asked = "which";
    return askWhichOne(`${slotName(slot)}: several referents`, left, slot, action);
  }

  // ── Running a step ──

  // A step's landmark once found, and whether it waits on *which application?*, by the step's roles, which are one object
  // through all the calls of a step that asks.
  const steps = new WeakMap<object, { landmark?: Entity; asked?: "application" | "place" | "may" }>();
  /** Each action's call that was made, by its effect's `data`: what its results are looked up from. */
  const taken = new WeakMap<CallMade, CallTaken>();

  const functionOf = (call: Pick<CallMade, "application" | "name">): UiFunction | undefined => functions.find((f) => f.application === call.application && f.name === call.name);

  /** The values a call took, from its arguments alone: each is one the host knows, which keeps its name and label, or a new one. */
  function retake(made: Omit<CallMade, "text">, claim: Claim): CallMade {
    const no = (why: string): Error => new Error(`the call ${made.application} ${made.name} ${JSON.stringify(made.args)}: ${why}`);
    const fn = functionOf(made);
    if (!fn) throw no("no application here has that function");
    const bySlot = new Map<Slot, { arg: string | number; as: WrittenAs }[]>();
    for (const [param, arg] of Object.entries(made.args)) {
      const p = Object.hasOwn(fn.binding.params, param) ? fn.binding.params[param] : undefined;
      if (!p) throw no(`its binding has no parameter ${param}`);
      bySlot.set(p.from, [...(bySlot.get(p.from) ?? []), { arg, as: p.as }]);
    }
    const slots: Slots = {};
    for (const [slot, params] of bySlot) {
      const fits = (v: Value): boolean => params.every(({ arg, as }) => written(v, as, fn.application) === arg);
      const own = params.map(({ arg, as }) => valueOf({ value: arg }, as, fn.application)).find(fits);
      // A string and a number may be written alike, so the value of the parameter's own type comes first.
      const value = (own && known.get(valueKey(own))) ?? [...known.values()].find(fits) ?? (own && intern(own));
      if (!value) throw no(`no one value is written so in ${slotName(slot)}`);
      slots[slot] = value;
    }
    const call: CallMade = { ...made };
    taken.set(call, { fn, claim, slots });
    return call;
  }

  async function runStep(action: Action<Entity>): Promise<HandlerResult<Entity>> {
    // Keeping from an act calls nothing: the prohibition is in the log.
    if (action.prohibition) return { ok: true };
    const { reading, sentence, session, answer } = action;
    const step = steps.get(action.roles) ?? {};
    steps.set(action.roles, step);
    const { asked } = step;
    delete step.asked;
    const picked = answer?.kind === "which" ? answer.entity : undefined;
    if (asked === "application" && picked && isValue(picked)) answered.set(sentence, picked.name!);
    if (asked === "place" && picked) step.landmark = picked;
    const found: Partial<Record<Slot, Entity>> = {};
    for (const role of CLAIM_ROLES) if (role !== ROLE.subject && action.roles[role]) found[memberText("form.roleLetter", role) as Slot] = action.roles[role]!;
    const landmark = firstPlace(reading.claim)?.hosted;
    if (landmark) {
      const before = step.landmark ?? action.place;
      const at: Referent<Entity> = before ? { kind: "one", entity: before } : await refer(landmark, { reading, sentence, session });
      if (at.kind === "none") return { ok: false, reason: "place: no referent" };
      if (at.kind === "several") {
        step.asked = "place";
        return { ok: false, ask: { kind: "which", about: "place: several referents", candidates: at.entities, role: ROLE.extraNoun, english: "Which one?" } };
      }
      step.landmark = at.entity;
      found.place = at.entity;
    }
    const acts = actsFor(reading, Object.fromEntries(Object.entries(found).map(([slot, e]) => [slot, [e]])), session, sentence);
    if (acts.length > 1) {
      step.asked = "application";
      return askApplication(acts, reading);
    }
    const fn = acts[0]!;
    // Nothing is looked for on behalf of an act that cannot run.
    const lacks = requiredSlots(fn).find((slot) => !found[slot]);
    if (lacks) return { ok: false, reason: `${fn.name} needs ${slotName(lacks)}` };
    const slots: Slots = {};
    for (const [slot, e] of Object.entries(found) as [Slot, Entity][]) {
      const v = isValue(e) ? e : e.type === "open" ? await settle(e, slot, action, fn) : await resolve(e, slot, action, fn);
      if ("ok" in v) return v;
      slots[slot] = v;
    }
    const done = await callTool(fn, reading.claim, slots, session, askerOf(session, answer, asked === "may"));
    if ("ok" in done) {
      if ("ask" in done) step.asked = "may";
      return done;
    }
    taken.set(done.made, { fn, claim: reading.claim, slots });
    const effects: Effect[] = [];
    for (const e of Object.values(found)) {
      if (e.type !== "described" || !e.made) continue;
      effects.push({ kind: "call", data: e.made });
      delete e.made;
    }
    return { ok: true, effects: [...effects, { kind: "call", data: done.made }] };
  }

  // ── What the host can't take ──

  /** Whether an act is the host's own: no doer named, *you*, or the host's name. */
  const isSelf = (doer: Term | undefined): boolean => {
    const s = doer && soughtBy(doer, names);
    return !s || (!("unread" in s) && (s.kind === "host" || (s.kind === "look" && "name" in s.look && s.look.name === name)));
  };

  /** A scenario of the host's own act, every clause of it one; any other scene is only logged. */
  const rehearses = (reading: Reading): boolean => forceOf(reading) === "statement" && clausesOf(reading).every((c) => statementKind(c).includes("scenario") && isSelf(c.claim.roles.subject) && actionsOn(rootOf(c)).length > 0);

  /** What of a command's clause no function takes, found with no call; `later` holds the sites whose term is not judged yet. */
  function clauseBeyond(clause: Reading, sentence: Reading, session: Session<Entity>, later?: ReadonlySet<Site>): string[] {
    if (!isSelf(clause.claim.roles.subject)) return ["/z/ is not the host"];
    const acts = actsFor(clause, {}, session, sentence);
    if (!acts.length) return functions.filter((f) => f.root === rootOf(clause)).map((f) => `${f.application} ${f.name} only answers: ask it as a question`);
    const parts = acts.map((fn) => partsBeyond(fn, clause, later));
    return parts.some((p) => !p.length) ? [] : [...new Set(parts.flat())];
  }

  /** Why the host cannot read a term in a command's role; a set that a query finds is judged by {@link setsBeyond}. */
  const unreadAt = (term: Term): string | undefined => (heldSet(term, names) && term.kind === "list" ? term.members.map((m) => unreadIn(m, names)).find((w) => w) : unreadIn(term, names));

  /** What of a command's clause one action does not take. */
  function partsBeyond(fn: UiFunction, { claim }: Reading, later?: ReadonlySet<Site>): string[] {
    const slots = new Set(fn.record.roles.map(slotOf));
    const place = firstPlace(claim);
    const out: string[] = [];
    for (const role of CLAIM_ROLES) {
      const term = claim.roles[role];
      if (!term || role === ROLE.subject) continue;
      const slot = memberText("form.roleLetter", role) as Slot;
      const unread = slots.has(slot) ? !later?.has(role) && unreadAt(term) : `${fn.name} takes none`;
      if (unread) out.push(`${slotName(slot)}: ${unread}`);
    }
    if (place) {
      // The hook is part of the call: *go in* is not *go to*.
      const same = fn.record.roles.some(({ place: p }) => "detail" in p && p.detail === place.key && sameValues(p.values, place.values));
      const unread = same ? !later?.has("place") && unreadAt(place.hosted!) : `${fn.name} takes none`;
      if (unread) out.push(`the place: ${unread}`);
    }
    // A detail no parameter takes would be dropped in silence; the loop names or runs a time hinge itself.
    for (const d of claim.details) if (d !== place && !d.key.startsWith("overlay:clause_hinge:")) out.push(`${d.kind} (${d.words.map((w) => w.raw).join(" ")}): ${fn.name} takes none`);
    if (claim.predicate.length) out.push(`/g/: ${fn.name} takes none`);
    return out;
  }

  /** What puts a command out of the host's reach by its call. */
  const callBeyond = (command: Reading): string[] => (command.frames.some((f) => f.family === "call" && f.party && !isSelf(f.party)) ? ["the call is to someone else"] : []);
  /** *Every* leaves its items out by what they are, which a described one is only once its query has run. */
  const leftOut = ({ claim }: Reading, session: Session<Entity>): string[] =>
    [...Object.values(claim.roles), firstPlace(claim)?.hosted].flatMap((t) => (isEvery(t) && t.members.some((m) => describes(m, session)) ? ["a described item left out of an *every*"] : []));

  /** The sets of a clause that a query would find, and of these why one has none. */
  const heldSets = (clause: Reading, session: Session<Entity>): Described[] => [...Object.values(clause.claim.roles), firstPlace(clause.claim)?.hosted].flatMap((t) => describedSet(t, clause, session) ?? []);
  const setsBeyond = (clause: Reading, session: Session<Entity>): string[] => heldSets(clause, session).flatMap((d) => ("why" in d ? [d.why] : []));

  async function commandParts(command: Reading, session: Session<Entity>, turn: readonly Reading[]): Promise<string[]> {
    const parts = [...callBeyond(command), ...clausesOf(command).flatMap((c) => [...clauseBeyond(c, command, session), ...leftOut(c, session), ...setsBeyond(c, session)])];
    if (parts.length) return parts;
    const out = new Set<string>();
    for (const step of stepsOf(await plan(command, session, { turn }))) {
      if (step.prohibition) continue;
      const slots: Partial<Record<Slot, readonly Entity[]>> = {};
      for (const [role, r] of Object.entries(step.roles) as [ClaimRole, Referent<Entity>][]) if (role !== ROLE.subject) slots[memberText("form.roleLetter", role) as Slot] = entities(r);
      const landmark = firstPlace(step.reading.claim)?.hosted;
      if (landmark) slots.place = entities(step.place ?? (await refer(landmark, { reading: step.reading, sentence: command, session })));
      const acts = actsFor(step.reading, slots, session, command);
      const missing = acts.map((fn) => missingStep(fn, slots));
      if (acts.length && missing.every((m) => m)) out.add(missing[0]!);
      for (const [slot, e] of (Object.entries(slots) as [Slot, readonly Entity[]][]).flatMap(([s, es]) => es.map((x) => [s, x] as const))) {
        if (e.type !== "described" || "why" in e) continue;
        const inputs: (string | undefined)[] = [];
        for (const fit of queriesFor(e, acts, slot, session)) inputs.push(missingStep(fit.fn, inputsOf(fit, await inputsBound(e.reading, fit, session))));
        if (inputs.every((m) => m)) out.add(inputs[0]!);
      }
    }
    return [...out];
  }

  /**
   * The queries a question may be for: those that fit its blank, or for a yes / no question that list one of its roles or its place.
   * Two that nothing tells apart (generic-ui.md#two-applications) are both here, and neither is called.
   */
  function queriesOf(question: Reading, session: Session<Entity>): QueryFit[] {
    const { claim: plain, negated } = positive(question.claim);
    // *Who does not hold it?* has every other person for an answer, and no query lists those.
    if (negated && blankSites(plain).length) return [];
    const claim = withoutNamed(plain, names);
    // A query would drop the description, as it would a frame.
    const sites = sitesOf(claim);
    if (sites.some((s) => describes(termAt(claim, s)!, session))) return [];
    const frames = commandFrames({ ...question, claim: plain });
    if (!frames.every((f) => passThrough(f, frames))) return [];
    const blanks = blankSites(claim);
    if (blanks.length > 1) return [];
    // What describes the blank (*at what red thing?*) would be dropped too, but for the application it names.
    const blank = blanks[0]?.blank;
    if (blank && "details" in blank && blank.details?.some((d) => holderIn(d, names) === undefined)) return [];
    const asked = sites.filter((s) => !blank || termAt(claim, s) === blank);
    const fits = functions.flatMap((fn) => asked.flatMap((s) => queryFit(fn, claim, s, tables) ?? []).slice(0, 1));
    if (fits.length < 2) return fits;
    const said = namesIn(question.claim, names);
    const named = fits.filter((f) => said.has(f.fn.application));
    if (named.length) return named;
    const left = telling(fits, (f) => !needDenied(f.fn, claimAsCall(f, claim), hostTerm, session.log, session.speaker));
    const want = wanted(left.map((f) => f.fn), rootOf(question), session);
    return left.filter((f) => want.includes(f.fn));
  }

  const inputsOf = (fit: QueryFit, bound: SiteReferents): Partial<Record<Slot, readonly Value[]>> => Object.fromEntries([...fit.inputs].map(([slot, s]) => [slot, entities(bound[s]).filter(isValue)]));
  const firstOf = (inputs: Partial<Record<Slot, readonly Value[]>>): Slots => Object.fromEntries(Object.entries(inputs).map(([slot, values]) => [slot, values[0]]));

  /** What a query's inputs refer to, each by itself and never by another query. */
  async function inputsBound(claimed: Reading, fit: QueryFit, session: Session<Entity>): Promise<SiteReferents> {
    const bound: SiteReferents = {};
    for (const site of fit.inputs.values()) bound[site] = await lookedUp(termAt(claimed.claim, site)!, { reading: claimed, ...(site === "place" ? {} : { role: site }), side: "query", session }, fit);
    return bound;
  }

  async function questionParts(question: Reading, session: Session<Entity>): Promise<string[]> {
    const missing: (string | undefined)[] = [];
    for (const fit of queriesOf(question, session)) missing.push(missingStep(fit.fn, inputsOf(fit, await inputsBound(question, fit, session))));
    return missing.length && missing.every((m) => m) ? [missing[0]!] : [];
  }

  /**
   * A question, answered by a query's values: each fills the blank, or for yes / no the asked role's value is among them.
   * No values answer a role's blank with *nothing*, as a claim that does not hold ({@link verdict}). A place that is not
   * among them, or that nothing was found for, is left to the log: a thing on the table is in the room as well.
   * *Does she not hold it?* is asked as *does she hold it?*, and the answer is the other one.
   */
  async function holds(whole: Claim, bound: Bound<Entity>, question: Reading, session: Session<Entity>, answer?: Answer<Entity>): Promise<Held[] | HeldRefusal> {
    const { claim, negated } = positive(whole);
    const held = await plainlyHolds(claim, bound, question, session, answer);
    return negated && Array.isArray(held) ? held.map((h) => ({ ...h, holds: !h.holds })) : held;
  }

  async function plainlyHolds(claim: Claim, bound: Bound<Entity>, question: Reading, session: Session<Entity>, answer?: Answer<Entity>): Promise<Held[] | HeldRefusal> {
    const [fit, ...others] = queriesOf(question, session);
    if (!fit) return [];
    if (others.length) {
      const fns = [fit, ...others].map((f) => f.fn);
      return { ok: false, reason: twoHave("question", fns), ask: whichApplication(fns.map((f) => f.application), tables) };
    }
    const { fn, site } = fit;
    const asked = blankSites(claim).find((b) => b.blank === termAt(claim, site));
    const landmark = termAt(claim, "place");
    // The loop refers the roles, and leaves a question's landmark to the host.
    const found: SiteReferents = { ...bound, ...(landmark && landmark.kind !== "blank" ? { place: await lookedUp(landmark, { reading: question, side: "query", session }) } : {}) };
    const noun = termAt(claim, site);
    // *A file*, with no one file found by the noun: the kinds of the query's values may still tell.
    const byKind = !asked && (found[site]?.kind ?? "none") === "none" && anyOfKind(noun);
    for (const s of [...fit.inputs.values(), ...(asked || byKind ? [] : [site])]) {
      const to = found[s];
      if (!to || to.kind === "none") return { ok: false, reason: `${s}: no referent` };
      if (to.kind === "several" && !(s === site && firstMention(termAt(claim, s)))) return { ok: false, reason: `${s}: several referents`, ...(s === "place" ? { ask: { english: "Which one?" } } : { which: s }) };
    }
    const slots = firstOf(inputsOf(fit, found));
    const done = await callTool(fn, queryCall(fit, claim), slots, session, askerOf(session, answer, true));
    if ("ask" in done) {
      invariant(session.unasked && done.ask.kind === "may", "a question the person asked is never held back to ask them");
      return { ok: false, reason: done.ask.about, may: done.ask };
    }
    if ("ok" in done) return done;
    const source = `${done.made.application} ${done.made.tool}`;
    if (byKind) {
      const kinds = done.values.map((v) => isOfKind(v, noun));
      if (kinds.includes(true)) return [{ holds: true, source }];
      if (kinds.includes(undefined)) return { ok: false, reason: `${site}: no referent` };
      return landmark ? [] : [{ holds: false, source }];
    }
    if (!asked) {
      const listed = entities(found[site]).some((v) => isValue(v) && done.values.includes(v));
      return listed || !landmark ? [{ holds: listed, source }] : [];
    }
    if (!done.values.length && site !== "place") return [{ holds: false, source, answers: { [asked.at]: nothingLeaf(site) } }];
    return done.values.map((v) => ({ holds: true, source, answers: { [asked.at]: { ...answerLeaf(v, site === "place" ? ROLE.extraNoun : site, tables), entity: v } } }));
  }

  /** The loop's own verdict, and *nothing* where a query found nothing and the log holds no answer either. */
  function verdict(question: Reading, matches: Match[], held: Held[]): Verdict {
    const told = defaultVerdict(question, matches, held);
    const nothing = held.filter((h) => !h.holds && h.answers).map((h) => ({ ...h, holds: true }));
    return told.kind === "unknown" && nothing.length ? defaultVerdict(question, matches, nothing) : told;
  }

  /** A plain first mention with nothing said of it but the application it is in: any one thing of its kind answers for it. */
  const anyOfKind = (t: Term | undefined): boolean => firstMention(t) && t?.kind === "thing" && !t.head.plural && t.details.every((d) => holderIn(d, names) !== undefined);

  // ── The host ──

  const stepBeyond: HostParts["stepBeyond"] = (clause, sentence, session, later) => [...callBeyond(sentence), ...clauseBeyond(clause, sentence, session, later), ...leftOut(clause, session), ...setsBeyond(clause, session)];
  const look: Lookup = async (fn, [claim, ...others], slots, session) => {
    invariant(claim, "a lookup is asked about by at least one claim");
    for (const other of others) {
      const gated = await gate(fn, other, slots, session, "host");
      if ("ok" in gated) return { why: "ask" in gated ? gated.ask.about : gated.reason };
    }
    const done = await callTool(fn, claim, slots, session, "host");
    return "values" in done ? done : { why: "ask" in done ? done.ask.about : done.reason };
  };
  const { foresee, resultsOf } = foreseer({
    functions,
    tables,
    hostTerm,
    doers: () => [self, ...selves()],
    actsFor,
    stepBeyond,
    missingStep,
    takes,
    entities: (r) => (r?.kind === "one" ? [r.entity] : r?.kind === "several" ? r.entities : []),
    refer,
    settle,
    resolve,
    argsOf,
    judge,
    look,
    twoHave: (fns) => twoHave("act", fns),
  });

  const onlyLogs = (reading: Reading): boolean => statementKind(reading)[0] === "norm";

  const host: Host<Entity> = {
    refer,
    members,
    // `refer` waits, so matching the log goes by root.
    referent: () => undefined,
    handler: (root) => {
      return actionsOn(root).length ? runStep : undefined;
    },
    holds,
    verdict,
    onlyLogs,
    accepts: async (reading, session, turn) => {
      atHand = turn;
      const force = forceOf(reading);
      if (force === "question") return questionParts(reading, session);
      if (force === "command") return onlyLogs(reading) ? [] : commandParts(reading, session, turn);
      if (force === "prohibition" || !rehearses(reading)) return [];
      const act = rehearsed(reading);
      const beyond = commandBeyond(act, "command", host).map((p) => p.name);
      // A scene calls nothing, and only a call says what such a set holds.
      const unseen = clausesOf(act).flatMap((c) => heldSets(c, session)).map((d) => ("why" in d ? d.why : `what «${d.text}» is takes a lookup, which a scenario doesn't make`));
      return beyond.length || unseen.length ? [...beyond, ...unseen] : commandParts(act, session, turn);
    },
    told: async (reading, session): Promise<Effect[]> => {
      if (!rehearses(reading)) return [];
      const scene = rehearsed(reading);
      const tree = await plan(scene, session);
      const steps: RehearsedStep[] = [];
      const looked = new Set<Entity>();
      for (const { path, roles, reading: act, place } of stepsOf(tree)) {
        const landmark = firstPlace(act.claim)?.hosted;
        const at = place ?? (landmark ? await refer(landmark, { reading: act, session }) : undefined);
        const slots: Filled = { ...(at ? { place: entities(at) } : {}) };
        for (const [role, r] of Object.entries(roles) as [ClaimRole, Referent<Entity>][]) if (role !== ROLE.subject) slots[memberText("form.roleLetter", role) as Slot] = entities(r);
        const acts = actsFor(act, slots, session, scene);
        for (const e of Object.values(slots).flat()) {
          if (e.type !== "described" || "why" in e || looked.has(e)) continue;
          looked.add(e);
          const slot = SLOTS_OF.find((s) => slots[s]?.includes(e))!;
          const fits = queriesFor(e, acts, slot, session);
          steps.push({ path, ...callOf(fits.map((f) => f.fn)), roles: await inputsBound(e.reading, fits[0]!, session) });
        }
        // A role that waits on the application is shown as the several things it may be.
        const shown = Object.fromEntries(Object.entries(roles).map(([r, to]) => [r, to?.kind === "one" && to.entity.type === "open" ? referentOf<Entity>(entities(to)) : to]));
        steps.push({ path, ...callOf(acts), roles: shown });
      }
      return [{ kind: "plan", data: { tree, steps } }];
    },
  };
  return {
    ...host,
    policy,
    foresee,
    rulingOn: async (fn, claim, slots, session) => rulingOf(await judge(fn, claim, Object.fromEntries(Object.entries(slots).map(([slot, v]) => [slot, intern(v)])), session)),
    look,
    stepBeyond: ({ reading, sentence, later = new Set() }, session) => stepBeyond(reading, sentence, session, later),
    resultsOf: (made, session) => {
      const call = taken.get(made);
      invariant(call, () => `${made.application} ${made.tool} is no call this host made for a step`);
      return resultsOf(call, session);
    },
    mayRepeat: (call) => {
      const binding = functionOf(call)?.binding;
      return binding?.protocol === PURE || binding?.repeat === true;
    },
    remember: intern,
    retake,
  };
}
