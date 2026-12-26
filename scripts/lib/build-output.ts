/**
 * Short failure reports for `npm run build` and `npm test`. The full output goes to a log under
 * tmp/logs/; stdout ends with only the issue lines an agent needs to fix the failure, `file:line` kept.
 * Line classification is shared with `npm run verify` ({@link issueLines}).
 */
import { relative } from "node:path";

import { crashedShards } from "./test-shard-line.ts";
import { issueLines, stripAnsi } from "./verify.ts";

export const ISSUE_LIMIT = 30;
export const ASSERTION_LIMIT = 12;
/** A footer line longer than this is cut: a failed `assert.match` prints its whole input on one line. */
export const LINE_WIDTH = 200;

/** How the line {@link exitNote} gives starts. */
const EXIT_NOTE_PREFIX = "job ended: ";

/** A line cut to {@link LINE_WIDTH}, saying how much was cut. */
export function clip(line: string): string {
  return clipTo(line, LINE_WIDTH);
}

/** A line cut to `width` characters, saying how much was cut. */
export function clipTo(line: string, width: number): string {
  return line.length <= width ? line : `${line.slice(0, width)}… (+${line.length - width} chars)`;
}

/** Lines that count or report success: useful in the log, noise in a failure footer. */
const FOOTER_NOISE = [/^OK\b/, /^warning: /, /^[✓✗] shard \d+\/\d+:/, /^[A-Z][\w -]*: \d+ /, /^▶ /, /^ℹ /, /^\s+at /, /^\s*[{}]$/];

/**
 * Footer lines for one failed build job: its issue lines (paths, indented details and the headers
 * over them) up to `limit`, then how many more are in the log, then its summary lines (headers
 * with no details under them, where the lints name the fix and the rule's anchor). A cut `test`
 * job ends with {@link cutTestLines} instead.
 */
export function jobFooter(label: string, output: string, log: string, limit = ISSUE_LIMIT): string[] {
  const lines = stripAnsi(output).split("\n");
  if (label === "test") {
    const body = testFailureLines(output);
    return [...capped(body, limit, log), ...(body.length > limit ? cutTestLines(output) : [])];
  }
  const issues = issueLines(lines).filter((issue) => !FOOTER_NOISE.some((re) => re.test(issue.text)));
  const body: string[] = [];
  const summaries: string[] = [];
  issues.forEach((issue, i) => {
    if (issue.kind === "header" && issues[i + 1]?.kind !== "detail") summaries.push(issue.text);
    else body.push(clip(issue.text));
  });
  if (!body.length && !summaries.length) return lastLines(lines, 10).map(clip);
  // The issue lines skip the exit note, which says why a job whose output holds only warnings failed.
  const ended = lines.find((line) => line.startsWith(EXIT_NOTE_PREFIX));
  return [...capped(body, limit, log), ...summaries, ...(ended ? [ended] : [])];
}

function capped(lines: string[], limit: number, log: string): string[] {
  if (lines.length <= limit) return lines;
  return [...lines.slice(0, limit), `… ${lines.length - limit} more in ${log}`];
}

/** After a cut list of failing tests: how many failed in how many files, and one rerun of every failing file; nothing when none parsed. */
function cutTestLines(output: string): string[] {
  const failures = parseTestFailures(output);
  if (!failures.length) return [];
  const files = [...new Set(failures.map((f) => f.testFile))];
  const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;
  return [`${count(failures.length, "failing test")} in ${count(files.length, "file")}`, `rerun: npm test -- ${files.join(" ")}`];
}

function lastLines(lines: string[], n: number): string[] {
  return lines.filter((l) => l.trim()).slice(-n);
}

/**
 * A failing test; `message` holds at most {@link ASSERTION_LIMIT} lines, each clipped, and `more` counts the lines left out.
 * `file` holds the assertion's frame, which may be a helper; `testFile` is the test file that declares the test, the one to rerun.
 */
export type TestFailure = { name: string; location: string; file: string; testFile: string; message: string[]; more: number };

/**
 * Failing tests from node:test spec-reporter output, read from each shard's `✖ failing tests:`
 * list. The location is the first stack frame inside the repo (the assertion line); tsx shifts the
 * reporter's own `test at` line, so that is only the fallback.
 */
