/**
 * Print the sections of a meta page that a task needs, instead of the whole page (docs/meta/meta-docs.md,
 * *Sections by task*). A tagged page opens with a table of its tasks, and a section says when it applies in a
 * `<!-- when: … -->` line under its heading; a section with no tag is the page's core, which every task gets.
 * The page model is scripts/lib/procedure-sections.ts.
 *
 * Every call that prints sections ends, per page, with the sections it left out, each with its heading, its id and
 * its size, so a reader can pull any of them by id. Tag problems go to stderr as `file:line: message` and do not
 * stop the call. An unknown page, task or id exits 2 and names the valid ones. Output past about 20k tokens goes to
 * tmp/logs/procedure.txt, and stdout names the file.
 *
 * Run: npm run -s procedure -- backlog
 *      npm run -s procedure -- backlog write-story set-priority
 *      npm run -s procedure -- backlog#stories planning#budget
 *      npm run -s procedure -- --edits docs/backlog/stories/<id>.md --runs backlog
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.ts";
import { tmpPath } from "../src/tmp-paths.ts";
import { loadMetaPages } from "./lib/meta-docs-pages.ts";
import { type ProcedurePage, type Selection, isSelectionError, leftOut, matchSections, pageLoads, parsePage, selectIds, selectTasks } from "./lib/procedure-sections.ts";
import { tokensOf } from "./outline.ts";

/** `--help`: the four calls, what a page argument is, and what every call ends with. */
export const USAGE = [
  "Usage: npm run -s procedure -- PAGE                 the page's tasks, each with what it costs to load in tokens",
  "       npm run -s procedure -- PAGE TASK…           the page's core and the sections tagged for those tasks, in page order",
  "       npm run -s procedure -- PAGE#ID…             those sections with their subsections; the ids may be on more than one page",
  "       npm run -s procedure -- --edits FILE… --runs SCRIPT…",
  "                                                    across every tagged page, the sections whose `edits` glob matches a file or whose `runs` names a script",
  "  PAGE                a bare name (docs/meta/procedures/<name>.md, else docs/meta/<name>.md), or with a slash or `.md` a path from the repo root",
  "  --edits FILE…       the files a unit may edit, as paths from the repo root",
  "  --runs SCRIPT…      the `npm run` scripts a unit's items or checks name",
  "  -h, --help          print this and exit",
  "Every call that prints sections ends, per page, with the sections it left out: heading, #id and size.",
].join("\n");

/** What a call prints: stdout lines, stderr lines, and the exit code (0, 1 for a call that is no call, 2 for an unknown page, task or id). */
export type ProcedureResult = { lines: string[]; errors: string[]; code: number };

/** Output longer than about this many tokens goes to a file under tmp/logs/ instead of stdout. */
export const PRINT_TOKEN_LIMIT = 20_000;

const PAGE_DIRS = ["docs/meta/procedures", "docs/meta"] as const;

/** The repo-relative file a page argument names, whether or not it exists. */
export function pageFile(root: string, name: string): string {
  if (name.includes("/") || name.endsWith(".md")) return name.replace(/^\.\//, "");
  const [procedures, meta] = PAGE_DIRS.map((dir) => `${dir}/${name}.md`) as [string, string];
  return existsSync(join(root, procedures)) ? procedures : meta;
}

/** The bare names a page argument may be, sorted. */
function pageNames(root: string): string[] {
  const names = PAGE_DIRS.flatMap((dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)) : []))
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.slice(0, -3));
  return [...new Set(names)].sort();
}

/** The shortest argument that names the page: its bare name when that resolves to it, else its path. */
export function pageArg(root: string, file: string): string {
  const bare = /^docs\/meta\/(?:procedures\/)?([^/]+)\.md$/.exec(file)?.[1];
  return bare !== undefined && pageFile(root, bare) === file ? bare : file;
}

const count = (n: number, noun: string): string => `${n} ${noun}${n === 1 ? "" : "s"}`;

/** The left-out list of a page: a line naming the page and how to pull a section by id, then one line per entry. */
export function leftOutLines(root: string, page: ProcedurePage, selection: Selection): string[] {
  const left = leftOut(page, selection);
  if (left.length === 0) return [`${page.file}: no section left out`];
  const total = left.reduce((sum, entry) => sum + entry.tokens, 0);
  return [
    `${page.file}: ${count(left.length, "section")} left out, ~${total}t; read one with \`npm run -s procedure -- ${pageArg(root, page.file)}#ID\``,
    ...left.map((entry) => `  ${entry.heading}  #${entry.id}  ~${entry.tokens}t`),
  ];
}

/** One page's part of a call that prints sections: a line naming the page and what follows, the sections, then the left-out list. */
export function printed(root: string, page: ProcedurePage, selection: Selection, what: string): string[] {
  return [`${page.file}: ${what}, ~${selection.tokens}t of ~${page.tokens}t`, "", ...selection.lines, "", ...leftOutLines(root, page, selection)];
}

const problemLines = (page: ProcedurePage): string[] => page.problems.map((problem) => `${page.file}:${problem.line}: ${problem.message}`);

/** `procedure PAGE`: the page's size and its core's, then one line per task with its load; one line for a page that is not tagged. */
function taskTable(root: string, page: ProcedurePage): string[] {
  if (!page.tagged) return [`${page.file}: not tagged, ~${page.tokens}t; read it whole, or a section with \`npm run -s procedure -- ${pageArg(root, page.file)}#ID\``];
  const loads = pageLoads(page);
  const width = Math.max(0, ...loads.tasks.map((task) => task.name.length));
  return [
    `${page.file}: ~${loads.page}t, core ~${loads.core}t, ${count(loads.tasks.length, "task")}`,
    ...loads.tasks.map((task) => `  ${task.name.padEnd(width)}  ~${task.tokens}t  ${task.words}`),
    `Read a task's sections with \`npm run -s procedure -- ${pageArg(root, page.file)} TASK…\``,
  ];
}

