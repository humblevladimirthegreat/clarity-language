/** What `npm test` prints of a finished shard: its status line, and whether its whole output goes to stdout (scripts/test.mjs). */

/** Whether the flags for node name a reporter: its output is what the caller asked for, so it is printed whole. */
export function namesReporter(flags: readonly string[]): boolean {
  return flags.some((flag) => /^--test-reporter(?:=|$)/.test(flag));
}

/** A shard's count from its output: `spec` prints `ℹ pass 3`, `tap` `# pass 3`; the last one is the shard's own, since a child a test runs may print its own first. Undefined for a reporter that prints none (`dot`). */
function count(out: string, label: string): string | undefined {
  return [...out.matchAll(new RegExp(`^\\s*(?:ℹ|#) ${label} (\\d+)`, "gm"))].at(-1)?.[1];
}

/** A shard's status line: with its counts, or without them where its reporter printed none. `reporter`: {@link namesReporter}. */
export function shardLine(shard: { index: number; shards: number; code: number | null; out: string; wall: number; load?: number | undefined; reporter: boolean }): string {
  const { index, shards, code, out, wall, load, reporter } = shard;
  const [passed, tests] = [count(out, "pass"), count(out, "tests")];
  const counts = passed === undefined && reporter ? (code === 0 ? "passed" : "failed") : `${passed ?? "?"}/${tests ?? "?"} passed`;
  return `${code === 0 ? "✓" : "✗"} shard ${index}/${shards}: ${counts} (${wall.toFixed(1)}s${load === undefined ? "" : `, ${load.toFixed(1)}s loading`})`;
}
