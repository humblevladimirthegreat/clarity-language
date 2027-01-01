/**
 * Error keys for `npm run verify`: split build output into jobs by their `✓` / `✗ label (12.3s)`
 * lines, then turn each failed job's lines into stable keys (`job | context | line`), with line
 * numbers, durations and header counts stripped, so a key survives edits elsewhere on the page.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { TMP_ROOT } from "../../src/tmp-paths.ts";
import { crashedShards } from "./test-shard-line.ts";

/** Set on every job `verify` starts, so a paid command (scripts/fresh-reader.ts) can refuse to run under it. */
export const VERIFY_JOB_ENV = "VERIFY_JOB";

export type ErrorKey = string;

/** The checkout this module runs in; keys never hold it, so two checkouts of one tree key alike. */
const REPO_ROOT = dirname(TMP_ROOT);
const ROOT_TOKEN = "<repo>";

/** Replace the repo root, and its `file://` form, with a fixed token. */
export function maskRoot(text: string, root = REPO_ROOT): string {
  return text.split(`file://${root}`).join(ROOT_TOKEN).split(root).join(ROOT_TOKEN);
}

/**
 * Labels whose status line closes a job in build.mjs output: `✓` or `✗ label (12.3s)`, or `↷ label (cached)` for a job
 * the build job cache skipped, which passed with these inputs and so counts as passed with no keys. test.mjs shard
 * lines are not jobs.
 */
