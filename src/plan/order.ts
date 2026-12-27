/**
 * In which order the steps of a plan have to be taken (docs/meta/plan-planner.md#order): one comes before another only
 * where no order that works has it otherwise, and every order that is left was played on trial copies.
 * Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { statesOf, type Followed, type OrdersAsking, type State } from "./follow.js";
import type { Ground, Wanted } from "./relevance.js";

/**
 * A step in its place in the text. `at` is its place in the plan that was ordered, or what it is instead: a `backup`,
 * taken when the one before it can't be, or a step that is `not` to be taken after what is before it. With `if`, it is
 * taken only where all of that is so at its turn; `more`: it goes on with the backup that the step before it began.
 */
export type Placed = { step: Ground; at: number | "backup" | "not"; if?: readonly Wanted[]; more?: true };

/** The steps of a plan by the order they have: one after the other, in either order, a step with its backups, or steps and then what is not to be done after them. */
export type Ordered = ({ kind: "step" } & Placed) | { kind: "order" | "anyOrder" | "backup" | "thenNot"; members: readonly Ordered[] };

/** `before[i]` has each step that comes before step i. */
type Before = readonly Set<number>[];

/**
 * `plan` is in an order that works; `followed`: the methods that it follows, whose own order is kept too, with their
 * backups and their steps not to take.
 */
export async function orderOf(plan: readonly Ground[], asking: OrdersAsking, followed: readonly Followed[] = []): Promise<Ordered> {
  const all = plan.map((_, i) => i);
  const { start, all: states } = await statesOf(plan, followed, asking);
  invariant(start.ends, "the plan works in the order it is given in");

  const before: Before = all.map((i) => new Set(all.filter((j) => j !== i)));
  for (const { done, next } of states) for (const i of next.keys()) for (const j of all) if (!done.has(j)) before[i]!.delete(j);
  // Two steps may each go first, though something between them doesn't bear it: then the order they were found in counts.
  while (holdOrder(start, before)) for (const i of all) for (const from of before) if (from.has(i)) before[i]!.forEach((j) => from.add(j));
  const leaves = plan.map((step, i): Ordered => {
    const own: Ordered = { kind: "step", step, at: i };
    const backups = followed.flatMap(({ track, at }) => track.steps[at.indexOf(i)]?.backups ?? []);
    return backups.length ? { kind: "backup", members: [own, ...backups.map((b): Ordered => ({ kind: "step", step: b, at: "backup" }))] } : own;
  });
  return withNots(joined(all, before, leaves), followed);
}

/** A plan with each step that is not to be taken, said where all that it comes after is done: at the end of a sentence, and once. */
function withNots(ordered: Ordered, followed: readonly Followed[]): Ordered {
  const rows = ordered.kind === "order" ? ordered.members : [ordered];
  const rowOf = new Map(rows.flatMap((row, r) => stepsOf(row).map(({ at }) => [at, r] as const)));
  const first = new Map<string, { step: Ground; row: number }>();
  for (const { track, at } of followed)
    for (const { step, after } of track.nots) {
      const row = Math.max(0, ...after.map((j) => rowOf.get(at[j]!)!));
      if (row < (first.get(step.id)?.row ?? rows.length)) first.set(step.id, { step, row });
    }
  const members = rows.map((row, r): Ordered => {
    const nots = [...first.values()].filter((n) => n.row === r);
    return nots.length ? { kind: "thenNot", members: [row, ...nots.map(({ step }): Ordered => ({ kind: "step", step, at: "not" }))] } : row;
  });
  return ordered.kind === "order" ? { kind: "order", members } : members[0]!;
}

/** Go through every order that is left. At the first one that doesn't work, hold the step that is in the way to the order it was found in, and say so. */
function holdOrder(start: State, before: Before): boolean {
  const states = new Set([start]);
  for (const { done, next } of states)
    for (const [i, own] of before.entries()) {
      if (done.has(i) || [...own].some((j) => !done.has(j))) continue;
      const after = next.get(i);
      if (after) {
        states.add(after);
        continue;
      }
      before.forEach((later, j) => {
        if (j < i && !done.has(j)) own.add(j);
        if (j > i && done.has(j)) later.add(i);
      });
      return true;
    }
  return false;
}

/** The parts of `among` that `linked` holds together. */
function parts(among: readonly number[], linked: (a: number, b: number) => boolean): number[][] {
  const left = new Set(among);
  const out: number[][] = [];
  for (const one of among) {
    if (!left.delete(one)) continue;
    const part = [one];
    for (const a of part) for (const b of left) if (linked(a, b)) left.delete(b), part.push(b);
    out.push(part.sort((a, b) => a - b));
  }
  return out;
}

/** Whether one sentence can say it: clauses are joined from the left, so only the first member can be a joining of its own (`clause-sequence.md`). */
const isSayable = (one: Ordered): boolean => one.kind === "step" || (isSayable(one.members[0]!) && one.members.slice(1).every((m) => m.kind === "step"));

/**
 * Steps with nothing between them side by side, and the rest one after the other. An order that no text has is made
 * stricter: first all that waits for nothing, and then the others; where all of it waits for nothing, each step with a
 * backup but the first is on its own. `leaves` has each step, with its backups.
 */
function joined(among: readonly number[], before: Before, leaves: readonly Ordered[]): Ordered {
  if (among.length === 1) return leaves[among[0]!]!;
  const inOrder = (rows: readonly (readonly number[])[]): Ordered => ({ kind: "order", members: rows.map((row) => joined(row, before, leaves)).flatMap((m) => (m.kind === "order" ? m.members : [m])) });
  const isOrdered = (a: number, b: number): boolean => before[a]!.has(b) || before[b]!.has(a);
  const side = parts(among, isOrdered);
  if (side.length > 1) {
    const members = side.map((part) => joined(part, before, leaves)).sort((a, b) => Number(a.kind === "step") - Number(b.kind === "step"));
    const all: Ordered = { kind: "anyOrder", members };
    if (isSayable(all)) return all;
  } else {
    const row = parts(among, (a, b) => !isOrdered(a, b)).sort(([a], [b]) => (before[a!]!.has(b!) ? 1 : -1));
    if (row.length > 1) return inOrder(row);
  }
  const ready = among.filter((i) => !among.some((j) => before[i]!.has(j)));
  if (ready.length < among.length) return inOrder([ready, among.filter((i) => !ready.includes(i))]);
  const alone = among.filter((i) => leaves[i]!.kind !== "step").slice(1);
  return inOrder([among.filter((i) => !alone.includes(i)), ...alone.map((i) => [i])]);
}

/** The steps in the order that the text has them, with the backups and the steps not to take. */
export const stepsOf = (ordered: Ordered): Placed[] => (ordered.kind === "step" ? [ordered] : ordered.members.flatMap(stepsOf));
