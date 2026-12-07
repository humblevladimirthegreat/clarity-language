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
 * and details as its riders. The last answer per order, and the spent once-orders, live on the session
 * (`Session.standing`), not the log. An order given in a turn is first checked after the next one. One round of
 * firings per turn: what a firing does is first seen at the next turn's check.
 */
import { evaluate, type StepResult } from "./evaluate.js";
import { composes, composesDetail, type Effect, type Session, type StandingState, type StandingTrigger } from "./host.js";
import { inForce, type Riders } from "./in-force.js";
import type { LogEntry } from "./log.js";
import type { Reply } from "./reply.js";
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
export const emptyStanding = (): StandingState => ({ last: new Map(), spent: new Set() });

/** One standing order in force: its reading in the log, the turn that gave it, its trigger, and its key on the session. */
export type StandingOrder = { key: string; reading: Reading; entry: LogEntry; trigger: Trigger };

/** An order's key on the session: who gave it, in which turn, and which sentence of it. */
const keyOf = (reading: Reading, entry: LogEntry): string => `${entry.speaker}@${entry.at}#${entry.readings.indexOf(reading)}`;

/** The standing orders in force in the session's log, in log order, less the spent once-orders. */
export function standingOrders<E>(session: Session<E>): StandingOrder[] {
  const { log } = session;
  const owner = new Map<Frame, Reading>();
  for (const r of log.readings) for (const f of r.frames) owner.set(f, r);
  const riders: Riders = {
    frame: (f, all) => composes(f, all, owner.get(f))?.standing !== undefined,
    detail: (d) => composesDetail(d)?.standing !== undefined,
  };
  const entries = new Map<Reading, LogEntry>();
  const pick = (reading: Reading, entry: LogEntry): boolean => {
    if (!isStanding(reading)) return false;
    entries.set(reading, entry);
    return true;
  };
  const referent = session.host.referent;
  const orders = inForce(log, pick, { riders, ...(referent ? { referent } : {}) });
  const spent = session.standing?.spent;
  return orders.flatMap((reading) => {
    const entry = entries.get(reading)!;
    const key = keyOf(reading, entry);
    return spent?.has(key) ? [] : [{ key, reading, entry, trigger: triggerOf(reading)! }];
  });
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

/**
 * Check each standing order in force after a turn, and run the body of each that fires, in log order. `given` is the
 * `at` of the turn just logged: its orders are not checked until the next turn.
 */
export async function checkStanding<E>(session: Session<E>, options: { given?: number } = {}): Promise<Firing<E>[]> {
  const state = (session.standing ??= emptyStanding());
  const yes = async (reading: Reading): Promise<boolean | undefined> => {
    const { verdict } = await askVerdict(reading, session);
    return verdict.kind === "yes" ? true : verdict.kind === "no" ? false : undefined;
  };
  const due: StandingOrder[] = [];
  for (const order of standingOrders(session)) {
    if (order.entry.at === options.given) continue;
    const { trigger, key } = order;
    if (trigger.kind === "always") {
      due.push(order);
      continue;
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
  const out: Firing<E>[] = [];
  for (const order of due) {
    const done = await evaluate<E>(order.reading, session);
    if (order.trigger.kind === "once") {
      state.spent.add(order.key);
      state.last.delete(order.key);
    }
    out.push({
      order: order.reading,
      key: order.key,
      trigger: order.trigger.kind,
      outcome: done.outcome,
      ...(done.refused !== undefined ? { refused: done.refused } : {}),
      steps: done.steps,
      effects: done.effects,
      replies: done.replies,
    });
  }
  return out;
}
