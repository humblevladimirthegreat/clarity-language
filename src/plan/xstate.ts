/**
 * A plan's machine walked by XState 5 (docs/meta/plan-executor.md#driver), by its pure functions: a position and an event
 * give the next position, and nothing runs. This is the one module that knows XState, so a later version changes it
 * alone. What it changes in the machine's data (machine.ts):
 *
 * - an id's dots are written another way, since XState takes a dot for a step in a path;
 * - a timer is an event like any other, since the driver keeps the time;
 * - a set waits for `members`, which says how many it has. The machine fixes a set as it is entered, and XState would
 *   ask for its first member in the same move, before anything could look them up.
 *
 * Browser-safe: no Node APIs.
 */
import { assign, initialTransition, setup, transition } from "xstate";

import { invariant } from "../assert.js";
import { END, type MachineState, type Move, type PlanMachine, type StateId, type Undone } from "./machine.js";

/** The ways out of a state, by the names machine.ts gives them, and `members` for a set. */
export type Way = "done" | "refused" | "yes" | "no" | "cannot-tell" | "answered" | "happened" | "until" | "by" | "members";

/** What moves a plan on: a way out of the state `at`. `size` is how many members a set has. */
export type PlanEvent = { way: Way; at: StateId; size?: number };

/** Where a run is. */
export type Position = {
  /** The states that wait for an event, in text order: several when steps stand side by side. */
  waiting: readonly StateId[];
  undone: readonly Undone[];
  /** The place of the member a set is at, from 0. */
  memberAt: (set: StateId) => number;
  end?: typeof END.done | typeof END.undone;
  /** The position after an event; throws on one that nothing waits for. */
  next: (event: PlanEvent) => Position;
};

type Context = { undone: Undone[]; sets: Record<StateId, { at: number; size: number }> };
type Sent = { type: string; size?: number };

const keyOf = (id: StateId): string => id.replaceAll("%", "%25").replaceAll(".", "%2E");

const moveOf = ({ target, guard, actions }: Move): object => ({ target: `#${keyOf(target.slice(1))}`, ...(guard ? { guard } : {}), ...(actions ? { actions } : {}) });
const movesOf = (moves: Readonly<Record<string, Move[]>>): object => Object.fromEntries(Object.entries(moves).map(([event, to]) => [event, to.map(moveOf)]));

/** A state as XState's configuration has it. `meta.at` is on each state that waits for an event, and names it. */
function stateOf(s: MachineState): object {
  const isSet = s.meta?.kind === "each";
  const out = { ...(isSet ? {} : s.on), ...s.after };
  const fixing = `${s.id}/members`;
  const states = {
    ...(isSet ? { [keyOf(fixing)]: { id: keyOf(fixing), meta: { at: s.id }, on: { ...movesOf(s.on ?? {}), [`members:${s.id}`]: [{ target: `#${keyOf(s.initial!)}`, actions: s.entry }] } } } : {}),
    ...Object.fromEntries(Object.values(s.states ?? {}).map((inner) => [keyOf(inner.id), stateOf(inner)])),
  };
  const initial = isSet ? fixing : s.initial;
  return {
    id: keyOf(s.id),
    ...(s.type ? { type: s.type } : {}),
    ...(initial === undefined ? {} : { initial: keyOf(initial) }),
    ...(s.states ? { states } : {}),
    ...(s.always ? { always: s.always.map(moveOf) } : {}),
    ...(s.onDone ? { onDone: s.onDone.map(moveOf) } : {}),
    ...(Object.keys(out).length ? { on: movesOf(out), meta: { at: s.id } } : {}),
  };
}

const isSame = (a: Undone, b: Undone): boolean => a.sentence === b.sentence && a.why === b.why && a.at === b.at;

const kit = setup({
  types: { context: {} as Context, events: {} as Sent },
  guards: {
    stops: ({ context }, { sentence }: { sentence: string }) => context.undone.some((u) => u.sentence === sentence && u.why !== "cannot-tell"),
    anyUndone: ({ context }) => context.undone.length > 0,
    moreMembers: ({ context }, { set }: { set: StateId }) => context.sets[set]!.at + 1 < context.sets[set]!.size,
  },
  actions: {
    undone: assign(({ context }, one: Undone) => (context.undone.some((u) => isSame(u, one)) ? {} : { undone: [...context.undone, one] })),
    fixSet: assign(({ context, event }, { set }: { set: StateId }) => {
      invariant(event.size !== undefined, () => `${event.type} does not say how many members there are`);
      return { sets: { ...context.sets, [set]: { at: -1, size: event.size } } };
    }),
    nextMember: assign(({ context }, { set }: { set: StateId }) => ({ sets: { ...context.sets, [set]: { ...context.sets[set]!, at: context.sets[set]!.at + 1 } } })),
  },
});

/** Every state's id in text order, at any depth. */
const idsOf = (states: Readonly<Record<StateId, MachineState>>): StateId[] => Object.values(states).flatMap((s) => [s.id, ...idsOf(s.states ?? {})]);

/** The position a plan starts at. */
export function startPlan(plan: PlanMachine): Position {
  const config = {
    id: keyOf(plan.id),
    initial: keyOf(plan.initial),
    context: { undone: plan.context.undone, sets: {} },
    states: Object.fromEntries(Object.values(plan.states).map((s) => [keyOf(s.id), stateOf(s)])),
  };
  // The configuration is made from data, so its state names are no types that XState's could check.
  const machine = kit.createMachine(config as unknown as Parameters<typeof kit.createMachine>[0]);
  const order = new Map(idsOf(plan.states).map((id, i) => [id, i]));
  type Snapshot = ReturnType<typeof initialTransition<typeof machine>>[0];
  const position = (now: Snapshot): Position => {
    const waiting = Object.values(now.getMeta() as Record<string, { at: StateId } | undefined>).flatMap((meta) => (meta ? [meta.at] : []));
    const { undone, sets } = now.context;
    return {
      waiting: waiting.sort((a, b) => order.get(a)! - order.get(b)!),
      undone,
      memberAt: (set) => {
        invariant(sets[set], () => `the members of ${set} are not fixed yet`);
        return sets[set].at;
      },
      ...(now.status === "done" ? { end: now.matches(END.done as never) ? END.done : END.undone } : {}),
      next: ({ way, at, size }) => {
        const event: Sent = { type: `${way}:${at}`, ...(size === undefined ? {} : { size }) };
        invariant(now.can(event), () => `nothing waits for ${event.type}`);
        return position(transition(machine, now, event)[0]);
      },
    };
  };
  return position(initialTransition(machine)[0]);
}
