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
 *
 * One more row, `@suite<TAB>seconds`, is the suite record: a full run's total test-seconds, which the test cost check
 * holds each full run to (scripts/lib/test-cost.ts). Of two record rows the higher wins, so a union merge never lowers it.
 * Two more, `@load-parser` and `@load-other`, are the seconds a shard spends loading each test file that imports the
 * sentence parser and each that does not, from the last full run's shards ({@link measuredLoads}): the packer adds them
 * to each file's weight, since with --test-isolation=none a shard imports every file before its first test.
 */

import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** A file's test-seconds when it has no row: about what a small test file's tests take; its load is the load rows'. */
export const DEFAULT_SECONDS = 0.1;
/** A file gets a row once it takes this long. */
export const LISTED_SECONDS = 2;
/** A row is rewritten only when the new time differs from it by more than this share, so contended runs do not churn the file. */
const CHANGE_SHARE = 0.5;

export const TIMES_HEADER = [
  "# Seconds each slow test file takes, for packing the shards of `npm test` (scripts/lib/test-shards.ts).",
  "# Refresh with `npm run test-times -- --write` after a full `npm test`. Merges by union: keep both sides' rows.",
  "# The @suite row is the suite record, a full run's total test-seconds: --write only lowers it, --raise-record raises it.",
  "# The @load rows are a shard's load seconds per test file that imports the sentence parser, and per other file.",
];

/** The key of the suite record's row in test-times.tsv, which no test path can be. */
export const SUITE_KEY = "@suite";

/** A shard's load seconds per test file: for a file that imports the sentence parser, and for one that does not. */
export type LoadSeconds = { parser: number; other: number };

/** The keys of the load rows of test-times.tsv. */
export const LOAD_KEYS = { parser: "@load-parser", other: "@load-other" } as const;

/** No load rows: every file weighs only its test-seconds. */
export const NO_LOADS: LoadSeconds = { parser: 0, other: 0 };

/**
 * One shard of the last full run, as scripts/test.mjs recorded it in the shard's log: its log's name, its test files and
 * their test-seconds, its wall seconds, its load seconds (from its start to its first test; null when no test started),
 * whether its files each ran in a process of their own and whether any imports the sentence parser, and the peak memory in
 * MB of the process its reporter ran in (the shard's process; for an own-process shard, only the parent's), null when
 * the log did not record it.
 */
export type ShardTimes = { log: string; files: number; seconds: number; wall: number; load: number | null; own: boolean; parser: boolean; rssMb: number | null };

/**
 * The times of the last full run: seconds per test file, per test as `<file> :: <name>`, each shard's, the logs that were
 * not JSON (`skipped`), and of those the ones that were empty (`skippedEmpty`).
 */
export type RunTimes = { logs: number; files: Map<string, number>; tests: Map<string, number>; shards: ShardTimes[]; skipped: string[]; skippedEmpty: string[] };

/**
 * The seconds scripts/lib/test-times-reporter.mjs left in `dir`'s `test-times-*.json`, one log per shard of the last full
 * run, merged. A log that is not JSON is named in `skipped`, and its shard's files have no time: an empty one (also in
 * `skippedEmpty`) is a shard stopped before its run ended, since node opens the log when the shard starts and the reporter
 * writes its one line at the end; any other was cut by a second writer.
 * `pattern` reads other logs, such as the `named-times-*.json` of `npm test -- --times FILE`.
 */
export function readRunTimes(dir: string, pattern = "test-times-*.json"): RunTimes {
  const out: RunTimes = { logs: 0, files: new Map(), tests: new Map(), shards: [], skipped: [], skippedEmpty: [] };
  for (const log of globSync(pattern, { cwd: dir }).sort()) {
    out.logs++;
    let times: { files?: unknown; tests?: Record<string, number>; shard?: { wall: number; load: number | null; own: boolean; parser?: boolean; rssMb?: number | null } } & Record<string, unknown>;
    const text = readFileSync(join(dir, log), "utf8");
    try {
      times = JSON.parse(text);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      // fallback: reported: a log of a shard stopped before its end (empty) or cut by a second writer is named in `skipped`
      out.skipped.push(log);
      if (text === "") out.skippedEmpty.push(log);
      continue;
    }
    // A log from before the reporter recorded single tests is the files object itself.
    const files = (typeof times.files === "object" && times.files !== null ? times.files : times) as Record<string, number>;
    for (const [path, seconds] of Object.entries(files)) out.files.set(path, seconds);
    for (const [key, seconds] of Object.entries(times.tests ?? {})) out.tests.set(key, seconds);
    // A log from before scripts/test.mjs recorded its shard has none.
    if (times.shard !== undefined) {
      const seconds = Object.values(files).reduce((sum, value) => sum + value, 0);
      // fallback: optional data: a log from before a field was recorded lacks it
      out.shards.push({ log, files: Object.keys(files).length, seconds, ...times.shard, parser: times.shard.parser ?? false, rssMb: times.shard.rssMb ?? null });
    }
  }
  return out;
}

