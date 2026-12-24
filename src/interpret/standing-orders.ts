/**
 * Standing orders (the bounded-evaluator plan, *standing orders*): a command with a standing form is not run when given.
 * It is logged like every turn, and after each turn that is not `parse` or `beyond` the loop asks each order in force
 * for its trigger, and runs the body of each that fires through the evaluator.
 *
 * | Trigger | Asked | Fires |
 * |---------|-------|-------|
 * | `always` | nothing | after each turn |
 * | `except` | each listed exception, as its own claim | after each turn when every exception is *no* |
 * | `occasions` | each listed occasion, as its own claim | when one is *yes* and was not at the last check |
 * | `hinge` | the *if* clause | when it is *yes* and was not at the last check |
 * | `once` | the time hinge's clause | as `hinge`, and then the order is spent |
 *
 * Which forms stand, and with which trigger, is the `standing` mark on the composing rows (`COMPOSES`,
 * `COMPOSES_DETAILS` in host.ts), which cite the grammar. The orders in force, and both withdrawals (a later *don't* of
 * the same act, the order said again under *no longer*), are `inForce`'s (in-force.ts), with the standing rows' frames
 * and details as its riders. The last answer per order, the spent once-orders, and each order as it was read while its
 * turn was in the log's window (so it stands after the turn leaves it), live on the session (`Session.standing`), not
 * the log. An order given in a turn is first checked after the next one. An order that was not done because the command
 * before it was not (`StandingState.stopped`) never stands, and a withdrawal that was not done withdraws nothing.
 *
 * Cascades (decision 6): after a round of firings the triggers are asked again within the same turn, so one order's
 * effect can fire another; rounds go on until none fires. A bare `hual` (`always`) and `hual` with exceptions
 * (`except`) run in the first round only, once per turn. Two stops bound a turn: an order about to fire again on the
 * same referents (`plan`'s, through `refer` alone) stops it before that firing, with a `standingLoop` reply naming
 * the orders in the cycle; and `MAX_FIRINGS` firings stop it with a `firingCap` reply. Either reply rides on the last
 * firing run; the firings already run stay done.
 */
import { evaluate, plan, type PlanNode, type StepResult } from "./evaluate.js";
import { composes, composesDetail, type Effect, type KeptOrder, type Session, type StandingState, type StandingTrigger } from "./host.js";
import { inForce, withdrawnIn, type Riders } from "./in-force.js";
import type { LogEntry } from "./log.js";
import { cascadeStopReply, type Reply } from "./reply.js";
import { askVerdict, commandFrames, forceOf } from "./run.js";
import type { Detail, Frame, Reading } from "./types.js";

/** What an order waits for: its listed occasions or exceptions, or the clause of its hinge or time hinge. */
export type Trigger =
  | { kind: "always" }
  | { kind: "except" | "occasions"; occasions: Detail[] }
  | { kind: "hinge" | "once"; condition: Reading };

/** The composing rows a command's frames and details are on. */
function rowsOf(reading: Reading): { frame: Frame | undefined; detail: Detail | undefined; standing?: StandingTrigger; withdraws?: true }[] {
  const frames = commandFrames(reading);
  return [
    ...frames.map((frame) => ({ frame, detail: undefined, ...composes(frame, frames, reading) })),
    ...reading.claim.details.map((detail) => ({ frame: undefined, detail, ...composesDetail(detail, reading) })),
  ];
}

/** A command said again under *no longer*: it withdraws the same order said before, and runs nothing. */
export function withdraws(reading: Reading): boolean {
  return forceOf(reading) === "command" && rowsOf(reading).some((r) => r.withdraws);
}

/** A standing command's trigger, from its standing rows; undefined for any other reading. */
export function triggerOf(reading: Reading): Trigger | undefined {
  if (forceOf(reading) !== "command") return undefined;
  const rows = rowsOf(reading);
  if (rows.some((r) => r.withdraws)) return undefined;
  const of = (kind: StandingTrigger) => rows.find((r) => r.standing === kind);
  const hinge = of("hinge")?.frame?.hosted;
  if (hinge?.kind === "clause") return { kind: "hinge", condition: hinge.reading };
  const once = of("once")?.detail?.hosted;
  if (once?.kind === "clause") return { kind: "once", condition: once.reading };
  for (const kind of ["except", "occasions"] as const) {
    const frame = of(kind)?.frame;
    if (frame) return { kind, occasions: frame.occasions ?? [] };
  }
  return of("always") ? { kind: "always" } : undefined;
}

/** A standing command: not run when given. */
export const isStanding = (reading: Reading): boolean => triggerOf(reading) !== undefined;

