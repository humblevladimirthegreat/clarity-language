/**
 * The meta-docs lint (docs/meta/meta-docs.md, *What the build checks*): the references, shape, tasks, size and content
 * rules over the meta pages.
 *
 * The scanned pages are `loadMetaPages` (scripts/lib/meta-docs-pages.ts). A rule is one entry of {@link RULES}, in
 * one of five groups. A finding of the references, the shape or the tasks group fails the lint, and so does a content
 * finding on `AGENTS.md` or an agent definition ({@link failsBuild}). A size finding, and a content finding on any other
 * page, is a hygiene finding, which this lint does not print and `npm run hygiene` reports (docs/meta/hygiene-checks.md).
 * Each finding prints as `file:line: rule: span`, which `npm run verify` and the build footer read as a path line. The
 * size group reads three record files: the size records and the task size records, which the lint's record mode writes,
 * and the agent caps, which no command writes.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli, type CliIo } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.ts";
import { tmpPath, tmpRel } from "../src/tmp-paths.ts";
import { clip } from "./lib/clip.ts";
import type { GitRun } from "./lib/git-run.ts";
import { citeBacklog, citeNumber, CODE_CITES_ALLOW, codeCiteFindings, loadCodeCites, scanCodeCites } from "./lib/meta-docs-code-cites.ts";
import { COMMANDS_ALLOW, commandFindings, flagFindings, loadCommandInputs } from "./lib/meta-docs-commands.ts";
import { repoSpecs, type SpecSource } from "./lib/script-specs.ts";
import { CONTENT_ALLOW, history, loadScriptNames, restated, toolOutput } from "./lib/meta-docs-content.ts";
import { generalNames } from "./lib/general-names.ts";
import { IDENTIFIER_ALLOW, identifierFindings, loadDeclared } from "./lib/meta-docs-identifiers.ts";
import { loadMetaPages } from "./lib/meta-docs-pages.ts";
import { clonePaths, loadPaths, PATHS_ALLOW, pathFindings } from "./lib/meta-docs-paths.ts";
import { loadEpics, RETIRED_TERMS, scanRetired } from "./lib/meta-docs-retired.ts";
import {
  type AgentCaps,
  anchorOnHeading,
  CAPS_FILE,
  capKey,
  fileSize,
  loadAgentCaps,
  loadSizeRecords,
  recordSizes,
  sectionSize,
  type SizeRecords,
  SIZES_FILE,
} from "./lib/meta-docs-shape.ts";
import {
  loadTaskSizeRecords,
  loadCheckoutFiles,
  procedureCalls,
  recordTaskSizes,
  tagShape,
  tagTargets,
  TASK_SIZES_FILE,
  taskCostLines,
  taskNames,
  taskSize,
  type TaskSizeRecords,
} from "./lib/meta-docs-tasks.ts";
import type { MetaFinding, MetaPage } from "./lib/meta-docs-types.ts";
import { runProcedure } from "../.runner/node_modules/story-runner/src/exports/procedures.ts";

export const RULE_GROUPS = ["references", "shape", "tasks", "size", "content"] as const;
export type RuleGroup = (typeof RULE_GROUPS)[number];

/**
 * What a rule reads: the repo root, to resolve against, and the scanned pages. `sizes`, `caps` and `taskSizes` stand
 * in for the record files under the root, and `tracked` for the files git tracks there; `git` lists those files and
 * the code the cite rules read (the real git when not given). `allPages` is set when the run reads every page of the
 * root and keeps every finding, the one run in which `allow-unused` can tell an allowlist entry nothing needs.
 */
export interface LintContext {
  root: string;
  pages: MetaPage[];
  allPages?: boolean;
  sizes?: SizeRecords;
  caps?: AgentCaps;
  taskSizes?: TaskSizeRecords;
  tracked?: readonly string[];
  git?: GitRun;
  /** The commands' specs, for a test; by default each command's `--help=json`, cached. */
  specs?: SpecSource;
}

export interface MetaRule {
  rule: string;
  group: RuleGroup;
  run(ctx: LintContext): MetaFinding[];
}

/** `load(root, git)`, run once per root and only when a rule asks: two rules of one module share what it loads. */
function once<T>(load: (root: string, git?: GitRun) => T): (root: string, git?: GitRun) => T {
  const loaded = new Map<string, T>();
  return (root, git) => {
    if (!loaded.has(root)) loaded.set(root, load(root, git));
    return loaded.get(root)!;
  };
}