/** One shard of a `npm test -- --memory` run: its heap with every file imported, its peak, and the MB each file kept. */
export type ShardMemory = { shard: number; loadMb: number; rssMb: number; files: Map<string, number> };

/**
 * The heap readings scripts/lib/test-memory-preload.mjs left in `dir`'s `test-memory-*.json`, one per shared shard of the
 * last `npm test -- --memory` run; a log that is not JSON (its shard stopped before its exit) is left out.
 */
export function readRunMemory(dir: string): ShardMemory[] {
  const out: ShardMemory[] = [];
  for (const log of globSync("test-memory-*.json", { cwd: dir }).sort()) {
    let times: { loadMb: number | null; files: Record<string, number>; maxRssMb: number };
    try {
      times = JSON.parse(readFileSync(join(dir, log), "utf8"));
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      continue; // fallback: optional data: a shard stopped before its end left no reading
    }
    // fallback: optional data: a shard with no test (every file filtered out) took no reading
    if (times.loadMb === null) continue;
    const shard = Number(/(\d+)\.json$/.exec(log)?.[1]);
    out.push({ shard, loadMb: times.loadMb, rssMb: times.maxRssMb, files: new Map(Object.entries(times.files)) });
  }
  return out;
}

/**
 * The lines `npm run test-times -- --memory` prints: each shared shard's heap once its files are imported, its heap
 * after its last file and its peak memory, then the `count` files that kept the most heap past their tests, most first.
 */
export function memoryLines(shards: readonly ShardMemory[], count: number): string[] {
  const lines = ["shard  load MB  end MB  peak MB"];
  for (const s of shards) {
    const end = s.loadMb + [...s.files.values()].reduce((sum, mb) => sum + mb, 0);
    lines.push(`${String(s.shard).padStart(5)}  ${String(s.loadMb).padStart(7)}  ${String(end).padStart(6)}  ${String(s.rssMb).padStart(7)}`);
  }
  const files = shards.flatMap((s) => [...s.files].map(([path, mb]) => ({ path, mb, shard: s.shard }))).sort((a, b) => b.mb - a.mb);
  const shown = files.slice(0, count);
  lines.push("", "kept MB  shard  file");
  for (const { path, mb, shard } of shown) lines.push(`${String(mb).padStart(7)}  ${String(shard).padStart(5)}  ${path}`);
  lines.push(`${shown.length} of ${files.length} files, most heap kept past their tests first (after a full collection; a later file may free it)`);
  return lines;
}

/** The lines `npm test -- --times FILE` prints: each test's milliseconds, slowest first, keyed `<file> :: <name>`. */
export function slowestTestLines(tests: ReadonlyMap<string, number>): string[] {
  const sorted = [...tests].sort((a, b) => b[1] - a[1]);
  return sorted.map(([key, seconds]) => `${String(Math.round(seconds * 1000)).padStart(7)} ms  ${key}`);
}

/**
 * The lines `npm run test-times -- --shards` prints: each shard by its number, its files, whether any imports the
 * sentence parser (an own-process shard is marked `own`), its test-seconds, load seconds and wall seconds, and its peak
 * memory in MB (an own-process shard's is its parent's alone, marked `*`); then the slowest wall, the load and wall summed
 * over the shards, and the peak memory summed over the shared shards.
 */
