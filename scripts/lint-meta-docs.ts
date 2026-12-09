/**
 * Fails on a dead reference in a meta page (docs/meta/meta-docs.md, *What the build checks*), and with `--report` lists the shape and content findings without failing.
 *
 * The scanned pages are `loadMetaPages` (scripts/lib/meta-docs-pages.ts). A rule is one entry of
 * {@link REFERENCE_RULES} (run by default, and a finding fails the build) or of {@link REPORT_RULES}
 * (run only by `--report`). Each finding prints as `file:line: rule: span`, which `npm run verify`
 * and the build footer read as a path line.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { REPO_ROOT } from "../src/repo-paths.ts";
import { tmpPath, tmpRel } from "../src/tmp-paths.ts";
import { clip } from "./lib/build-output.ts";
import { codeCites, loadCodeCites } from "./lib/meta-docs-code-cites.ts";
import { commandFindings, flagFindings, loadCommandInputs } from "./lib/meta-docs-commands.ts";
import { history, loadScriptNames, restated, toolOutput } from "./lib/meta-docs-content.ts";
import { identifierFindings, loadDeclared } from "./lib/meta-docs-identifiers.ts";
import { loadMetaPages } from "./lib/meta-docs-pages.ts";
import { loadPaths, pathFindings } from "./lib/meta-docs-paths.ts";
import { anchorOnHeading, fileSize, sectionSize } from "./lib/meta-docs-shape.ts";
import type { MetaFinding, MetaPage } from "./lib/meta-docs-types.ts";

export const RULE_GROUPS = ["references", "shape", "content"] as const;
export type RuleGroup = (typeof RULE_GROUPS)[number];

/** What a rule reads: the repo root, to resolve against, and the scanned pages. */
export interface LintContext {
  root: string;
  pages: MetaPage[];
}

export interface MetaRule {
  rule: string;
  group: RuleGroup;
  run(ctx: LintContext): MetaFinding[];
}

/** `load(root)`, run once per root and only when a rule asks: two rules of one module share what it loads. */
function once<T>(load: (root: string) => T): (root: string) => T {
  const loaded = new Map<string, T>();
  return (root) => {
    if (!loaded.has(root)) loaded.set(root, load(root));
    return loaded.get(root)!;
  };
}

const pathsEnv = once(loadPaths);
const commandInputs = once(loadCommandInputs);
const declared = once((root) => loadDeclared(root));
const citeInputs = once(loadCodeCites);
const scriptNames = once(loadScriptNames);

/** The rules of the references group: a finding of one fails the lint. */
export const REFERENCE_RULES: MetaRule[] = [
  { rule: "paths", group: "references", run: (ctx) => pathFindings(ctx.pages, pathsEnv(ctx.root)) },
  { rule: "commands", group: "references", run: (ctx) => commandFindings(ctx.pages, commandInputs(ctx.root).scripts) },
  {
    rule: "flags",
    group: "references",
    run: (ctx) => flagFindings(ctx.pages, commandInputs(ctx.root).scripts, commandInputs(ctx.root).read),
  },
  { rule: "identifiers", group: "references", run: (ctx) => identifierFindings(ctx.pages, declared(ctx.root)) },
  // The one rule that reads code, not the pages: its sources are the tracked files under src/ and scripts/.
  { rule: "code-cites", group: "references", run: (ctx) => codeCites(citeInputs(ctx.root).sources, citeInputs(ctx.root).targets) },
];
/** The rules of the shape and content groups: run by `--report` only, and never a failure. */
export const REPORT_RULES: MetaRule[] = [
  { rule: "anchor-on-heading", group: "shape", run: (ctx) => anchorOnHeading(ctx.pages) },
  { rule: "section-size", group: "shape", run: (ctx) => sectionSize(ctx.pages) },
  { rule: "file-size", group: "shape", run: (ctx) => fileSize(ctx.pages) },
  { rule: "history", group: "content", run: (ctx) => history(ctx.pages) },
  { rule: "tool-output", group: "content", run: (ctx) => toolOutput(ctx.pages, scriptNames(ctx.root)) },
  { rule: "restated", group: "content", run: (ctx) => restated(ctx.pages) },
];

export const FIX_LINE = "Fix: correct the reference, or delete its sentence (docs/meta/meta-docs.md#what-the-build-checks)";
const REPORT_NAME = "meta-docs-report.txt";