export function parseTestFailures(output: string, root = process.cwd()): TestFailure[] {
  const lines = stripAnsi(output).split("\n");
  const failures: TestFailure[] = [];
  let inList = false;
  let current: (TestFailure & { testAt: string; done: boolean }) | undefined;
  const finish = () => {
    if (!current) return;
    const { name, location, file, message, more, testAt } = current;
    const testFile = testAt.replace(/:\d+(?::\d+)?$/, "");
    failures.push({
      name,
      location: location || testAt,
      file: file || testFile,
      testFile: testFile.startsWith(root) ? relative(root, testFile) : testFile,
      message,
      more,
    });
    current = undefined;
  };
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, "");
    if (/^✖ failing tests:$/.test(line)) {
      finish();
      inList = true;
      continue;
    }
    if (!inList) continue;
    if (/^[✓✗] shard \d+\/\d+:/.test(line)) {
      finish();
      inList = false;
      continue;
    }
    const testAt = /^test at (.+)$/.exec(line);
    if (testAt) {
      finish();
      current = { name: "", location: "", file: "", testFile: "", message: [], more: 0, testAt: testAt[1]!, done: false };
      continue;
    }
    const name = /^✖ (.+?)(?: \(\d+(?:\.\d+)?m?s\))?$/.exec(line);
    if (name && current && !current.name) {
      current.name = name[1]!;
      continue;
    }
    if (!current) continue;
    const frame = /^\s+at (?:.*\()?(?:file:\/\/)?([^()\s]+?):(\d+):\d+\)?(?: \{)?$/.exec(line);
    if (frame) {
      current.done = true;
      const path = frame[1]!;
      if (!current.location && !path.startsWith("node:") && !path.includes("node_modules") && path.startsWith(root)) {
        current.file = relative(root, path);
        current.location = `${current.file}:${frame[2]}`;
      }
      continue;
    }
    if (current.done) continue;
    if (!line.trim()) continue;
    if (current.message.length < ASSERTION_LIMIT) current.message.push(clip(line.replace(/^ {2}/, "")));
    else current.more++;
  }
  finish();
  return failures;
}

/** The first assertion line of each failing test, by test name (the first failure wins when a name repeats). */
export function testAssertions(output: string, root = process.cwd()): Map<string, string> {
  const out = new Map<string, string>();
  for (const failure of parseTestFailures(output, root)) {
    if (failure.message.length && !out.has(failure.name)) out.set(failure.name, failure.message[0]!);
  }
  return out;
}

/** The test file that declares each failing test, by test name (the first failure wins when a name repeats). */
export function testFilesByName(output: string, root = process.cwd()): Map<string, string> {
  const out = new Map<string, string>();
  for (const failure of parseTestFailures(output, root)) if (failure.testFile && !out.has(failure.name)) out.set(failure.name, failure.testFile);
  return out;
}

/** The one-line rerun of the test files behind `keys`' `test | name` keys, deduplicated in key order; null when none is known. */
export function rerunLine(keys: readonly string[], files: ReadonlyMap<string, string>): string | null {
  const named = keys.flatMap((key) => (key.startsWith("test | ") ? [files.get(key.slice("test | ".length))] : [])).filter((f): f is string => !!f);
  return named.length ? `rerun: npm test -- ${[...new Set(named)].join(" ")}` : null;
}

/**
 * The one-line rerun of the meta-docs lint on the files behind `keys`' `lint meta docs | …` keys, read
 * from where each key was printed (`file:line`), deduplicated in key order; null when no key is one.
 */
export function metaDocsRerunLine(keys: readonly string[], locations: ReadonlyMap<string, readonly string[]>): string | null {
  const lint = keys.filter((key) => key.startsWith("lint meta docs | "));
  if (!lint.length) return null;
  const files = [...new Set(lint.flatMap((key) => (locations.get(key) ?? []).map((at) => at.replace(/(?::\d+)+$/, ""))))];
  return `rerun: npm run lint:meta-docs${files.length ? ` -- ${files.join(" ")}` : ""}`;
}

/** Error keys, each `test | name` key followed by its first assertion line (indented, already clipped) when the log has one. */
export function keysWithAssertions(keys: readonly string[], assertions: ReadonlyMap<string, string>): string[] {
  return keys.flatMap((key) => {
    const message = key.startsWith("test | ") ? assertions.get(key.slice("test | ".length)) : undefined;
    return message ? [key, `    ${message}`] : [key];
  });
}