const pathsEnv = once(loadPaths);
const commandInputs = once(loadCommandInputs);
const commandSpecs = once((root) => repoSpecs(root, commandInputs(root)));
// Only the repo's own tree keeps the declared-name cache; a fixture root is read afresh.
const declared = once((root) => loadDeclared(root, undefined, root === REPO_ROOT ? { cacheFile: join(root, tmpRel("cache", "meta-docs-declared.json")) } : {}));
const citeInputs = once(loadCodeCites);
const scriptNames = once(loadScriptNames);
const sizeRecords = once(loadSizeRecords);
const agentCaps = once(loadAgentCaps);
const taskSizeRecords = once(loadTaskSizeRecords);
const trackedFiles = once(loadCheckoutFiles);
const epics = once(loadEpics);
const citeScan = once((root, git) => scanCodeCites(citeInputs(root, git).sources, citeInputs(root, git).targets));
const sizesOf = (ctx: LintContext): SizeRecords => ctx.sizes ?? sizeRecords(ctx.root);
const capsOf = (ctx: LintContext): AgentCaps => ctx.caps ?? agentCaps(ctx.root);
const taskSizesOf = (ctx: LintContext): TaskSizeRecords => ctx.taskSizes ?? taskSizeRecords(ctx.root);
const trackedOf = (ctx: LintContext): readonly string[] => ctx.tracked ?? trackedFiles(ctx.root, ctx.git);
const specsOf = (ctx: LintContext): SpecSource => ctx.specs ?? commandSpecs(ctx.root);

/** What `retired-terms` reads: the lint's pages, the code `code-cites` reads, and the epics. */
const retiredScan = (ctx: LintContext) => scanRetired([...ctx.pages, ...citeInputs(ctx.root, ctx.git).sources, ...epics(ctx.root)]);

/** One allowlist entry as `allow-unused` matches it against a finding the list's rule makes with no allowlist. */
export interface AllowEntry {
  span: string;
  rule?: string;
  file?: string;
  files?: readonly string[];
}

/** An allowlist: the module that declares it, its entries, and whether an entry passed a finding in this run. */
export interface AllowList {
  name: string;
  module: string;
  entries: readonly AllowEntry[];
  used(entry: AllowEntry): boolean;
}

/** Spans as the allowlists compare them: a trailing `/` does not count. */
const bareSpan = (span: string) => span.replace(/\/$/, "");
const covers = (entry: AllowEntry, f: MetaFinding) =>
  bareSpan(entry.span) === bareSpan(f.span) &&
  (entry.rule === undefined || entry.rule === f.rule) &&
  (entry.file === undefined || entry.file === f.file) &&
  (entry.files === undefined || entry.files.includes(f.file));
const usedBy = (raw: readonly MetaFinding[]) => (entry: AllowEntry) => raw.some((f) => covers(entry, f));

/** Every rule's allowlist, `RETIRED_TERMS`' exempt lists among them, each checked against its rule's findings with no allowlist. */
function allowLists(ctx: LintContext): AllowList[] {
  const { root, pages } = ctx;
  const inputs = commandInputs(root);
  const retired = retiredScan(ctx).used;
  const exempts = RETIRED_TERMS.flatMap((term) => term.exempt.map((e) => ({ span: String(term.term), file: e.file, exempt: e })));
  return [
    { name: "PATHS_ALLOW", module: "scripts/lib/meta-docs-paths.ts", entries: PATHS_ALLOW, used: usedBy(pathFindings(pages, clonePaths(pathsEnv(root), trackedOf(ctx)), [])) },
    {
      name: "COMMANDS_ALLOW",
      module: "scripts/lib/meta-docs-commands.ts",
      entries: COMMANDS_ALLOW,
      used: usedBy([...commandFindings(pages, inputs.scripts, []), ...flagFindings(pages, specsOf(ctx), [])]),
    },
    {
      name: "CONTENT_ALLOW",
      module: "scripts/lib/meta-docs-content.ts",
      entries: CONTENT_ALLOW,
      used: usedBy([...history(pages, []), ...toolOutput(pages, scriptNames(root), [])]),
    },
    { name: "IDENTIFIER_ALLOW", module: "scripts/lib/meta-docs-identifiers.ts", entries: IDENTIFIER_ALLOW, used: usedBy(identifierFindings(pages, declared(root), [])) },
    { name: "CODE_CITES_ALLOW", module: "scripts/lib/meta-docs-code-cites.ts", entries: CODE_CITES_ALLOW, used: usedBy(citeScan(root, ctx.git).dead.filter((d) => !d.skip)) },
    { name: "RETIRED_TERMS", module: "scripts/lib/meta-docs-retired.ts", entries: exempts, used: (entry) => retired.has((entry as (typeof exempts)[number]).exempt) },
  ];
}

