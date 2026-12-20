/**
 * The loop of `npm run forms -- --drill` (scripts/forms.ts, which runs `main` at load, so a test cannot import it):
 * each set's drill in turn, a set whose drill throws recorded with its message rather than ending the run.
 */
import type { DrillContext, SetResult } from "../../src/forms/drill.ts";

/** One set's drill: its result, or the first line of what its drill threw. */
export type SetOutcome = { set: string; result: SetResult; error?: undefined } | { set: string; result?: undefined; error: string };

/** A set's drill as `drillSet` (src/forms/drill.ts) runs it; a test passes one that throws. */
export type DrillFn = (set: string, ctx: DrillContext, all?: boolean) => Promise<SetResult>;

/**
 * Each set's outcome, in order, each passed to `each` as it ends, so a long drill prints as it goes. `drill` defaults
 * to `drillSet`, loaded only then, so a test that passes its own loads no engine. A set whose drill throws is recorded
 * with its message and sets `process.exitCode` to 1: the run still prints its summary, and then fails.
 */
export async function drillSets(sets: readonly string[], ctx: DrillContext, all: boolean | undefined, drill?: DrillFn, each?: (outcome: SetOutcome) => void): Promise<SetOutcome[]> {
  const run = drill ?? (await import("../../src/forms/drill.ts")).drillSet;
  const out: SetOutcome[] = [];
  for (const set of sets) {
    let outcome: SetOutcome;
    try {
      outcome = { set, result: await run(set, ctx, all) };
    } catch (error) {
      outcome = { set, error: firstLine(error) };
      process.exitCode = 1;
    }
    out.push(outcome);
    each?.(outcome);
  }
  return out;
}

/** A throwing set's report line, as the drill prints and logs it. */
export function throwLine(outcome: { set: string; error: string }): string {
  return `${outcome.set}: throws ${outcome.error}`;
}

/** The first line of a throw's message. */
function firstLine(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).replace(/\n[\s\S]*$/, "");
}
