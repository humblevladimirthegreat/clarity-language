/**
 * The loop of `npm run forms -- --drill` (scripts/forms.ts, which runs `main` at load, so a test cannot import it):
 * each set's drill, in turn or over several workers, a set whose drill throws recorded with its message rather than
 * ending the run.
 */
import type { DrillContext, SavedSet, SetResult } from "../../src/forms/drill.ts";

/** One set's drill: its result, or the first line of what its drill threw. */
export type SetOutcome = { set: string; result: SetResult; error?: undefined } | { set: string; result?: undefined; error: string };

/** A set's drill as `drillSet` (src/forms/drill.ts) runs it; a test passes one that throws. */
export type DrillFn = (set: string, ctx: DrillContext, all?: boolean) => Promise<SetResult>;

/** One set's drill, a throw recorded with its first line. */
export async function drillOne(set: string, ctx: DrillContext, all: boolean | undefined, drill: DrillFn): Promise<SetOutcome> {
  try {
    return { set, result: await drill(set, ctx, all) };
  } catch (error) { // fallback: reported: the set's line says it threw, and the run exits 1
    return { set, error: firstLine(error) };
  }
}

/**
 * Each set's outcome, in order, each passed to `each` as it ends, so a long drill prints as it goes. `drill` defaults
 * to `drillSet`, loaded only then, so a test that passes its own loads no engine. A set whose drill throws is recorded
 * with its message and sets `process.exitCode` to 1: the run still prints its summary, and then fails.
 */
export async function drillSets(sets: readonly string[], ctx: DrillContext, all: boolean | undefined, drill?: DrillFn, each?: (outcome: SetOutcome) => void): Promise<SetOutcome[]> {
  const run = drill ?? (await import("../../src/forms/drill.ts")).drillSet;
  return drillSetsOn([{ drill: (set) => drillOne(set, ctx, all, run) }], sets, undefined, each);
}

/** What drills one set at a time: this process, or a child (scripts/lib/forms-drill-shard.ts). */
export type SetWorker = { drill(set: string): Promise<SetOutcome> };

/**
 * `drillSets` over several workers: each takes the next set as it frees, the largest by `size` first, so no long set
 * starts last (in the order given without `size`). The outcomes, and the calls of `each`, keep the order of `sets`
 * whichever ends first, so a run prints the same with any number of workers. A worker that rejects ends the run.
 */
export async function drillSetsOn(workers: readonly SetWorker[], sets: readonly string[], size?: (set: string) => number, each?: (outcome: SetOutcome) => void): Promise<SetOutcome[]> {
  const queue = sets.map((set, index) => ({ set, index, size: size?.(set) ?? 0 })).sort((a, b) => b.size - a.size || a.index - b.index);
  const done = new Map<number, SetOutcome>();
  const out: SetOutcome[] = [];
  await Promise.all(
    workers.map(async (worker) => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        const outcome = await worker.drill(next.set);
        if (outcome.error !== undefined) process.exitCode = 1;
        done.set(next.index, outcome);
        for (let ready = done.get(out.length); ready; ready = done.get(out.length)) {
          out.push(ready);
          each?.(ready);
        }
      }
    }),
  );
  return out;
}

/** A throwing set's report line, as the drill prints and logs it. */
export function throwLine(outcome: { set: string; error: string }): string {
  return `${outcome.set}: throws ${outcome.error}`;
}

/**
 * What `--save-new` writes: the baseline's entries as they are, and each set of `now` it lacks (`added`), placed after
 * the set before it in `now`, so a later `--save` moves no line.
 */
export function withNewSets(was: Readonly<Record<string, SavedSet>>, now: Readonly<Record<string, SavedSet>>): { sets: Record<string, SavedSet>; added: string[] } {
  const order = Object.keys(was);
  const added: string[] = [];
  let before: string | undefined;
  for (const set of Object.keys(now)) {
    if (!Object.hasOwn(was, set)) {
      order.splice(before === undefined ? 0 : order.indexOf(before) + 1, 0, set);
      added.push(set);
    }
    before = set;
  }
  return { sets: Object.fromEntries(order.map((set) => [set, was[set] ?? now[set]!])), added };
}

/** The first line of a throw's message. */
function firstLine(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).replace(/\n[\s\S]*$/, "");
}