/**
 * The `allow-unused` findings: each allowlist entry that passed no finding in this run, at its line in its module. It
 * runs only when `ctx.allPages` is set, since a run on named files may skip the page an entry excuses.
 */
export function allowUnused(ctx: LintContext, lists: readonly AllowList[] = ctx.allPages ? allowLists(ctx) : []): MetaFinding[] {
  const out: MetaFinding[] = [];
  for (const list of lists) {
    const unused = list.entries.filter((entry) => !list.used(entry));
    if (unused.length === 0) continue;
    const lines = ctx.allPages ? readFileSync(join(ctx.root, list.module), "utf8").split("\n") : [];
    for (const entry of unused) {
      const key = list.name === "RETIRED_TERMS" ? JSON.stringify(entry.file) : JSON.stringify(entry.span);
      const at = lines.findIndex((line) => line.includes(key) && (entry.file === undefined || line.includes(JSON.stringify(entry.file))));
      const where = entry.file ?? entry.files?.join(", ");
      out.push({ file: list.module, line: at + 1 || 1, rule: "allow-unused", span: entry.span, note: `${list.name} entry${where ? ` for ${where}` : ""} passed no finding: remove it` });
    }
  }
  return out;
}

/** The rules of the references group: a finding fails the lint. */
export const REFERENCE_RULES: MetaRule[] = [
  { rule: "paths", group: "references", run: (ctx) => pathFindings(ctx.pages, pathsEnv(ctx.root)) },
  { rule: "commands", group: "references", run: (ctx) => commandFindings(ctx.pages, commandInputs(ctx.root).scripts) },
  {
    rule: "flags",
    group: "references",
    run: (ctx) => flagFindings(ctx.pages, specsOf(ctx)),
  },
  { rule: "identifiers", group: "references", run: (ctx) => identifierFindings(ctx.pages, declared(ctx.root)) },
  // The one rule that reads code, not the pages: its sources are the tracked files under src/ and scripts/.
  { rule: "code-cites", group: "references", run: (ctx) => codeCiteFindings(citeScan(ctx.root, ctx.git)) },
  { rule: "cite-number", group: "references", run: (ctx) => citeNumber(citeInputs(ctx.root, ctx.git).sources, citeInputs(ctx.root, ctx.git).targets) },
  { rule: "cite-backlog", group: "references", run: (ctx) => citeBacklog(citeInputs(ctx.root, ctx.git).sources, citeInputs(ctx.root, ctx.git).targets.backlogNames ?? new Set()) },
  // Reads the pages, the code `code-cites` reads and the epics; never a record file, a done story, an idea or a plan.
  { rule: "retired-terms", group: "references", run: (ctx) => retiredScan(ctx).findings },
  { rule: "allow-unused", group: "references", run: (ctx) => allowUnused(ctx) },
];
/** The rules of the shape group: a finding fails the lint. */
export const SHAPE_RULES: MetaRule[] = [
  { rule: "anchor-on-heading", group: "shape", run: (ctx) => anchorOnHeading(ctx.pages) },
];
/**
 * The rules of the tasks group: a finding fails the lint. The first three read the pages whose sections say when they
 * apply; `procedure-calls` reads every page, and resolves each call against the pages under the root; `general-names`
 * reads the queue runner's own pages.
 */
export const TASK_RULES: MetaRule[] = [
  { rule: "task-names", group: "tasks", run: (ctx) => taskNames(ctx.pages) },
  { rule: "tag-targets", group: "tasks", run: (ctx) => tagTargets(ctx.pages, Object.keys(commandInputs(ctx.root).scripts), trackedOf(ctx)) },
  { rule: "tag-shape", group: "tasks", run: (ctx) => tagShape(ctx.pages) },
  { rule: "procedure-calls", group: "tasks", run: (ctx) => procedureCalls(ctx.pages, (args) => runProcedure(args, ctx.root)) },
  // Reads the runner's pages, and beside them its agents' sources and short rules, which are no scanned pages.
  { rule: "general-names", group: "tasks", run: (ctx) => generalNames(ctx.pages, ctx.root) },
];
/**
 * The rules of the size group, each held to a record file: a finding never fails the lint, on any page, and is a
 * hygiene finding. `task-size` reads the pages whose sections say when they apply.
 */