export function shardLines(shards: readonly ShardTimes[]): string[] {
  const number = (shard: ShardTimes) => Number(/(\d+)\.json$/.exec(shard.log)?.[1] ?? 0);
  const sorted = [...shards].sort((a, b) => number(a) - number(b));
  const secs = (value: number | null) => (value === null ? "-" : value.toFixed(1)).padStart(7);
  const lines = ["shard  files  parser   test s   load s   wall s  peak MB"];
  for (const shard of sorted) {
    const kind = `${shard.parser ? "yes" : "no"}${shard.own ? " own" : ""}`;
    const rss = `${shard.rssMb ?? "-"}${shard.own && shard.rssMb !== null ? "*" : ""}`;
    lines.push(`${String(number(shard)).padStart(5)}  ${String(shard.files).padStart(5)}  ${kind.padEnd(7)} ${secs(shard.seconds)}  ${secs(shard.load)}  ${secs(shard.wall)}  ${rss.padStart(7)}`);
  }
  const sum = (pick: (shard: ShardTimes) => number) => sorted.reduce((total, shard) => total + pick(shard), 0).toFixed(1);
  const slowest = Math.max(...sorted.map((shard) => shard.wall)).toFixed(1);
  const shared = sorted.filter((shard) => !shard.own && shard.rssMb !== null);
  const memory = shared.length ? `; the shared shards peaked at ${shared.reduce((total, shard) => total + shard.rssMb!, 0)} MB together, at most` : "";
  lines.push(`slowest shard ${slowest} s wall; summed over the shards, ${sum((shard) => shard.load ?? 0)} s loading of ${sum((shard) => shard.wall)} s wall${memory}`);
  return lines;
}

/** One side of `npm run test-times -- --compare`: the file's seconds in each run, each test's by name, and with `--git` the git starts of each run. */
export type CompareSide = { file: number[]; tests: Map<string, number[]>; git?: number[] };

/** Adds one run's report from test-times-reporter.mjs for the test file at `path` to `side`. */
export function addCompareRun(side: CompareSide, path: string, report: { files: Record<string, number>; tests: Record<string, number> }): void {
  side.file.push(report.files[path] ?? 0);
  for (const [key, seconds] of Object.entries(report.tests)) {
    if (!key.startsWith(`${path} :: `)) continue;
    const name = key.slice(path.length + 4);
    side.tests.set(name, [...(side.tests.get(name) ?? []), seconds]);
  }
}

const median = (values: readonly number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? (sorted[mid] ?? 0) : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
};

/** The lines `--compare` prints: each test's median old and new milliseconds, slowest old first, the file's medians, and its last full run. */
export function compareLines(old: CompareSide, next: CompareSide, fullSeconds: number | undefined): string[] {
  const ms = (values: readonly number[] | undefined) => (values?.length ? String(Math.round(median(values) * 1000)) : "-").padStart(8);
  const names = [...new Set([...old.tests.keys(), ...next.tests.keys()])];
  const key = (name: string) => (old.tests.has(name) ? median(old.tests.get(name)!) : 0);
  const lines = ["  old ms   new ms  test", ...names.sort((a, b) => key(b) - key(a)).map((name) => `${ms(old.tests.get(name))} ${ms(next.tests.get(name))}  ${name}`)];
  const alone = median(next.file);
  lines.push(`file: ${median(old.file).toFixed(2)} s old, ${alone.toFixed(2)} s new, alone (median of ${next.file.length} runs each, alternating)`);
  if (old.git?.length || next.git?.length) lines.push(`git starts: ${median(old.git ?? [])} old, ${median(next.git ?? [])} new (median per run of the file)`);
  if (fullSeconds === undefined) lines.push("not in the last full npm test's times: set a target from a full run's seconds, not from alone times");
  else lines.push(`last full npm test: ${fullSeconds.toFixed(2)} s, ${(fullSeconds / Math.max(alone, 0.001)).toFixed(1)}× the new alone time: set a target from it`);
  return lines;
}

/** Every row of test-times.tsv, the suite record's included: key → seconds. Of two rows for one key the higher wins. */
function parseRows(text: string): Map<string, number> {
  const rows = new Map<string, number>();
  for (const line of text.split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [key, seconds] = line.split("\t");
    const value = Number(seconds);
    if (!key || !Number.isFinite(value) || value <= 0) continue;
    rows.set(key, Math.max(rows.get(key) ?? 0, value));
  }
  return rows;
}

/** The file rows of test-times.tsv: path → seconds. Of two rows for one path the slower wins. */
export function parseTimes(text: string): Map<string, number> {
  const times = parseRows(text);
  for (const key of times.keys()) if (key.startsWith("@")) times.delete(key);
  return times;
}

/** The load rows of test-times.tsv; a missing one is 0, so a file weighs only its test-seconds. */
export function parseLoads(text: string): LoadSeconds {
  const rows = parseRows(text);
  // fallback: optional data: a times file from before the load rows weighs no load
  return { parser: rows.get(LOAD_KEYS.parser) ?? 0, other: rows.get(LOAD_KEYS.other) ?? 0 };
}

/**
 * The load seconds per test file of the last full run, from its shared shards' records (an own-process shard loads each
 * file in a process of its own, so it is left out): each kind's load summed over its shards, over its files. A kind with
 * no shard of its own (a run that did not split) is undefined, as is a run with no shard records.
 */