const STATUS = /^(?:([✓✗]) (.+?) \(\d+(?:\.\d+)?s\)|(↷) (.+?) \(cached\))$/;
const SHARD = /^shard \d+\/\d+:/;
const NOISE = [/: \d+ checked, /, /morph gloss\(es\) compared to parser$/, /^> /, /^build (?:FAILED|ok) in /, /^failed: /, /^job ended: /, /^grammar-rows --\w+(?: \S+ \(judged\))?: \d+ /, /^list in tmp\/logs\//];
const PATH_LINE = /^(\S+?\.(?:md|ts|tsx|vue|csv|tsv|json|mjs|js))(?::\d+(?::\d+)?|\(\d+,\d+\))?:?(\s|$)/;

export type JobResult = { label: string; ok: boolean; lines: string[] };

export function stripAnsi(text: string): string {
  return text.replace(/\u001b\[[0-9;]*m/g, "");
}

/** Jobs in build output, each with the lines printed since the previous job's status line. */
export function splitJobs(output: string): JobResult[] {
  const jobs: JobResult[] = [];
  let pending: string[] = [];
  for (const raw of stripAnsi(output).split("\n")) {
    const line = raw.replace(/\s+$/, "");
    const status = STATUS.exec(line);
    const label = status?.[2] ?? status?.[4];
    if (label !== undefined && !SHARD.test(label)) {
      jobs.push({ label, ok: status![1] !== "✗", lines: pending });
      pending = [];
      continue;
    }
    pending.push(line);
  }
  return jobs;
}

/** Stable keys for one failed job's lines. */
export function jobKeys(job: JobResult): ErrorKey[] {
  return jobKeysUnder(job, REPO_ROOT);
}

/** {@link jobKeys} for a checkout at `root`; the one-argument form is safe to pass to `flatMap`. */
export function jobKeysUnder(rawJob: JobResult, root: string): ErrorKey[] {
  if (rawJob.ok) return [];
  const job = { ...rawJob, lines: rawJob.lines.map((line) => maskRoot(line, root)) };
  const keys = job.label === "test" ? [...crashKeys(job.lines), ...testKeys(job.lines)] : lintKeys(job.label, job.lines);
  if (keys.length) return [...new Set(keys)];
  // A failed test job whose own lines name no test: the failing-tests block is in the log scripts/test.mjs writes.
  const log = job.label === "test" ? testLogLines(root) : [];
  const logged = [...crashKeys(log), ...testKeys(log)];
  if (logged.length) return [...new Set(logged)];
  const last = [...job.lines].reverse().find((l) => l.trim() && !NOISE.some((re) => re.test(l)));
  return [`${job.label} | (failed) | ${last ? digitsToN(last.trim()) : "no output"}`];
}

/** The lines of `tmp/logs/test-last.log` under `root`, the repo root masked, or none when it is missing. */
function testLogLines(root: string): string[] {
  try {
    return readFileSync(join(root, "tmp", "logs", "test-last.log"), "utf8").split("\n").map((line) => maskRoot(stripAnsi(line), root));
  } catch (error) { // fallback: optional data: with no log the job's last line keys it
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return [];
  }
}

/** A key for each shard that ended before its totals: node's fatal error, else its status line. The tests it ran say nothing of why. */
function crashKeys(lines: readonly string[]): ErrorKey[] {
  return crashedShards(lines).map(({ fatal, status }) => `test | (failed) | ${digitsToN(fatal ?? status.replace(/ \([^()]*\)$/, ""))}`);
}

function testKeys(lines: readonly string[]): ErrorKey[] {
  const out: ErrorKey[] = [];
  for (const line of lines) {
    const spec = /^\s*✖ (.+?)(?: \(\d+(?:\.\d+)?m?s\))?$/.exec(line);
    const tap = /^\s*not ok \d+ - (.+)$/.exec(line);
    const name = spec?.[1] ?? tap?.[1];
    if (!name || name === "failing tests:") continue;
    out.push(`test | ${name}`);
  }
  return out;
}

/**
 * One classified line of a job's output, line numbers kept. `path`: starts with a file path
 * (`file.md:12  …`, `src/a.ts(12,5): …`); `detail`: indented, under the last path or header;
 * `header`: any other line. `context` is the path or header the line sits under, as a key part.
 */
export type IssueLine = { kind: "path" | "detail" | "header"; text: string; context: string };

/** Classify a job's lines, dropping blanks and progress / count noise. Shared by verify keys and the build footer. */
export function issueLines(lines: readonly string[]): IssueLine[] {
  const out: IssueLine[] = [];
  let context = "";
  for (const line of lines) {
    if (!line.trim() || NOISE.some((re) => re.test(line))) continue;
    if (/^\s/.test(line)) {
      out.push({ kind: "detail", text: line.replace(/\s+$/, ""), context });
      continue;
    }
    const path = PATH_LINE.exec(line);
    if (path) {
      context = path[1]!;
      out.push({ kind: "path", text: line, context });
      continue;
    }
    context = shortHeader(digitsToN(line.trim()));
    out.push({ kind: "header", text: line, context });
  }
  return out;
}

function lintKeys(label: string, lines: readonly string[]): ErrorKey[] {
  return issueLines(lines).map((issue) => {
    if (issue.kind === "detail") {
      const body = issue.text.trim().replace(/^\d+:\d+\s+/, "");
      return `${label} | ${issue.context} | ${stripLineNumbers(body)}`;
    }
    if (issue.kind === "path") return pathKey(label, issue.text);
    return `${label} | ${issue.context}`;
  });
}

/** The key of a `path` line: the file and line number are dropped, so the key survives edits above it. */
function pathKey(label: string, text: string): ErrorKey {
  const path = PATH_LINE.exec(text)!;
  let rest = text.slice(path[0].length).trim();
  if (label === "tsc" || label.startsWith("tsc ")) rest = sortQuotedUnions(rest);
  return `${label} | ${path[1]} | ${stripLineNumbers(rest)}`;
}

/**
 * A tsc message with the top-level members of each single-quoted type sorted, so a union that
 * tsc prints in another order (`'"b" | "d"'`, then `'"d" | "b"'`) keys the same. A union nested
 * in brackets or a generic keeps its order.
 */
function sortQuotedUnions(message: string): string {
  let out = "";
  let i = 0;
  while (i < message.length) {
    if (message[i] !== "'") {
      out += message[i++];
      continue;
    }
    const end = quotedTypeEnd(message, i + 1);
    if (end < 0) return out + message.slice(i);
    out += `'${sortTopLevelUnion(message.slice(i + 1, end))}'`;
    i = end + 1;
  }
  return out;
}

/** The index of the `'` that closes a quoted type starting at `from`, skipping string literals in it; -1 when none. */
function quotedTypeEnd(text: string, from: number): number {
  let quote = "";
  for (let i = from; i < text.length; i++) {
    const ch = text[i]!;
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "`") quote = ch;
    else if (ch === "'") return i;
  }
  return -1;
}

/** The type's members split on top-level ` | `, sorted and joined again. */
function sortTopLevelUnion(type: string): string {
  const members: string[] = [];
  let depth = 0;
  let quote = "";
  let start = 0;
  for (let i = 0; i < type.length; i++) {
    const ch = type[i]!;
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "`") quote = ch;
    else if ("(<{[".includes(ch)) depth++;
    else if (")}]".includes(ch) || (ch === ">" && type[i - 1] !== "=")) depth = Math.max(0, depth - 1);
    else if (depth === 0 && type.startsWith(" | ", i)) {
      members.push(type.slice(start, i));
      start = i + 3;
      i += 2;
    }
  }
  if (members.length === 0) return type;
  members.push(type.slice(start));
  return members.sort().join(" | ");
}

/**
 * Where each lint key was printed: the `file:line` of every path line that gives it, in output
 * order. A key holds no line number, and one key can stand for the same finding on several lines
 * (one word cited four times), so verify prints these under a new key.
 */