export const SIZE_RULES: MetaRule[] = [
  { rule: "section-size", group: "size", run: (ctx) => sectionSize(ctx.pages, sizesOf(ctx).sections) },
  { rule: "file-size", group: "size", run: (ctx) => fileSize(ctx.pages, sizesOf(ctx).files, capsOf(ctx)) },
  { rule: "task-size", group: "size", run: (ctx) => taskSize(ctx.pages, taskSizesOf(ctx).pages) },
];
/** The rules of the content group: a finding fails the lint on `AGENTS.md` and an agent definition, and is a hygiene finding on any other page. */
export const CONTENT_RULES: MetaRule[] = [
  { rule: "history", group: "content", run: (ctx) => history(ctx.pages) },
  { rule: "tool-output", group: "content", run: (ctx) => toolOutput(ctx.pages, scriptNames(ctx.root)) },
  { rule: "restated", group: "content", run: (ctx) => restated(ctx.pages) },
];
/** Every rule, in group order: the default run. */
export const RULES: MetaRule[] = [...REFERENCE_RULES, ...SHAPE_RULES, ...TASK_RULES, ...SIZE_RULES, ...CONTENT_RULES];

const CHECKS_ANCHOR = "docs/meta/meta-docs.md#what-the-build-checks";
export const FIX_LINE = `Fix: correct the reference, or delete its sentence (${CHECKS_ANCHOR})`;
/** The line printed after each group's failures. */
export const FIX_LINES: Record<RuleGroup, string> = {
  references: FIX_LINE,
  shape: `Fix: put the <a id> on its own line right under its heading (${CHECKS_ANCHOR})`,
  tasks: `Fix: correct the tag, the task table or the call; move what a general page says of this project to .runner/rules/ (${CHECKS_ANCHOR})`,
  size: `Fix: trim the page or section, or raise its record with --record FILE; an agent definition's cap is never raised (${CHECKS_ANCHOR})`,
  content: `Fix: delete or reword the sentence (${CHECKS_ANCHOR})`,
};
const REPORT_NAME = "meta-docs-report.txt";

export const cli = defineCli({
  summary: [
    "Runs the rules over the meta pages: docs/meta/ without the record files, .runner/node_modules/story-runner/docs/, AGENTS.md and .claude/agents/.",
    "Prints one line per finding, `file:line: rule: span`. The five groups of rules:",
    "  references  paths, commands, flags, identifiers, code-cites, cite-number, cite-backlog, retired-terms,",
    "              allow-unused: a finding fails (stderr, exit 1). allow-unused runs only when no FILE is named",
    "  shape       anchor-on-heading: a finding fails",
    "  tasks       task-names, tag-targets, tag-shape, procedure-calls, general-names: a finding fails. The first three read the pages",
    "              whose sections carry a `when:` tag: each tag's tasks, scripts and globs exist. procedure-calls reads",
    "              every page: each `npm run -s procedure -- …` call in a code span or a fenced block names a page, and",
    "              tasks or ids, that exist; a call with a placeholder or a flag is skipped. general-names reads the queue",
    "              runner's pages and agents, which name no part of this project",
    `  size        section-size, file-size, task-size: a hygiene finding, never a failure, not printed here (--report`,
    `              lists it; npm run hygiene reports it). Sizes are held to ${SIZES_FILE} (files: page to tokens;`,
    `              sections: page to heading to tokens), for AGENTS.md and each agent definition to ${CAPS_FILE},`,
    `              and the core and each task's load of a tagged page to ${TASK_SIZES_FILE}`,
    "  content     history, tool-output, restated: a finding fails on AGENTS.md and .claude/agents/; one on any other",
    "              page is a hygiene finding: not printed here (--report lists it; npm run hygiene reports it)",
  ].join("\n"),
  flags: {
    rule: { type: "string", value: "NAME", help: "run one rule only" },
    report: {
      type: "boolean",
      help: `print one line per page with its count per group, write every finding to ${tmpRel("logs", REPORT_NAME)}, and exit 0 whatever is found`,
    },
    record: {
      type: "boolean",
      help: [
        "set the files record of each FILE (of every page no cap holds, when none is named) to its tokens times 1.1,",
        "rounded up to the next 50; drop the files entries of pages not scanned; lower each sections entry to its",
        `count and drop one gone or under the cap. It writes ${SIZES_FILE}, never adds or raises a sections entry,`,
        `and never writes ${CAPS_FILE}. It also sets, in ${TASK_SIZES_FILE}, the records of the core`,
        "and of each task of each tagged FILE (of every tagged page, when none is named) the same way, and drops",
        "there a record for a page that is not tagged or a task that is gone; no --report, no --rule",
      ].join("\n"),
    },
    tasks: {
      type: "boolean",
      help: [
        "print, for each tagged page (each tagged FILE, when any is named), its size, its core's size and each task's load,",
        "each with its share of the page, and exit 0; no rule runs; no --record, no --report, no --rule",
      ].join("\n"),
    },
  },
  args: [{ name: "FILE", optional: true, variadic: true, path: true, help: "keep only the findings in these files" }],
  exits: {
    0: ["no finding fails", "--report, --record or --tasks ran"],
    1: "a finding fails",
    2: ["a bad argument (one line on stderr says which)", "an unknown --rule name", "--record or --tasks beside a flag it does not combine with"],
  },
});

