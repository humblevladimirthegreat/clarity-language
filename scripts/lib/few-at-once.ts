// Runs async work over a list, no more than a few at a time: the test shards (scripts/test.mjs), a paid test's calls (guess-test/run.ts).

/**
 * `run` on each of `list`, `atOnce` of them side by side, in order, with the results in the list's order. After a failure no
 * more start, and those under way end first, so what they record is kept.
 */
export async function fewAtOnce<T, R>(list: readonly T[], run: (t: T) => Promise<R>, atOnce: number): Promise<R[]> {
  const out: R[] = [];
  const failures: unknown[] = [];
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < list.length && failures.length === 0) {
      const at = next++;
      try {
        out[at] = await run(list[at]!);
      } catch (error) { // fallback: kept until the calls under way have ended, then thrown below
        failures.push(error);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(atOnce, list.length) }, worker));
  if (failures.length) throw failures[0];
  return out;
}
