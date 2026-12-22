/**
 * The bounded evaluator (the bounded-evaluator plan, *the walk*): a command built from composing constructions runs as a
 * finite tree of handler calls with conditions at the branches. `evaluate` runs the tree; `plan` is its dry run.
 *
 * | Construction | Runs as |
 * |--------------|---------|
 * | *if*, *only if* hinge with a `blarl` condition | the condition asked as a yes / no question; *yes* runs the body, *no* does nothing, *can't say* does nothing and says so |
 * | clause sequence `xan`, `xam` | each member in text order; a refused member stops the rest |
 * | `xun` | as `xan`; the later member runs as a prohibition step |
 * | `xen` backup, `xel` | the first member; when it is refused, or its condition can't be told, the next |
 * | closed *every K* | `refer` on the list gives the set, less each leftover referred the same way; the body once per member of the set fixed at the start |
 * | and-list in one role | the body once per item, in text order, each item referred first; beyond with the verb's `-x` (run.ts) |
 * | closed *every K* or and-list as the first place detail's landmark | as in a role; the member is the step's `place` |
 * | pointing back | a role whose term is, or the reader links back to, a term already referred in this turn takes that term's entity, with no `refer` call; so does the first place detail's landmark, as the step's `place` |
 *
 * The evaluator calls only the host's `refer`, the yes / no question path ({@link askVerdict}: `ask`, `holds`, the
 * host's verdict or the default verdict) and `handler`; `plan` calls only `refer`. It reads the reading's
 * `claim.clauses`, each composing hinge's condition ({@link conditionOf}), the roles' list terms and their binder
 * frames, and the pronouns' antecedents, never the parse tree. What may reach it is the loop's `beyondBefore`
 * (run.ts): every frame on `PASS_THROUGH` or `COMPOSES` (host.ts), and every clause join on {@link CLAUSE_JOINS}.
 */
import {
  composes,
  conditionOf,
  firstPlace,
  hingeGloss,
  isAndList,
  isEvery,
  thenNotVerb,
  type Effect,
  type Host,
  type Referent,
  type ClaimRole,
  type Session,
  type Verdict,
} from "./host.js";
import { cannotSayDraft, firstReply, stepRefusedDraft, whichOneDraft, type Reply } from "./reply.js";
import { askVerdict, commandFrames, forceOf } from "./run.js";
import type { Detail, Frame, Reading, ReadingId, Term } from "./types.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { ROLE, roleCode } from "../parse/role-jobs.js";

/**
 * How the walk runs a clause join: each member in turn (`sequence`), each in turn with the later members denied
 * (`thenNot`, `xun`: the reader gives them a `vul` verb), or the first the host does not refuse (`backup`).
 */
export type JoinRun = "sequence" | "thenNot" | "backup";

/** The clause joins the walk runs, by join word. Any other join keeps a command beyond. */
export const CLAUSE_JOINS: Readonly<Record<string, JoinRun>> = { xan: "sequence", xam: "sequence", xun: "thenNot", xen: "backup", xel: "backup" };

/**
 * A clause join as the walk runs it: its members in text order, each a clause's reading or an earlier group the reader
 * closed as one (`a xan b xan c` is `xan(xan(a, b), c)`; a change of join word closes the clauses before it).
 */
export type JoinGroup = { join: string; run: JoinRun; members: (Reading | JoinGroup)[] };

/** A clause join, when the walk runs it: every member a clause or a group it runs, every part closed by the same join word. */
export function joinMembers(clauses: Term): JoinGroup | undefined {
  if (clauses.kind !== "list") return undefined;
  const join = clauses.join?.raw;
  const run = join !== undefined ? CLAUSE_JOINS[join] : undefined;
  if (!join || !run) return undefined;
  if (clauses.parts.some((p) => p.join && p.join.raw !== join)) return undefined;
  const members: (Reading | JoinGroup)[] = [];
  for (const m of clauses.members) {
    const member = m.kind === "clause" ? m.reading : joinMembers(m);
    if (!member) return undefined;
    members.push(member);
  }
  return { join, run, members };
}