export function measuredLoads(shards: readonly ShardTimes[]): Partial<LoadSeconds> {
  const out: Partial<LoadSeconds> = {};
  for (const kind of ["parser", "other"] as const) {
    const own = shards.filter((shard) => !shard.own && shard.load !== null && shard.parser === (kind === "parser"));
    const files = own.reduce((sum, shard) => sum + shard.files, 0);
    if (files) out[kind] = Math.round((own.reduce((sum, shard) => sum + shard.load!, 0) / files) * 100) / 100;
  }
  return out;
}

/** The load rows after a run: a measured value replaces a row only when it moved by more than a third of it, as the file rows do. */
export function updateLoads(recorded: LoadSeconds, measured: Partial<LoadSeconds>): LoadSeconds {
  const next = { ...recorded };
  for (const kind of ["parser", "other"] as const) {
    const now = measured[kind];
    if (now !== undefined && Math.abs(now - recorded[kind]) > recorded[kind] * CHANGE_SHARE) next[kind] = now;
  }
  return next;
}

/** The suite record of test-times.tsv, in test-seconds, or undefined when it has none. */
export const parseSuiteRecord = (text: string): number | undefined => parseRows(text).get(SUITE_KEY);

/** The text of test-times.tsv: the header, the suite `record` when there is one, the load rows that are not 0, then the file rows by path. */
export function formatTimes(times: ReadonlyMap<string, number>, record?: number, loads: LoadSeconds = NO_LOADS): string {
  const rows = [...times].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([path, seconds]) => `${path}\t${seconds}`);
  const suite = record === undefined ? [] : [`${SUITE_KEY}\t${record}`];
  const load = (["parser", "other"] as const).filter((kind) => loads[kind] > 0).map((kind) => `${LOAD_KEYS[kind]}\t${loads[kind]}`);
  return `${[...TIMES_HEADER, ...suite, ...load, ...rows].join("\n")}\n`;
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
 * Whether new rows pack a run worse than the old: `oldSeconds` and `newSeconds` are each shard's predicted seconds on the
 * measured run, load included, with the old rows and with the new, and the slowest shard sets the wall time of a full run.
 */
export function packsWorse(oldSeconds: readonly number[], newSeconds: readonly number[]): boolean {
  return Math.max(0, ...newSeconds) > Math.max(0, ...oldSeconds);
}

/**
 * `files` split into at most `count` shards of about equal total time: slowest unit first, each to the shard that is
 * lightest so far. A file weighs its recorded test-seconds plus its `loadOf` seconds. A unit is one file, or all the
 * files `groups` maps to one group name, which share a shard so that a per-process cache they all fill is built once.
 * A unit whose first file is `kept` goes only to one of the first `keep` shards; any other to any shard. The same input
 * always gives the same shards; each shard's files keep the order they came in.
 */
export function packShards(
  files: readonly string[],
  times: ReadonlyMap<string, number>,
  count: number,
  groups: ReadonlyMap<string, string> = new Map(),
  loadOf: (file: string) => number = () => 0,
  kept: (file: string) => boolean = () => false,
  keep = count,
): string[][] {
  const weight = (file: string) => Math.max(times.get(file) ?? 0, DEFAULT_SECONDS) + loadOf(file);
  const order = new Map(files.map((file, index) => [file, index]));
  const byGroup = new Map<string, string[]>();
  const units: string[][] = [];
  for (const file of files) {
    const group = groups.get(file);
    if (group === undefined) units.push([file]);
    else if (byGroup.has(group)) byGroup.get(group)!.push(file);
    else {
      const unit = [file];
      byGroup.set(group, unit);
      units.push(unit);
    }
  }
  const shards = Math.max(1, Math.min(count, units.length));
  const load = (unit: string[]) => unit.reduce((sum, file) => sum + weight(file), 0);
  const bySlowest = [...units].sort((a, b) => load(b) - load(a) || order.get(a[0]!)! - order.get(b[0]!)!);
  const packed = Array.from({ length: shards }, () => ({ load: 0, files: [] as string[] }));
  for (const unit of bySlowest) {
    const allowed = kept(unit[0]!) ? packed.slice(0, Math.max(1, Math.min(keep, shards))) : packed;
    const lightest = allowed.reduce((best, shard) => (shard.load < best.load ? shard : best));
    lightest.files.push(...unit);
    lightest.load += load(unit);
  }
  return packed.map((shard) => shard.files.sort((a, b) => order.get(a)! - order.get(b)!));
}

