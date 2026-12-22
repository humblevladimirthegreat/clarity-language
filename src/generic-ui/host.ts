/**
 * The generic UI host (docs/meta/generic-ui.md): an interpreter host with no verbs of its own. Its handlers and queries
 * come from the applications' manifests, its values from their adapters, and every call goes through the permissions
 * check. The loop (src/interpret/run.ts) dispatches; this file reads readings only.
 */
import { checkPermission, type Silence } from "../agent/permissions/check.js";
import type { CommandCall } from "../agent/permissions/command.js";
import { CLAIM_ROLES, type ClaimRole } from "../interpret/claim-roles.js";
import { plan, joinMembers, joinReadings, type PlanNode } from "../interpret/evaluate.js";
import { blankSites, firstPlace, passThrough, type Action, type Bound, type Effect, type HandlerResult, type Held, type HeldRefusal, type Host, type ReferCtx, type Referent, type Refusal, type Session } from "../interpret/host.js";
import { statementKind } from "../interpret/kinds.js";
import type { Turn } from "../interpret/log.js";
import { commandBeyond, commandFrames, forceOf } from "../interpret/run.js";
import type { Claim, Frame, Reading, Term } from "../interpret/types.js";
import { invariant } from "../assert.js";
import { ENDING } from "../parse/ending-jobs.js";
import { ROLE, roleCode } from "../parse/role-jobs.js";
import { SERIES } from "../parse/series-jobs.js";
import type { ClassifyTables } from "../parse/classify.js";
import type { Adapter, Look } from "./adapter.js";
import { requiredSlots, slotOf, type Manifest, type Slot, type UiFunction } from "./manifest.js";
import { queryFit, type QueryFit } from "./query.js";
import { soughtBy, unreadIn } from "./terms.js";
import { answerLeaf, isNameWord, roleValue, show, valueKey, valueOf, written, type Value } from "./values.js";

/** An application: its manifest, and an adapter for each protocol its binding names. */
export type Application = { manifest: Manifest; adapters: Readonly<Record<string, Adapter>> };

export type UiHostOptions = {
  applications: readonly Application[];
  tables: ClassifyTables;
  /** The host's own name word: the agent of the permissions check, which grants and bans name. */
  name: string;
  /** The person's name word, for *I* and *me*; unset, a role that says *me* refers to no one. */
  person?: string;
  /** The standing policy, before the conversation's own turns. */
  policy?: readonly Turn[];
  silence?: Silence;
};

/**
 * One call, as an effect's `data`: what ran, with what, the check's basis, and each rule (a norm or a requirement, or a
 * turn of the policy) that the check could not read, so that a ban it missed is never silent.
 */
export type CallMade = { application: string; tool: string; args: Record<string, string | number>; basis: string; unreadRules?: string[] };

/** One step of a dry run: the call it would make, and what each role refers to. */
export type RehearsedStep = { path: string; application: string; tool: string; roles: Partial<Record<ClaimRole, Referent<Value>>> };

type Slots = Partial<Record<Slot, Value>>;
type Step = Extract<PlanNode<Value>, { kind: "step" }>;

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

function stepsOf(node: PlanNode<Value>): Step[] {
  if (node.kind === "step") return [node];
  return node.kind === "condition" ? stepsOf(node.yes) : node.members.flatMap(stepsOf);
}

const sameValues = (a: Record<string, string>, b: Record<string, string>): boolean => Object.keys({ ...a, ...b }).every((k) => a[k] === b[k]);
const slotName = (slot: Slot): string => (slot === "place" ? "the place" : `/${slot}/`);
const entities = (r: Referent<Value> | undefined): Value[] => (r?.kind === "one" ? [r.entity] : r?.kind === "several" ? r.entities : []);
const rootOf = (reading: Reading): string | undefined => (reading.claim.verb?.kind === "thing" ? reading.claim.verb.root : undefined);

/** A first mention: any one of its kind answers a yes / no question. */
const firstMention = (t: Term | undefined): boolean => t?.kind === "thing" && !t.named && t.values?.["ending"] === ENDING.concrete;