/** Every clause reading of a join group, in text order. */
export const joinReadings = (group: JoinGroup): Reading[] => group.members.flatMap((m) => ("run" in m ? joinReadings(m) : [m]));

/**
 * A step's verb root, and whether it runs as a prohibition: the force's, or a `xun` member's denied verb
 * ({@link thenNotVerb}). Undefined when the verb is not a root. `sentence` is the sentence a clause-join member is in:
 * the act word is the sentence's and reaches each member by nesting (interpreter.md#boundaries), so the member's force
 * is read there.
 */
export function stepVerb(reading: Reading, sentence: Reading = reading): { root: string; prohibition: boolean } | undefined {
  const verb = reading.claim.verb;
  if (verb?.kind === "thing") return { root: verb.root, prohibition: forceOf(sentence) === "prohibition" };
  const denied = thenNotVerb(reading);
  return denied ? { root: denied.root, prohibition: true } : undefined;
}

/**
 * A role the walk runs once per member: a closed *every K* (`every`), or an and-list. `binder` is the frame that hosts
 * the list, when the reader gives one (an and-list of names has none). `place` is set when the list is the landmark of
 * the command's first place detail ({@link firstPlace}) rather than a role: each member is then the step's place, and
 * `role` is `b`, the case a hook's landmark takes.
 */
export type Each = { every: boolean; role: ClaimRole; list: Term; binder?: Frame; place?: Detail };

/** How a refusal names an {@link Each}: its role letter, or `place`. */
const eachName = (each: Each): string => (each.place ? "place" : each.role);

/**
 * The roles of a command the walk runs once per member, in role order, then its first place detail's landmark when it
 * is one. A prohibition has none (nothing composes it). `sentence` is the sentence a clause-join member is in, whose
 * act word the member takes ({@link stepVerb}).
 */
export function eachRoles(reading: Reading, sentence: Reading = reading): Each[] {
  if (forceOf(sentence) !== "command" || thenNotVerb(reading)) return [];
  const frames = commandFrames(reading);
  const each = (role: ClaimRole, list: Term | undefined, place?: Detail): Each[] => {
    const every = isEvery(list);
    if (!list || (!every && !isAndList(list))) return [];
    const binder = frames.find((f) => f.family === "binder" && f.hosted === list);
    return [{ every, role, list, ...(binder ? { binder } : {}), ...(place ? { place } : {}) }];
  };
  const place = firstPlace(reading.claim);
  return [...CLAIM_ROLES.flatMap((role) => each(role, reading.claim.roles[role])), ...(place ? each(ROLE.extraNoun, place.hosted, place) : [])];
}

/** A composing hinge on a command, its condition found: the hosted clause, or the sentence its `grounds` link names. */
export type ConditionHinge = { frame: Frame; sense: string; condition: Reading | undefined; grounds?: ReadingId };

/** The composing hinges on a command, outermost first. `turn` is the turn's readings, for a condition in the next sentence. */
export function conditionHinges(reading: Reading, turn: readonly Reading[] = []): ConditionHinge[] {
  const frames = commandFrames(reading);
  return frames.flatMap((frame) => {
    // A standing hinge (*if* under `hual`) is the order's trigger, which the loop asks (standing-orders.ts), not the walk.
    const row = frame.family === "hinge" ? composes(frame, frames, reading) : undefined;
    if (!row || row.standing) return [];
    const c = conditionOf(frame, reading, turn);
    return c ? [{ frame, sense: hingeGloss(frame) ?? "", condition: c.reading, ...(c.grounds ? { grounds: c.grounds } : {}) }] : [];
  });
}

