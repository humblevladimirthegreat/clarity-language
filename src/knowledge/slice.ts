/**
 * A goal's slice (docs/meta/knowledge-store.md#slice): the entries that could bear on it, found from the goal back
 * through the rule map, each step carrying who and what the claim before it named. Browser-safe: no Node APIs.
 */
import type { Log } from "../interpret/log.js";
import type { StepLexicon } from "../interpret/steps.js";
import type { Reading } from "../interpret/types.js";
import type { Entry } from "./pack.js";
import { filled, meets, shapesOf, type RuleMap, type Shape, type Unit } from "./rule-map.js";
import { solverLog, type Store } from "./store.js";

/** `entries`: everything that bears on the goal, a source's claims and the tools included. `log`: the part the solver's jobs get. */
export type Slice = { entries: Entry[]; log: Log };

const keyOf = ({ says, roles }: Shape): string => JSON.stringify([[...says].sort(), [...roles].map(([role, f]) => [role, [...f].sort()]).sort()]);

export function sliceFor(store: Store, map: RuleMap, goal: readonly Reading[], lexicon: StepLexicon): Slice {
  const taken = new Set<Unit>();
  const seen = new Map<Unit, Set<string>>();
  const { claims, kinds } = shapesOf(goal, lexicon);
  const next: { wanted: Shape; from: readonly Unit[] }[] = [...claims, ...kinds].map((s) => filled(s)).map((wanted) => ({ wanted, from: map.givers(wanted) }));
  for (let step = next.pop(); step; step = next.pop()) {
    for (const unit of step.from) {
      for (const given of unit.gives) {
        const bound = meets(given, step.wanted);
        if (!bound) continue;
        taken.add(unit);
        const done = seen.get(unit) ?? seen.set(unit, new Set()).get(unit)!;
        unit.needs.forEach((need, i) => {
          const wanted = filled(need, bound);
          const key = keyOf(wanted);
          if (done.has(key)) return;
          done.add(key);
          next.push({ wanted, from: map.fedBy.get(unit)![i]! });
        });
      }
    }
  }
  const entries = store.entries.filter((e) => [...taken].some((u) => u.entries.includes(e)));
  return { entries, log: solverLog(store, entries) };
}
