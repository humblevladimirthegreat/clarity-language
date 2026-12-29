/**
 * The tasks rules of the meta-docs lint (docs/meta/meta-docs.md, *Sections by task*): on a page whose sections say
 * when they apply, the task names, what a tag's `runs` and `edits` values name, the tags' shape, and the size of the
 * core and of each task's load; and, on every page, that each literal `npm run -s procedure -- …` call resolves. Each
 * rule is a pure function over the pages and what they resolve against, built on the page model of
 * `procedure-sections.ts`. Beside them: the loader and the writer of the task size records, which `--record` writes
 * back, and the cost table that `--tasks` prints.
 */
import { readFileSync } from "node:fs";
import { join, posix } from "node:path";

import { checkoutFiles } from "./git-files.ts";
import { gitRaw, type GitRun } from "./git-run.ts";
import { commandRefs } from "./meta-docs-commands.ts";
import { recordFor } from "./meta-docs-shape.ts";
import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";
import { GENERAL_DIR, generalFileOf, pageLoads, parseTogether, type ProcedurePage, rulesProblems, type Tag } from "../../.runner/node_modules/story-runner/src/exports/procedures.ts";

/** The task size records, repo-relative: the ratchet that `--record` writes. */
export const TASK_SIZES_FILE = "scripts/lib/meta-docs-task-sizes.json";
/** The key of a page's core in its record; every other key is a task's name. */
export const CORE_KEY = "(core)";

/** The task size records: page path to {@link CORE_KEY} and each task's name, to the tokens that core or load may hold. */
export interface TaskSizeRecords {
  pages: Record<string, Record<string, number>>;
}

export function loadTaskSizeRecords(root: string): TaskSizeRecords {
  const raw = JSON.parse(readFileSync(join(root, TASK_SIZES_FILE), "utf8")) as Partial<TaskSizeRecords>;
  return { pages: raw.pages ?? {} };
}

/**
 * Every file in the checkout at `root`, tracked or untracked but not ignored, repo-relative with forward slashes: what an
 * `edits` glob must match.
 */
export function loadCheckoutFiles(root: string, run: GitRun = gitRaw): string[] {
  return checkoutFiles(root, run);
}

/** Whether a page is one of the queue runner's own, which is read for the rules page that adds to it and has no finding. */
const isGeneral = ({ file }: { file: string }): boolean => file.startsWith(`${GENERAL_DIR}/`);

/**
 * The tagged pages among `pages`, parsed: those with a task table or a `when:` comment. A rules page is read together
 * with its general page, which `pages` holds too and which is not among the result.
 */
export function taggedPages(pages: readonly MetaPage[]): ProcedurePage[] {
  return parseTogether(pages).filter((page) => page.tagged && !isGeneral(page));
}

/** A task's name: lower case, with hyphens between its words. */
const TASK_NAME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

const lineText = (page: ProcedurePage, line: number): string => (page.lines[line - 1] ?? "").trim();

/**
 * `task-names`: a tag's `task` value that the page's task table does not declare, a declared task that no section's
 * tag names, a row whose name is not lower case with hyphens in backticks, and a page with a `when:` comment and no
 * task table. A page with no task table gets that one finding, on its first `when:` line, and none per value. A
 * project's rules page has its general page's tasks and no table of its own.
 */
export function taskNames(pages: readonly MetaPage[]): MetaFinding[] {
  const out: MetaFinding[] = [];
  const tagsOf = (page: ProcedurePage): Tag[] => page.sections.flatMap((section) => (section.tag ? [section.tag] : []));
  for (const page of taggedPages(pages)) {
    const finding = (line: number, span: string, note: string): void => void out.push({ file: page.file, line, rule: "task-names", span, note });
    const tags = tagsOf(page);
    const isRules = generalFileOf(page.file) !== null;
    if (page.taskTable === null && !isRules) {
      const first = Math.min(...tags.map((tag) => tag.line), ...page.problems.map((problem) => problem.line));
      finding(first, lineText(page, first), "the page has a `when:` tag and no task table: its lead needs a table whose first header cell is `Task`");
      continue;
    }
    const declared = new Set(page.tasks.map((row) => row.name));
    const carried = new Set(tags.flatMap((tag) => tag.task));
    for (const row of isRules ? [] : page.tasks) {
      if (!TASK_NAME.test(row.name) || !lineText(page, row.line).includes(`\`${row.name}\``)) {
        finding(row.line, row.name, "a task's name is lower case with hyphens, in backticks");
      }
      if (!carried.has(row.name)) finding(row.line, row.name, "the task table declares it, and no section's tag names it");
    }
    for (const tag of tags) {
      for (const task of tag.task) {
        if (!declared.has(task)) finding(tag.line, task, `the task table declares no task "${task}"; it declares ${[...declared].join(", ") || "none"}`);
      }
    }
  }
  return out;
}

/**
 * `tag-targets`: a tag's `runs` value that is no name of `scripts` (the keys of `scripts` in `package.json`), and an
 * `edits` glob that matches none of `tracked` (the tracked files, repo-relative), by `path.matchesGlob`; and a rules
 * page's `adds` or `replaces` value that is no section of its general page.
 */
