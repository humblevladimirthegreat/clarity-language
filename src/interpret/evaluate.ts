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
  hingeGloss,
  isAndList,
  isEvery,
  thenNotVerb,
  type Action,
  type Answer,
  type Effect,
  type Host,
  type MembersFound,
  type Question,
  type Referent,
  type ClaimRole,
  type Session,
  type Verdict,
} from "./host.js";
import { firstPlace } from "./steps.js";
import { invariant } from "../assert.js";
import { askedDrafts, askReply, cannotSayDraft, firstReply, stepRefusedDraft, whichQuestion, type Reply } from "./reply.js";
import { askVerdict, commandFrames, forceOf } from "./run.js";
import { commandBefore, startsWithThen } from "./then-stops.js";
import type { Detail, Frame, Reading, ReadingId, Term } from "./types.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import type { Ending, LexWord, Series } from "../parse/types.js";

/**
 * How the walk runs a clause join: each member in turn (`sequence`), each in turn though the text gives no order
 * (`anyOrder`, `xam`), each in turn with the later members denied (`thenNot`, `xun`: the reader gives them a `vul` verb),
 * or the first the host does not refuse (`backup`).
 */
export type JoinRun = "sequence" | "anyOrder" | "thenNot" | "backup";

/**
 * The clause joins the walk runs, by the join word's series and ending: `xan`, `xam`, `xun`, `xen` and `xel`. Any other
 * join keeps a command beyond.
 */
export const CLAUSE_JOINS: Readonly<Partial<Record<Series, Readonly<Partial<Record<Ending, JoinRun>>>>>> = {
  [SERIES.and]: { [ENDING.named]: "sequence", [ENDING.abstract]: "anyOrder" },
  [SERIES.not]: { [ENDING.named]: "thenNot" },
  [SERIES.orExactlyOne]: { [ENDING.named]: "backup", [ENDING.concrete]: "backup" },
};

/** How the walk runs the clauses a join word joins ({@link CLAUSE_JOINS}); undefined for a join it does not run. */
function joinRun({ pos, family, ending, plural }: LexWord): JoinRun | undefined {
  if (pos !== ROLE.joiner || family.kind !== "joinMarker" || family.hook || plural || ending === undefined) return undefined;
  return CLAUSE_JOINS[family.series]?.[ending];
}

/**
 * A clause join as the walk runs it: its members in text order, each a clause's reading or an earlier group the reader
 * closed as one (`a xan b xan c` is `xan(xan(a, b), c)`; a change of join word closes the clauses before it).
 */
export type JoinGroup = { join: string; run: JoinRun; members: (Reading | JoinGroup)[] };

/** A clause join, when the walk runs it: every member a clause or a group it runs, every part closed by the same join word. */
export function joinMembers(clauses: Term): JoinGroup | undefined {
  if (clauses.kind !== "list") return undefined;
  const { join } = clauses;
  const run = join && joinRun(join);
  if (!run) return undefined;
  if (clauses.parts.some((p) => p.join && p.join.raw !== join.raw)) return undefined;
  const members: (Reading | JoinGroup)[] = [];
  for (const m of clauses.members) {
    const member = m.kind === "clause" ? m.reading : joinMembers(m);
    if (!member) return undefined;
    members.push(member);
  }
  return { join: join.raw, run, members };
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

/** Whether a set given in an earlier step reaches this one: the binder's word, with no list of its own here (universals-domains.md#bound-tags). */
export const reached = (f: Frame): boolean => f.key === "joinSeries:everythingBut" && f.family === "binder" && !f.hosted;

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

/** A command's dry run. `after`: it starts with `xan` or `xun`, so when this command of the turn is not done, no call here is made (then-stops.ts). */
export type Plan<E> = PlanNode<E> & { after?: ReadingId };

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
  /**
   * A step's question to the person, when the walk stopped on one: `outcome` is then `refused`, with the question's
   * `about`, and the walk waits on `asked.resume` or `asked.drop` (interpreter-hosts.md#the-host).
   */
  asked?: Asked<E>;
};

/** The terms referred so far in a turn, each with its referent (decision 7: what carries a result to the next step). */
export type Referred = Map<Term, Referent<unknown>>;