/**
 * A node of the walk's tree. `path` names it from the command down: `m<i>` for a join's member, `if` for the body
 * under a condition, `e<i>` for the body run for an *every* or and-list member, joined by `/`; the root is `""`.
 *
 * - `step`: one handler call. In {@link plan}, `roles` holds what `refer` gave each role (or the member, or the earlier
 *   referent a pointing-back term takes); a role whose referent an earlier step would create shows as `none`. `place`
 *   is the first place detail's landmark, when it is a member or points back; any other landmark the host resolves.
 * - `condition`: the hinge's condition, asked as a yes / no question; `yes` runs, `no` is nothing (`null`).
 * - `join`: a clause join's members, run as {@link JoinRun} says.
 * - `each`: the body once per member of `role`'s list (`every`, or an and-list), one entry in `members` each; with
 *   `place`, of that place detail's landmark.
 */
export type PlanNode<E> =
  | { kind: "step"; path: string; reading: Reading; verb: string; prohibition: boolean; roles: Partial<Record<ClaimRole, Referent<E>>>; place?: Referent<E> }
  | { kind: "condition"; path: string; reading: Reading; hinge: Frame; sense: string; condition: Reading; grounds?: ReadingId; yes: PlanNode<E>; no: null }
  | { kind: "join"; path: string; reading: Reading; join: string; run: JoinRun; members: PlanNode<E>[] }
  | { kind: "each"; path: string; reading: Reading; every: boolean; role: ClaimRole; list: Term; binder?: Frame; place?: Detail; members: PlanNode<E>[] };

/** One handler call, as it ran: the turn's `steps` hold these in run order. */
export type StepResult<E = unknown> = {
  path: string;
  /** The reading the call ran: the command, or a join's member. */
  reading: ReadingId;
  /** The verb root. */
  verb: string;
  prohibition: boolean;
  /** The referred roles. */
  roles: Partial<Record<ClaimRole, E>>;
  /** The first place detail's landmark, when the evaluator gave it (a member, or a landmark pointing back). */
  place?: E;
  outcome: "ok" | "refused";
  /** The handler's reason, for `refused`. */
  refused?: string;
  effects: Effect[];
};

/** A condition, as it was asked. */
export type ConditionResult = { path: string; condition: ReadingId; verdict: Verdict };

/**
 * A command, run. `outcome` is `refused` when a step is refused (or a role refers to several or none, or a condition's
 * verdict is refused) and no backup catches it; the steps already run stay done and their effects are here.
 */
export type Evaluation<E = unknown> = {
  outcome: "ok" | "refused";
  refused?: string | undefined;
  steps: StepResult<E>[];
  conditions: ConditionResult[];
  effects: Effect[];
  replies: Reply[];
};

/** The terms referred so far in a turn, each with its referent (decision 7: what carries a result to the next step). */
export type Referred = Map<Term, Referent<unknown>>;

export type EvaluateOptions = {
  /** The turn's readings: a condition given as the next sentence is found here. */
  turn?: readonly Reading[];
  /** The player's line: a *which one?* reply is checked after it (fill-ask-jobs.md#short-replies). */
  text?: string;
  /** The turn's referred terms, shared by its commands (the loop passes one per turn); unset, a fresh one. */
  referred?: Referred;
};

/** A node of the walk before any host call. `sentence` is the command the walk started on: a join's member is read under its edge frames. */
type Shape =
  | { kind: "step"; reading: Reading; sentence: Reading; verb: string; prohibition: boolean }
  | { kind: "condition"; reading: Reading; hinge: ConditionHinge; condition: Reading; yes: Shape }
  | { kind: "join"; reading: Reading; join: string; run: JoinRun; members: Shape[] }
  | { kind: "each"; reading: Reading; sentence: Reading; each: Each; body: Shape };

const under = (path: string, seg: string): string => (path ? `${path}/${seg}` : seg);