/** The call's arguments, split: the words before any flag, and the values of `--edits` and `--runs`. */
type Call = { words: string[]; edits: string[]; runs: string[]; scan: boolean; help: boolean; unknown: string | null };

function readArgs(args: readonly string[]): Call {
  const call: Call = { words: [], edits: [], runs: [], scan: false, help: false, unknown: null };
  let into = call.words;
  for (const arg of args) {
    if (arg === "--help" || arg === "-h") call.help = true;
    else if (arg === "--edits" || arg === "--runs") {
      call.scan = true;
      into = arg === "--edits" ? call.edits : call.runs;
    } else if (arg.startsWith("-")) call.unknown ??= arg;
    else into.push(arg);
  }
  return call;
}

/**
 * One call of the command, with `root` as the repo: the lines for stdout and stderr and the exit code. It reads the
 * pages and, for `--edits` and `--runs`, asks git for the tracked meta pages; it writes nothing.
 */
export function runProcedure(args: readonly string[], root: string): ProcedureResult {
  const call = readArgs(args);
  if (call.help) return { lines: [USAGE], errors: [], code: 0 };
  const usage = (message: string): ProcedureResult => ({ lines: [], errors: [message, USAGE], code: 1 });
  if (call.unknown !== null) return usage(`Unknown option ${call.unknown}`);
  if (call.scan && call.words.length > 0) return usage(`--edits and --runs search every tagged page: name no page with them (${call.words.join(" ")})`);
  if (call.scan && call.edits.length + call.runs.length === 0) return usage("--edits and --runs each take one name or more");
  if (!call.scan && call.words.length === 0) return usage("Name a page");

  const errors: string[] = [];
  const pages = new Map<string, ProcedurePage>();
  /** The page an argument names, parsed once, its tag problems reported; null when no such file. */
  const load = (name: string): ProcedurePage | null => {
    const file = pageFile(root, name);
    if (!pages.has(file)) {
      if (!existsSync(join(root, file))) return null;
      pages.set(file, parsePage(file, readFileSync(join(root, file), "utf8")));
      errors.push(...problemLines(pages.get(file)!));
    }
    return pages.get(file)!;
  };
  const fail = (message: string): ProcedureResult => ({ lines: [], errors: [...errors, message], code: 2 });
  const noPage = (name: string): ProcedureResult => fail(`No page ${name} (${pageFile(root, name)}); the pages are ${pageNames(root).join(", ")}`);

  if (call.scan) {
    const lines: string[] = [];
    for (const { file, text } of loadMetaPages(root)) {
      const page = parsePage(file, text);
      if (!page.tagged) continue;
      errors.push(...problemLines(page));
      const selection = matchSections(page, { edits: call.edits, runs: call.runs });
      if (selection.printed.length === 0) continue;
      lines.push(...(lines.length > 0 ? [""] : []), ...printed(root, page, selection, `${count(selection.printed.length, "section")} for these files and scripts`));
    }
    if (lines.length === 0) lines.push("No tagged section's `edits` or `runs` matches these files and scripts");
    return { lines, errors, code: 0 };
  }

  const [first, ...rest] = call.words as [string, ...string[]];
  if (!first.includes("#")) {
    const page = load(first);
    if (!page) return noPage(first);
    if (rest.length === 0) return { lines: taskTable(root, page), errors, code: 0 };
    const selection = selectTasks(page, rest);
    if (isSelectionError(selection)) return fail(selection.error);
    return { lines: printed(root, page, selection, `the core and ${rest.join(", ")}`), errors, code: 0 };
  }

  const idsOf = new Map<string, string[]>();
  for (const word of call.words) {
    const at = word.indexOf("#");
    const [name, id] = [word.slice(0, at), word.slice(at + 1)];
    if (at <= 0 || id === "") return usage(`${word}: write PAGE#ID for each section`);
    const page = load(name);
    if (!page) return noPage(name);
    idsOf.set(page.file, [...(idsOf.get(page.file) ?? []), id]);
  }
  const lines: string[] = [];
  for (const [file, ids] of idsOf) {
    const page = pages.get(file)!;
    const selection = selectIds(page, ids);
    if (isSelectionError(selection)) return fail(selection.error);
    lines.push(...(lines.length > 0 ? [""] : []), ...printed(root, page, selection, ids.map((id) => `#${id}`).join(", ")));
  }
  return { lines, errors, code: 0 };
}

/**
 * What to print for a call's lines: the lines, or, past `limit` tokens, one line naming the file they were written to
 * and their size.
 */
export function deliver(lines: readonly string[], limit = PRINT_TOKEN_LIMIT, file = tmpPath("logs", "procedure.txt")): string[] {
  const text = `${lines.join("\n")}\n`;
  const tokens = tokensOf(text);
  if (tokens <= limit) return [...lines];
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  return [`procedure: ~${tokens} tokens of sections, past ~${limit}: written to ${relative(process.cwd(), file).split(sep).join("/")}`];
}

function main(): void {
  const result = runProcedure(process.argv.slice(2), REPO_ROOT);
  for (const line of result.errors) console.error(line);
  for (const line of deliver(result.lines)) console.log(line);
  process.exitCode = result.code;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.stdout.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EPIPE") process.exit(0);
    throw err;
  });
  main();
}