const USAGE = [
  "Usage: npm run lint:meta-docs -- [--report] [--rule NAME] [FILE…]",
  "",
  "Checks the references in the meta pages: docs/meta/ without the record files, AGENTS.md and .claude/agents/.",
  "Prints one line per finding, `file:line: rule: span`, and exits 1 when there is one.",
  "",
  "  FILE…        keep only the findings in these files (paths from the repo root or from the current folder)",
  "  --rule NAME  run one rule only",
  `  --report     run the shape and content rules too, print one line per page with its count per group, write every finding to ${tmpRel("logs", REPORT_NAME)}, and exit 0 whatever is found`,
  "  --help, -h   print this text",
];

export interface LintOptions {
  help: boolean;
  report: boolean;
  rule?: string;
  /** Repo-relative, forward slashes. Empty keeps every file. */
  files: string[];
}

/** A file argument as a path from the repo root with forward slashes. */
export function repoPath(arg: string, cwd: string, root: string): string {
  return relative(root, resolve(cwd, arg)).split(sep).join("/");
}

/** The options of a command line. Throws on an unknown flag and on `--rule` with no name. */
export function parseArgs(argv: readonly string[], cwd = process.cwd(), root = REPO_ROOT): LintOptions {
  const options: LintOptions = { help: false, report: false, files: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg === "--report") options.report = true;
    else if (arg === "--rule" || arg.startsWith("--rule=")) {
      const name = arg === "--rule" ? argv[++i] : arg.slice("--rule=".length);
      if (!name || name.startsWith("-")) throw new Error("--rule needs a rule name");
      options.rule = name;
    } else if (arg.startsWith("-")) throw new Error(`Unknown flag: ${arg}`);
    else options.files.push(repoPath(arg, cwd, root));
  }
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

/** One finding as an output line: `file:line: rule: span`, plus ` (note)`. Whitespace runs in the span become one space, so the line stays one line. */
export function findingLine(finding: MetaFinding): string {
  const note = finding.note ? ` (${finding.note})` : "";
  return `${finding.file}:${finding.line}: ${finding.rule}: ${finding.span.replace(/\s+/g, " ").trim()}${note}`;
}

/** The failure output: one clipped line per finding, then the line that names the fix. Empty with no finding. */
export function formatFindings(findings: readonly MetaFinding[]): string[] {
  if (!findings.length) return [];
  return [...findings.map((finding) => clip(findingLine(finding))), FIX_LINE];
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
}

export interface RuleLists {
  reference: readonly MetaRule[];
  report: readonly MetaRule[];
}

/** One run of the command, with nothing printed or written: {@link main} does both. */
export function lint(
  options: LintOptions,
  ctx: LintContext,
  lists: RuleLists = { reference: REFERENCE_RULES, report: REPORT_RULES },
): LintResult {
  if (options.help) return { exitCode: 0, out: USAGE, err: [] };
  const rules = options.report ? [...lists.reference, ...lists.report] : lists.reference;
  if (options.rule !== undefined && !rules.some((rule) => rule.rule === options.rule)) {
    const reportOnly = lists.report.some((rule) => rule.rule === options.rule);
    const names = rules.map((rule) => rule.rule).join(", ") || "none";
    const err = reportOnly ? `Rule ${options.rule} runs only with --report.` : `Unknown rule: ${options.rule}. Rules: ${names}.`;
    return { exitCode: 2, out: [], err: [err] };
  }
  const findings = runLint(rules, ctx, options);
  if (options.report) {
    const summary = reportSummary(ctx.pages, rules, findings);
    const named = `${findings.length} finding(s) in ${tmpRel("logs", REPORT_NAME)}`;
    return { exitCode: 0, out: [...summary, named], err: [], report: findings.map(findingLine) };
  }
  if (findings.length) return { exitCode: 1, out: [], err: formatFindings(findings) };
  const ran = options.rule === undefined ? rules.length : 1;
  return { exitCode: 0, out: [`OK: ${ctx.pages.length} pages, ${ran} rules`], err: [] };
}

function main(): void {
  let options: LintOptions;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`${(error as Error).message}\n${USAGE[0]}`);
    process.exitCode = 2;
    return;
  }
  const pages = options.help ? [] : loadMetaPages(REPO_ROOT);
  const result = lint(options, { root: REPO_ROOT, pages });
  if (result.report) {
    const file = tmpPath("logs", REPORT_NAME);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, result.report.map((line) => `${line}\n`).join(""));
  }
  for (const line of result.out) console.log(line);
  for (const line of result.err) console.error(line);
  process.exitCode = result.exitCode;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
