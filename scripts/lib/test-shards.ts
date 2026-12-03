/**
 * Which test files go in which shard of `npm test`, from recorded run times, so the shards finish
 * together: the slowest shard sets the wall time of a full build.
 *
 * The times live in scripts/lib/test-times.tsv, one `path<TAB>seconds` row per test file that takes
 * {@link LISTED_SECONDS} or more. The file is written to merge without conflicts: the rows are
 * sorted, each stands alone, and .gitattributes gives it `merge=union`, so a merge keeps both sides'
 * rows. Reading it is forgiving for the same reason: of two rows for one path the slower wins, a row
 * for a file that is gone is ignored, and a file with no row gets {@link DEFAULT_SECONDS}. A stale or
 * missing row costs only balance, never a wrong result. `npm run test-times -- --write` refreshes it.
 */

/** A file's weight when it has no row: about what importing a small test file and running it costs. */
export const DEFAULT_SECONDS = 0.5;
/** A file gets a row once it takes this long. */
export const LISTED_SECONDS = 2;
/** A row is rewritten only when the new time differs from it by more than this share, so contended runs do not churn the file. */
const CHANGE_SHARE = 0.5;

export const TIMES_HEADER = [
  "# Seconds each slow test file takes, for packing the shards of `npm test` (scripts/lib/test-shards.ts).",
  "# Refresh with `npm run test-times -- --write` after a full `npm test`. Merges by union: keep both sides' rows.",
];

/** The rows of test-times.tsv: path → seconds. Of two rows for one path the slower wins. */
export function parseTimes(text: string): Map<string, number> {
  const times = new Map<string, number>();
  for (const line of text.split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [path, seconds] = line.split("\t");
    const value = Number(seconds);
    if (!path || !Number.isFinite(value) || value <= 0) continue;
    times.set(path, Math.max(times.get(path) ?? 0, value));
  }
  return times;
}

export function formatTimes(times: ReadonlyMap<string, number>): string {
  const rows = [...times].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([path, seconds]) => `${path}\t${seconds}`);
  return `${[...TIMES_HEADER, ...rows].join("\n")}\n`;
}

/**
 * The recorded times after a run: `measured` is path → seconds for the files that ran, `exists`
 * says whether a path is still a test file. A row is kept as it is while the new time is within
 * {@link CHANGE_SHARE} of it, a file that did not run keeps its row, and a row leaves when its file
 * is gone or now runs well under {@link LISTED_SECONDS}.
 */
export function updateTimes(recorded: ReadonlyMap<string, number>, measured: ReadonlyMap<string, number>, exists: (path: string) => boolean): Map<string, number> {
  const next = new Map<string, number>();
  for (const path of new Set([...recorded.keys(), ...measured.keys()])) {
    if (!exists(path)) continue;
    const old = recorded.get(path);
    const now = measured.get(path);
    if (now === undefined) {
      if (old !== undefined) next.set(path, old);
      continue;
    }
    const rounded = Math.round(now);
    if (old === undefined) {
      if (now >= LISTED_SECONDS) next.set(path, rounded);
    } else if (now < LISTED_SECONDS * (1 - CHANGE_SHARE)) {
      continue;
    } else {
      next.set(path, Math.abs(now - old) > old * CHANGE_SHARE ? Math.max(rounded, 1) : old);
    }
  }
  return next;
}

/**
 * `files` split into at most `count` shards of about equal total time: slowest file first, each to
 * the shard that is lightest so far. The same input always gives the same shards; each shard's files
 * keep the order they came in.
 */
export function packShards(files: readonly string[], times: ReadonlyMap<string, number>, count: number): string[][] {
  const shards = Math.max(1, Math.min(count, files.length));
  const weight = (file: string) => Math.max(times.get(file) ?? 0, DEFAULT_SECONDS);
  const order = new Map(files.map((file, index) => [file, index]));
  const bySlowest = [...files].sort((a, b) => weight(b) - weight(a) || order.get(a)! - order.get(b)!);
  const packed = Array.from({ length: shards }, () => ({ load: 0, files: [] as string[] }));
  for (const file of bySlowest) {
    const lightest = packed.reduce((best, shard) => (shard.load < best.load ? shard : best));
    lightest.files.push(file);
    lightest.load += weight(file);
  }
  return packed.map((shard) => shard.files.sort((a, b) => order.get(a)! - order.get(b)!));
}