/**
 * What a question to the person comes after: the person's words up to the sentence that asked, after which the question
 * is checked (a *which one?* is a short reply, fill-ask-jobs.md#short-replies), and whether more of their turn follows,
 * so that the question has to say which sentence it is about.
 */
export type AskedAfter = { before: string; follows: boolean };

export type EvaluateOptions = {
  /** The turn's readings: a condition given as the next sentence is found here. */
  turn?: readonly Reading[];
  /** What a step's question comes after, worked out when one asks; unset, nothing. */
  after?: () => AskedAfter;
  /** The turn's referred terms, shared by its commands (the loop passes one per turn); unset, a fresh one. */
  referred?: Referred;
};

/** A node of the walk before any host call. `sentence` is the command the walk started on: a join's member is read under its edge frames. */
export type Shape =
  | { kind: "step"; reading: Reading; sentence: Reading; verb: string; prohibition: boolean }
  | { kind: "condition"; reading: Reading; hinge: ConditionHinge; condition: Reading; yes: Shape }
  | { kind: "join"; reading: Reading; join: string; run: JoinRun; members: Shape[] }
  | { kind: "each"; reading: Reading; sentence: Reading; each: Each; body: Shape };

const under = (path: string, seg: string): string => (path ? `${path}/${seg}` : seg);

/** *If A and B* is two conditions, each asked for itself; any other join of clauses is one, which nothing answers. */
function eachCondition(condition: Reading): Reading[] {
  const joined = !condition.frames.length && condition.claim.clauses ? joinMembers(condition.claim.clauses) : undefined;
  const all = joined?.run === "anyOrder" ? joined.members.flatMap((m) => ("run" in m ? [undefined] : eachCondition(m))) : [undefined];
  return all.every((c) => c !== undefined) ? all : [condition];
}

/**
 * The walk's tree, with no host call: conditions outermost, then the clause join or the step. An *every* or and-list
 * whose binder the reader orders over a condition wraps it (the condition is asked per member); any other wraps the step.
 * A join's member is shaped under the same `sentence`, which holds the turn's edge frames (its act word, its calls).
 */