export function tagTargets(pages: readonly MetaPage[], scripts: Iterable<string>, tracked: readonly string[]): MetaFinding[] {
  const out: MetaFinding[] = [];
  const names = new Set(scripts);
  /** A glob to whether a tracked file matches it: one glob is often on several tags. */
  const matched = new Map<string, boolean>();
  const matches = (glob: string): boolean => {
    if (!matched.has(glob)) matched.set(glob, tracked.some((file) => posix.matchesGlob(file, glob)));
    return matched.get(glob)!;
  };
  for (const page of taggedPages(pages)) {
    for (const section of page.sections) {
      const tag = section.tag;
      if (!tag) continue;
      const finding = (span: string, note: string): void => void out.push({ file: page.file, line: tag.line, rule: "tag-targets", span, note });
      for (const name of tag.runs) if (!names.has(name)) finding(`runs=${name}`, `package.json has no script "${name}"`);
      for (const glob of tag.edits) if (!matches(glob)) finding(`edits=${glob}`, "the glob matches no tracked file");
    }
  }
  return [...out, ...rulesProblems(parseTogether(pages)).filter((problem) => !isGeneral(problem)).map((problem): MetaFinding => ({ rule: "tag-targets", ...problem }))];
}

/** `tag-shape`: each tag problem the parse returns, such as a `when:` comment that is not directly under a heading, with the parse's message as its note. */
export function tagShape(pages: readonly MetaPage[]): MetaFinding[] {
  return taggedPages(pages).flatMap((page) =>
    page.problems.map((problem): MetaFinding => ({ file: page.file, line: problem.line, rule: "tag-shape", span: lineText(page, problem.line), note: problem.message })),
  );
}

/** The sizes a tagged page is held to: its core's, then each declared task's load, each with the line a finding names. */
function sizesOf(page: ProcedurePage): { key: string; tokens: number; line: number }[] {
  const loads = pageLoads(page);
  return [{ key: CORE_KEY, tokens: loads.core, line: 1 }, ...loads.tasks.map((task, i) => ({ key: task.name, tokens: task.tokens, line: page.taskTable ? page.tasks[i]!.line : 1 }))];
}

/**
 * `task-size`: a tagged page's core, or a task's load, past its record in `records`, or with no record; and a record
 * for a page that is not scanned or not tagged, or for a task its page does not declare. A finding on a task names
 * the task's row; any other names line 1.
 */
export function taskSize(pages: readonly MetaPage[], records: TaskSizeRecords["pages"] = {}): MetaFinding[] {
  const out: MetaFinding[] = [];
  const finding = (file: string, line: number, span: string, note: string): void => void out.push({ file, line, rule: "task-size", span, note });
  const tagged = new Map(taggedPages(pages).map((page) => [page.file, page]));
  for (const page of tagged.values()) {
    const record = records[page.file] ?? {};
    const sizes = sizesOf(page);
    for (const { key, tokens, line } of sizes) {
      const limit = record[key];
      if (limit === undefined) finding(page.file, line, key, `${tokens} tokens, and ${TASK_SIZES_FILE} holds no record for it: set it with --record ${page.file}`);
      else if (tokens > limit) finding(page.file, line, key, `${tokens} tokens, past its record of ${limit} in ${TASK_SIZES_FILE}`);
    }
    const held = new Set(sizes.map((size) => size.key));
    for (const [key, limit] of Object.entries(record)) {
      if (!held.has(key)) finding(page.file, 1, key, `recorded at ${limit} in ${TASK_SIZES_FILE}, but the task table does not declare it`);
    }
  }
  const scanned = new Set(pages.map((page) => page.file));
  for (const file of Object.keys(records)) {
    if (tagged.has(file)) continue;
    finding(file, 1, file, `recorded in ${TASK_SIZES_FILE}, but ${scanned.has(file) ? "the page is not tagged" : "the lint does not scan it"}`);
  }
  return out;
}

/** What one `procedure` call comes to: the exit code of `runProcedure` (.runner/node_modules/story-runner/src/procedure.ts) and its stderr lines. */
export interface ProcedureOutcome {
  code: number;
  errors: readonly string[];
}

/** What a call's arguments come to: `runProcedure` over the repo, or a test's stand-in. */
export type ProcedureResolver = (args: readonly string[]) => ProcedureOutcome;

/** The `npm run` script whose calls the rule resolves. */
const PROCEDURE_SCRIPT = "procedure";
/** An argument that stands for a value and names none: a word with an upper-case letter, `<`, `>` or `…`. */
const PLACEHOLDER_ARG = /[A-Z<>…]/;

/**
 * The arguments of a `procedure` call, from the text after the script's name: the words after ` -- `, up to a backtick
 * or a quote that closes the code around the call, each without the prose punctuation after it (`write-story,`). Null
 * for a mention of the command that passes it nothing.
 */