/**
 * For a run with more new keys than it prints, of which it showed `shown`: the first new test key the log holds an error
 * text for, with that text, or a line saying it holds none. Nothing when a shown key has its text, or no key is a test's.
 */
export function firstFailureLines(keys: readonly string[], shown: number, assertions: ReadonlyMap<string, string>): string[] {
  const tests = keys.filter((key) => key.startsWith("test | "));
  if (keys.length <= shown || !tests.length) return [];
  const withText = tests.find((key) => assertions.has(key.slice("test | ".length)));
  if (withText === undefined) return [`the log holds no error text for any of the ${tests.length} new test keys: a crash or an error outside a test, most likely`];
  return keys.indexOf(withText) < shown ? [] : ["first test failure with an error text:", ...keysWithAssertions([withText], assertions)];
}

/**
 * One block per shard that ended before its totals, whose failures no list names (first, so a capped footer keeps it), then
 * one per failing test: `✖ name`, its location, the assertion, and the command that reruns its file.
 */
export function testFailureLines(output: string, root = process.cwd()): string[] {
  const failures = parseTestFailures(output, root);
  const lines = stripAnsi(output).split("\n");
  const crashed = crashedShards(lines).flatMap((c) => [c.status, `  ${c.fatal ?? "it ended before its totals"}; its failing tests are not listed`, ...(c.rerun ? [`  ${c.rerun}`] : [])]);
  if (!failures.length) return [...crashed, ...lastLines(lines, 15)];
  return [...crashed, ...failures.flatMap((f) => [
    `✖ ${f.name}`,
    `  ${f.location}`,
    ...f.message.map((l) => `  ${l}`),
    ...(f.more ? [`  … ${f.more} more lines in the full output`] : []),
    `  rerun: npm test -- ${f.testFile}`,
  ])];
}

/**
 * `npm test`'s last line after its failure blocks: how many tests failed in which files, so a `tail` that cuts the
 * first blocks still shows the count, and which shards ended before their totals, so the count leaves out theirs. With no
 * failure parsed, the number of failed shards, after a line that reruns their files (`shardFiles`) when there are any, so
 * the count stays last.
 */
export function testFailureClose(output: string, failedShards: number, log: string, root = process.cwd(), shardFiles: readonly string[] = []): string {
  const failures = parseTestFailures(output, root);
  if (!failures.length) {
    const close = `${failedShards} shard${failedShards === 1 ? "" : "s"} failed with no test parsed; the shard's last lines are above (full output: ${log})`;
    return shardFiles.length ? `rerun: npm test -- ${shardFiles.join(" ")}\n${close}` : close;
  }
  const files = [...new Set(failures.map((f) => f.testFile))];
  const tests = `${failures.length} failing test${failures.length === 1 ? "" : "s"}`;
  const crashed = crashedShards(stripAnsi(output).split("\n")).map((c) => c.shard);
  const uncounted = crashed.length ? `, but shard${crashed.length === 1 ? "" : "s"} ${crashed.join(", ")} ended before ${crashed.length === 1 ? "its" : "their"} totals and may hold more: rerun the files above` : "";
  return `${tests} in ${files.join(", ")}; each is listed above${uncounted} (full output: ${log})`;
}

/**
 * The line build.mjs appends to a job that ended non-zero, so a job that printed no error line of its own (one the
 * memory guard or the OOM killer ended) still says why; null for a job that exited 0. Verify's keys skip the line.
 */
export function exitNote(code: number | null, signal: NodeJS.Signals | null): string | null {
  if (code === 0) return null;
  return `${EXIT_NOTE_PREFIX}${signal ? `killed by ${signal}` : `exited ${code ?? "with no code"}`}`;
}

/** The footer for a failed build: each failed job's lines under a `✗ label` line, last on stdout. */
export function buildFooter(failed: readonly { label: string; out: string }[], log: string): string[] {
  const out = [`Failures (full output: ${log}; BUILD_VERBOSE=1 prints it all):`];
  for (const job of failed) {
    out.push(`✗ ${job.label}`);
    for (const line of jobFooter(job.label, job.out, log)) out.push(`  ${line}`);
  }
  out.push(`failed: ${failed.map((j) => j.label).join(", ")}`);
  return out;
}