export function shape(reading: Reading, turn: readonly Reading[], sentence: Reading = reading): Shape {
  const hinges = conditionHinges(reading, turn).filter((h) => h.condition);
  const joined = reading.claim.clauses ? joinMembers(reading.claim.clauses) : undefined;
  const group = (g: JoinGroup): Shape => ({ kind: "join", reading, join: g.join, run: g.run, members: g.members.map((m) => ("run" in m ? group(m) : shape(m, turn, sentence))) });
  const verb = stepVerb(reading, sentence);
  let s: Shape = joined ? group(joined) : { kind: "step", reading, sentence, verb: verb?.root ?? "", prohibition: verb?.prohibition ?? false };
  const eaches = joined ? [] : eachRoles(reading, sentence);
  const overHinge = (e: Each): boolean => !!e.binder && hinges.some((h) => reading.order.some((o) => o.over === e.binder && o.under === h.frame));
  const inner = eaches.filter((e) => !overHinge(e));
  for (const each of [...inner].reverse()) s = { kind: "each", reading, sentence, each, body: s };
  for (const { hinge, condition } of hinges.flatMap((h) => eachCondition(h.condition!).map((c) => ({ hinge: h, condition: c }))).reverse()) s = { kind: "condition", reading, hinge, condition, yes: s };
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
async function referRole<E>(term: Term, role: ClaimRole | undefined, at: Site, session: Session<E>, referred: Referred): Promise<Referent<E>> {
  const linked = linkedReferent<E>(term, referred);
  if (linked) return linked;
  const refer = session.host.refer;
  const referent: Referent<E> = refer ? await refer(term, { ...at, ...(role ? { role } : {}), session }) : { kind: "none" };
  if (referent.kind === "one") referred.set(term, referent);
  return referent;
}

const entitiesOf = <E>(r: Referent<E>): E[] => (r.kind === "one" ? [r.entity] : r.kind === "several" ? r.entities : []);

/**
 * The members an `each` node runs over, fixed when it starts. *Every*: `refer` on the list (several is the set, one a
 * set of one, none an empty set), less each leftover item, referred the same way, compared by identity. An and-list:
 * each item referred in turn, whatever it gives.
 */
export async function membersOf<E>(each: Each, at: Site, session: Session<E>, referred: Referred, found?: readonly E[]): Promise<Referent<E>[]> {
  const list = each.list;
  if (list.kind !== "list") return [];
  const role = each.place ? undefined : each.role;
  const items = async (): Promise<Referent<E>[]> => {
    const out: Referent<E>[] = [];
    // In text order, one at a time: an item may point back to one referred before it.
    for (const m of list.members) out.push(await referRole<E>(m, role, at, session, referred));
    return out;
  };
  if (!each.every) return items();
  const refer = session.host.refer;
  const all = found ?? entitiesOf<E>(refer ? await refer(list, { ...at, ...(role ? { role } : {}), session }) : { kind: "none" });
  const left = new Set((await items()).flatMap((m) => entitiesOf(m)));
  return all.filter((e) => !left.has(e)).map((entity) => ({ kind: "one", entity }));
}

/** The first place detail's landmark, when it takes a referent from earlier in the turn: an *every* or and-list member, or a term it points back to. */
function placeReferent<E>(reading: Reading, referred: Referred): Referent<E> | undefined {
  const hosted = firstPlace(reading.claim)?.hosted;
  return hosted ? linkedReferent<E>(hosted, referred) : undefined;
}

/** What a step's terms refer to, its handler not called: each role, and its landmark when that points back or is a set's member. */
export async function stepReferents<E>(at: Site, session: Session<E>, referred: Referred): Promise<{ roles: Partial<Record<ClaimRole, Referent<E>>>; place?: Referent<E> }> {
  const roles: Partial<Record<ClaimRole, Referent<E>>> = {};
  for (const role of CLAIM_ROLES) {
    const term = at.reading.claim.roles[role];
    if (term) roles[role] = await referRole(term, role, at, session, referred);
  }
  const place = placeReferent<E>(at.reading, referred);
  return { roles, ...(place ? { place } : {}) };
}

/** Run `body` with the list bound to `member`, then put back what the list was bound to before. */
export function bindingEach<T>(referred: Referred, list: Term, member: Referent<unknown>, body: () => T): T {
  const before = referred.get(list);
  referred.set(list, member);
  const restore = (): void => void (before ? referred.set(list, before) : referred.delete(list));
  const out = body();
  if (out instanceof Promise) return out.finally(restore) as T;
  restore();
  return out;
}

/**
 * The dry run: the tree of handler calls with their conditions, calling only `refer`, each call awaited in walk order, and
 * the command of `options.turn` it waits on when it starts with `xan` or `xun`.
 */
export async function plan<E>(reading: Reading, session: Session<E>, options: EvaluateOptions = {}): Promise<Plan<E>> {
  const referred: Referred = options.referred ?? new Map();
  const node = async (s: Shape, path: string): Promise<PlanNode<E>> => {
    if (s.kind === "join") {
      const members: PlanNode<E>[] = [];
      for (const [i, m] of s.members.entries()) members.push(await node(m, under(path, `m${i}`)));
      return { kind: "join", path, reading: s.reading, join: s.join, run: s.run, members };
    }
    if (s.kind === "condition") {
      const { frame, sense, grounds } = s.hinge;
      return { kind: "condition", path, reading: s.reading, hinge: frame, sense, condition: s.condition, ...(grounds ? { grounds } : {}), yes: await node(s.yes, under(path, "if")), no: null };
    }
    if (s.kind === "each") {
      const { every, role, list, binder, place } = s.each;
      const members: PlanNode<E>[] = [];
      for (const [i, m] of (await membersOf(s.each, s, session, referred)).entries()) members.push(await bindingEach(referred, list, m, () => node(s.body, under(path, `e${i}`))));
      return { kind: "each", path, reading: s.reading, every, role, list, ...(binder ? { binder } : {}), ...(place ? { place } : {}), members };
    }
    return { kind: "step", path, reading: s.reading, verb: s.verb, prohibition: s.prohibition, ...(await stepReferents(s, session, referred)) };
  };
  const turn = options.turn ?? [];
  const before = startsWithThen(reading) ? commandBefore(turn.slice(0, Math.max(turn.indexOf(reading), 0))) : undefined;
  return { ...(await node(shape(reading, turn), "")), ...(before ? { after: before.id } : {}) };
}

/**
 * A step's question, waiting: the turn ended with it (run.ts keeps it as the session's `pending`). `resume` goes on
 * from the step that asked, with the person's answer, and gives what ran from there; `drop` ends the walk with no
 * host call, and no backup starts.
 */
export type Asked<E> = {
  /** The step that asked: its reading, and the sentence it is in. */
  step: Reading;
  sentence: Reading;
  question: Question<E>;
  resume: (answer: Answer<E>) => Promise<Evaluation<E>>;
  drop: () => Promise<void>;
};

/** What a node did: `cannotSay` is a condition that could not be told, which a backup catches and the turn counts as `ok`. */
type NodeOutcome = { outcome: "ok" | "refused" | "cannotSay" | "dropped"; refused?: string };

/** The walk was dropped while a step's question waited: every node above returns it at once, and no backup runs. */
const DROPPED = { outcome: "dropped" } as const;

/** A question the walk is waiting on: its step, and how the loop's answer reaches it (undefined drops the walk). */
type Ask<E> = { question: Question<E>; site: Site; reply: (answer: Answer<E> | undefined) => void; own: boolean };

/**
 * What a step, a condition or a set needs of whoever runs it: the loop ({@link evaluate}) or a plan's driver
 * (src/plan/driver.ts). `ask` puts a question to the person, `own` when it is the walk's *which one?* and not the
 * host's; it gives undefined when the walk is dropped.
 */
export type Runner<E> = { session: Session<E>; referred: Referred; ask: (question: Question<E>, site: Site, own?: boolean) => Promise<Answer<E> | undefined> };

/** What became of a step: the handler call as it ran, when one was made, and what the loop says of its refusal. */
export type StepRun<E> = { outcome: "ok" | "refused" | "dropped"; refused?: string; step?: StepResult<E>; reply?: Reply };

/** *Which one?* for a role (or the place) that refers to several: the entity the person picks, or undefined when dropped. */
async function whichOne<E>(role: ClaimRole, candidates: E[], site: Site, { ask }: Runner<E>, options: Parameters<typeof whichQuestion>[2] = {}): Promise<E | undefined> {
  const answer = await ask(whichQuestion(role, candidates, options), site, true);
  return answer?.kind === "which" ? answer.entity : undefined;
}

/**
 * Do one step: refer each role, ask *which one?* where one refers to several, then call the verb's handler, again with
 * the person's answer as long as it asks. What a role came to is kept in `referred` for the steps after it.
 */
export async function runStep<E>(s: Site & { verb: string; prohibition: boolean }, path: string, by: Runner<E>): Promise<StepRun<E>> {
  const { session, referred } = by;
  const r = s.reading;
  const handler = session.host.handler?.(s.verb);
  if (!handler) return { outcome: "refused", refused: `${s.verb}: no handler` };
  const roles: Partial<Record<ClaimRole, E>> = {};
  for (const role of CLAIM_ROLES) {
    const term = r.claim.roles[role];
    if (!term) continue;
    const referent = await referRole(term, role, s, session, referred);
    if (referent.kind === "none") return { outcome: "refused", refused: `${role}: no referent` };
    if (referent.kind === "one") {
      roles[role] = referent.entity;
      continue;
    }
    const picked = await whichOne(role, referent.entities, s, by);
    if (picked === undefined) return DROPPED;
    roles[role] = picked;
    referred.set(term, { kind: "one", entity: picked });
  }
  let placed = placeReferent<E>(r, referred);
  if (placed?.kind === "several") {
    const picked = await whichOne(ROLE.extraNoun, placed.entities, s, by, { place: true });
    if (picked === undefined) return DROPPED;
    placed = { kind: "one", entity: picked };
  }
  const place = placed?.kind === "one" ? { place: placed.entity } : {};
  const action: Action<E> = { reading: r, sentence: s.sentence, prohibition: s.prohibition, roles, ...place, session };
  let result = await handler(action);
  // A handler that asks is called again with the answer; a *no* to *may I?* refuses the step without calling it.
  while (!result.ok && "ask" in result) {
    const question = result.ask;
    const answer = await by.ask(question, s);
    if (!answer) return DROPPED;
    result = answer.kind === "may" && !answer.yes ? { ok: false, reason: `${question.about}: no` } : await handler({ ...action, answer });
  }
  const effects = result.ok ? (result.effects ?? []).map((e) => ({ reading: r.id, ...e })) : [];
  const step: StepResult<E> = { path, reading: r.id, verb: s.verb, prohibition: s.prohibition, roles, ...place, outcome: result.ok ? "ok" : "refused", ...(result.ok ? {} : { refused: result.reason }), effects };
  if (result.ok) return { outcome: "ok", step };
  const draft = stepRefusedDraft(r, Object.keys(roles) as ClaimRole[], session.tables, { log: session.log, asker: session.speaker });
  const reply = draft && firstReply("stepRefused", [draft], session.tables);
  return { outcome: "refused", refused: result.reason, step, ...(reply ? { reply } : {}) };
}

/**
 * The session a condition is asked in: its terms that point back take the turn's referents, through `refer`, and
 * through the host's own `referent` when it has one (one string or number entity is its own referent, as in
 * `referentOf`).
 */
function asking<E>({ session, referred }: Runner<E>): Session<E> {
  const { host } = session;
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
  return {
    ...session,
    host: wrapped,
    // What is said while the question waits on the person counts when it is asked again.
    get log() {
      return session.log;
    },
  };
}

/**
 * Ask a command's condition, or a question that comes with commands: its verdict, or undefined when the walk is dropped
 * at the host's *may I?*, which only an {@link Session.unasked} session gives. A *no* to that is a refused verdict.
 */
export async function askInTurn<E>(question: Reading, by: Runner<E>): Promise<Verdict | undefined> {
  const session = asking(by);
  let { verdict } = await askVerdict(question, session);
  while (verdict.kind === "refused" && verdict.may) {
    const { may } = verdict;
    const answer = await by.ask(may, { reading: question, sentence: question });
    if (!answer) return undefined;
    if (answer.kind !== "may" || !answer.yes) return { kind: "refused", reason: `${may.about}: no` };
    ({ verdict } = await askVerdict(question, session, answer));
  }
  return verdict;
}

/** What the host finds by a call for a set ({@link Host.members}), with nobody asked yet; undefined when `refer` says its members. */
export const membersFound = <E>(each: Each, at: Site, session: Session<E>, answer?: Answer<E>): Promise<MembersFound<E> | undefined> =>
  each.every && each.list.kind === "list" && session.host.members ? session.host.members(each.list, { ...at, ...(each.place ? {} : { role: each.role }), session }, answer) : Promise.resolve(undefined);

/**
 * Fix the members a set is run for, each one entity, with what the host called to find them: an and-list's item that refers to several asks *which one?*, and
 * one that refers to none refuses the set before any member runs.
 */
export async function fixMembers<E>(each: Each, site: Site, by: Runner<E>): Promise<{ outcome: "ok"; members: Referent<E>[]; effects: Effect[] } | { outcome: "refused"; refused: string } | typeof DROPPED> {
  let found = await membersFound(each, site, by.session);
  while (found && !found.ok && "ask" in found) {
    const { ask } = found;
    const answer = await by.ask(ask, site);
    if (!answer) return DROPPED;
    if (answer.kind === "may" && !answer.yes) return { outcome: "refused", refused: `${ask.about}: no` };
    found = await membersFound(each, site, by.session, answer);
  }
  if (found && !found.ok) return { outcome: "refused", refused: found.reason };
  const members = await membersOf(each, site, by.session, by.referred, found?.members);
  if (members.some((m) => m.kind === "none")) return { outcome: "refused", refused: `${eachName(each)}: no referent` };
  for (const [i, m] of members.entries()) {
    if (m.kind !== "several") continue;
    const picked = await whichOne(each.role, m.entities, site, by, { name: eachName(each) });
    if (picked === undefined) return DROPPED;
    members[i] = { kind: "one", entity: picked };
    const item = each.list.kind === "list" ? each.list.members[i] : undefined;
    if (item) by.referred.set(item, members[i]!);
  }
  return { outcome: "ok", members, effects: found?.effects ?? [] };
}

/**
 * Run a command's walk: each condition asked and awaited, each step through the host alone, each call awaited. A step
 * that asks the person (a role that refers to several, or a handler's {@link Question}) ends the evaluation with
 * `asked`, and the walk waits there for the answer ({@link Asked}).
 */
export async function evaluate<E>(reading: Reading, session: Session<E>, options: EvaluateOptions = {}): Promise<Evaluation<E>> {
  const { tables } = session;
  const referred: Referred = options.referred ?? new Map();
  const fresh = (): Evaluation<E> => ({ outcome: "ok", steps: [], conditions: [], effects: [], replies: [] });
  // What ran since the walk last stopped: a resumed walk records into a fresh one.
  let out = fresh();
  const push = (reply: Reply | undefined): void => void (reply && out.replies.push(reply));

  // The next question a step asks: set before the walk starts, and again before each answer reaches it.
  let signal: (ask: Ask<E>) => void = () => invariant(false, "a step asked with no question waiting");
  const nextAsk = (): Promise<Ask<E>> => new Promise((resolve) => (signal = resolve));
  let waiting = nextAsk();
  const askPerson = (question: Question<E>, site: Site, own = false): Promise<Answer<E> | undefined> => new Promise((reply) => signal({ question, site, reply, own }));

  const by: Runner<E> = { session, referred, ask: askPerson };

  const walk = async (s: Shape, path: string): Promise<NodeOutcome> => {
    if (s.kind === "step") {
      const ran = await runStep(s, path, by);
      if (ran.step) {
        out.steps.push(ran.step);
        out.effects.push(...ran.step.effects);
      }
      push(ran.reply);
      return ran;
    }
    if (s.kind === "condition") {
      const verdict = await askInTurn(s.condition, by);
      if (!verdict) return DROPPED;
      out.conditions.push({ path, condition: s.condition.id, verdict });
      if (verdict.kind === "refused") return { outcome: "refused", refused: verdict.reason };
      if (verdict.kind === "yes") return walk(s.yes, under(path, "if"));
      if (verdict.kind === "no") return { outcome: "ok" };
      push(firstReply("cannotSay", [cannotSayDraft()], tables));
      return { outcome: "cannotSay" };
    }
    if (s.kind === "each") {
      const fixed = await fixMembers(s.each, s, by);
      if (fixed.outcome !== "ok") return fixed;
      out.effects.push(...fixed.effects.map((e) => ({ reading: s.reading.id, ...e })));
      let last: NodeOutcome = { outcome: "ok" };
      for (const [i, member] of fixed.members.entries()) {
        last = await bindingEach(referred, s.each.list, member, () => walk(s.body, under(path, `e${i}`)));
        if (last.outcome === "refused" || last.outcome === "dropped") return last;
      }
      return last;
    }
    let last: NodeOutcome = { outcome: "ok" };
    for (const [i, member] of s.members.entries()) {
      last = await walk(member, under(path, `m${i}`));
      if (last.outcome === "dropped") return last;
      if (s.run !== "backup" && last.outcome === "refused") return last;
      if (s.run === "backup" && last.outcome === "ok") return last;
    }
    return last;
  };

  const finished = walk(shape(reading, options.turn ?? []), "").then((done) => ({ done }));
  /** What ran until the walk ended or a step asked; a step that asks leaves the walk waiting, and `asked` goes on with it. */
  const segment = async (): Promise<Evaluation<E>> => {
    const next = await Promise.race([finished, waiting.then((ask) => ({ ask }))]);
    if ("done" in next) {
      const { done } = next;
      invariant(done.outcome !== "dropped", "a walk was dropped with no question waiting");
      return done.outcome === "refused" ? { ...out, outcome: "refused", refused: done.refused } : out;
    }
    const { question, site, reply, own } = next.ask;
    const after = options.after?.();
    // The loop's own *which one?* shows only a line that spells, as every reply; a host's question shows its English when its gloss does not.
    if (own) push(firstReply("whichOne", askedDrafts(question, tables, after, site.reading), tables, after ? { before: after.before } : {}));
    else push(askReply(question, tables, after, site.reading));
    const here = out;
    const goOn = (answer: Answer<E> | undefined): void => {
      out = fresh();
      waiting = nextAsk();
      reply(answer);
    };
    const asked: Asked<E> = {
      step: site.reading,
      sentence: site.sentence,
      question,
      resume: (answer) => (goOn(answer), segment()),
      drop: async () => {
        goOn(undefined);
        await finished;
      },
    };
    return { ...here, outcome: "refused", refused: question.about, asked };
  };
  return segment();
}
