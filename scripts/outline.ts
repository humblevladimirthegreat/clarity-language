/**
 * Print a file's outline in document order, each entry with its line range
 * and a rough token count, so a reader can pick the ranges to read instead of
 * opening the whole file.
 *
 * Markdown: the headings. TypeScript / JavaScript (.ts .tsx .mts .js .mjs):
 * the top-level functions, classes, interfaces, types, enums and consts, each
 * class's members indented under it, and `// ── Title ──` banner comments as
 * section lines; a declaration with a doc comment ends its line with ` — ` and
 * the comment's first sentence. A range starts at the declaration's doc comment, so ranges do
 * not overlap. Three or more short entries in a row (two lines or fewer, such
 * as one-line parser rules) print as one line naming the first and last.
 * A directory: its Markdown and code files, largest first.
 *
 * Options: --depth N     Markdown heading depth; on code, 1 hides class members
 *          --min-tokens N  hide declarations and runs smaller than N tokens
 *          --no-collapse   print every short entry on its own line
 *          --top N         directory listing length (default 25)
 *          --summaries     Markdown: each heading's agent summary, indented under it, then
 *                          the `form` and `family` lines of its row block
 *                          (docs/meta/grammar-docs.md#agent-summaries). The pages named and
 *                          the Markdown pages under each directory named print in reading
 *                          order, pages off the reading path after them by path. A dump
 *                          past about 20k tokens goes to tmp/logs/outline-summaries.txt,
 *                          and stdout names the file, its page count and its token count.
 *          --band B        with --summaries: the band's sittings (beginner, intermediate
 *                          or advanced) in path order
 *          --through PAGE  with --summaries: every page of the reading path up to and
 *                          including PAGE (`clause.md` or a path)
 *          --exports      code map: for a code file, or each code file under a directory
 *                          (tests only with --tests), the first sentence of its header
 *                          comment, then one line per export: kind, name, line range and
 *                          the first sentence of its doc comment (`—` if none)
 *          --undocumented  with --exports: only the gaps, each file with no header comment
 *                          and each export with no doc comment (re-exports never count),
 *                          under its file; a file with no gap prints nothing. Exits 0: a
 *                          reading aid, not a check
 *          --cluster       a phase owner's cluster size from files and PATH:START-END
 *                          ranges (`scripts/lib/cluster-size.ts`)
 *
 * Run: npm run outline -- docs/grammar/beginner/clause.md
 *      npm run outline -- --depth 2 AGENTS.md docs/meta/doc-style.md
 *      npm run outline -- docs/grammar/beginner/clause.md --summaries
 *      npm run outline -- --summaries docs/grammar/intermediate/
 *      npm run outline -- --summaries --band beginner
 *      npm run outline -- --summaries --through clause.md
 *      npm run outline -- src/interpret/read.ts
 *      npm run outline -- --min-tokens 200 src/interpret/translate.ts
 *      npm run outline -- src/parse
 *      npm run outline -- src/realize --exports
 *      npm run outline -- --exports --undocumented src/parse
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

import { BANNER } from "./lib/deps.ts";
import { clusterMain } from "./lib/cluster-size.ts";
import { advancedLessons, beginnerLessons, intermediateLessons, pageRelPath, pathPages } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { sectionRules, type SectionRule } from "../src/lint/section-rules.ts";
import { GRAMMAR_DIR } from "../src/repo-paths.ts";
import { tmpPath } from "../src/tmp-paths.ts";

type Options = {
  depth: number;
  minTokens: number;
  collapse: boolean;
  top: number;
  summaries?: boolean;
  band?: string;
  through?: string;
  exports?: boolean;
  tests?: boolean;
  undocumented?: boolean;
  cluster?: boolean;
};

const USAGE =
  "Usage: npm run outline -- [--depth N] [--min-tokens N] [--no-collapse] [--top N] [--summaries [--band B] [--through PAGE]] [--exports [--tests] [--undocumented]] FILE|DIR …  |  npm run outline -- --cluster PATH[:START-END] …";

/** `--help`: the usage line, then one line per flag and one for directory mode. */
export const HELP = [
  USAGE,
  "  FILE                Markdown: its headings with line ranges and tokens; code (.ts .tsx .mts .js .mjs): its top-level declarations, class members indented, each followed by ` — ` and its doc comment's first sentence when it has one",
  "  DIR                 directory mode: its Markdown and code files, largest first",
  "  --depth N           Markdown heading depth; on code, 1 hides class members",
  "  --min-tokens N      hide declarations and runs smaller than N tokens",
  "  --no-collapse       print every short entry on its own line (three or more short ones in a row print as one by default)",
  "  --top N             directory mode: listing length (default 25)",
  "  --summaries         Markdown: each heading's agent summary under it, then its row block's form and family lines, pages in reading order; a dump past about 20k tokens goes to tmp/logs/outline-summaries.txt",
  "  --band B            with --summaries: the band's sittings (beginner, intermediate or advanced) in path order",
  "  --through PAGE      with --summaries: the reading path up to and including PAGE (clause.md or a path)",
  "  --exports           code map of a code file or a directory: each file's header sentence, then one line per export with its doc comment's first sentence",
  "  --tests             with --exports on a directory: include test files",
  "  --undocumented      with --exports: only the gaps, each file with no header comment and each export (never a re-export) with no doc comment, under its file; a file with no gap prints nothing; exits 0",
  "  --cluster           a phase owner's cluster size: the tokens of each file or PATH:START-END range, their total, and the total × CLUSTER_FACTOR (scripts/lib/cluster-size.ts), the size to add to the context before starting the cluster; past SPLIT_TOKENS it says to split",
  "  -h, --help          print this and exit",
].join("\n");