export function keyLocations(jobs: readonly JobResult[], root = REPO_ROOT): Map<ErrorKey, string[]> {
  const out = new Map<ErrorKey, string[]>();
  for (const job of jobs) {
    if (job.ok || job.label === "test") continue;
    for (const issue of issueLines(job.lines.map((line) => maskRoot(line, root)))) {
      if (issue.kind !== "path") continue;
      const at = PATH_LINE.exec(issue.text)![0].trim().replace(/:$/, "");
      const key = pathKey(job.label, issue.text);
      const list = out.get(key) ?? [];
      if (!list.includes(at)) list.push(at);
      out.set(key, list);
    }
  }
  return out;
}

/** `file.md:12` → `file.md`; `(12,3)` → ``. */
export function stripLineNumbers(text: string): string {
  return text.replace(/(\.\w+):\d+(?::\d+)?\b/g, "$1").replace(/\(\d+,\d+\)/g, "");
}

/** A header's first clause (`N construction(s) not exercised by their anchor page`), as context. */
function shortHeader(text: string): string {
  const cut = text.search(/[.:;](?:\s|$)/);
  const head = cut > 0 ? text.slice(0, cut) : text;
  return head.length > 90 ? `${head.slice(0, 87)}...` : head;
}

function digitsToN(text: string): string {
  return text.replace(/\d+/g, "N");
}

const GENERATE_KIND = /practice|checkpoint|word-bank|core-vocabulary|drill/i;

/**
 * True when a key sits on a page whose allowlist entry is **generate**: its subject page (the file it
 * names, or for drill-generation.md the first other page) is a generate page, and the key is
 * about a checkpoint (practice, checkpoint, word bank, core vocabulary, drill coverage).
 */
export function onGenerateRow(key: ErrorKey, generatePages: ReadonlySet<string>): boolean {
  if (!GENERATE_KIND.test(key)) return false;
  const afterJob = key.slice(jobOf(key).length);
  const subject = [...afterJob.matchAll(/([\w.-]+\.md)\b/g)].map((m) => m[1]!).find((p) => p !== "drill-generation.md");
  return subject !== undefined && generatePages.has(subject);
}

export type Comparison = {
  fresh: ErrorKey[];
  resolved: ErrorKey[];
  unchecked: number;
  generate: number;
  /** The new keys whose job the baseline did not run (`baselineRan` given): they may predate the change. */
  unbaselined: ErrorKey[];
};

/**
 * Compare `now` with `baseline`. Baseline keys whose job did not run count as unchecked, not resolved.
 * `baselineRan`, the jobs the baseline's build reached, when it recorded them, sorts out the new keys of the others.
 */
export function compare(
  now: readonly ErrorKey[],
  baseline: readonly ErrorKey[],
  ranJobs: ReadonlySet<string>,
  generatePages: ReadonlySet<string> | undefined,
  baselineRan?: ReadonlySet<string>,
): Comparison {
  const base = new Set(baseline);
  const current = new Set(now);
  let generate = 0;
  const fresh: ErrorKey[] = [];
  for (const key of current) {
    if (generatePages && onGenerateRow(key, generatePages)) {
      generate += 1;
      continue;
    }
    if (!base.has(key)) fresh.push(key);
  }
  const resolved: ErrorKey[] = [];
  let unchecked = 0;
  for (const key of base) {
    if (current.has(key)) continue;
    if (ranJobs.has(jobOf(key))) resolved.push(key);
    else unchecked += 1;
  }
  const unbaselined = baselineRan ? fresh.filter((key) => !baselineRan.has(jobOf(key))) : [];
  return { fresh, resolved, unchecked, generate, unbaselined };
}

/**
 * Whether a build never reached its jobs: it exited nonzero with no failed job line, as when it dies spawning a
 * tool before its test job. Such a run is a failure, never a key to save in or match against a baseline.
 */
export function buildCrashed(code: number, jobs: readonly JobResult[]): boolean {
  return code !== 0 && !jobs.some((j) => !j.ok);
}

/**
 * The build's jobs that a whole run never reached, in build order: `labels` less those that printed a status line,
 * with `test` left out of a `--fast` run. A build that fails one job and stops before the rest names the failed job,
 * so its key may match the baseline; the jobs it never ran are what make such a run a failure.
 */
export function jobsNotRun(ran: ReadonlySet<string>, labels: readonly string[], fast: boolean): string[] {
  return labels.filter((label) => !ran.has(label) && !(fast && label === "test"));
}

/** What `verify --wait` prints after the baseline's line, since a caller may have meant another run. */
export const WAIT_SCOPE =
  "  --wait waits for a baseline alone: a scoped check's or a full verify's result comes with its completion notice, and npm run verify -- --last prints a finished one's new errors";

