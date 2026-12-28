/**
 * Print the sections of a meta page that a task needs, instead of the whole page. A tagged page opens with a table of its tasks, and a section says when it applies in a
 * `<!-- when: … -->` line under its heading; a section with no tag is the page's core, which every task gets.
 * The page model is runner/src/lib/procedure-sections.ts. A page's sections are followed by those of the project's rules
 * for it, `.runner/rules/<page>.md`, and one a rule replaces is left out (runner/src/lib/project-rules.ts).
 *
 * Every call that prints sections ends, per page, with the sections it left out, each with its heading, its id and
 * its size, so a reader can pull any of them by id. Tag problems go to stderr as `file:line: message` and do not
 * stop the call. An unknown page, task or id exits 2 and names the valid ones. Output past about 20k tokens goes to
 * tmp/logs/procedure.txt, and stdout names the file.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { CliRefusal, defineCli } from "./lib/define-cli.mjs";
import { inProjectForm } from "./lib/runner-commands.ts";
import { REPO_ROOT } from "./lib/repo-paths.ts";
import { tmpPath } from "./lib/tmp-paths.ts";
import { gitRaw, type GitRun } from "./lib/git-run.ts";
import { exitOnClosedPipe } from "./lib/closed-pipe.ts";
import { type ProcedurePage, type Selection, isSelectionError, leftOut, matchSections, pageLoads, parsePage, selectIds, selectTasks } from "./lib/procedure-sections.ts";
import { GENERAL_DIR, joinRules, loadScopedPages, rulesFileOf, targetsOf } from "./lib/project-rules.ts";
import { tokensOf } from "./lib/token-estimate.ts";
import { PROJECT } from "./lib/this-project.ts";

// PAGE and --edits are paths from the repo root (a bare page name is no path at all), so neither is marked `path`.
export const cli = defineCli({
  summary:
    "Prints the sections of a meta page that a task needs, instead of the whole page. Four calls:\n" +
    "  PAGE                the page's tasks, each with what it costs to load in tokens\n" +
    "  PAGE TASK…          the page's core and the sections tagged for those tasks, in page order; with --no-core,\n" +
    "                      the tagged sections alone (for a later call of a page whose core an earlier call printed)\n" +
    "  PAGE#ID…            those sections with their subsections; the ids may be on more than one page\n" +
    "  --edits FILE… and/or --runs SCRIPT…  across every tagged page, the sections whose `edits` glob matches a file or\n" +
    "                      whose `runs` names a script\n" +
    "A procedure page's sections are followed by the project's rules for them (.runner/rules/<page>.md), and a section\n" +
    "that a rule replaces is left out for it: a rule of the project wins over a general one.\n" +
    "Every call that prints sections ends, per page, with the sections it left out: heading, #id and size.",
  flags: {
    "no-core": { type: "boolean", help: "with PAGE TASK…, print the sections tagged for the tasks without the page's core, which then shows as left out" },
    edits: { type: "string", value: "FILE", multiple: true, more: () => true, help: "the files a unit may edit, as paths from the repo root; names no PAGE" },
    runs: { type: "string", value: "SCRIPT", multiple: true, more: () => true, help: "the `npm run` scripts a unit's items or checks name; names no PAGE" },
  },
  args: [
    {
      name: "PAGE",
      optional: true,
      help: "a bare name (<name>.md of runner/docs/, else of the project's procedures' folder, else of its notes'), or with a slash or `.md` a path from the repo root; PAGE#ID names a section",
    },
    { name: "TASK", optional: true, variadic: true, help: "a task of PAGE; after PAGE#ID, more PAGE#IDs" },
  ],
  exits: {
    0: "the sections or the task table printed (tag problems on stderr do not change it)",
    2: ["a bad argument", "an unknown page, task or id (stderr names the valid ones)"],
  },
});

/** What a call prints: stdout lines, stderr lines, and the exit code (0, or 2 for a call that is no call or an unknown page, task or id). */
export type ProcedureResult = { lines: string[]; errors: string[]; code: number };

/** Output longer than about this many tokens goes to a file under tmp/logs/ instead of stdout. */
export const PRINT_TOKEN_LIMIT = 20_000;

/** Where a page named bare is looked for, in order: the runner's pages, then the project's procedures and its other notes. */
const PAGE_DIRS: readonly string[] = [GENERAL_DIR, PROJECT.folders.procedures, PROJECT.folders.notes];

