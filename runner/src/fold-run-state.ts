/**
 * Folds a run checkout's run state into this checkout's, so the token report and the usage forecast
 * keep a full run's history after its worktree is removed (runner/docs/runs.md#running-in-a-worktree).
 *
 * Merges the run checkout's tmp/state/full-runs.jsonl (one line per executor session; the line
 * with the exit fields wins, the later end when both have them, as a resumed session's does),tmp/state/rate-limits.jsonl and tmp/state/hook-fires.jsonl (each a
 * union, exact duplicates dropped) into this checkout's, each in time order, and copies its phase
 * reports (tmp/state/full-runs/*.md) when this checkout has none of that name or an older one. The project's results that
 * cost money come too ({@link foldResults}), whether the run merged or was cut. Prints one summary line.
 * With `--caches`, as a merge runs it, what the project's checks keep for their next run comes too ({@link foldCaches}).
 */
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { defineCli } from "./lib/define-cli.mjs";
import { REPO_ROOT } from "./lib/repo-paths.ts";
import { PROJECT } from "./lib/this-project.ts";
import { tmpPath } from "./lib/tmp-paths.js";

type Row = { line: string; time: number; finished: boolean };

/** A line's time in ms from `key` (seconds when a number, ISO text otherwise); 0 when unreadable. */
function timeOf(line: string, key: string): number {
  try {
    const v = JSON.parse(line)[key];
    return typeof v === "number" ? v * 1000 : Date.parse(v) || 0;
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    return 0;
  }
}

/**
 * Unions JSONL lines, keyed by `keyOf` (a finished line, one with `end`, beats an unfinished one, and of two finished
 * lines the later `end` wins), sorted stably by `timeKey`.
 */
export function mergeJsonl(lists: string[][], timeKey: string, keyOf: (line: string) => string): string[] {
  const byKey = new Map<string, Row>();
  for (const list of lists)
    for (const line of list) {
      if (!line.trim()) continue;
      const key = keyOf(line);
      const row = { line, time: timeOf(line, timeKey), finished: line.includes('"end":') };
      const had = byKey.get(key);
      // Of two finished lines, the later end wins: a resumed session's line carries the whole session's cost.
      const later = row.finished && had?.finished === true && timeOf(row.line, "end") > timeOf(had.line, "end");
      if (!had || (row.finished && !had.finished) || later) byKey.set(key, row);
    }
  return [...byKey.values()].sort((a, b) => a.time - b.time).map((r) => r.line);
}

/** The launch log's key: the executor's session id, or the whole line when it has none. */
export function sessionKey(line: string): string {
  try {
    return JSON.parse(line).session ?? line;
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
    return line;
  }
}

const readLines = (file: string) => (existsSync(file) ? readFileSync(file, "utf8").replaceAll("\0", "").split("\n").filter((l) => l.trim()) : []);

function foldFile(target: string, source: string, timeKey: string, keyOf: (line: string) => string): string {
  const before = readLines(target);
  const merged = mergeJsonl([before, readLines(source)], timeKey, keyOf);
  const temp = `${target}.${process.pid}.tmp`;
  writeFileSync(temp, merged.length ? merged.join("\n") + "\n" : "");
  renameSync(temp, target);
  return `${before.length} → ${merged.length}`;
}

/** The lines of `theirs` that `ours` lacks, in their order; a line that `theirs` holds more often than `ours` does counts as often as that. */
function linesLacked(ours: readonly string[], theirs: readonly string[]): string[] {
  const held = new Map<string, number>();
  for (const line of ours) held.set(line, (held.get(line) ?? 0) + 1);
  return theirs.filter((line) => {
    const left = held.get(line) ?? 0;
    if (left > 0) held.set(line, left - 1);
    return left === 0;
  });
}

/** Copies `from` to `to` with its times, by a rename, so a reader meets a whole file. */
function copyWhole(from: string, to: string): void {
  mkdirSync(dirname(to), { recursive: true });
  const { atime, mtime } = statSync(from);
  const temp = `${to}.${process.pid}.tmp`;
  try {
    copyFileSync(from, temp);
    utimesSync(temp, atime, mtime);
    renameSync(temp, to);
  } finally {
    rmSync(temp, { force: true });
  }
}

/**
 * Brings the files of `folders`, results that cost money to make again (`worktrees.results` of the settings), from run
 * checkout `checkout` into the checkout `into`, and counts the files it changed there. Both checkouts may have added
 * lines to one `.jsonl` file since the run began, so the run's new lines are added to the end of the one there and none
 * of its own is lost; any other file, a report written from those lines, is copied where newer.
 */