/** The group a test file names on a `// test-shard-group: NAME` line, which packShards keeps in one shard. */
export function shardGroupOf(text: string): string | undefined {
  return /^\/\/ test-shard-group: ([\w-]+)$/m.exec(text)?.[1];
}

/** Each of `files` (paths under `root`) that names a shard group, with its group. */
export function readShardGroups(files: readonly string[], root: string): Map<string, string> {
  const groups = new Map<string, string>();
  for (const file of files) {
    const group = shardGroupOf(readFileSync(join(root, file), "utf8"));
    if (group !== undefined) groups.set(file, group);
  }
  return groups;
}

/**
 * Whether a test file asks, on a `// test-process: own` line, to run in a process of its own: a file that starts
 * many short processes (git, a script), since each child forked from a shared shard, gigabytes once the parser is
 * built, costs several times one forked from a small process (docs/meta/testing.md#test-hooks).
 */
export function ownsProcess(text: string): boolean {
  return /^\/\/ test-process: own$/m.test(text);
}

/** Those of `files` (paths under `root`) that ask for a process of their own. */
export function readOwnProcessFiles(files: readonly string[], root: string): Set<string> {
  return new Set(files.filter((file) => ownsProcess(readFileSync(join(root, file), "utf8"))));
}

/**
 * Node's flags that change how a run's processes are planned: how files are isolated, and how many run at once. A
 * full run plans them itself, and one run of every file with `--test-isolation=process` crashed the machine.
 */
export const PROCESS_PLAN_FLAGS = ["--test-isolation", "--experimental-test-isolation", "--test-concurrency"] as const;

/** The first of `PROCESS_PLAN_FLAGS` among `args` (written `--flag`, `--flag=value`, or `--flag value`), else null. */
export function processPlanFlag(args: readonly string[]): string | null {
  for (const arg of args) {
    const name = PROCESS_PLAN_FLAGS.find((flag) => arg === flag || arg.startsWith(`${flag}=`));
    if (name) return name;
  }
  return null;
}

/** One shard of a run: its files, whether each runs in a process of its own (else all share one), and whether any imports the sentence parser. */
export interface ShardPlan {
  files: string[];
  own: boolean;
  parser: boolean;
}

/**
 * The shards of a run. The files not in `own` share `count` shards, packed by packShards. Those in `parser` (whose
 * imports reach the sentence parser, scripts/lib/test-imports.ts) go only to the first k shards, and the rest fill any
 * shard, so the shards past k never load or build the parser: a shard group with one such file goes with them whole.
 * Each file weighs its test-seconds plus its kind's `loads`. Of k from 1 to `count` − 1, the one whose slowest shard is
 * fastest wins, the fewer parser shards on a tie; with one shard, or files of one kind only, nothing is kept apart. Then,
 * when any file is in `own`, one more shard whose files each run in a process of their own. Never an empty shard, since
 * `node --test` given no file runs every test file it finds.
 */
export function planShards(
  files: readonly string[],
  times: ReadonlyMap<string, number>,
  count: number,
  groups: ReadonlyMap<string, string>,
  own: ReadonlySet<string>,
  parser: ReadonlySet<string> = new Set(),
  loads: LoadSeconds = NO_LOADS,
): ShardPlan[] {
  const shared = files.filter((file) => !own.has(file));
  const parserGroups = new Set(shared.filter((file) => parser.has(file) && groups.has(file)).map((file) => groups.get(file)));
  const builds = (file: string) => parser.has(file) || (groups.has(file) && parserGroups.has(groups.get(file)));
  const loadOf = (file: string) => (builds(file) ? loads.parser : loads.other);
  const weight = (part: string[]) => part.reduce((sum, file) => sum + Math.max(times.get(file) ?? 0, DEFAULT_SECONDS) + loadOf(file), 0);
  const split = shared.some(builds) && !shared.every(builds) && count >= 2;
  let best: string[][] = shared.length ? packShards(shared, times, count, groups, loadOf) : [];
  if (split) {
    let slowest = Infinity;
    for (let k = 1; k < count; k++) {
      const parts = packShards(shared, times, count, groups, loadOf, builds, k);
      const heaviest = Math.max(...parts.map(weight));
      if (heaviest < slowest) [best, slowest] = [parts, heaviest];
    }
  }
  const plan = best.filter((part) => part.length).map((part) => ({ files: part, own: false, parser: part.some(builds) }));
  const owned = files.filter((file) => own.has(file));
  if (owned.length) plan.push({ files: owned, own: true, parser: owned.some((file) => parser.has(file)) });
  return plan;
}
