/**
 * Reachability check for a quest's model (quest-model.ts): a search confirms the goal is reachable from the start and from
 * every reachable state. It walks the few things the quest names, not the whole world, so it needs no planner.
 */

/** What holds in a state, as named facts; a fact that does not hold is absent. */
export type ModelState = Readonly<Record<string, string>>;
/** `next` gives the state the action leads to, or undefined where it cannot be done. */
export type ModelAction<S> = { name: string; next(from: S): S | undefined };
/** States with the same `facts` are one state. */
export type Model<S> = { start: S; actions: readonly ModelAction<S>[]; facts(state: S): ModelState; goal: ModelState };

export type Reachability = {
  /** Every state reachable from the start. */
  states: number;
  goalFromStart: boolean;
  /** Reachable states from which the goal cannot be reached: dead ends. */
  deadEnds: ModelState[];
};

/** One spelling for equal facts. */
export const stateKey = (facts: ModelState): string => JSON.stringify(Object.keys(facts).sort().map((k) => [k, facts[k]]));

export function checkReachability<S>({ start, actions, facts, goal }: Model<S>): Reachability {
  const from = stateKey(facts(start));
  const states = new Map<string, S>([[from, start]]);
  const before = new Map<string, string[]>([[from, []]]);
  // A Map gives what is added while it is walked, so this visits every state once.
  for (const [key, state] of states) {
    for (const action of actions) {
      const next = action.next(state);
      if (!next) continue;
      const to = stateKey(facts(next));
      if (!states.has(to)) {
        states.set(to, next);
        before.set(to, []);
      }
      before.get(to)!.push(key);
    }
  }
  // Backward from every goal state: whatever reaches one can still win.
  const winning = new Set<string>();
  for (const [key, state] of states) {
    const now = facts(state);
    if (Object.entries(goal).every(([k, v]) => now[k] === v)) winning.add(key);
  }
  for (const key of winning) for (const earlier of before.get(key)!) winning.add(earlier);
  return {
    states: states.size,
    goalFromStart: winning.has(from),
    deadEnds: [...states].flatMap(([key, state]) => (winning.has(key) ? [] : [facts(state)])),
  };
}