export function foldResults(checkout: string, into: string, folders: readonly string[]): number {
  let changed = 0;
  for (const folder of folders) {
    const source = resolve(checkout, folder);
    if (!existsSync(source)) continue;
    for (const entry of readdirSync(source, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const from = join(entry.parentPath, entry.name);
      const to = join(into, folder, relative(source, from));
      const theirs = statSync(to, { throwIfNoEntry: false });
      if (theirs && entry.name.endsWith(".jsonl")) {
        const lacked = linesLacked(readLines(to), readLines(from));
        if (!lacked.length) continue;
        const text = readFileSync(to, "utf8");
        appendFileSync(to, `${text === "" || text.endsWith("\n") ? "" : "\n"}${lacked.join("\n")}\n`);
      } else if (theirs && theirs.mtimeMs >= statSync(from).mtimeMs) continue;
      else copyWhole(from, to);
      changed++;
    }
  }
  return changed;
}

/**
 * Folds the run state of run checkout `checkout` (its `tmp/state`) into the state folder `into`, with the files of
 * `results` into the checkout that holds it, and gives the summary line. Throws when the checkout has no run state, or
 * when it is the folder folded into.
 */
export function foldRunState(checkout: string, into: string, results: readonly string[] = PROJECT.worktrees.results): string {
  const run = resolve(checkout, "tmp", "state");
  if (!existsSync(run)) throw new Error(`no run state at ${run}`);
  if (resolve(run) === resolve(into)) throw new Error("the run checkout is this checkout");
  mkdirSync(into, { recursive: true });
  const runs = foldFile(join(into, "full-runs.jsonl"), join(run, "full-runs.jsonl"), "start", sessionKey);
  const limits = foldFile(join(into, "rate-limits.jsonl"), join(run, "rate-limits.jsonl"), "captured_at", (l) => l);
  const fires = foldFile(join(into, "hook-fires.jsonl"), join(run, "hook-fires.jsonl"), "t", (l) => l);
  let copied = 0;
  const reports = join(run, "full-runs");
  if (existsSync(reports)) {
    mkdirSync(join(into, "full-runs"), { recursive: true });
    for (const name of readdirSync(reports).filter((n) => n.endsWith(".md"))) {
      const from = join(reports, name);
      const to = join(into, "full-runs", name);
      if (existsSync(to) && statSync(to).mtimeMs >= statSync(from).mtimeMs) continue;
      copyFileSync(from, to);
      copied++;
    }
  }
  const paid = foldResults(checkout, resolve(into, "..", ".."), results);
  return `fold-run-state: full-runs.jsonl ${runs}, rate-limits.jsonl ${limits}, hook-fires.jsonl ${fires}, ${copied} phase reports copied${paid ? `, ${paid} files of paid results brought in` : ""}`;
}

/**
 * Copies each of `files`, what the project's checks keep for their next run (`worktrees.handBack` of its settings), from
 * run checkout `checkout` into the checkout `into`, unless the one there is as new, and gives the summary line. Every run
 * worktree starts from the main checkout's, where no check runs, so a merge hands them back. Each lands by a rename, so a
 * worktree seeded meanwhile copies a whole file.
 */
export function foldCaches(checkout: string, into: string, files: readonly string[]): string {
  let copied = 0;
  for (const name of files) {
    const from = resolve(checkout, name);
    const to = join(into, name);
    const [ours, theirs] = [from, to].map((file) => statSync(file, { throwIfNoEntry: false }));
    if (!ours || (theirs && theirs.mtimeMs >= ours.mtimeMs)) continue;
    copyWhole(from, to);
    copied++;
  }
  return `fold-run-state: ${copied} kept files handed back`;
}

const cli = defineCli({
  summary:
    "Folds a run checkout's run state (tmp/state: the launch log, the usage readings, the hook fires and the phase\n" +
    "reports) into this checkout's, so the token report and run-stats keep a run's history after its worktree is\n" +
    "removed, and with it the results that cost money to make again (`worktrees.results` of the project's settings).\n" +
    "Prints one summary line, and one more with --caches.",
  flags: { caches: { type: "boolean", help: "also copy what the project's checks keep for their next run (`worktrees.handBack` of its settings), when newer: for a run that merged" } },
  args: [{ name: "checkout", path: true, help: "the run checkout, such as .claude/worktrees/<name>" }],
  exits: {
    0: "folded, the summary line printed",
    1: ["the run checkout has no tmp/state", "the run checkout is this checkout"],
  },
});

function main(): void {
  const { args, flags } = cli.parse(process.argv.slice(2));
  try {
    console.log(foldRunState(args.checkout, tmpPath("state")));
  } catch (e) {
    console.error(`fold-run-state: ${(e as Error).message}`);
    process.exit(1);
  }
  if (!flags.caches) return;
  try {
    console.log(foldCaches(args.checkout, REPO_ROOT, PROJECT.worktrees.handBack));
  } catch (e) { // fallback: a cache only saves time, so the merge goes on and the next run worktree builds more
    console.error(`fold-run-state: warning: the files its checks keep were not all copied (${(e as Error).message})`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
