/**
 * The bounded evaluator (the bounded-evaluator plan, *the walk*): a command built from composing constructions runs as a
 * finite tree of handler calls with conditions at the branches. `evaluate` runs the tree; `plan` is its dry run.
 *
 * | Construction | Runs as |
 * |--------------|---------|
 * | *if*, *only if* hinge with a `blarl` condition | the condition asked as a yes / no question; *yes* runs the body, *no* does nothing, *can't say* does nothing and says so |
 * | clause sequence `xan` | each member in text order; a refused member stops the rest |
 * | `xen` backup | the first member; when it is refused, or its condition can't be told, the next |
 *
 * The evaluator calls only the host's `refer`, the yes / no question path ({@link askVerdict}: `ask`, `holds`, the
 * host's verdict or the default verdict) and `handler`; `plan` calls only `refer`. It reads the reading's
 * `claim.clauses`, each composing hinge's condition ({@link conditionOf}) and the reading's links, never the parse tree.
 * What may reach it is the loop's `beyondBefore` (run.ts): every frame on `PASS_THROUGH` or `COMPOSES` (host.ts), and
 * every clause join on {@link CLAUSE_JOINS}.
 */
import { composes, conditionOf, hingeGloss, type Effect, type Referent, type RoleLetter, type Session, type Verdict } from "./host.js";
import { cannotSayDraft, firstReply, stepRefusedDraft, whichOneDraft, type Reply } from "./reply.js";
import { askVerdict, commandFrames, forceOf, ROLES } from "./run.js";
import type { Frame, Reading, ReadingId, Term } from "./types.js";

/** How the walk runs a clause join: each member in turn (`sequence`), or the first the host does not refuse (`backup`). */
export type JoinRun = "sequence" | "backup";

/** The clause joins the walk runs, by join word. Any other join keeps a command beyond. */
export const CLAUSE_JOINS: Readonly<Record<string, JoinRun>> = { xan: "sequence", xen: "backup" };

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

/** A composing hinge on a command, its condition found: the hosted clause, or the sentence its `grounds` link names. */
export type ConditionHinge = { frame: Frame; sense: string; condition: Reading | undefined; grounds?: ReadingId };

/** The composing hinges on a command, outermost first. `turn` is the turn's readings, for a condition in the next sentence. */
export function conditionHinges(reading: Reading, turn: readonly Reading[] = []): ConditionHinge[] {
  const frames = commandFrames(reading);
  return frames.flatMap((frame) => {
    if (frame.family !== "hinge" || !composes(frame, frames, reading)) return [];
    const c = conditionOf(frame, reading, turn);
    return c ? [{ frame, sense: hingeGloss(frame) ?? "", condition: c.reading, ...(c.grounds ? { grounds: c.grounds } : {}) }] : [];
  });
}

/**
 * A node of the walk's tree. `path` names it from the command down: `m<i>` for a join's member, `if` for the body
 * under a condition, joined by `/`; the root is `""`.
 *
 * - `step`: one handler call. In {@link plan}, `roles` holds what `refer` gave each role; a role whose referent an
 *   earlier step would create shows as `none` (unreferred).
 * - `condition`: the hinge's condition, asked as a yes / no question; `yes` runs, `no` is nothing (`null`).
 * - `join`: a clause join's members, run as {@link JoinRun} says.
 */
export type PlanNode<E> =
  | { kind: "step"; path: string; reading: Reading; verb: string; prohibition: boolean; roles: Partial<Record<RoleLetter, Referent<E>>> }
  | { kind: "condition"; path: string; reading: Reading; hinge: Frame; sense: string; condition: Reading; grounds?: ReadingId; yes: PlanNode<E>; no: null }
  | { kind: "join"; path: string; reading: Reading; join: string; run: JoinRun; members: PlanNode<E>[] };

/** One handler call, as it ran: the turn's `steps` hold these in run order. */
export type StepResult<E = unknown> = {
  path: string;
  /** The reading the call ran: the command, or a join's member. */
  reading: ReadingId;
  /** The verb root. */
  verb: string;
  prohibition: boolean;
  /** The referred roles. */
  roles: Partial<Record<RoleLetter, E>>;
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
  refused?: string;
  steps: StepResult<E>[];
  conditions: ConditionResult[];
  effects: Effect[];
  replies: Reply[];
};

export type EvaluateOptions = {
  /** The turn's readings: a condition given as the next sentence is found here. */
  turn?: readonly Reading[];
  /** The player's line: a *which one?* reply is checked after it (fill-ask-jobs.md#short-replies). */
  text?: string;
};

type Shape =
  | { kind: "step"; path: string; reading: Reading; prohibition: boolean }
  | { kind: "condition"; path: string; reading: Reading; hinge: ConditionHinge; condition: Reading; yes: Shape }
  | { kind: "join"; path: string; reading: Reading; join: string; run: JoinRun; members: Shape[] };

const under = (path: string, seg: string): string => (path ? `${path}/${seg}` : seg);