export interface LintOptions {
  report: boolean;
  record: boolean;
  tasks: boolean;
  rule?: string;
  /** Repo-relative, forward slashes. Empty keeps every file. */
  files: string[];
}

/**
 * The options of a command line, read through {@link cli}: file arguments become paths from `root` with forward
 * slashes. Throws a `CliRefusal` on a bad argument, and an `Error` on `--record` or `--tasks` with each other,
 * `--report` or `--rule`.
 */
export function readOptions(argv: readonly string[], io: CliIo = {}, root = REPO_ROOT): LintOptions {
  const { flags, args } = cli.read(argv, io);
  const options: LintOptions = {
    report: flags.report,
    record: flags.record,
    tasks: flags.tasks,
    ...(flags.rule !== undefined ? { rule: flags.rule } : {}),
    files: args.FILE.map((file) => relative(root, file).split(sep).join("/")),
  };
  if (options.record && (options.report || options.rule !== undefined)) throw new Error("--record takes no --report and no --rule");
  if (options.tasks && (options.record || options.report || options.rule !== undefined)) throw new Error("--tasks takes no --record, no --report and no --rule");
  return options;
}

function byFileAndLine(a: MetaFinding, b: MetaFinding): number {
  if (a.file !== b.file) return a.file < b.file ? -1 : 1;
  if (a.line !== b.line) return a.line - b.line;
  if (a.rule !== b.rule) return a.rule < b.rule ? -1 : 1;
  return a.span < b.span ? -1 : a.span > b.span ? 1 : 0;
}

/** The findings of `rules` over `ctx`, sorted by file and line. `filter.rule` runs one rule; `filter.files` keeps the findings in those files. */
export function runLint(
  rules: readonly MetaRule[],
  ctx: LintContext,
  filter: { rule?: string; files?: readonly string[] } = {},
): MetaFinding[] {
  const run = filter.rule === undefined ? rules : rules.filter((rule) => rule.rule === filter.rule);
  const files = filter.files?.length ? new Set(filter.files) : undefined;
  return run
    .flatMap((rule) => rule.run(ctx))
    .filter((finding) => !files || files.has(finding.file))
    .sort(byFileAndLine);
}

/**
 * Whether a finding of `group` fails the lint: every references, shape and tasks finding, and a content finding on
 * `AGENTS.md` or an agent definition. A size finding never fails: it is a hygiene finding, as a content finding on any
 * other page is.
 */
export function failsBuild(finding: MetaFinding, group: RuleGroup | undefined): boolean {
  if (group === "size") return false;
  return group !== "content" || capKey(finding.file) !== undefined;
}

/** One finding as an output line: `file:line: rule: span`, plus ` (note)`. Whitespace runs in the span become one space, so the line stays one line. */
export function findingLine(finding: MetaFinding): string {
  const note = finding.note ? ` (${finding.note})` : "";
  return `${finding.file}:${finding.line}: ${finding.rule}: ${finding.span.replace(/\s+/g, " ").trim()}${note}`;
}

/** The failure output of one group: one clipped line per finding, then the line that names the fix. Empty with no finding. */
export function formatFindings(findings: readonly MetaFinding[], fix: string = FIX_LINE): string[] {
  if (!findings.length) return [];
  return [...findings.map((finding) => clip(findingLine(finding))), fix];
}