/**
 * The walk's tree, with no host call: conditions outermost, then the clause join or the step. An *every* or and-list
 * whose binder the reader orders over a condition wraps it (the condition is asked per member); any other wraps the step.
 * A join's member is shaped under the same `sentence`, which holds the turn's edge frames (its act word, its calls).
 */
function shape(reading: Reading, turn: readonly Reading[], sentence: Reading = reading): Shape {
  const hinges = conditionHinges(reading, turn).filter((h) => h.condition);
  const joined = reading.claim.clauses ? joinMembers(reading.claim.clauses) : undefined;
  const group = (g: JoinGroup): Shape => ({ kind: "join", reading, join: g.join, run: g.run, members: g.members.map((m) => ("run" in m ? group(m) : shape(m, turn, sentence))) });
  const verb = stepVerb(reading, sentence);
  let s: Shape = joined ? group(joined) : { kind: "step", reading, sentence, verb: verb?.root ?? "", prohibition: verb?.prohibition ?? false };
  const eaches = joined ? [] : eachRoles(reading, sentence);
  const overHinge = (e: Each): boolean => !!e.binder && hinges.some((h) => reading.order.some((o) => o.over === e.binder && o.under === h.frame));
  const inner = eaches.filter((e) => !overHinge(e));
  for (const each of [...inner].reverse()) s = { kind: "each", reading, sentence, each, body: s };
  for (const hinge of [...hinges].reverse()) s = { kind: "condition", reading, hinge, condition: hinge.condition!, yes: s };
  for (const each of eaches.filter(overHinge).reverse()) s = { kind: "each", reading, sentence, each, body: s };
  return s;
}

/** Where a step's term is referred: the step's reading, and the sentence it is a clause-join member of (itself when it is none). */
type Site = { reading: Reading; sentence: Reading };

/** The referent a term takes from earlier in the turn: its own, or the one its antecedents lead back to. */
function linkedReferent<E>(term: Term, referred: Referred): Referent<E> | undefined {
  let t: Term = term;
  for (let i = 0; i < 32; i++) {
    const hit = referred.get(t);
    if (hit) return hit as Referent<E>;
    if (t.kind !== "pronoun" || !t.antecedent) return undefined;
    t = t.antecedent;
  }
  return undefined;
}

/**
 * A role's referent: taken from earlier in the turn, or asked of `refer`; one entity is kept for the rest of the turn.
 * A place detail's landmark is asked with no `role`. `at` is the step's reading and the sentence it is in.
 */
function referRole<E>(term: Term, role: ClaimRole | undefined, at: Site, session: Session<E>, referred: Referred): Referent<E> {
  const linked = linkedReferent<E>(term, referred);
  if (linked) return linked;
  const refer = session.host.refer;
  const referent: Referent<E> = refer ? refer(term, { ...at, ...(role ? { role } : {}), session }) : { kind: "none" };
  if (referent.kind === "one") referred.set(term, referent);
  return referent;
}

const entitiesOf = <E>(r: Referent<E>): E[] => (r.kind === "one" ? [r.entity] : r.kind === "several" ? r.entities : []);

/**
 * The members an `each` node runs over, fixed when it starts. *Every*: `refer` on the list (several is the set, one a
 * set of one, none an empty set), less each leftover item, referred the same way, compared by identity. An and-list:
 * each item referred in turn, whatever it gives.
 */
function membersOf<E>(each: Each, at: Site, session: Session<E>, referred: Referred): Referent<E>[] {
  const list = each.list;
  if (list.kind !== "list") return [];
  const role = each.place ? undefined : each.role;
  if (!each.every) return list.members.map((m) => referRole(m, role, at, session, referred));
  const refer = session.host.refer;
  const all = entitiesOf<E>(refer ? refer(list, { ...at, ...(role ? { role } : {}), session }) : { kind: "none" });
  const left = new Set(list.members.flatMap((m) => entitiesOf(referRole<E>(m, role, at, session, referred))));
  return all.filter((e) => !left.has(e)).map((entity) => ({ kind: "one", entity }));
}

