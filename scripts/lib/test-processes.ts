/**
 * The processes each test file starts (docs/meta/testing.md#test-cost): the log scripts/lib/test-processes-preload.cjs
 * writes, summed per test file; the record of each file's count in scripts/lib/test-processes.tsv; and the findings of a
 * full run, a file that started more processes than its row allows (a file with no row allows none). A count does not
 * vary from run to run as a time does, so any count above the row is a rise.
 *
 * A row is the file's count run alone ({@link countAlone}). In a full run a shard's files share one process, and a
 * spawn a module makes once per process (a bundle it builds, a version it asks for) counts against the first file that
 * needs it, so a file's count in a full run moves with the packing but is never above its count alone.
 */

import { spawnSync } from "node:child_process";
import { globSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative } from "node:path";

export const PROCESS_FILE = "scripts/lib/test-processes.tsv";
export const PRELOAD = "scripts/lib/test-processes-preload.cjs";

const HEADER = [
  "# Processes each test file starts in a full `npm test`, child processes and theirs (scripts/lib/test-processes.ts).",
  "# `npm run test-times -- --write` lowers a row and never raises one; a rise you mean: `npm run test-processes -- --write FILE`.",
  "# Merges by union: keep both sides' rows; of two rows for one file the higher counts. A file with no row starts none.",
];

/** One logged spawn, as the preload writes it: absolute paths, `file` null when no test file was found. */
type Spawn = { file: string | null; site: string | null; call: string; command: string };

/** One shard's or one file's processes: the count per test file (each file that ran, 0 included), each file's sites, and the unattributed sites. */
export type ProcessCounts = { files: Record<string, number>; sites: Record<string, Record<string, number>>; unattributed: Record<string, number> };

/** `path` relative to `root`, or as it is when it lies outside (a copy of the checkout a test made). */
function rel(root: string, path: string): string {
  if (!isAbsolute(path)) return path;
  const r = relative(root, path);
  return r.startsWith("..") ? path : r;
}

/** A site's key: `path:line call command`, its path relative to `root`. */
const siteKey = (root: string, spawn: Spawn) => `${spawn.site === null ? "?" : rel(root, spawn.site)} ${spawn.call} ${spawn.command}`;

/**
 * The counts of the preload's log `text` for the test files `ran`, paths relative to `root`. With `lone`, the one file
 * that ran, an unattributed spawn counts against it, since nothing else ran.
 */
export function summarizeLog(text: string, root: string, ran: readonly string[], lone?: string): ProcessCounts {
  const out: ProcessCounts = { files: Object.fromEntries(ran.map((file) => [file, 0])), sites: {}, unattributed: {} };
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const spawn = JSON.parse(line) as Spawn;
    const file = spawn.file === null ? lone : rel(root, spawn.file);
    const key = siteKey(root, spawn);
    if (file === undefined) {
      out.unattributed[key] = (out.unattributed[key] ?? 0) + 1;
      continue;
    }
    out.files[file] = (out.files[file] ?? 0) + 1;
    const sites = (out.sites[file] ??= {});
    sites[key] = (sites[key] ?? 0) + 1;
  }
  return out;
}

/** The counts of the last full run: each `test-processes-*.json` in `dir`, one a shard that passed, merged. */
export function readRunProcesses(dir: string): ProcessCounts {
  const out: ProcessCounts = { files: {}, sites: {}, unattributed: {} };
  for (const log of globSync("test-processes-*.json", { cwd: dir }).sort()) {
    const shard = JSON.parse(readFileSync(join(dir, log), "utf8")) as ProcessCounts;
    Object.assign(out.files, shard.files);
    Object.assign(out.sites, shard.sites);
    for (const [key, n] of Object.entries(shard.unattributed)) out.unattributed[key] = (out.unattributed[key] ?? 0) + n;
  }
  return out;
}

/** The rows of test-processes.tsv: path → count. Of two rows for one path the higher wins. */
export function parseProcessRecord(text: string): Map<string, number> {
  const rows = new Map<string, number>();
  for (const line of text.split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [path = "", count = ""] = line.split("\t");
    const value = Number(count);
    if (!path || !Number.isInteger(value) || value < 0) throw new Error(`${PROCESS_FILE}: not a row of a path and a count: ${JSON.stringify(line)}`);
    rows.set(path, Math.max(rows.get(path) ?? 0, value));
  }
  return rows;
}