/** A new session's standing state: nothing asked, nothing spent. */
export const emptyStanding = (): StandingState => ({ last: new Map(), spent: new Set(), kept: new Map(), stopped: new Set() });

/** One standing order in force: its reading in the log, the turn that gave it, its trigger, and its key on the session. */
export type StandingOrder = { key: string; reading: Reading; entry: LogEntry; trigger: Trigger };

/** An order's key on the session: who gave it, in which turn, and which sentence of it. */
const keyOf = (reading: Reading, entry: LogEntry): string => sentenceKey(entry, entry.readings.indexOf(reading));

/** The key of a turn's sentence by its place, as the session's standing state names it. */
export const sentenceKey = ({ speaker, at }: Pick<LogEntry, "speaker" | "at">, index: number): string => `${speaker}@${at}#${index}`;

/**
 * The standing orders in force in the session's log, in log order, less the spent once-orders. The orders of the turns
 * in the log's window are `inForce`'s, and each is kept on the session (`StandingState.kept`); a kept order whose turn
 * has left the window stands until a later turn withdraws it, matched as `inForce` matches one (`withdrawnIn`). A kept
 * order whose turn is still in the window and that `inForce` no longer finds was withdrawn, and is dropped.
 */
export function standingOrders<E>(session: Session<E>): StandingOrder[] {
  const { log } = session;
  const state = (session.standing ??= emptyStanding());
  const owner = new Map<Frame, Reading>();
  for (const r of [...log.readings, ...[...state.kept.values()].map((k) => k.reading)]) for (const f of r.frames) owner.set(f, r);
  const riders: Riders = {
    frame: (f, all) => composes(f, all, owner.get(f))?.standing !== undefined,
    detail: (d) => composesDetail(d)?.standing !== undefined,
  };
  const undone = (reading: Reading, entry: LogEntry): boolean => state.stopped.has(keyOf(reading, entry));
  const entries = new Map<Reading, LogEntry>();
  const pick = (reading: Reading, entry: LogEntry): boolean => {
    if (!isStanding(reading) || session.host.onlyLogs?.(reading) || undone(reading, entry)) return false;
    entries.set(reading, entry);
    return true;
  };
  const referent = session.host.referent;
  const options = { riders, undone, ...(referent ? { referent } : {}) };
  const found = new Map<string, KeptOrder>();
  for (const reading of inForce(log, pick, options)) {
    const entry = entries.get(reading)!;
    found.set(keyOf(reading, entry), { reading, entry });
  }
  const { kept, spent } = state;
  const left: { key: string; order: KeptOrder; turn: number }[] = [];
  for (const [key, order] of kept) {
    if (found.has(key)) continue;
    const turn = log.entries.findIndex((e) => e.at === order.entry.at && e.speaker === order.entry.speaker);
    const inWindow = turn >= 0 && log.entries[turn]!.sentences !== undefined;
    if (inWindow || turn < 0 || spent.has(key) || withdrawnIn(log, order.reading, order.entry, turn, options)) kept.delete(key);
    else left.push({ key, order, turn });
  }
  for (const [key, order] of found) {
    if (spent.has(key)) kept.delete(key);
    else kept.set(key, order);
  }
  const standing = (key: string, { reading, entry }: KeptOrder): StandingOrder => ({ key, reading, entry, trigger: triggerOf(reading)! });
  return [
    ...left.sort((a, b) => a.turn - b.turn).map(({ key, order }) => standing(key, order)),
    ...[...found].flatMap(([key, order]) => (spent.has(key) ? [] : [standing(key, order)])),
  ];
}

/** One standing order fired after a turn: the order, and its body run through the evaluator. */
export type Firing<E = unknown> = {
  order: Reading;
  key: string;
  trigger: Trigger["kind"];
  outcome: "ok" | "refused";
  refused?: string;
  steps: StepResult<E>[];
  effects: Effect[];
  replies: Reply[];
};

/** A listed occasion asked as its own claim: a reading whose claim holds that occasion alone. */
function occasionReading(order: Reading, occasion: Detail, i: number): Reading {
  const { stanceLists: _, ...rest } = order;
  return { ...rest, id: `${order.id}/h${i}`, frames: [], order: [], unordered: [], links: [], unread: [], claim: { roles: {}, predicate: [], details: [occasion] } };
}

/** The most firings one turn runs (decision 6): a const no host changes. */
export const MAX_FIRINGS = 32;

/**
 * A firing's referents, from its `plan`: each step's path and the referent of each of its roles, an entity named by
 * the number it was first seen as in the turn (`ids`), so the same entity is the same number.
 */