function callArgs(text: string): string[] | null {
  const after = /^\s+--(?=\s)([^`"']*)/.exec(text)?.[1];
  const words = after?.split(/\s+/).map((word) => word.replace(/[,.;:)]+$/, "")).filter(Boolean) ?? [];
  return words.length > 0 ? words : null;
}

/** The line of a failed call's stderr that says what is wrong: after any tag problems for exit code 2, before the usage text for any other. */
function outcomeError(outcome: ProcedureOutcome): string {
  return (outcome.code === 2 ? outcome.errors.at(-1) : outcome.errors[0]) ?? `exit code ${outcome.code}`;
}

/**
 * `procedure-calls`: on every page, a literal `npm run -s procedure -- …` call, in a code span or on a fenced line,
 * for whose arguments `resolve` returns an exit code other than 0: a page, a task or an id that does not exist. A
 * call is skipped when an argument is a placeholder ({@link PLACEHOLDER_ARG}) or a flag, and so is a mention of the
 * command with no argument. The span is the call, and the note is the resolver's error.
 */
export function procedureCalls(pages: readonly MetaPage[], resolve: ProcedureResolver): MetaFinding[] {
  const out: MetaFinding[] = [];
  /** A call's arguments to what they came to: one call is often on several pages. */
  const resolved = new Map<string, ProcedureOutcome>();
  for (const page of pages) {
    for (const command of commandRefs(page.text)) {
      if (command.kind !== "script" || command.target !== PROCEDURE_SCRIPT) continue;
      const args = callArgs(command.args);
      if (!args || args.some((arg) => arg.startsWith("-") || PLACEHOLDER_ARG.test(arg))) continue;
      const key = args.join(" ");
      if (!resolved.has(key)) resolved.set(key, resolve(args));
      const outcome = resolved.get(key)!;
      if (outcome.code === 0) continue;
      out.push({ file: page.file, line: command.line, rule: "procedure-calls", span: `npm run -s ${PROCEDURE_SCRIPT} -- ${key}`, note: outcomeError(outcome) });
    }
  }
  return out;
}

function sortedKeys<T>(record: Record<string, T>): Record<string, T> {
  return Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

export interface TaskRecordResult {
  records: TaskSizeRecords;
  /** One line per change. */
  changes: string[];
}

/**
 * What `--record` writes to the task size records. It sets the record of the core and of each task of each tagged
 * page of `named` (of every tagged page when `named` is empty) to `recordFor` its tokens, and drops, on every page,
 * a record for a task the page does not declare and the records of a page that is not scanned or not tagged. A named
 * page that is not tagged gets no record and no line.
 */
export function recordTaskSizes(pages: readonly MetaPage[], records: TaskSizeRecords, named: readonly string[] = []): TaskRecordResult {
  const tagged = new Map(taggedPages(pages).map((page) => [page.file, page]));
  const out: TaskSizeRecords["pages"] = {};
  const changes: string[] = [];
  for (const [file, record] of Object.entries(records.pages)) {
    if (tagged.has(file)) out[file] = { ...record };
    else changes.push(`${file}: tasks dropped, not a tagged page`);
  }
  for (const [file, page] of tagged) {
    const record = (out[file] ??= {});
    const sizes = sizesOf(page);
    const held = new Set(sizes.map((size) => size.key));
    for (const key of Object.keys(record)) {
      if (held.has(key)) continue;
      changes.push(`${file}: tasks ${key} ${record[key]} dropped, not a declared task`);
      delete record[key];
    }
    if (named.length > 0 && !named.includes(file)) continue;
    for (const { key, tokens } of sizes) {
      const value = recordFor(tokens);
      if (record[key] === value) continue;
      changes.push(`${file}: tasks ${key} ${record[key] ?? "none"} → ${value}`);
      record[key] = value;
    }
  }
  const kept = Object.entries(out).filter(([, record]) => Object.keys(record).length > 0);
  return { records: { pages: sortedKeys(Object.fromEntries(kept.map(([file, record]) => [file, sortedKeys(record)]))) }, changes };
}

/**
 * The cost table `--tasks` prints: for each tagged page (of `named` only, when it names any), one line with the
 * page's size and its core's, then one line per task with its load; the core and each load carry their share of the
 * page. The last line counts the pages.
 */
export function taskCostLines(pages: readonly MetaPage[], named: readonly string[] = []): string[] {
  const out: string[] = [];
  const tagged = taggedPages(pages).filter((page) => named.length === 0 || named.includes(page.file));
  for (const page of tagged) {
    const loads = pageLoads(page);
    const share = (tokens: number): string => `${loads.page > 0 ? Math.round((100 * tokens) / loads.page) : 0}%`;
    const width = Math.max(0, ...loads.tasks.map((task) => task.name.length));
    const sizes = loads.tasks.map((task) => `~${task.tokens}t`);
    const sizeWidth = Math.max(0, ...sizes.map((size) => size.length));
    out.push(`${page.file}: ~${loads.page}t, core ~${loads.core}t (${share(loads.core)}), ${loads.tasks.length} task(s)`);
    loads.tasks.forEach((task, i) => out.push(`  ${task.name.padEnd(width)}  ${sizes[i]!.padStart(sizeWidth)}  ${share(task.tokens)}`));
  }
  out.push(`${tagged.length} tagged page(s)`);
  return out;
}
