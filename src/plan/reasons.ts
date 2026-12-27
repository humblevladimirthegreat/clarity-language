/** Why each step of a plan is there (docs/meta/plan-planner.md#command). Browser-safe: no Node APIs. */
import type { ActionEntry } from "../interpret/actions.js";
import type { Followed } from "./follow.js";
import { needsOf, played } from "./look-ahead.js";
import { isMet, wantedKey, type Ground, type Track, type Wanted } from "./relevance.js";
import type { SearchAsking } from "./search.js";
import { revise, type Fact, type TrialCopy } from "./trial-copy.js";
import { endsOf, worldsOf, type Forked } from "./unknowns.js";
import type { WrittenPlan } from "./write-plan.js";

/** Why a step is there: without it, a later step's need would not hold, by its place in the text, or something of the goal; or only because a method has it. */
export type Reason = { step: number; need: ActionEntry } | { goal: Wanted } | { method: Track };

type Written = Extract<WrittenPlan, { kind: "written" }>;
type ReasonsAsking = Pick<SearchAsking, "copy" | "goal" | "rules" | "asking">;
/** The steps that a run takes, each with its place in the text. */
type Taken = readonly { at: number; step: Ground }[];

/** What would no longer hold if one step alone were left out. `newsOf`: what comes about besides once a step is done. */
async function without(left: number, taken: Taken, first: TrialCopy, { goal, rules, asking }: ReasonsAsking, newsOf: (at: number, done: ReadonlySet<number>) => readonly Fact[] = () => []): Promise<Reason[]> {
  let copy = first;
  const out: Reason[] = [];
  const done = new Set<number>();
  for (const { at, step } of taken) {
    if (at === left) continue;
    if (at > left) for (const { need, so } of await needsOf(copy, step.step, asking)) if (so !== "yes") out.push({ step: at, need: need.entry });
    done.add(at);
    const news = newsOf(at, done);
    copy = played(copy, step.step, rules).copy;
    if (news.length) copy = revise(copy, news, rules).copy;
  }
  return [...out, ...goal.filter((w) => !isMet(copy, w, false)).map((w) => ({ goal: w }))];
}

/** Why each step is there: what would no longer hold without it, and a method not done with it. None for a backup or a step not to take. */
export async function reasonsOf({ steps, followed }: Written, asking: ReasonsAsking): Promise<Reason[][]> {
  const taken: Taken = steps.flatMap(({ at, step }, i) => (typeof at === "number" ? [{ at: i, step }] : []));
  /** What the methods say comes about once `step` is done too. */
  const newsOf = (step: number, done: ReadonlySet<number>): Fact[] =>
    followed.flatMap(({ track, at }: Followed) => track.gives.flatMap(({ facts, after }) => (after.some((j) => at[j] === step) && after.every((j) => done.has(at[j]!)) ? facts : [])));
  return Promise.all(steps.map(async ({ at }, i) => {
    if (typeof at !== "number") return [];
    const out = await without(i, taken, asking.copy, asking, newsOf);
    return out.length ? out : followed.filter((f) => f.at.includes(i)).map(({ track }) => ({ method: track }));
  }));
}

/** Why each step of a plan that deals with what isn't known is there, in any world where it is taken. */
export async function reasonsForked({ parts, open }: Forked, { steps }: Written, asking: ReasonsAsking): Promise<Reason[][]> {
  const worlds = worldsOf(asking.copy, open.map((o) => o.fact), asking);
  const ends = (await Promise.all(worlds.map((world) => endsOf(world, parts, asking)))).flatMap((some) => some ?? []);
  return Promise.all(steps.map(async (_, i) => {
    const found = await Promise.all(ends.filter(({ taken }) => taken.some((t) => t.at === i)).map(({ from, taken }) => without(i, taken, from, asking)));
    return [...new Map(found.flat().map((r) => ["goal" in r ? wantedKey(r.goal) : "step" in r ? `${r.step} ${r.need.label}` : r.method.id, r])).values()];
  }));
}