function referentsOf<E>(node: PlanNode<E>, ids: Map<unknown, number>): string {
  const id = (entity: unknown): number => {
    if (!ids.has(entity)) ids.set(entity, ids.size);
    return ids.get(entity)!;
  };
  const parts: string[] = [];
  const nodes: PlanNode<E>[] = [node];
  for (let n = nodes.pop(); n; n = nodes.pop()) {
    if (n.kind === "condition") nodes.push(n.yes);
    else if (n.kind !== "step") nodes.push(...n.members);
    else {
      for (const [role, r] of Object.entries(n.roles)) {
        const to = r.kind === "one" ? `${id(r.entity)}` : r.kind === "several" ? r.entities.map(id).join("+") : "none";
        parts.push(`${n.path}:${role}=${to}`);
      }
    }
  }
  return parts.sort().join(" ");
}

/**
 * The orders a round fires, in log order: each order in force asked for its trigger, and its answers kept on the
 * session. `first`: the turn's first round, the only one `always` and `except` orders run in.
 */
async function dueOrders<E>(session: Session<E>, state: StandingState, first: boolean, given: number | undefined): Promise<StandingOrder[]> {
  const yes = async (reading: Reading): Promise<boolean | undefined> => {
    const { verdict } = await askVerdict(reading, session);
    return verdict.kind === "yes" ? true : verdict.kind === "no" ? false : undefined;
  };
  const due: StandingOrder[] = [];
  for (const order of standingOrders(session)) {
    if (given !== undefined && order.entry.at >= given) continue;
    const { trigger, key } = order;
    if (trigger.kind === "always" || trigger.kind === "except") {
      if (!first) continue;
      if (trigger.kind === "always") {
        due.push(order);
        continue;
      }
    }
    const asked = "condition" in trigger ? [trigger.condition] : trigger.occasions.map((d, i) => occasionReading(order.reading, d, i));
    const answers: (boolean | undefined)[] = [];
    for (const reading of asked) answers.push(await yes(reading));
    const before = state.last.get(key);
    state.last.set(key, answers.map((a) => a === true));
    // An exception that holds, or can't be told, keeps the order from running (failing closed).
    const fires = trigger.kind === "except" ? answers.every((a) => a === false) : answers.some((a, i) => a === true && !before?.[i]);
    if (fires) due.push(order);
  }
  return due;
}

/**
 * Run one order's body through the evaluator; a once-order is then spent. A step that asks the person is dropped at
 * once, and the firing refused with the question's `about`: no turn of the person's gave it, so none replies to it.
 */
async function fire<E>(order: StandingOrder, session: Session<E>, state: StandingState): Promise<Firing<E>> {
  const done = await evaluate<E>(order.reading, session);
  if (done.asked) await done.asked.drop();
  if (order.trigger.kind === "once") {
    state.spent.add(order.key);
    state.last.delete(order.key);
  }
  return {
    order: order.reading,
    key: order.key,
    trigger: order.trigger.kind,
    outcome: done.outcome,
    ...(done.refused !== undefined ? { refused: done.refused } : {}),
    steps: done.steps,
    effects: done.effects,
    replies: done.replies,
  };
}

/**
 * Check each standing order in force after a turn, and run the body of each that fires, in log order, round after
 * round until none fires. `given` is the first `at` of the turn just logged: orders from there on are not checked until
 * the next turn.
 * A stop (a repeated order and referents, or `MAX_FIRINGS`) ends the check before that firing, and its reply is added
 * to the last firing's `replies`; orders still due in that round do not run.
 */
export async function checkStanding<E>(session: Session<E>, options: { given?: number } = {}): Promise<Firing<E>[]> {
  const state = (session.standing ??= emptyStanding());
  const out: Firing<E>[] = [];
  /** Each (order, referents) pair fired this turn: its key, and the index of its firing in `out`. */
  const fired = new Map<string, number>();
  const ids = new Map<unknown, number>();
  const stop = (shape: "standingLoop" | "firingCap", orders: string[]): Firing<E>[] => {
    out.at(-1)!.replies.push(cascadeStopReply(shape, orders, session.tables));
    return out;
  };
  // Each round but the last fires at least once, so MAX_FIRINGS + 1 rounds reach the cap.
  for (let round = 0; round <= MAX_FIRINGS; round++) {
    const due = await dueOrders(session, state, round === 0, options.given);
    if (!due.length) break;
    for (const order of due) {
      const pair = `${order.key} ${referentsOf(await plan<E>(order.reading, session), ids)}`;
      const first = fired.get(pair);
      if (first !== undefined) return stop("standingLoop", [...new Set(out.slice(first).map((f) => f.key))]);
      if (out.length >= MAX_FIRINGS) return stop("firingCap", []);
      fired.set(pair, out.length);
      out.push(await fire(order, session, state));
    }
  }
  return out;
}
