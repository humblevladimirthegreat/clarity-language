/**
 * What `npm test` prints of a finished shard: its status line, the files of one that ended before its totals, and whether
 * its whole output goes to stdout (scripts/test.mjs); and those lines read back, for the failure footers and verify's keys.
 */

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

/** What starts a line that a passing test prints for whoever ran it: `npm test` prints these lines, and keeps the rest of a passing shard's output in its log. */
export const TEST_WARNING = "warning: test data: ";

/** The {@link TEST_WARNING} lines of a shard's output `out`. */
export const testWarnings = (out: string): string[] => out.split("\n").map((line) => line.trim()).filter((line) => line.startsWith(TEST_WARNING));

const STATUS = /^[✓✗] shard \d+\/\d+:/;
const NO_TOTALS = /^✗ shard (\d+\/\d+): \?\/\? passed/;
const RERUN = "  rerun its files: npm test -- ";

/** The line after the status line of a shard that ended with no totals: its files, since its own output lists no failures. Undefined for any other shard. */
export function crashFilesLine(status: string, files: readonly string[]): string | undefined {
  return NO_TOTALS.test(status) ? `${RERUN}${files.join(" ")}` : undefined;
}

/** A failed shard that ended before its totals, so its output lists no failing tests: its status line, node's fatal error when it printed one, and {@link crashFilesLine}. */
export type CrashedShard = { shard: string; status: string; fatal?: string | undefined; rerun?: string | undefined };

/** The shards that ended before their totals, from the output `npm test` keeps: each shard's own, then its status line. ANSI codes stripped. */
export function crashedShards(lines: readonly string[]): CrashedShard[] {
  const out: CrashedShard[] = [];
  let fatal: string | undefined;
  lines.forEach((line, i) => {
    fatal = /FATAL ERROR: .*/.exec(line)?.[0].trim() ?? fatal;
    if (!STATUS.test(line)) return;
    const shard = NO_TOTALS.exec(line)?.[1];
    if (shard) out.push({ shard, status: line, fatal, rerun: lines[i + 1]?.startsWith(RERUN) ? lines[i + 1]!.trim() : undefined });
    fatal = undefined;
  });
  return out;
}