/** The text of test-processes.tsv: the header, then a row for each file that starts a process, by path. */
export function formatProcessRecord(rows: ReadonlyMap<string, number>): string {
  const lines = [...rows].filter(([, n]) => n > 0).sort(([a], [b]) => (a < b ? -1 : 1)).map(([path, n]) => `${path}\t${n}`);
  return `${[...HEADER, ...lines].join("\n")}\n`;
}

/**
 * The rows after a run's `counts`; a file that did not run keeps its row, and a row leaves when its file is gone
 * (`exists`) or its count is 0. `raise`, the files named to `npm run test-processes -- --write`, take their count, a
 * count alone, either way. After a full run a row is never raised or added: a count below its row is counted again
 * `alone`, and the row falls to that. `seed` (no record yet) counts alone each file that started a process.
 */
export function updateProcessRecord(
  recorded: ReadonlyMap<string, number>,
  counts: Readonly<Record<string, number>>,
  exists: (path: string) => boolean,
  { raise = new Set<string>(), seed = false, alone }: { raise?: ReadonlySet<string>; seed?: boolean; alone?: (path: string) => number } = {},
): Map<string, number> {
  const recount = (path: string) => {
    if (!alone) throw new Error(`updateProcessRecord: ${path} needs its count alone, and no counter was given`);
    return alone(path);
  };
  const next = new Map<string, number>();
  for (const path of new Set([...recorded.keys(), ...Object.keys(counts)])) {
    if (!exists(path)) continue;
    const old = recorded.get(path);
    const now = counts[path];
    let value: number | undefined;
    if (now === undefined) value = old;
    else if (raise.has(path)) value = now;
    else if (seed) value = now > 0 ? recount(path) : undefined;
    // A file with no row gets none from a full run: its finding stands until its count is named and written.
    else if (old !== undefined) value = now < old ? Math.min(old, recount(path)) : old;
    if (value) next.set(path, value);
  }
  return next;
}

/**
 * Runs test file `file` of checkout `root` alone under the counting preload, its spawns logged to `log`: its counts,
 * and the exit status of its tests (non-zero when they failed, so its count may be short).
 */
export function countAlone(root: string, file: string, log: string): { counts: ProcessCounts; status: number | null } {
  writeFileSync(log, "");
  const run = spawnSync(join(root, "node_modules", ".bin", "tsx"), ["--test", "--test-isolation=none", file], {
    cwd: root,
    stdio: "ignore",
    env: { ...process.env, CLAUDE_CODE_REMOTE: undefined, NODE_OPTIONS: `${process.env["NODE_OPTIONS"] ?? ""} --require=${join(root, PRELOAD)}`.trim(), TEST_PROCESSES_LOG: log },
  });
  const counts = summarizeLog(readFileSync(log, "utf8"), root, [file], file);
  rmSync(log, { force: true });
  return { counts, status: run.status };
}

/** A test file that started more processes than its row allows. */
export type ProcessFinding = { path: string; count: number; recorded: number | undefined };

/** The files of `counts` over their rows in `recorded`, the largest rise first. */
export function processFindings(counts: Readonly<Record<string, number>>, recorded: ReadonlyMap<string, number>): ProcessFinding[] {
  const over = Object.entries(counts)
    .map(([path, count]) => ({ path, count, recorded: recorded.get(path) }))
    .filter((f) => f.count > (f.recorded ?? 0));
  const rise = (f: ProcessFinding) => f.count - (f.recorded ?? 0);
  return over.sort((a, b) => rise(b) - rise(a) || (a.path < b.path ? -1 : 1));
}

/** What a finding says, after its file: the count against the row. */
export function processMessage(f: ProcessFinding): string {
  const allows = f.recorded === undefined ? `it has no row in ${PROCESS_FILE}, so none is allowed` : `its row in ${PROCESS_FILE} allows ${f.recorded}`;
  return `started ${f.count} process(es); ${allows} (where: npm run test-processes -- ${f.path})`;
}

/** The lines of one file's processes, as `npm run test-processes` prints them: the count, then each site, most first. */
export function fileLines(file: string, counts: ProcessCounts, recorded: number | undefined): string[] {
  const n = counts.files[file] ?? 0;
  const row = recorded === undefined ? "no row" : `row ${recorded}`;
  const sites = Object.entries(counts.sites[file] ?? {}).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  return [`${file}: ${n} process(es) (${row})`, ...sites.map(([site, count]) => `  ${String(count).padStart(4)}  ${site}`)];
}