/** The walk's tree, with no host call: conditions outermost, then the clause join or the step. */
function shape(reading: Reading, path: string, turn: readonly Reading[]): Shape {
  const hinges = conditionHinges(reading, turn).filter((h) => h.condition);
  const body = (at: string): Shape => {
    const joined = reading.claim.clauses ? joinMembers(reading.claim.clauses) : undefined;
    const group = (g: JoinGroup, here: string): Shape => {
      const members = g.members.map((m, i) => ("run" in m ? group(m, under(here, `m${i}`)) : shape(m, under(here, `m${i}`), turn)));
      return { kind: "join", path: here, reading, join: g.join, run: g.run, members };
    };
    if (joined) return group(joined, at);
    return { kind: "step", path: at, reading, prohibition: forceOf(reading) === "prohibition" };
  };
  const wrap = (i: number, at: string): Shape => {
    const hinge = hinges[i];
    if (!hinge) return body(at);
    return { kind: "condition", path: at, reading, hinge, condition: hinge.condition!, yes: wrap(i + 1, under(at, "if")) };
  };
  return wrap(0, path);
}

const verbOf = (reading: Reading): string => (reading.claim.verb?.kind === "thing" ? reading.claim.verb.root : "");

/** The dry run: the tree of handler calls with their conditions, calling only `refer`. */
export function plan<E>(reading: Reading, session: Session<E>, options: EvaluateOptions = {}): PlanNode<E> {
  const refer = session.host.refer;
  const node = (s: Shape): PlanNode<E> => {
    if (s.kind === "join") return { ...s, members: s.members.map(node) };
    if (s.kind === "condition") {
      const { frame, sense, grounds } = s.hinge;
      return { kind: "condition", path: s.path, reading: s.reading, hinge: frame, sense, condition: s.condition, ...(grounds ? { grounds } : {}), yes: node(s.yes), no: null };
    }
    const roles: Partial<Record<RoleLetter, Referent<E>>> = {};
    for (const role of ROLES) {
      const term = s.reading.claim.roles[role];
      if (term) roles[role] = refer ? refer(term, { reading: s.reading, role, session }) : { kind: "none" };
    }
    return { ...s, verb: verbOf(s.reading), roles };
  };
  return node(shape(reading, "", options.turn ?? []));
}

/** What a node did: `cannotSay` is a condition that could not be told, which a backup catches and the turn counts as `ok`. */
type NodeOutcome = { outcome: "ok" | "refused" | "cannotSay"; refused?: string };

/** Run a command's walk: each condition asked and awaited, each step through the host alone. */
export async function evaluate<E>(reading: Reading, session: Session<E>, options: EvaluateOptions = {}): Promise<Evaluation<E>> {
  const { host, tables } = session;
  const out: Evaluation<E> = { outcome: "ok", steps: [], conditions: [], effects: [], replies: [] };
  const push = (reply: Reply | undefined): void => void (reply && out.replies.push(reply));

  const step = (s: Extract<Shape, { kind: "step" }>): NodeOutcome => {
    const r = s.reading;
    const verb = verbOf(r);
    const handler = host.handler?.(verb);
    if (!handler) return { outcome: "refused", refused: `${verb}: no handler` };
    const roles: Partial<Record<RoleLetter, E>> = {};
    for (const role of ROLES) {
      const term = r.claim.roles[role];
      if (!term) continue;
      const referent = host.refer ? host.refer(term, { reading: r, role, session }) : ({ kind: "none" } as const);
      if (referent.kind === "several") {
        push(firstReply("whichOne", [whichOneDraft(role)], tables, options.text !== undefined ? { before: options.text } : {}));
        return { outcome: "refused", refused: `${role}: several referents` };
      }
      if (referent.kind === "none") return { outcome: "refused", refused: `${role}: no referent` };
      roles[role] = referent.entity;
    }
    const result = handler({ reading: r, prohibition: s.prohibition, roles, session });
    const effects = result.ok ? (result.effects ?? []).map((e) => ({ reading: r.id, ...e })) : [];
    out.steps.push({ path: s.path, reading: r.id, verb, prohibition: s.prohibition, roles, outcome: result.ok ? "ok" : "refused", ...(result.ok ? {} : { refused: result.reason }), effects });
    out.effects.push(...effects);
    if (result.ok) return { outcome: "ok" };
    const draft = stepRefusedDraft(r, Object.keys(roles) as RoleLetter[], tables);
    if (draft) push(firstReply("stepRefused", [draft], tables));
    return { outcome: "refused", refused: result.reason };
  };

  const walk = async (s: Shape): Promise<NodeOutcome> => {
    if (s.kind === "step") return step(s);
    if (s.kind === "condition") {
      const { verdict } = await askVerdict(s.condition, session);
      out.conditions.push({ path: s.path, condition: s.condition.id, verdict });
      if (verdict.kind === "refused") return { outcome: "refused", refused: verdict.reason };
      if (verdict.kind === "yes") return walk(s.yes);
      if (verdict.kind === "no") return { outcome: "ok" };
      push(firstReply("cannotSay", [cannotSayDraft(tables)], tables));
      return { outcome: "cannotSay" };
    }
    let last: NodeOutcome = { outcome: "ok" };
    for (const member of s.members) {
      last = await walk(member);
      if (s.run === "sequence" && last.outcome === "refused") return last;
      if (s.run === "backup" && last.outcome === "ok") return last;
    }
    return last;
  };

  const done = await walk(shape(reading, "", options.turn ?? []));
  if (done.outcome === "refused") return { ...out, outcome: "refused", refused: done.refused };
  return out;
}