/** The first place detail's landmark, when it takes a referent from earlier in the turn: an *every* or and-list member, or a term it points back to. */
function placeReferent<E>(reading: Reading, referred: Referred): Referent<E> | undefined {
  const hosted = firstPlace(reading.claim)?.hosted;
  return hosted ? linkedReferent<E>(hosted, referred) : undefined;
}

/** Run `body` with the list bound to `member`, then put back what the list was bound to before. */
function bindingEach<T>(referred: Referred, list: Term, member: Referent<unknown>, body: () => T): T {
  const before = referred.get(list);
  referred.set(list, member);
  const restore = (): void => void (before ? referred.set(list, before) : referred.delete(list));
  const out = body();
  if (out instanceof Promise) return out.finally(restore) as T;
  restore();
  return out;
}

/** The dry run: the tree of handler calls with their conditions, calling only `refer`. */
export function plan<E>(reading: Reading, session: Session<E>, options: EvaluateOptions = {}): PlanNode<E> {
  const referred: Referred = options.referred ?? new Map();
  const node = (s: Shape, path: string): PlanNode<E> => {
    if (s.kind === "join") return { kind: "join", path, reading: s.reading, join: s.join, run: s.run, members: s.members.map((m, i) => node(m, under(path, `m${i}`))) };
    if (s.kind === "condition") {
      const { frame, sense, grounds } = s.hinge;
      return { kind: "condition", path, reading: s.reading, hinge: frame, sense, condition: s.condition, ...(grounds ? { grounds } : {}), yes: node(s.yes, under(path, "if")), no: null };
    }
    if (s.kind === "each") {
      const { every, role, list, binder, place } = s.each;
      const members = membersOf(s.each, s, session, referred).map((m, i) => bindingEach(referred, list, m, () => node(s.body, under(path, `e${i}`))));
      return { kind: "each", path, reading: s.reading, every, role, list, ...(binder ? { binder } : {}), ...(place ? { place } : {}), members };
    }
    const roles: Partial<Record<ClaimRole, Referent<E>>> = {};
    for (const role of CLAIM_ROLES) {
      const term = s.reading.claim.roles[role];
      if (term) roles[role] = referRole(term, role, s, session, referred);
    }
    const place = placeReferent<E>(s.reading, referred);
    return { kind: "step", path, reading: s.reading, verb: s.verb, prohibition: s.prohibition, roles, ...(place ? { place } : {}) };
  };
  return node(shape(reading, options.turn ?? []), "");
}

/** What a node did: `cannotSay` is a condition that could not be told, which a backup catches and the turn counts as `ok`. */
type NodeOutcome = { outcome: "ok" | "refused" | "cannotSay"; refused?: string };

