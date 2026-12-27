/**
 * What a plan does for the standing instructions (docs/meta/plan-planner.md#standing): each act it has for one, with the step that
 * the act goes with, and the solver's word on whether the instruction comes true there. Browser-safe: no Node APIs.
 */
import { invariant } from "../assert.js";
import { hasComeTrue, played, type Asking } from "./look-ahead.js";
import { isSameTime } from "./owed.js";
import type { Ground } from "./relevance.js";
import type { Fact, Rules, Time, TrialCopy } from "./trial-copy.js";

/** A step as a run takes it, with its place in the text; `news`: what else comes about with it, as a method has it. */
export type Taken = { at: number; step: Ground; news?: readonly Fact[] };
/** The act that the plan has at `act` for an instruction, which comes true at the step `with`. `so`: `yes` when the solver says so too, and otherwise only the run can tell. */
export type Heeded = { act: number; with: number; time: Time };

/** An instruction, by its place in the rules, that the act at `act` would have set off if it were not there for one itself. */
export type Spared = { act: number; of: number };

/** Each act that some steps, taken one after the other from a copy, have for an instruction, and what those acts set off no more. */
export async function heededIn(first: TrialCopy, taken: readonly Taken[], { rules, asking }: { rules: Rules; asking: Asking }): Promise<{ acts: Heeded[]; spared: Spared[] }> {
  const out: Heeded[] = [];
  const spared: Spared[] = [];
  const [owed, done]: [{ at: number; time: Time }[], { at: number; time: Time }[]] = [[], []];
  const take = (from: { at: number; time: Time }[], time: Time): { at: number; time: Time } => {
    const i = from.findIndex((one) => isSameTime(one.time, time));
    invariant(i >= 0, "an act that an instruction asks for has the step that it goes with");
    return from.splice(i, 1)[0]!;
  };
  let copy = first;
  for (const { at, step, news } of taken) {
    const { copy: after, set, does, as, after: met, spares } = played(copy, step.step, rules, news);
    const told = async (time: Time): Promise<Time> => {
      const so = await hasComeTrue(after, step.step, rules.instructions![time.of]!, time.tags, asking);
      return { ...time, so: so === "yes" ? so : "unknown" };
    };
    for (const time of does) {
      const { at: by, time: known } = take(owed, time);
      out.push({ act: at, with: by, time: known });
    }
    const before = met.map((time) => ({ time, act: take(done, time).at }));
    for (const { time, act } of before) out.push({ act, with: at, time: await told(time) });
    spared.push(...spares.map(({ of }) => ({ of, act: does.length ? at : before[0]!.act })));
    for (const time of set) owed.push({ at, time: await told(time) });
    done.push(...as.map((time) => ({ at, time })));
    copy = after;
  }
  return { acts: out.sort((a, b) => a.act - b.act || a.with - b.with), spared };
}
