/** Why each step of a plan is there (docs/meta/plan-planner.md#command). Browser-safe: no Node APIs. */
import type { ActionEntry } from "../interpret/actions.js";
import type { Followed } from "./follow.js";
import { heededIn, type Spared } from "./heeding.js";
import { needsOf, played } from "./look-ahead.js";
import { isMet, wantedKey, type Ground, type Track, type Wanted } from "./relevance.js";
import type { SearchAsking } from "./search.js";
import type { Fact, TrialCopy } from "./trial-copy.js";
import { endsOf, worldsOf, type Forked } from "./unknowns.js";
import type { WrittenPlan } from "./write-plan.js";

/**
 * Why a step is there: without it, a later step's need would not hold, by its place in the text, or something of the goal; or only because a method has it; or for an instruction, by its place in the rules, that `does` says how: the step is
 * what it asks for, once it has come true at `step`, or `maybe` has, which only the run can tell; or it ends what makes the instruction forbid `step`.
 */
export type Reason = { step: number; need: ActionEntry } | { goal: Wanted } | { method: Track } | { instruction: number; step: number; does: "asks" | "maybe" | "forbids" };

/** `reasons`: those of each step; `spared`: each instruction that a step doesn't set off, since it is there for one itself. */
export type Because = { reasons: Reason[][]; spared: Spared[] };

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
    const { copy: after, barred } = played(copy, step.step, rules, newsOf(at, done));
    if (at > left) out.push(...barred.map(({ of }): Reason => ({ instruction: of, step: at, does: "forbids" })));
    copy = after;
  }
  return [...out, ...goal.filter((w) => !isMet(copy, w, false)).map((w) => ({ goal: w }))];
}

/** Why each step is there: what would no longer hold without it, and a method not done with it. None for a backup or a step not to take. */
export async function reasonsOf({ steps, followed }: Written, asking: ReasonsAsking): Promise<Because> {
  const taken: Taken = steps.flatMap(({ at, step }, i) => (typeof at === "number" ? [{ at: i, step }] : []));
  /** What the methods say comes about once `step` is done too. */
  const newsOf = (step: number, done: ReadonlySet<number>): Fact[] =>
    followed.flatMap(({ track, at }: Followed) => track.gives.flatMap(({ facts, after }) => (after.some((j) => at[j] === step) && after.every((j) => done.has(at[j]!)) ? facts : [])));
  const done = new Set<number>();
  const { acts, spared } = await heededIn(asking.copy, taken.map((t) => ({ ...t, news: newsOf(t.at, done.add(t.at)) })), asking);
  const reasons = await Promise.all(steps.map(async ({ at }, i) => {
    if (typeof at !== "number") return [];
    const out = [...(await without(i, taken, asking.copy, asking, newsOf)), ...acts.filter((a) => a.act === i).map(({ with: step, time }): Reason => ({ instruction: time.of, step, does: time.so === "yes" ? "asks" : "maybe" }))];
    return out.length ? out : followed.filter((f) => f.at.includes(i)).map(({ track }) => ({ method: track }));
  }));
  return { reasons, spared };
}

/** Why each step of a plan that deals with what isn't known is there, in any world where it is taken. */
export async function reasonsForked({ parts, open }: Forked, { steps }: Written, asking: ReasonsAsking): Promise<Because> {
  const worlds = worldsOf(asking.copy, open.map((o) => o.fact), asking);
  const ends = (await Promise.all(worlds.map((world) => endsOf(world, parts, asking)))).flatMap((some) => some ?? []);
  const heeded = await Promise.all(ends.map(({ from, taken }) => heededIn(from, taken, asking)));
  const reasons = await Promise.all(steps.map(async (_, i) => {
    const here = ends.flatMap((end, at) => (end.taken.some((t) => t.at === i) ? [{ ...end, acts: heeded[at]!.acts.filter((a) => a.act === i) }] : []));
    const found = await Promise.all(here.map(({ from, taken }) => without(i, taken, from, asking)));
    // Where the step is taken and the instruction hasn't come true, only the run can tell whether it does.
    const asked = here.flatMap(({ acts }) => acts.map(({ with: step, time: { of, so } }): Reason => ({ instruction: of, step, does: so === "yes" && here.every((h) => h.acts.some((a) => a.time.of === of && a.with === step)) ? "asks" : "maybe" })));
    return [...new Map([...found.flat(), ...asked].map((r) => ["goal" in r ? wantedKey(r.goal) : "method" in r ? r.method.id : `${r.step} ${"need" in r ? r.need.label : `${r.does} ${r.instruction}`}`, r])).values()];
  }));
  return { reasons, spared: heeded.flatMap((h) => h.spared) };
}