/** The generic host over some applications; throws on a name that is no name word, two applications of one name, or a protocol with no adapter. */
export function createUiHost(options: UiHostOptions): Host<Value> {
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

  // One object per value, since the walk compares referents by identity.
  const known = new Map<string, Value>();
  const intern = (v: Value): Value => {
    const key = valueKey(v);
    const same = known.get(key);
    if (same) return Object.assign(same, { ...v, ...same });
    known.set(key, v);
    return v;
  };
  const self: Value = intern({ type: "string", value: name, name });

  /** The one action on a root; undefined when there is none, or two applications have one. */
  const actionOn = (root: string | undefined): UiFunction | undefined => {
    const on = functions.filter((f) => f.root === root && !f.query);
    return on.length === 1 ? on[0] : undefined;
  };

  async function lookUp(look: Look): Promise<Value[]> {
    if ("name" in look && look.name === name) return [self];
    const out = new Set<Value>();
    for (const { manifest, adapters } of applications)
      for (const adapter of Object.values(adapters))
        for (const { own, ...raw } of (await adapter.find?.(look)) ?? []) out.add(intern(valueOf(raw, own ? "handle" : typeof raw.value === "number" ? "number" : "string", manifest.application)));
    return [...out];
  }

  const paramAt = (fn: UiFunction, slot: Slot) => Object.values(fn.binding.params).find((p) => p.from === slot);
  const takes = (fn: UiFunction, slot: Slot, v: Value): boolean => {
    const param = paramAt(fn, slot);
    return !param || written(v, param.as, fn.application) !== undefined;
  };

  /** What a term refers to. In a command's role, what the command's tool can take comes before what it cannot. */
  async function refer(term: Term, ctx: ReferCtx<Value>): Promise<Referent<Value>> {
    const sought = soughtBy(term, tables);
    if ("unread" in sought) return { kind: "none" };
    let found: Value[];
    if (sought.kind === "host") found = [self];
    else if (sought.kind === "value") found = [intern(valueOf(sought, typeof sought.value === "number" ? "number" : "string", name))];
    else if (sought.kind === "look") found = await lookUp(sought.look);
    else {
      found = person === undefined ? [] : await lookUp({ name: person });
      if (person !== undefined && !found.length) found = [intern({ type: "string", value: person, name: person })];
    }
    const fn = ctx.side || !ctx.reading ? undefined : actionOn(rootOf(ctx.reading));
    const slot = ctx.role ? (roleCode(ctx.role) as Slot) : "place";
    const fit = fn ? found.filter((v) => takes(fn, slot, v)) : [];
    if (fit.length) found = fit;
    return found.length === 0 ? { kind: "none" } : found.length === 1 ? { kind: "one", entity: found[0]! } : { kind: "several", entities: found };
  }

  /** The step a planner would add before `fn`, when it cannot take a value; undefined when it can take each. */
  function missingStep(fn: UiFunction, slots: Partial<Record<Slot, readonly Value[]>>): string | undefined {
    for (const [slot, values] of Object.entries(slots) as [Slot, readonly Value[]][]) {
      const v = values[0];
      if (!v || values.some((x) => takes(fn, slot, x))) continue;
      const is = v.type === "handle" ? `a handle of ${v.application}` : `a ${v.type}`;
      const as = paramAt(fn, slot)!.as;
      return `${slotName(slot)} ${show(v)} is ${is}: a step that turns it into ${as === "handle" ? `a handle of ${fn.application}` : `a ${as}`} for ${fn.name} is missing`;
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

  /** The check's basis for an act of the host's; a person's own command or question is held back only by `forbidden`. */
  async function gate(claim: Claim, slots: Slots, session: Session<Value>): Promise<Pick<CallMade, "basis" | "unreadRules"> | Refusal> {
    const turns = [...policy, ...session.log.entries].map(({ speaker, text }, at) => ({ speaker, at, text }));
    const roles: NonNullable<CommandCall["roles"]> = {};
    if (slots.d) roles.object = roleValue(slots.d);
    if (slots.b) roles.extraNoun = roleValue(slots.b);
    const { basis, act, unread } = await checkPermission(turns, { claim, agent: name, roles }, { tables, ...(silence ? { silence } : {}) });
    if (basis === "forbidden") return { ok: false, reason: `forbidden${act === undefined ? "" : `: ${act}`}` };
    const isRule = (at: number): boolean => at < policy.length || session.log.entries[at - policy.length]!.readings.some((r) => statementKind(r).some((k) => k === "norm" || k === "requirement"));
    const unreadRules = unread.filter((u) => isRule(u.at)).map((u) => u.text);
    return { basis, ...(unreadRules.length ? { unreadRules } : {}) };
  }

  /** Gate and make one call. */
  async function callTool(fn: UiFunction, claim: Claim, slots: Slots, session: Session<Value>): Promise<{ made: CallMade; values: Value[] } | Refusal> {
    const given = argsOf(fn, slots);
    if ("why" in given) return { ok: false, reason: given.why };
    const gated = await gate(claim, slots, session);
    if ("ok" in gated) return gated;
    const { tool, returns } = fn.binding;
    const result = await adapterOf(fn).call(tool, given.args);
    if (!result.ok) return { ok: false, reason: `${fn.application} ${tool}: ${result.reason}` };
    const values = returns ? (result.values ?? []).map((raw) => intern(valueOf(raw, returns, fn.application))) : [];
    return { made: { application: fn.application, tool, args: given.args, ...gated }, values };
  }

  async function runStep(fn: UiFunction, action: Action<Value>): Promise<HandlerResult<Value>> {
    // Keeping from an act calls nothing: the prohibition is in the log.
    if (action.prohibition) return { ok: true };
    const { reading, session } = action;
    const slots: Slots = {};
    for (const role of CLAIM_ROLES) if (role !== ROLE.subject && action.roles[role]) slots[roleCode(role) as Slot] = action.roles[role]!;
    const landmark = firstPlace(reading.claim)?.hosted;
    if (landmark) {
      const at: Referent<Value> = action.answer?.kind === "which" ? { kind: "one", entity: action.answer.entity } : action.place ? { kind: "one", entity: action.place } : await refer(landmark, { reading, session });
      if (at.kind === "none") return { ok: false, reason: "place: no referent" };
      if (at.kind === "several") return { ok: false, ask: { kind: "which", about: "place: several referents", candidates: at.entities, role: ROLE.extraNoun, english: "Which one?" } };
      slots.place = at.entity;
    }
    const done = await callTool(fn, reading.claim, slots, session);
    return "ok" in done ? done : { ok: true, effects: [{ kind: "call", data: done.made }] };
  }

  /** Whether an act is the host's own: no doer named, *you*, or the host's name. */
  const isSelf = (doer: Term | undefined): boolean => {
    const s = doer && soughtBy(doer, tables);
    return !s || (!("unread" in s) && (s.kind === "host" || (s.kind === "look" && "name" in s.look && s.look.name === name)));
  };

  /** A scenario of the host's own act, every clause of it one; any other scene is only logged. */
  const rehearses = (reading: Reading): boolean => forceOf(reading) === "statement" && clausesOf(reading).every((c) => statementKind(c).includes("scenario") && isSelf(c.claim.roles.subject) && !!actionOn(rootOf(c)));

  /** What of a command's clause no function takes, found with no call. */
  function clauseBeyond(clause: Reading): string[] {
    const { claim } = clause;
    const root = rootOf(clause);
    const on = functions.filter((f) => f.root === root);
    const fn = actionOn(root);
    if (!isSelf(claim.roles.subject)) return ["/z/ is not the host"];
    if (!fn) {
      const actions = on.filter((f) => !f.query);
      if (actions.length) return [`two applications have this act: ${actions.map((f) => `${f.application} ${f.name}`).join(", ")}`];
      return on.map((f) => `${f.application} ${f.name} only answers: ask it as a question`);
    }
    const slots = new Set(fn.record.roles.map(slotOf));
    const place = firstPlace(claim);
    const out: string[] = [];
    for (const role of CLAIM_ROLES) {
      const term = claim.roles[role];
      if (!term || role === ROLE.subject) continue;
      const slot = roleCode(role) as Slot;
      const unread = slots.has(slot) ? unreadIn(term, tables) : `${fn.name} takes none`;
      if (unread) out.push(`${slotName(slot)}: ${unread}`);
    }
    if (place) {
      // The hook is part of the call: *go in* is not *go to*.
      const same = fn.record.roles.some(({ place: p }) => "detail" in p && p.detail === place.key && sameValues(p.values, place.values));
      const unread = same ? unreadIn(place.hosted!, tables) : `${fn.name} takes none`;
      if (unread) out.push(`the place: ${unread}`);
    }
    // A detail no parameter takes would be dropped in silence; the loop names or runs a time hinge itself.
    for (const d of claim.details) if (d !== place && !d.key.startsWith("overlay:clause_hinge:")) out.push(`${d.kind} (${d.words.map((w) => w.raw).join(" ")}): ${fn.name} takes none`);
    if (claim.predicate.length) out.push(`/g/: ${fn.name} takes none`);
    return out;
  }

  async function commandParts(command: Reading, session: Session<Value>, turn: readonly Reading[]): Promise<string[]> {
    const called = command.frames.some((f) => f.family === "call" && f.party && !isSelf(f.party));
    const parts = [...(called ? ["the call is to someone else"] : []), ...clausesOf(command).flatMap(clauseBeyond)];
    if (parts.length) return parts;
    const out = new Set<string>();
    for (const step of stepsOf(await plan(command, session, { turn }))) {
      const fn = actionOn(step.verb);
      if (!fn || step.prohibition) continue;
      const slots: Partial<Record<Slot, readonly Value[]>> = {};
      for (const [role, r] of Object.entries(step.roles) as [ClaimRole, Referent<Value>][]) if (role !== ROLE.subject) slots[roleCode(role) as Slot] = entities(r);
      const landmark = firstPlace(step.reading.claim)?.hosted;
      if (landmark) slots.place = entities(step.place ?? (await refer(landmark, { reading: step.reading, session })));
      const missing = missingStep(fn, slots);
      if (missing) out.add(missing);
    }
    return [...out];
  }

  /** The query a question is for: the one that fits its blank, or for a yes / no question the one that lists one of its roles. */
  function queryFor(question: Reading): QueryFit | { why: string } | undefined {
    const { claim } = question;
    const frames = commandFrames(question);
    if (!frames.every((f) => passThrough(f, frames))) return undefined;
    const blanks = blankSites(claim);
    if (blanks.length > 1) return undefined;
    const asked = (Object.keys(claim.roles) as ClaimRole[]).filter((r) => (blanks.length ? claim.roles[r] === blanks[0]!.blank : true));
    const fits = functions.flatMap((fn) => asked.flatMap((r) => queryFit(fn, claim, r) ?? []).slice(0, 1));
    return fits.length > 1 ? { why: `two queries answer this: ${fits.map((f) => `${f.fn.application} ${f.fn.name}`).join(", ")}` } : fits[0];
  }

  const inputsOf = (fit: QueryFit, bound: Bound<Value>): Partial<Record<Slot, readonly Value[]>> => Object.fromEntries([...fit.inputs].map(([slot, r]) => [slot, entities(bound[r])]));

  async function questionParts(question: Reading, session: Session<Value>): Promise<string[]> {
    const fit = queryFor(question);
    if (!fit) return [];
    if ("why" in fit) return [fit.why];
    const bound: Bound<Value> = {};
    for (const role of fit.inputs.values()) bound[role] = await refer(question.claim.roles[role]!, { reading: question, role, side: "query", session });
    const missing = missingStep(fit.fn, inputsOf(fit, bound));
    return missing ? [missing] : [];
  }

  /** A question, answered by a query's values: each fills the blank, or for yes / no the asked role's value is among them. */
  async function holds(claim: Claim, bound: Bound<Value>, question: Reading, session: Session<Value>): Promise<Held[] | HeldRefusal> {
    const fit = queryFor(question);
    if (!fit) return [];
    if ("why" in fit) return { ok: false, reason: fit.why };
    const { fn, role } = fit;
    const blank = claim.roles[role]?.kind === "blank";
    for (const r of [...fit.inputs.values(), ...(blank ? [] : [role])]) {
      const to = bound[r];
      if (!to || to.kind === "none") return { ok: false, reason: `${r}: no referent` };
      if (to.kind === "several" && !(r === role && firstMention(claim.roles[r]))) return { ok: false, reason: `${r}: several referents`, which: r };
    }
    const slots: Slots = Object.fromEntries(Object.entries(inputsOf(fit, bound)).map(([slot, values]) => [slot, values[0]]));
    // The act the check reads is the query's own call, with its inputs, and the host as its doer.
    const call = fn.record.calls[0]!.reading.claim;
    const roles = Object.fromEntries(Object.entries(call.roles).filter(([r]) => r !== ROLE.subject && slots[roleCode(r as ClaimRole) as Slot]));
    const done = await callTool(fn, { ...(call.verb ? { verb: call.verb } : {}), roles, predicate: [], details: [] }, slots, session);
    if ("ok" in done) return done;
    const source = `${done.made.application} ${done.made.tool}`;
    if (!blank) return [{ holds: entities(bound[role]).some((v) => done.values.includes(v)), source }];
    const letter = roleCode(role);
    return done.values.map((v) => ({ holds: true, source, answers: { [letter]: answerLeaf(v, letter, tables) } }));
  }

  const onlyLogs = (reading: Reading): boolean => statementKind(reading)[0] === "norm";

  const host: Host<Value> = {
    refer,
    // `refer` waits, so matching the log goes by root.
    referent: () => undefined,
    handler: (root) => {
      const fn = actionOn(root);
      return fn && ((action) => runStep(fn, action));
    },
    holds,
    onlyLogs,
    accepts: async (reading, session, turn) => {
      const force = forceOf(reading);
      if (force === "question") return questionParts(reading, session);
      if (force === "command") return onlyLogs(reading) ? [] : commandParts(reading, session, turn);
      if (force === "prohibition" || !rehearses(reading)) return [];
      const act = rehearsed(reading);
      const beyond = commandBeyond(act, "command", host).map((p) => p.name);
      return beyond.length ? beyond : commandParts(act, session, turn);
    },
    told: async (reading, session): Promise<Effect[]> => {
      if (!rehearses(reading)) return [];
      const tree = await plan(rehearsed(reading), session);
      const steps: RehearsedStep[] = stepsOf(tree).map(({ path, verb, roles }) => {
        const fn = actionOn(verb)!;
        return { path, application: fn.application, tool: fn.binding.tool, roles };
      });
      return [{ kind: "plan", data: { tree, steps } }];
    },
  };
  return host;
}
