/**
 * In which order the steps of a plan have to be taken (docs/meta/plan-planner.md#order): one comes before another only
 * where no order that works has it otherwise, and every order that is left was played on trial copies.
 * Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { needsOf, played } from "./look-ahead.js";
import { isMet, type Ground } from "./relevance.js";
import { stateKey, type SearchAsking } from "./search.js";
import type { TrialCopy } from "./trial-copy.js";

/** The steps of a plan by the order they have: one after the other, or in either order. */
export type Ordered = { kind: "step"; step: Ground } | { kind: "order" | "anyOrder"; members: readonly Ordered[] };

/** `before[i]` has each step that comes before step i. */
type Before = readonly Set<number>[];

type State = { done: ReadonlySet<number>; copy: TrialCopy; next: Map<number, State>; ends: boolean };

/** `plan` is in an order that works. */
export async function orderOf(plan: readonly Ground[], { copy: first, goal, rules, asking }: Pick<SearchAsking, "copy" | "goal" | "rules" | "asking">): Promise<Ordered> {
  const all = plan.map((_, i) => i);
  const known = new Map<string, State>();
  /** What can follow, once some steps are taken; `ends`: the goal can still be reached with the rest. */
  const stateOf = async (done: ReadonlySet<number>, copy: TrialCopy): Promise<State> => {
    const key = `${[...done].sort((a, b) => a - b).join()}\n${stateKey(copy, first)}`;
    const had = known.get(key);
    if (had) return had;
    const state: State = { done, copy, next: new Map(), ends: done.size === plan.length && goal.every((w) => isMet(copy, w, false)) };
    known.set(key, state);
    for (const i of all) {
      if (done.has(i) || !(await needsOf(copy, plan[i]!.step, asking)).every(({ so }) => so === "yes")) continue;
      const after = played(copy, plan[i]!.step, rules);
      if (after.clashes.length) continue;
      const next = await stateOf(new Set([...done, i]), after.copy);
      if (next.ends) state.next.set(i, next);
    }
    state.ends ||= state.next.size > 0;
    return state;
  };
  const start = await stateOf(new Set(), first);
  invariant(start.ends, "the plan works in the order it is given in");

  const before: Before = all.map((i) => new Set(all.filter((j) => j !== i)));
  for (const { done, next } of known.values()) for (const i of next.keys()) for (const j of all) if (!done.has(j)) before[i]!.delete(j);
  // Two steps may each go first, though something between them doesn't bear it: then the order they were found in counts.
  while (holdOrder(start, before)) for (const i of all) for (const from of before) if (from.has(i)) before[i]!.forEach((j) => from.add(j));
  return joined(all, before, plan);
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
 * stricter: first all that waits for nothing, and then the others.
 */
function joined(among: readonly number[], before: Before, plan: readonly Ground[]): Ordered {
  if (among.length === 1) return { kind: "step", step: plan[among[0]!]! };
  const inOrder = (rows: readonly (readonly number[])[]): Ordered => ({ kind: "order", members: rows.map((row) => joined(row, before, plan)).flatMap((m) => (m.kind === "order" ? m.members : [m])) });
  const isOrdered = (a: number, b: number): boolean => before[a]!.has(b) || before[b]!.has(a);
  const side = parts(among, isOrdered);
  if (side.length > 1) {
    const members = side.map((part) => joined(part, before, plan)).sort((a, b) => Number(a.kind === "step") - Number(b.kind === "step"));
    const all: Ordered = { kind: "anyOrder", members };
    if (isSayable(all)) return all;
  } else {
    const row = parts(among, (a, b) => !isOrdered(a, b)).sort(([a], [b]) => (before[a!]!.has(b!) ? 1 : -1));
    if (row.length > 1) return inOrder(row);
  }
  const ready = among.filter((i) => !among.some((j) => before[i]!.has(j)));
  return inOrder([ready, among.filter((i) => !ready.includes(i))]);
}

/** The steps in the order that the text has them. */
export const stepsOf = (ordered: Ordered): Ground[] => (ordered.kind === "step" ? [ordered.step] : ordered.members.flatMap(stepsOf));
