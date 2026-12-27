/**
 * Which methods the steps of a plan follow (docs/meta/plan-planner.md#methods), and every order of the steps that works
 * with them: a method's own order kept, each backup as good as the call it stands in for, and what a method says come
 * about once its steps are done. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { needsOf, played, type Asking } from "./look-ahead.js";
import { isClear } from "./owed.js";
import { isMet, type Ground, type Track, type Wanted } from "./relevance.js";
import { stateKey, type Fact, type Rules, type TrialCopy } from "./trial-copy.js";

/** A method that a plan follows; `at` has the place in the plan of each step of it. */
export type Followed = { track: Track; at: readonly number[] };

/** Where a plan is once some steps are taken: `copies`, one for each way that the calls with a backup may have gone. `next` has the steps after which the goal can still be reached with nothing left to do for an instruction; `ends`: it can from here. */
export type State = { done: ReadonlySet<number>; copies: readonly TrialCopy[]; next: Map<number, State>; ends: boolean };

export type OrdersAsking = { copy: TrialCopy; goal: readonly Wanted[]; rules: Rules; asking: Asking };

/** Every state that the steps of a plan can be in, from none taken on, by the orders in which each one can be taken in its turn. */
export async function statesOf(plan: readonly Ground[], followed: readonly Followed[], { copy: first, goal, rules, asking }: OrdersAsking): Promise<{ start: State; all: readonly State[] }> {
  const all = plan.map((_, i) => i);
  const known = new Map<string, State>();
  const isDone = (places: readonly number[], at: readonly number[], done: ReadonlySet<number>): boolean => places.every((j) => done.has(at[j]!));
  /** What a step may turn out to be: its call, or a backup of it. */
  const calls = plan.map((step, i) => [step, ...followed.flatMap(({ track, at }) => track.steps[at.indexOf(i)]?.backups ?? [])]);
  const isTurn = (i: number, done: ReadonlySet<number>): boolean =>
    followed.every(({ track, at }) => {
      const own = track.steps[at.indexOf(i)];
      return (!own || isDone(own.before, at, done)) && !track.nots.some(({ step, after }) => step.id === plan[i]!.id && isDone(after, at, done));
    });
  const stateOf = async (done: ReadonlySet<number>, copies: readonly TrialCopy[]): Promise<State> => {
    const key = `${[...done].sort((a, b) => a - b).join()}\n${copies.map((c) => stateKey(c, first)).join("\n\n")}`;
    const had = known.get(key);
    if (had) return had;
    const state: State = { done, copies, next: new Map(), ends: done.size === plan.length && copies.every((copy) => isClear(copy) && goal.every((w) => isMet(copy, w, false))) };
    known.set(key, state);
    for (const i of all) {
      if (done.has(i) || !isTurn(i, done)) continue;
      const now = new Set([...done, i]);
      const news = followed.flatMap(({ track, at }) => track.gives.flatMap(({ facts, after }) => (isDone(after, at, now) && !isDone(after, at, done) ? facts : [])));
      const after = await taken(calls[i]!, copies, news);
      if (!after) continue;
      const next = await stateOf(now, after);
      if (next.ends) state.next.set(i, next);
    }
    state.ends ||= state.next.size > 0;
    return state;
  };
  /** The copies after a step, or none where one of its calls can't be made in one of them, or an instruction is against it. */
  const taken = async (some: readonly Ground[], copies: readonly TrialCopy[], news: readonly Fact[]): Promise<TrialCopy[] | undefined> => {
    const out = new Map<string, TrialCopy>();
    for (const copy of copies)
      for (const { step } of some) {
        if (!(await needsOf(copy, step, asking)).every(({ so }) => so === "yes")) return undefined;
        const after = played(copy, step, rules, news);
        if ([after.clashes, after.lacks, after.barred].some((all) => all.length)) return undefined;
        out.set(stateKey(after.copy, first), after.copy);
      }
    return [...out.values()];
  };
  const start = await stateOf(new Set(), [first]);
  return { start, all: [...known.values()] };
}

/** The place of each step of a method among the steps of a plan that are free, or undefined when one has none. */
function placesIn(plan: readonly Ground[], { steps }: Track, used: ReadonlySet<number>): number[] | undefined {
  const at: number[] = [];
  for (const { step } of steps) {
    const place = plan.findIndex((s, i) => s.id === step.id && !used.has(i) && !at.includes(i));
    if (place < 0) return undefined;
    at.push(place);
  }
  return at;
}

/** A plan as the methods have it that its steps follow, in an order that works with them. */
export type Following = { steps: Ground[]; followed: Followed[] };

/**
 * The methods that a plan follows: of `first`, all that its calls make up, together, and then each of the others, the one with the most steps
 * first, as long as no step is in two. None when the plan works in no order with them.
 */
export async function following(plan: readonly Ground[], { first, others }: { first: readonly Track[]; others: readonly Track[] }, asking: OrdersAsking): Promise<Following | undefined> {
  let found: { followed: Followed[]; start: State } | undefined;
  const add = async (tracks: readonly Track[]): Promise<void> => {
    const followed = [...(found?.followed ?? [])];
    for (const track of tracks) {
      const at = placesIn(plan, track, new Set(followed.flatMap((f) => f.at)));
      if (at) followed.push({ track, at });
    }
    if (followed.length === (found?.followed.length ?? 0)) return;
    const { start } = await statesOf(plan, followed, asking);
    if (start.ends) found = { followed, start };
  };
  const weight = ({ steps, nots }: Track): number => steps.reduce((sum, s) => sum + 1 + s.backups.length, nots.length);
  await add(first);
  for (const track of [...first, ...others].sort((a, b) => b.steps.length - a.steps.length || weight(b) - weight(a))) await add([track]);
  if (!found) return undefined;
  const order: number[] = [];
  for (let state = found.start; state.next.size; ) {
    const [i, next] = [...state.next].reduce((a, b) => (b[0] < a[0] ? b : a));
    order.push(i);
    state = next;
  }
  invariant(order.length === plan.length, "a plan that works takes each of its steps");
  return { steps: order.map((i) => plan[i]!), followed: found.followed.map(({ track, at }) => ({ track, at: at.map((i) => order.indexOf(i)) })) };
}