/** The repo-relative file a page argument names, whether or not it exists. */
export function pageFile(root: string, name: string): string {
  if (name.includes("/") || name.endsWith(".md")) return name.replace(/^\.\//, "");
  const files = PAGE_DIRS.map((dir) => `${dir}/${name}.md`);
  return files.find((file) => existsSync(join(root, file))) ?? files.at(-1)!;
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
  const bare = posix.basename(file, ".md");
  return PAGE_DIRS.includes(posix.dirname(file)) && pageFile(root, bare) === file ? bare : file;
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
  const body = selection.lines.length > 0 ? ["", ...selection.lines, ""] : [];
  return [`${page.file}: ${what}, ~${selection.tokens}t of ~${page.tokens}t`, ...replacedLines(page, selection), ...body, ...leftOutLines(root, page, selection)];
}

/** For a page of the project's rules, a line per printed rule that replaces a general section, naming both. */
function replacedLines(page: ProcedurePage, selection: Selection): string[] {
  return selection.printed.flatMap((k) => {
    const { id, tag } = page.sections[k]!;
    return (tag?.replaces ?? []).map((of) => `  #${id} replaces the general rule #${of}`);
  });
}

const problemLines = (page: ProcedurePage): string[] => page.problems.map((problem) => `${page.file}:${problem.line}: ${problem.message}`);

/**
 * The project's rules for the sections of `general` that `ids` name, subsections included: a rule that adds to one of
 * them or replaces one or a section it is in, and a section of `rules` that an id names itself. An id that neither page has is an error of `general`'s.
 */
function selectWithRules(general: ProcedurePage, rules: ProcedurePage, ids: readonly string[]): { general: Selection | null; rules: Selection | null } | { error: string } {
  const inRules = ids.filter((id) => !isSelectionError(selectIds(rules, [id])));
  const inGeneral = ids.filter((id) => !inRules.includes(id) || !isSelectionError(selectIds(general, [id])));
  const selection = selectIds(general, inGeneral);
  if (isSelectionError(selection)) return { error: selection.error };
  const named = new Set<string>();
  general.sections.forEach((section, k) => {
    const above = section.parent !== null && named.has(general.sections[section.parent]!.id);
    if (above || inGeneral.includes(section.id)) named.add(general.sections[k]!.id);
  });
  const standIns = new Set(general.sections.flatMap((section) => (named.has(section.id) && section.replacedBy !== null ? [section.replacedBy] : [])));
  const isAbout = (section: ProcedurePage["sections"][number]): boolean => targetsOf(section.tag).some((id) => named.has(id)) || standIns.has(`${rules.file}#${section.id}`);
  const about = rules.sections.filter(isAbout).map((section) => section.id);
  const wanted = [...new Set([...inRules, ...about])];
  const ruled = wanted.length > 0 ? (selectIds(rules, wanted) as Selection) : null;
  return { general: inGeneral.length > 0 ? selection : null, rules: ruled };
}

/** `procedure PAGE`: the page's size and its core's, then one line per task with its load; for a page that is not tagged, one line, and one for its rules file. */
function taskTable(root: string, page: ProcedurePage, rules: ProcedurePage | null): string[] {
  if (!page.tagged) {
    const line = `${page.file}: not tagged, ~${page.tokens}t; read it whole, or a section with \`npm run -s procedure -- ${pageArg(root, page.file)}#ID\``;
    return [line, ...(rules ? [`${rules.file}: this project's rules for it, ~${rules.tokens}t; read them too`] : [])];
  }
  const loads = pageLoads(page);
  const width = Math.max(0, ...loads.tasks.map((task) => task.name.length));
  return [
    `${page.file}: ~${loads.page}t, core ~${loads.core}t, ${count(loads.tasks.length, "task")}`,
    ...(rules ? [`${rules.file}: this project's rules, ~${rules.tokens}t, printed after a task's sections and not counted below`] : []),
    ...loads.tasks.map((task) => `  ${task.name.padEnd(width)}  ~${task.tokens}t  ${task.words}`),
    `Read a task's sections with \`npm run -s procedure -- ${pageArg(root, page.file)} TASK…\``,
  ];
}

/** The call's arguments as the spec reads them: the words (PAGE and the rest), and the values of `--edits` and `--runs`. */
type Call = { words: string[]; edits: string[]; runs: string[]; scan: boolean; core: boolean };

/** The call's arguments; a bad one throws a `CliRefusal`. `--help` is the caller's to handle first (`cli.parse`). */
function readArgs(args: readonly string[]): Call {
  const { flags, args: words } = cli.read(args, { env: {} });
  const call: Call = {
    words: [...(words.PAGE === undefined ? [] : [words.PAGE]), ...words.TASK],
    edits: flags.edits.flat(),
    runs: flags.runs.flat(),
    scan: flags.edits.length + flags.runs.length > 0,
    core: !flags["no-core"],
  };
  if (call.scan && call.words.length > 0) throw new CliRefusal(`--edits and --runs search every tagged page: name no page with them (${call.words.join(" ")})`);
  if (!call.scan && call.words.length === 0) throw new CliRefusal("name a page");
  if (!call.core && (call.scan || call.words.length < 2 || call.words[0]!.includes("#"))) throw new CliRefusal("--no-core goes only with PAGE TASK…");
  return call;
}

/**
 * One call of the command, with `root` as the repo: the lines for stdout and stderr and the exit code. It reads the
 * pages and, for `--edits` and `--runs`, asks git (`run`) for the pages, tracked or not; it writes nothing. A bad argument
 * (`cli`'s refusal) comes back as one stderr line and exit 2.
 */
export function runProcedure(args: readonly string[], root: string, run: GitRun = gitRaw): ProcedureResult {
  const usage = (message: string): ProcedureResult => ({ lines: [], errors: [message], code: 2 });
  let call: Call;
  try {
    call = readArgs(args);
  } catch (err) {
    if (err instanceof CliRefusal) return usage(err.message);
    throw err;
  }

  const errors: string[] = [];
  /** Each page an argument names, with the project's rules for it when it has some. */
  type Loaded = { page: ProcedurePage; rules: ProcedurePage | null };
  const pages = new Map<string, Loaded>();
  const parsed = (file: string): ProcedurePage | null => (existsSync(join(root, file)) ? parsePage(file, readFileSync(join(root, file), "utf8")) : null);
  /** The page an argument names, parsed once, its tag problems reported; null when no such file. */
  const load = (name: string): Loaded | null => {
    const file = pageFile(root, name);
    if (!pages.has(file)) {
      const page = parsed(file);
      if (page === null) return null;
      const rulesFile = rulesFileOf(file);
      const own = rulesFile === null ? null : parsed(rulesFile);
      const [joined, rules = null] = joinRules(own ? [page, own] : [page]) as [ProcedurePage, ProcedurePage?];
      pages.set(file, { page: joined, rules });
      errors.push(...problemLines(joined), ...(rules ? problemLines(rules) : []));
    }
    return pages.get(file)!;
  };
  const fail = (message: string): ProcedureResult => ({ lines: [], errors: [...errors, message], code: 2 });
  const noPage = (name: string): ProcedureResult => fail(`No page ${name} (${pageFile(root, name)}); the pages are ${pageNames(root).join(", ")}`);

  if (call.scan) {
    const lines: string[] = [];
    for (const page of loadScopedPages(root, run)) {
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
    const loaded = load(first);
    if (!loaded) return noPage(first);
    const { page, rules } = loaded;
    if (rest.length === 0) return { lines: taskTable(root, page, rules), errors, code: 0 };
    const selection = selectTasks(page, rest, { core: call.core });
    if (isSelectionError(selection)) return fail(selection.error);
    const what = `${call.core ? "the core and " : ""}${rest.join(", ")}`;
    const lines = printed(root, page, selection, what);
    if (rules) lines.push("", ...printed(root, rules, selectTasks(rules, rest, { core: call.core }) as Selection, `this project's rules, ${what}`));
    return { lines, errors, code: 0 };
  }

  const idsOf = new Map<string, string[]>();
  for (const word of call.words) {
    const at = word.indexOf("#");
    const [name, id] = [word.slice(0, at), word.slice(at + 1)];
    if (at <= 0 || id === "") return usage(`${word}: write PAGE#ID for each section`);
    const loaded = load(name);
    if (!loaded) return noPage(name);
    idsOf.set(loaded.page.file, [...(idsOf.get(loaded.page.file) ?? []), id]);
  }
  const lines: string[] = [];
  for (const [file, ids] of idsOf) {
    const { page, rules } = pages.get(file)!;
    const what = ids.map((id) => `#${id}`).join(", ");
    const add = (of: ProcedurePage, selection: Selection, said: string): void => void lines.push(...(lines.length > 0 ? [""] : []), ...printed(root, of, selection, said));
    if (!rules) {
      const selection = selectIds(page, ids);
      if (isSelectionError(selection)) return fail(selection.error);
      add(page, selection, what);
      continue;
    }
    const both = selectWithRules(page, rules, ids);
    if ("error" in both) return fail(both.error);
    if (both.general) add(page, both.general, what);
    if (both.rules) add(rules, both.rules, `this project's rules, ${what}`);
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
  const argv = process.argv.slice(2);
  cli.parse(argv);
  exitOnClosedPipe();
  const result = runProcedure(argv, REPO_ROOT);
  const said = (lines: readonly string[]): string[] => lines.map((line) => inProjectForm(REPO_ROOT, line));
  for (const line of said(result.errors)) console.error(line);
  for (const line of deliver(said(result.lines))) console.log(line);
  process.exitCode = result.code;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
