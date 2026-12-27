/**
 * Folds a run checkout's run state into this checkout's, so the token report and the usage forecast
 * keep a full run's history after its worktree is removed (docs/meta/procedures/runs.md#running-in-a-worktree).
 *
 * Merges the run checkout's tmp/state/full-runs.jsonl (one line per executor session; the line
 * with the exit fields wins, the later end when both have them, as a resumed session's does),tmp/state/rate-limits.jsonl and tmp/state/hook-fires.jsonl (each a
 * union, exact duplicates dropped) into this checkout's, each in time order, and copies its phase
 * reports (tmp/state/full-runs/*.md) when this checkout has none of that name or an older one. Prints one summary line.
 * With `--caches`, as a merge runs it, the run's build caches come too ({@link foldCaches}).
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { defineCli } from "../src/define-cli.mjs";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";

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

/**
 * Folds the run state of run checkout `checkout` (its `tmp/state`) into the state folder `into`, and gives the summary
 * line. Throws when the checkout has no run state, or when it is the folder folded into.
 */
export function foldRunState(checkout: string, into: string): string {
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
  return `fold-run-state: full-runs.jsonl ${runs}, rate-limits.jsonl ${limits}, hook-fires.jsonl ${fires}, ${copied} phase reports copied`;
}

/**
 * What a build keeps in `tmp/cache/` for the next one: its passes, and the work it need not do again. Every run worktree
 * starts from the main checkout's, where no build runs, so a merge hands them back. ESLint's is left out, since it names
 * files by absolute path and so serves no other checkout; so are the hooks' marks, which are one session's.
 */
export const BUILD_CACHES = [
  "build-jobs.json",
  "build-job-imports.json",
  "test-results.json",
  "test-imports.json",
  "claims.json",
  "claims-solver.json",
  "lint-ageben-pages.json",
  "lookahead.json",
  "meta-docs-declared.json",
  "script-specs.json",
  "tsc-runner-ui.tsbuildinfo",
  "tsc-vitepress.tsbuildinfo",
] as const;

/**
 * Copies each of {@link BUILD_CACHES} of run checkout `checkout` into the cache folder `into`, unless the one there is as
 * new, and gives the summary line. Each lands by a rename, so a worktree seeded meanwhile copies a whole file. What a
 * cache holds is keyed by content, so one from an older tree costs time and never a wrong pass.
 */
export function foldCaches(checkout: string, into: string): string {
  mkdirSync(into, { recursive: true });
  let copied = 0;
  for (const name of BUILD_CACHES) {
    const from = resolve(checkout, tmpRel("cache", name));
    const to = join(into, name);
    const [ours, theirs] = [from, to].map((file) => statSync(file, { throwIfNoEntry: false }));
    if (!ours || (theirs && theirs.mtimeMs >= ours.mtimeMs)) continue;
    const temp = `${to}.${process.pid}.tmp`;
    try {
      copyFileSync(from, temp);
      utimesSync(temp, ours.atime, ours.mtime);
      renameSync(temp, to);
    } finally {
      rmSync(temp, { force: true });
    }
    copied++;
  }
  return `fold-run-state: ${copied} build caches copied`;
}

const cli = defineCli({
  summary:
    "Folds a run checkout's run state (tmp/state: the launch log, the usage readings, the hook fires and the phase\n" +
    "reports) into this checkout's, so the token report and run-stats keep a run's history after its worktree is\n" +
    "removed. Prints one summary line, and one more with --caches.",
  flags: { caches: { type: "boolean", help: "also copy its build caches (tmp/cache), when newer: for a run that merged" } },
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
    console.log(foldCaches(args.checkout, tmpPath("cache")));
  } catch (e) { // fallback: a cache only saves time, so the merge goes on and the next run worktree builds more
    console.error(`fold-run-state: warning: the build caches were not all copied (${(e as Error).message})`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