/** The `--report` summary: one line per scanned page with its count per group, then one per other file with a finding. */
export function reportSummary(pages: readonly MetaPage[], rules: readonly MetaRule[], findings: readonly MetaFinding[]): string[] {
  const groupOf = new Map(rules.map((rule) => [rule.rule, rule.group]));
  const counts = new Map<string, Map<RuleGroup, number>>(pages.map((page) => [page.file, new Map()]));
  for (const finding of findings) {
    const group = groupOf.get(finding.rule);
    if (!group) continue;
    const row = counts.get(finding.file) ?? new Map<RuleGroup, number>();
    counts.set(finding.file, row.set(group, (row.get(group) ?? 0) + 1));
  }
  return [...counts].map(([file, row]) => `${file}: ${RULE_GROUPS.map((group) => `${group} ${row.get(group) ?? 0}`).join(", ")}`);
}

export interface LintResult {
  exitCode: number;
  out: string[];
  err: string[];
  /** With `--report`: the lines of the findings file, one per finding, not clipped. */
  report?: string[];
  /** With `--record`: the size records to write. */
  records?: SizeRecords;
  /** With `--record`: the task size records to write. */
  taskRecords?: TaskSizeRecords;
}

/** One run of the command, with nothing printed or written: {@link main} does both. */
export function lint(options: LintOptions, ctx: LintContext, rules: readonly MetaRule[] = RULES): LintResult {
  if (options.record) {
    const { records, changes } = recordSizes(ctx.pages, sizesOf(ctx), options.files);
    const tasks = recordTaskSizes(ctx.pages, taskSizesOf(ctx), options.files);
    const out = [...changes, `${changes.length} change(s) to ${SIZES_FILE}`, ...tasks.changes, `${tasks.changes.length} change(s) to ${TASK_SIZES_FILE}`];
    return { exitCode: 0, out, err: [], records, taskRecords: tasks.records };
  }
  if (options.tasks) return { exitCode: 0, out: taskCostLines(ctx.pages, options.files), err: [] };
  if (options.rule !== undefined && !rules.some((rule) => rule.rule === options.rule)) {
    const names = rules.map((rule) => rule.rule).join(", ") || "none";
    return { exitCode: 2, out: [], err: [`Unknown rule: ${options.rule}. Rules: ${names}.`] };
  }
  const findings = runLint(rules, ctx, options);
  if (options.report) {
    const summary = reportSummary(ctx.pages, rules, findings);
    const named = `${findings.length} finding(s) in ${tmpRel("logs", REPORT_NAME)}`;
    return { exitCode: 0, out: [...summary, named], err: [], report: findings.map(findingLine) };
  }
  const groupOf = new Map(rules.map((rule) => [rule.rule, rule.group]));
  // A finding that does not fail is a hygiene finding: npm run hygiene reports it (docs/meta/hygiene-checks.md).
  const failing = findings.filter((finding) => failsBuild(finding, groupOf.get(finding.rule)));
  if (failing.length) {
    // A finding of a rule outside the lists fails, with the references fix line.
    const err = RULE_GROUPS.flatMap((group) =>
      formatFindings(
        failing.filter((finding) => (groupOf.get(finding.rule) ?? "references") === group),
        FIX_LINES[group],
      ),
    );
    return { exitCode: 1, out: [], err };
  }
  const ran = options.rule === undefined ? rules.length : 1;
  return { exitCode: 0, out: [`OK: ${ctx.pages.length} pages, ${ran} rules`], err: [] };
}

function main(): void {
  const options = ((): LintOptions => {
    try {
      return readOptions(process.argv.slice(2));
    } catch (error) {
      return cli.refuse((error as Error).message);
    }
  })();
  const pages = loadMetaPages(REPO_ROOT);
  const result = lint(options, { root: REPO_ROOT, pages, allPages: options.files.length === 0 });
  if (result.report) {
    const file = tmpPath("logs", REPORT_NAME);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, result.report.map((line) => `${line}\n`).join(""));
  }
  if (result.records) writeFileSync(join(REPO_ROOT, SIZES_FILE), `${JSON.stringify(result.records, null, 2)}\n`);
  if (result.taskRecords) writeFileSync(join(REPO_ROOT, TASK_SIZES_FILE), `${JSON.stringify(result.taskRecords, null, 2)}\n`);
  for (const line of result.out) console.log(line);
  for (const line of result.err) console.error(line);
  process.exitCode = result.exitCode;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