/** A Markdown heading's section: its level, its title without a `{#id}`, and its 1-based lines down to the line before the next heading of the same or a higher level. */
export type Section = { level: number; title: string; start: number; end: number; tokens: number };

/** The headings of a Markdown text down to `maxDepth`, outside code fences, in page order. */
export function outline(text: string, maxDepth: number): Section[] {
  const lines = text.split("\n");
  const sections: Section[] = [];
  let fence: string | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const fenceMatch = /^\s*(```|~~~)/.exec(line);
    if (fenceMatch) {
      if (fence === null) fence = fenceMatch[1]!;
      else if (fenceMatch[1] === fence) fence = null;
      continue;
    }
    if (fence !== null) continue;
    const heading = /^(#{1,6})\s+(.*?)\s*(\{#[^}]*\})?\s*$/.exec(line);
    if (!heading) continue;
    const level = heading[1]!.length;
    if (level > maxDepth) continue;
    sections.push({ level, title: heading[2]!, start: i + 1, end: lines.length, tokens: 0 });
  }
  for (let k = 0; k < sections.length; k++) {
    const next = sections.slice(k + 1).find((s) => s.level <= sections[k]!.level);
    sections[k]!.end = next ? next.start - 1 : lines.length;
    const body = lines.slice(sections[k]!.start - 1, sections[k]!.end).join("\n");
    sections[k]!.tokens = Math.round(body.length / 4);
  }
  return sections;
}

const CODE_FILE = /\.(?:[cm]?[jt]s|[jt]sx)$/;
const OUTLINE_FILE = /\.(?:md|[cm]?[jt]s|[jt]sx)$/;
/** A run of this many short entries in a row prints as one line. */
const RUN_MIN = 3;
/** An entry this many lines long or shorter counts as short. */
const SHORT_LINES = 2;

/** The token estimate every size figure uses: a quarter of the character count. */
export const tokensOf = (s: string): number => Math.round(s.length / 4);

function isExported(node: ts.Node): boolean {
  return ts.canHaveModifiers(node) && (ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false);
}

/** One label per top-level declaration, e.g. `export function readText`. */
function describe(node: ts.Statement, sf: ts.SourceFile): string | null {
  const prefix = isExported(node) ? "export " : "";
  if (ts.isFunctionDeclaration(node)) return `${prefix}function ${node.name?.text ?? "default"}`;
  if (ts.isClassDeclaration(node)) return `${prefix}class ${node.name?.text ?? "default"}`;
  if (ts.isInterfaceDeclaration(node)) return `${prefix}interface ${node.name.text}`;
  if (ts.isTypeAliasDeclaration(node)) return `${prefix}type ${node.name.text}`;
  if (ts.isEnumDeclaration(node)) return `${prefix}enum ${node.name.text}`;
  if (ts.isModuleDeclaration(node)) return `${prefix}namespace ${node.name.getText(sf)}`;
  if (ts.isVariableStatement(node)) {
    const kind = node.declarationList.flags & ts.NodeFlags.Const ? "const" : "let";
    const names = node.declarationList.declarations.map((d) => d.name.getText(sf)).join(", ");
    return `${prefix}${kind} ${names}`;
  }
  if (ts.isExportAssignment(node)) return "export default";
  return null; // imports, re-exports, bare expressions
}

/** One label per class member, e.g. `method reading`, `static property byId`. */
function describeMember(member: ts.ClassElement, sf: ts.SourceFile): string | null {
  const mods = ts.canHaveModifiers(member) ? (ts.getModifiers(member) ?? []) : [];
  const prefix = mods
    .filter((m) => m.kind === ts.SyntaxKind.StaticKeyword || m.kind === ts.SyntaxKind.PrivateKeyword || m.kind === ts.SyntaxKind.ProtectedKeyword)
    .map((m) => `${m.getText(sf)} `)
    .join("");
  const name = member.name?.getText(sf) ?? "";
  if (ts.isConstructorDeclaration(member)) return "constructor";
  if (ts.isMethodDeclaration(member)) return `${prefix}method ${name}`;
  if (ts.isPropertyDeclaration(member)) return `${prefix}property ${name}`;
  if (ts.isGetAccessorDeclaration(member)) return `${prefix}get ${name}`;
  if (ts.isSetAccessorDeclaration(member)) return `${prefix}set ${name}`;
  if (ts.isClassStaticBlockDeclaration(member)) return "static block";
  return null; // index signatures, stray semicolons
}

/** One outline line: a declaration, a class member or a banner; `doc` is the first sentence of its doc comment. */
type Entry = { start: number; end: number; label: string; depth: number; banner: boolean; tokens: number; doc?: string };

/** Top-level declarations, class members under their class, and banner comments, in line order. */
function codeEntries(file: string, text: string, maxDepth: number): { entries: Entry[]; declarations: number } {
  const lines = text.split("\n");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const lineOf = (pos: number): number => sf.getLineAndCharacterOfPosition(pos).line + 1;
  const entries: Entry[] = [];
  // getStart(sf, true) begins at the leading JSDoc, so the doc comment travels with its declaration.
  const push = (node: ts.Node, label: string, depth: number): void => {
    const start = node.getStart(sf, true);
    const doc = docComment(node, text);
    entries.push({ start: lineOf(start), end: lineOf(node.getEnd()), label, depth, banner: false, tokens: tokensOf(text.slice(start, node.getEnd())), ...(doc ? { doc: firstSentence(doc) } : {}) });
  };
  const classes: { start: number; end: number }[] = [];
  let declarations = 0;
  for (const node of sf.statements) {
    const label = describe(node, sf);
    if (label === null) continue;
    declarations++;
    push(node, label, 1);
    if (!ts.isClassDeclaration(node)) continue;
    classes.push({ start: lineOf(node.getStart(sf)), end: lineOf(node.getEnd()) });
    if (maxDepth < 2) continue;
    for (const member of node.members) {
      const memberLabel = describeMember(member, sf);
      if (memberLabel !== null) push(member, memberLabel, 2);
    }
  }
  lines.forEach((line, i) => {
    const m = BANNER.exec(line);
    if (!m || !m[1]) return;
    const inClass = classes.some((c) => i + 1 > c.start && i + 1 < c.end);
    if (inClass && maxDepth < 2) return;
    entries.push({ start: i + 1, end: i + 1, label: m[1], depth: inClass ? 2 : 1, banner: true, tokens: 0 });
  });
  entries.sort((a, b) => a.start - b.start || Number(b.banner) - Number(a.banner) || a.depth - b.depth);
  return { entries, declarations };
}

/** Fold each run of RUN_MIN or more short entries at one depth, with nothing between them, into one entry. */
function collapseRuns(entries: Entry[]): Entry[] {
  const isShort = (e: Entry): boolean => !e.banner && e.label !== "constructor" && !e.label.includes("class ") && e.end - e.start < SHORT_LINES;
  const out: Entry[] = [];
  for (let i = 0; i < entries.length; ) {
    let j = i;
    while (j < entries.length && isShort(entries[j]!) && entries[j]!.depth === entries[i]!.depth) j++;
    if (j - i >= RUN_MIN) {
      const run = entries.slice(i, j);
      const name = (e: Entry): string => e.label.replace(/^export /, "");
      out.push({
        start: run[0]!.start,
        end: run[run.length - 1]!.end,
        label: `${run.length} short: ${name(run[0]!)} … ${name(run[run.length - 1]!)}`,
        depth: run[0]!.depth,
        banner: false,
        tokens: run.reduce((n, e) => n + e.tokens, 0),
      });
      i = j;
    } else {
      out.push(entries[i]!);
      i++;
    }
  }
  return out;
}

/** The outline of a code file: a summary line, the imports and header, then one line per entry, each declaration's doc sentence after ` — `. */
export function outlineCode(file: string, text: string, opts: Pick<Options, "depth" | "minTokens" | "collapse">): string[] {
  const lines = text.split("\n");
  const { entries: raw, declarations } = codeEntries(file, text, opts.depth);
  const entries = (opts.collapse ? collapseRuns(raw) : raw).filter((e) => e.banner || e.tokens >= opts.minTokens);
  const out = [`${file}: ${lines.length} lines, ~${tokensOf(text)} tokens, ${declarations} top-level declarations`];
  const first = raw[0];
  if (first && first.start > 1) out.push(`  1-${first.start - 1}  ~${tokensOf(lines.slice(0, first.start - 1).join("\n"))}t  (imports and header)`);
  for (const e of entries) {
    const indent = "  ".repeat(e.depth);
    if (e.banner) out.push(`${indent}${e.start}  ── ${e.label}`);
    else out.push(`${indent}  ${e.start}-${e.end}  ~${e.tokens}t  ${e.label}${e.doc ? ` — ${e.doc}` : ""}`);
  }
  return out;
}

/** Every Markdown and code file under a directory, largest first. */
function outlineDir(dir: string, opts: Options): void {
  const rows: { path: string; lines: number; tokens: number }[] = [];
  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !OUTLINE_FILE.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    if (/(?:^|\/)(?:node_modules|dist|\.[^/]+)\//.test(path)) continue;
    const text = readFileSync(path, "utf8");
    rows.push({ path, lines: text.split("\n").length, tokens: tokensOf(text) });
  }
  rows.sort((a, b) => b.lines - a.lines);
  const shown = rows.slice(0, opts.top);
  console.log(`${dir}: ${rows.length} files, ~${rows.reduce((n, r) => n + r.tokens, 0)} tokens${rows.length > shown.length ? `, largest ${shown.length} shown (--top N)` : ""}`);
  for (const r of shown) console.log(`  ${String(r.lines).padStart(6)}  ~${String(r.tokens).padStart(6)}t  ${r.path}`);
}

// ── Code map (--exports) ──

/** A comment's prose: the comment markers and each line's leading `*` dropped, the lines joined by spaces. */
function commentProse(comment: string): string {
  return comment
    .replace(/^\/\*\*?|\*\/$/g, "")
    .split("\n")
    .map((line) => line.replace(/^\s*(?:\/\/+|\*(?!\/))?\s?/, "").trim())
    .filter((line) => line !== "")
    .join(" ")
    .replace(/\{@link\s+([^}|\s]+)[^}]*\}/g, "$1");
}

/** The first sentence of a comment's prose: up to the first `.`, `!` or `?` before a space, `e.g.`, `i.e.` and `vs.` excepted. */
function firstSentence(comment: string): string {
  const prose = commentProse(comment);
  const end = /(?<!\b(?:e\.g|i\.e|vs))[.!?](?=\s|$)/.exec(prose);
  return end ? prose.slice(0, end.index + 1) : prose;
}

/** The doc comment directly above a node (a `/** … *\/` with no blank line between), or undefined. */
function docComment(node: ts.Node, text: string): string | undefined {
  const ranges = ts.getLeadingCommentRanges(text, node.getFullStart()) ?? [];
  const last = ranges[ranges.length - 1];
  if (!last || !text.startsWith("/**", last.pos)) return undefined;
  const gap = text.slice(last.end, node.getStart());
  return /^[ \t]*\r?\n?[ \t]*$/.test(gap) ? text.slice(last.pos, last.end) : undefined;
}

/** The file's header: its first comment, when a blank line or an import separates it from the code below. */
function headerComment(sf: ts.SourceFile, text: string): string | undefined {
  const first = (ts.getLeadingCommentRanges(text, 0) ?? [])[0] ?? (text.startsWith("#!") ? (ts.getLeadingCommentRanges(text, text.indexOf("\n") + 1) ?? [])[0] : undefined);
  if (!first) return undefined;
  const comment = text.slice(first.pos, first.end);
  const statement = sf.statements[0];
  if (statement && !ts.isImportDeclaration(statement) && docComment(statement, text) === comment) return undefined;
  return comment;
}

/**
 * One map line per exported declaration (`export { … }` lists included): kind, name, line range, doc's first sentence.
 * With `undocumented`, only the gaps: the file line when it has no header comment or an export lacks a doc comment, and
 * each such export (re-exports never count); no lines at all for a file with no gap.
 */
export function exportLines(file: string, text: string, undocumented = false): string[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const lineOf = (pos: number): number => sf.getLineAndCharacterOfPosition(pos).line + 1;
  const header = headerComment(sf, text);
  const out = [`${file} — ${header ? firstSentence(header) : "(no header comment)"}`];
  for (const node of sf.statements) {
    let label: string | null = null;
    const reExport = ts.isExportDeclaration(node);
    if (reExport) label = `${node.isTypeOnly ? "type " : ""}re-export ${node.exportClause?.getText(sf).replace(/\s+/g, " ") ?? "*"}`;
    else if (isExported(node)) label = describe(node, sf)?.replace(/^export /, "") ?? null;
    if (label === null) continue;
    const doc = docComment(node, text);
    const range = `${lineOf(node.getStart(sf, true))}-${lineOf(node.getEnd())}`;
    if (!undocumented) out.push(`  ${range} ${label} — ${doc ? firstSentence(doc) : "—"}`);
    else if (!doc && !reExport) out.push(`  ${range} ${label}`);
  }
  if (undocumented && header && out.length === 1) return [];
  if (undocumented && header) out[0] = file;
  return out;
}

/** The code map of a file, or of every code file under a directory in path order (tests only with `tests`). */
function outlineExports(path: string, opts: Options): void {
  if (!statSync(path).isDirectory()) {
    for (const line of exportLines(path, readFileSync(path, "utf8"), opts.undocumented)) console.log(line);
    return;
  }
  const files = readdirSync(path, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && CODE_FILE.test(e.name) && !e.name.endsWith(".d.ts") && (opts.tests || !/\.test\.[cm]?[jt]sx?$/.test(e.name)))
    .map((e) => join(e.parentPath, e.name))
    .filter((p) => !/(?:^|\/)(?:node_modules|dist|\.[^/]+)\//.test(p))
    .sort();
  for (const file of files) for (const line of exportLines(file, readFileSync(file, "utf8"), opts.undocumented)) console.log(line);
}

/**
 * A relative path argument as the caller meant it: npm runs scripts from the repo root, so a path given in another
 * folder resolves against `INIT_CWD`, the folder npm was run from, and comes back relative to the working directory.
 */
export function fromCallerDir(arg: string, callerDir = process.env["INIT_CWD"], cwd = process.cwd()): string {
  if (!callerDir || isAbsolute(arg) || resolve(callerDir) === resolve(cwd)) return arg;
  return relative(cwd, resolve(callerDir, arg)) || ".";
}

function main(): void {
  const args = process.argv.slice(2);
  const opts: Options = { depth: 6, minTokens: 0, collapse: true, top: 25 };
  const files: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--depth") opts.depth = Number(args[++i]);
    else if (args[i] === "--min-tokens") opts.minTokens = Number(args[++i]);
    else if (args[i] === "--top") opts.top = Number(args[++i]);
    else if (args[i] === "--no-collapse") opts.collapse = false;
    else if (args[i] === "--summaries") opts.summaries = true;
    else if (args[i] === "--band") opts.band = args[++i] ?? "";
    else if (args[i] === "--through") opts.through = args[++i] ?? "";
    else if (args[i] === "--exports") opts.exports = true;
    else if (args[i] === "--tests") opts.tests = true;
    else if (args[i] === "--undocumented") opts.undocumented = true;
    else if (args[i] === "--cluster") opts.cluster = true;
    else if (args[i] === "--help" || args[i] === "-h") {
      console.log(HELP);
      return;
    } else if (args[i]!.startsWith("-")) {
      console.error(`Unknown option ${args[i]}\n${USAGE}`);
      process.exit(1);
    } else files.push(fromCallerDir(args[i]!));
  }
  if (opts.cluster) {
    if (files.length === 0) {
      console.error(USAGE);
      process.exit(1);
    }
    clusterMain(files, tokensOf);
    return;
  }
  const counts = [opts.depth, opts.minTokens, opts.top];
  const selects = opts.band !== undefined || opts.through !== undefined;
  if ((files.length === 0 && !selects) || counts.some((n) => !Number.isInteger(n) || n < 0) || opts.depth < 1) {
    console.error(USAGE);
    process.exit(1);
  }
  if (opts.undocumented && !opts.exports) {
    console.error(`--undocumented is an --exports option\n${USAGE}`);
    process.exit(1);
  }
  if (selects && (!opts.summaries || opts.exports)) {
    console.error(`--band and --through select pages for --summaries\n${USAGE}`);
    process.exit(1);
  }
  if (opts.band !== undefined && !isBand(opts.band)) {
    console.error(`--band takes ${BANDS.join(", ")}, not ${JSON.stringify(opts.band)}`);
    process.exit(1);
  }
  const missing = files.filter((file) => !existsSync(file));
  if (missing.length > 0) {
    console.error(`No such file or directory: ${missing.join(", ")}`);
    process.exit(1);
  }
  if (opts.summaries && !opts.exports) {
    summariesMain(files, opts);
    return;
  }
  for (const file of files) {
    if (opts.exports) {
      outlineExports(file, opts);
      continue;
    }
    if (statSync(file).isDirectory()) {
      outlineDir(file, opts);
      continue;
    }
    const text = readFileSync(file, "utf8");
    if (CODE_FILE.test(file)) {
      for (const line of outlineCode(file, text, opts)) console.log(line);
      continue;
    }
    for (const line of outlineMarkdown(file, text, opts)) console.log(line);
  }
}

/** The outline of a Markdown file, one line per heading; with `summaries`, each heading's agent summary under it, then its row block's `form` and `family` lines. */
export function outlineMarkdown(file: string, text: string, opts: Pick<Options, "depth" | "summaries">): string[] {
  const out: string[] = [];
  const total = text.split("\n").length;
  out.push(`${file}: ${total} lines, ~${Math.round(text.length / 4)} tokens`);
  const sections = outline(text, opts.depth);
  if (sections.length > 0 && sections[0]!.start > 1) {
    const head = text.split("\n").slice(0, sections[0]!.start - 1).join("\n");
    out.push(`  1-${sections[0]!.start - 1}  ~${Math.round(head.length / 4)}t  (before first heading)`);
  }
  const ruleAt = new Map<number, SectionRule>();
  if (opts.summaries) for (const rule of sectionRules(text)) if (rule.summary) ruleAt.set(rule.heading.line + 1, rule);
  for (const s of sections) {
    const indent = "  ".repeat(s.level);
    out.push(`${indent}${s.start}-${s.end}  ~${s.tokens}t  ${"#".repeat(s.level)} ${s.title}`);
    const rule = ruleAt.get(s.start);
    if (rule) for (const line of [rule.summary, ...rule.blockLines]) out.push(`${indent}    ${line}`);
  }
  return out;
}

// ── Summaries dump (--summaries over pages, directories, --band, --through) ──

export const BANDS = ["beginner", "intermediate", "advanced"] as const;
export type Band = (typeof BANDS)[number];
const BAND_LESSONS = { beginner: beginnerLessons, intermediate: intermediateLessons, advanced: advancedLessons };

const isBand = (band: string): band is Band => (BANDS as readonly string[]).includes(band);

/** A dump longer than about this many tokens goes to a file under tmp/logs/ instead of stdout. */
export const DUMP_TOKEN_LIMIT = 20_000;

/** The reading path once: bare file names, `clause.md`. */
const READING_PATH = pathPages();

/** A path relative to the working directory, `/`-separated, as the dump prints it. */
const shownPath = (path: string): string => relative(process.cwd(), path).split(sep).join("/") || ".";

/** A page's index on the reading path, or -1 when its file name is not on it or the file is not where `pageRelPath` puts it. */
function pathRank(file: string, grammarDir: string): number {
  const rel = relative(resolve(grammarDir), resolve(file)).split(sep).join("/");
  const rank = READING_PATH.indexOf(basename(rel));
  return rank >= 0 && pageRelPath(rel) === rel ? rank : -1;
}

/** Pages in reading order, each once: those on the reading path by their place on it, then the rest by path. */
export function orderPages(files: readonly string[], grammarDir = GRAMMAR_DIR): string[] {
  const unique = [...new Map(files.map((file) => [resolve(file), file])).values()];
  const ranked = unique.map((file) => ({ file, rank: pathRank(file, grammarDir) }));
  const onPath = ranked.filter((r) => r.rank >= 0).sort((a, b) => a.rank - b.rank);
  const offPath = ranked.filter((r) => r.rank < 0).sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  return [...onPath, ...offPath].map((r) => r.file);
}

/** Every Markdown page under a directory, in no particular order (dot folders, node_modules and dist skipped). */
export function dirPages(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".md"))
    .map((e) => join(e.parentPath, e.name))
    .filter((path) => !/(?:^|\/)(?:node_modules|dist|\.[^/]+)\//.test(relative(dir, path).split(sep).join("/")));
}

/** A band's sittings in path order, as paths under `grammarDir`. */
export function bandPages(band: Band, grammarDir = GRAMMAR_DIR): string[] {
  return pathPages(BAND_LESSONS[band]).map((page) => shownPath(join(grammarDir, pageRelPath(page))));
}

/** Every page of the reading path up to and including `page` (a file name or a path), as paths under `grammarDir`. */
export function throughPages(page: string, grammarDir = GRAMMAR_DIR): string[] {
  const end = READING_PATH.indexOf(basename(page));
  if (end < 0) throw new Error(`--through: ${page} is not on the reading path (docs/grammar/.vitepress/lib/reading-order.ts)`);
  return READING_PATH.slice(0, end + 1).map((name) => shownPath(join(grammarDir, pageRelPath(name))));
}

/** The dump of the pages, in the order given: each page's outline with summaries and form lines, a blank line between pages. */
export function summariesDump(pages: readonly string[], depth: number): string[] {
  return pages.flatMap((page, i) => [...(i > 0 ? [""] : []), ...outlineMarkdown(page, readFileSync(page, "utf8"), { depth, summaries: true })]);
}

/**
 * What to print for a dump: the dump itself, or, past `limit` tokens, one line naming the file it was written to
 * with its page and token counts.
 */
export function deliverDump(lines: readonly string[], pageCount: number, limit = DUMP_TOKEN_LIMIT, file = tmpPath("logs", "outline-summaries.txt")): string[] {
  const text = `${lines.join("\n")}\n`;
  const tokens = tokensOf(text);
  if (tokens <= limit) return [...lines];
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  return [`Summaries of ${pageCount} page${pageCount === 1 ? "" : "s"}, ~${tokens} tokens, past ~${limit}: written to ${shownPath(file)}`];
}

/** `--summaries`: the selected Markdown pages in reading order as one dump; code files outlined as without it. */
function summariesMain(files: readonly string[], opts: Options): void {
  let selected: string[] = [];
  try {
    if (opts.through !== undefined) selected.push(...throughPages(opts.through));
  } catch (err) {
    console.error((err as Error).message);
    process.exit(1);
  }
  if (opts.band !== undefined) selected.push(...bandPages(opts.band as Band));
  const code: string[] = [];
  for (const file of files) {
    if (statSync(file).isDirectory()) selected.push(...dirPages(file));
    else if (CODE_FILE.test(file)) code.push(file);
    else selected.push(file);
  }
  selected = orderPages(selected);
  if (selected.length > 0) for (const line of deliverDump(summariesDump(selected, opts.depth), selected.length)) console.log(line);
  for (const file of code) outlineCode(file, readFileSync(file, "utf8"), opts);
}

/** Exit quietly when the reader closes the pipe (`outline … | head`); any other stdout error is rethrown. */
function exitOnClosedPipe(): void {
  process.stdout.on("error", (err: NodeJS.ErrnoException) => {
    if (err.code === "EPIPE") process.exit(0);
    throw err;
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  exitOnClosedPipe();
  main();
}