/** Run a command's walk: each condition asked and awaited, each step through the host alone. */
export async function evaluate<E>(reading: Reading, session: Session<E>, options: EvaluateOptions = {}): Promise<Evaluation<E>> {
  const { host, tables } = session;
  const referred: Referred = options.referred ?? new Map();
  const out: Evaluation<E> = { outcome: "ok", steps: [], conditions: [], effects: [], replies: [] };
  const push = (reply: Reply | undefined): void => void (reply && out.replies.push(reply));
  const whichOne = (role: ClaimRole, name: string = roleCode(role)): NodeOutcome => {
    push(firstReply("whichOne", [whichOneDraft(role)], tables, options.text !== undefined ? { before: options.text } : {}));
    return { outcome: "refused", refused: `${name}: several referents` };
  };

  const step = (s: Extract<Shape, { kind: "step" }>, path: string): NodeOutcome => {
    const r = s.reading;
    const handler = host.handler?.(s.verb);
    if (!handler) return { outcome: "refused", refused: `${s.verb}: no handler` };
    const roles: Partial<Record<ClaimRole, E>> = {};
    for (const role of CLAIM_ROLES) {
      const term = r.claim.roles[role];
      if (!term) continue;
      const referent = referRole(term, role, s, session, referred);
      if (referent.kind === "several") return whichOne(role);
      if (referent.kind === "none") return { outcome: "refused", refused: `${role}: no referent` };
      roles[role] = referent.entity;
    }
    const placed = placeReferent<E>(r, referred);
    if (placed?.kind === "several") return whichOne(ROLE.extraNoun, "place");
    const place = placed?.kind === "one" ? { place: placed.entity } : {};
    const result = handler({ reading: r, sentence: s.sentence, prohibition: s.prohibition, roles, ...place, session });
    const effects = result.ok ? (result.effects ?? []).map((e) => ({ reading: r.id, ...e })) : [];
    out.steps.push({ path, reading: r.id, verb: s.verb, prohibition: s.prohibition, roles, ...place, outcome: result.ok ? "ok" : "refused", ...(result.ok ? {} : { refused: result.reason }), effects });
    out.effects.push(...effects);
    if (result.ok) return { outcome: "ok" };
    const draft = stepRefusedDraft(r, Object.keys(roles) as ClaimRole[], tables);
    if (draft) push(firstReply("stepRefused", [draft], tables));
    return { outcome: "refused", refused: result.reason };
  };

  /**
   * The session a condition is asked in: its terms that point back take the turn's referents, through `refer`, and
   * through the host's own `referent` when it has one (one string or number entity is its own referent, as in
   * `referentOf`).
   */
  const asking = (): Session<E> => {
    const { refer, referent } = host;
    if ((!refer && !referent) || !referred.size) return session;
    const wrapped: Host<E> = { ...host };
    if (refer) wrapped.refer = (term, ctx) => linkedReferent<E>(term, referred) ?? refer(term, ctx);
    if (referent)
      wrapped.referent = (term, side, site) => {
        const linked = linkedReferent<E>(term, referred);
        if (linked?.kind === "one" && (typeof linked.entity === "string" || typeof linked.entity === "number")) return String(linked.entity);
        return referent(term, side, site);
      };
    return { ...session, host: wrapped };
  };

  const walk = async (s: Shape, path: string): Promise<NodeOutcome> => {
    if (s.kind === "step") return step(s, path);
    if (s.kind === "condition") {
      const { verdict } = await askVerdict(s.condition, asking());
      out.conditions.push({ path, condition: s.condition.id, verdict });
      if (verdict.kind === "refused") return { outcome: "refused", refused: verdict.reason };
      if (verdict.kind === "yes") return walk(s.yes, under(path, "if"));
      if (verdict.kind === "no") return { outcome: "ok" };
      push(firstReply("cannotSay", [cannotSayDraft(tables)], tables));
      return { outcome: "cannotSay" };
    }
    if (s.kind === "each") {
      const members = membersOf(s.each, s, session, referred);
      // An and-list item that refers to several or none refuses the node before any member runs.
      for (const m of members) {
        if (m.kind === "several") return whichOne(s.each.role, eachName(s.each));
        if (m.kind === "none") return { outcome: "refused", refused: `${eachName(s.each)}: no referent` };
      }
      let last: NodeOutcome = { outcome: "ok" };
      for (const [i, member] of members.entries()) {
        last = await bindingEach(referred, s.each.list, member, () => walk(s.body, under(path, `e${i}`)));
        if (last.outcome === "refused") return last;
      }
      return last;
    }
    let last: NodeOutcome = { outcome: "ok" };
    for (const [i, member] of s.members.entries()) {
      last = await walk(member, under(path, `m${i}`));
      if (s.run !== "backup" && last.outcome === "refused") return last;
      if (s.run === "backup" && last.outcome === "ok") return last;
    }
    return last;
  };

  const done = await walk(shape(reading, options.turn ?? []), "");
  if (done.outcome === "refused") return { ...out, outcome: "refused", refused: done.refused };
  return out;
}