/**
 * A baseline saved this long before a wait began is not the waited run's own: a snapshot's run saves its baseline, then
 * removes its worktree, and lets the lock go some seconds later, so a wait may begin between the two.
 */
const SAVED_BEFORE_MS = 60_000;

/**
 * The line `verify --wait` prints for a baseline file's content (null when there is no file). `waitedFrom`: when the
 * wait began (epoch ms), for one that a running build held up; a baseline from before it is no result of that build.
 */
export function baselineLine(text: string | null, waitedFrom?: number): string {
  if (text === null) return "verify --wait: no baseline saved; run npm run verify -- --baseline --reuse";
  let saved: { saved?: unknown; keys?: unknown; head?: unknown; reusedFrom?: unknown };
  try {
    saved = JSON.parse(text) as typeof saved;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    // fallback: reported: an unparsable baseline is named in the line
    return "verify --wait: the saved baseline cannot be read; run npm run verify -- --baseline --reuse";
  }
  const keys = Array.isArray(saved.keys) ? saved.keys.length : 0;
  const head = typeof saved.head === "string" && saved.head ? `, head ${saved.head.slice(0, 12)}` : "";
  const reused = typeof saved.reusedFrom === "string" ? `, reused from ${saved.reusedFrom.slice(0, 12)}` : "";
  const older = waitedFrom !== undefined && Date.parse(String(saved.saved)) < waitedFrom - SAVED_BEFORE_MS;
  const note = older ? "; it is from before this wait: the run waited for saved none, so it was stopped, it failed, or it was no baseline run" : "";
  return `verify --wait: BASELINE saved ${String(saved.saved)}, ${keys} error key(s)${head}${reused}${note}`;
}

/** How a checkout that lacks a package gets it, and then its baseline. */
export const PACKAGE_REPAIR = "Run `test -L node_modules && unlink node_modules`, then `node scripts/npm-ci.mjs`, then `npm run verify -- --baseline` without --reuse";

/** The warning that names the packages in `listed` (package.json's names) that tsc's `lines` say it could not find, and the repair; none when it names none. */
export function missingPackageLines(lines: readonly string[], listed: ReadonlySet<string>): string[] {
  const wanted = lines.flatMap((line) => [...line.matchAll(/Cannot find module '((?:@[^/']+\/)?[^/']+)/g)].map((m) => m[1]!));
  const names = [...new Set(wanted)].filter((name) => listed.has(name));
  if (names.length === 0) return [];
  return [`warning: missing from node_modules, though package.json lists it: ${names.join(", ")}. ${PACKAGE_REPAIR}`];
}

/** What `verify --wait` prints: the baseline's line (`waitedFrom` is baselineLine's), then the missing packages of a baseline whose build never ran `test`, read from its `tsc` keys. */
export function waitLines(text: string | null, listed: ReadonlySet<string>, waitedFrom?: number): string[] {
  const line = baselineLine(text, waitedFrom);
  if (text === null || !line.startsWith("verify --wait: BASELINE saved")) return [line];
  const { keys, ran } = JSON.parse(text) as { keys?: ErrorKey[]; ran?: string[] };
  if (!keys || !ran || ran.includes("test")) return [line];
  return [line, ...missingPackageLines(keys.filter((key) => jobOf(key) === "tsc"), listed).map((hint) => `  ${hint}`)];
}

/**
 * `--changed` on a clean tree has nothing to check, so it fails rather than print a PASS that reads as the branch's verdict:
 * the line it prints, pointing to `--since main` when HEAD has commits past main (`ahead`, null when unknown).
 */
export function cleanTreeLine(ahead: number | null): string {
  const note = "verify --changed: FAIL, nothing uncommitted, so there is nothing to check";
  return ahead ? `${note}; HEAD is ${ahead} commit(s) past main: npm run verify -- --since main checks them` : note;
}

export function jobOf(key: ErrorKey): string {
  return key.split(" | ", 1)[0]!;
}

export type JobSplit = { failed: string[]; baselineOnly: string[] };

/**
 * Split the failed jobs. A job is baseline only when it produced at least one error key and none
 * is new (each is in the baseline, or on a generate row when `generatePages` is given). A failed
 * job with a new key, or with no key at all, stays in `failed`.
 */
export function splitFailedJobs(
  jobs: readonly JobResult[],
  baseline: readonly ErrorKey[],
  generatePages: ReadonlySet<string> | undefined,
): JobSplit {
  const base = new Set(baseline);
  const split: JobSplit = { failed: [], baselineOnly: [] };
  for (const job of jobs) {
    if (job.ok) continue;
    const keys = jobKeys(job);
    const old = keys.length > 0 && keys.every((k) => base.has(k) || (generatePages !== undefined && onGenerateRow(k, generatePages)));
    (old ? split.baselineOnly : split.failed).push(job.label);
  }
  return split;
}
