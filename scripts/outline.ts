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
 * A directory: its Markdown and code files, largest first. It can also dump pages' agent summaries in
 * reading order, print stage-page sections as a learner's prose, print a code map of exports, or size a phase owner's
 * cluster.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

import { BANNER } from "./lib/deps.ts";
import { exitOnClosedPipe } from "./lib/closed-pipe.ts";
import { clusterMain, tokensOf } from "./lib/cluster-size.ts";
import { advancedLessons, beginnerLessons, intermediateLessons, pageRelPath, pathPages } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { stripFormTags } from "../src/forms/form-tag.ts";
import { proseSentences } from "../src/lint/grammar-absolutes.ts";
import { pageSections, withinSection, type Section as PageSection } from "../src/lint/learning-order.ts";
import { sectionRules, type SectionRule } from "../src/lint/section-rules.ts";
import { defineCli } from "../src/define-cli.mjs";
import { GRAMMAR_DIR } from "../src/repo-paths.ts";
import { tmpPath } from "../src/tmp-paths.ts";

type Options = {
  depth: number;
  minTokens: number;
  collapse: boolean;
  top: number;
  summaries?: boolean;
  band?: string | undefined;
  through?: string | undefined;
  exports?: boolean;
  tests?: boolean;
  undocumented?: boolean;
  cluster?: boolean;
};

export const BANDS = ["beginner", "intermediate", "advanced"] as const;
export type Band = (typeof BANDS)[number];

/** A count flag's check: a whole number, at least `min`. */
const atLeast = (min: number) => (value: string) => (/^\d+$/.test(value) && Number(value) >= min) || `a whole number from ${min}`;

/** A regex flag's check: a pattern that compiles. */
function isRegex(value: string): true | string {
  try {
    new RegExp(value);
    return true;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    // fallback: user input that is reported, as the usage error the CLI parser prints
    return "a valid regular expression";
  }
}

export const cli = defineCli({
  summary:
    "Prints a file's outline in document order, each entry with its line range and a rough token count, so a reader can\n" +
    "pick the ranges to read instead of opening the whole file. Markdown: its headings. Code (.ts .tsx .mts .js .mjs): its\n" +
    "top-level declarations, class members indented, `// ── Title ──` banners as section lines, each declaration followed by\n" +
    "` — ` and its doc comment's first sentence; three or more short entries in a row print as one line.\n" +
    "A directory (directory mode): its Markdown and code files, largest first.",
  flags: {
    depth: { type: "string", value: "N", default: "6", check: atLeast(1), help: "Markdown heading depth; on code, 1 hides class members" },
    "min-tokens": { type: "string", value: "N", default: "0", check: atLeast(0), help: "hide declarations and runs smaller than N tokens" },
    "no-collapse": { type: "boolean", help: "print every short entry on its own line (three or more short ones in a row print as one by default)" },
    top: { type: "string", value: "N", default: "25", check: atLeast(0), help: "directory mode: listing length" },
    summaries: {
      type: "boolean",
      help:
        "Markdown: each heading's agent summary under it, then its row block's form and family lines\n" +
        "(docs/meta/grammar-docs.md#agent-summaries), pages in reading order and pages off the path after them by path;\n" +
        "a dump past about 20k tokens goes to tmp/logs/outline-summaries.txt, and stdout names the file and its counts",
    },
    band: { type: "string", value: "B", choices: BANDS, help: "with --summaries: the band's sittings in path order" },
    through: { type: "string", value: "PAGE", path: true, help: "with --summaries: the reading path up to and including PAGE, a file name such as clause.md or a path" },
    prose: {
      type: "string",
      value: "PAGE#ID",
      gathers: true,
      help:
        "each named section of a stage page (can-and-cant.md#ability), its subsections included, as prose alone: no comments,\n" +
        "tables, example lines or {data-form=…} marks; an anchor it can't find is named on stderr and the rest still print; to find a sentence to quote, add --grep",
    },
    grep: {
      type: "string",
      value: "REGEX",
      check: isRegex,
      help: "with --prose: only each section's whole sentences that match, in the page's own Markdown, ready to paste into a quote; a section with none says so",
    },
    exports: {
      type: "boolean",
      help: "code map of a code file or a directory: each file's header sentence, then one line per export with its kind, name, line range and doc comment's first sentence (`—` if none)",
    },
    tests: { type: "boolean", help: "with --exports on a directory: include test files" },
    undocumented: {
      type: "boolean",
      help: "with --exports: only the gaps, each file with no header comment and each export (never a re-export) with no doc comment, under its file; a file with no gap prints nothing; exits 0, a reading aid and not a check",
    },
    cluster: {
      type: "boolean",
      help: "a phase owner's cluster size: the tokens of each FILE or PATH:START-END range, their total, and the total × CLUSTER_FACTOR (scripts/lib/cluster-size.ts), the size to add to the context before starting the cluster; past SPLIT_TOKENS it says to split; then the open items of docs/backlog/follow-ups.md that name one of the files",
    },
  },
  args: [{ name: "FILE", optional: true, variadic: true, path: true, help: "a Markdown or code file, or a directory (directory mode); with --cluster, PATH or PATH:START-END" }],
  exits: {
    0: "the outline printed",
    1: ["a FILE does not exist", "--through names a page off the reading path", "--cluster names something other than a file or range", "--prose names a section no stage page has"],
  },
});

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

export { tokensOf };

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
export function outlineExports(path: string, opts: Options): void {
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

/** A path argument as the helper resolved it (absolute): relative to the working directory when it lies under it, else as is. */
function argPath(path: string): string {
  const rel = relative(process.cwd(), path);
  return rel.startsWith("..") || isAbsolute(rel) ? path : rel || ".";
}

function main(): void {
  const { flags, args } = cli.parse(process.argv.slice(2));
  exitOnClosedPipe();
  const opts: Options = {
    depth: Number(flags.depth),
    minTokens: Number(flags["min-tokens"]),
    collapse: !flags["no-collapse"],
    top: Number(flags.top),
    summaries: flags.summaries,
    band: flags.band,
    through: flags.through,
    exports: flags.exports,
    tests: flags.tests,
    undocumented: flags.undocumented,
    cluster: flags.cluster,
  };
  const files = args.FILE.map(argPath);
  if (flags.prose) {
    if (files.length > 0 || flags.prose.length === 0) cli.refuse("--prose wants PAGE#ID… and no FILE");
    const { lines, missing } = proseDump(flags.prose, GRAMMAR_DIR, flags.grep === undefined ? undefined : new RegExp(flags.grep));
    if (lines.length > 0) console.log(lines.join("\n"));
    if (missing.length > 0) {
      console.error(`No such stage-page section: ${missing.join(", ")}`);
      process.exitCode = 1;
    }
    return;
  }
  if (flags.grep !== undefined) cli.refuse("--grep is a --prose option");
  if (opts.cluster) {
    if (files.length === 0) cli.refuse("--cluster wants at least one FILE");
    clusterMain(files, tokensOf);
    return;
  }
  const selects = opts.band !== undefined || opts.through !== undefined;
  if (files.length === 0 && !selects) cli.refuse("wants a FILE, or --summaries with --band or --through");
  if (opts.undocumented && !opts.exports) cli.refuse("--undocumented is an --exports option");
  if (selects && (!opts.summaries || opts.exports)) cli.refuse("--band and --through select pages for --summaries");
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

const BAND_LESSONS = { beginner: beginnerLessons, intermediate: intermediateLessons, advanced: advancedLessons };

/** A dump longer than about this many tokens goes to a file under tmp/logs/ instead of stdout. */
export const DUMP_TOKEN_LIMIT = 20_000;

/** The reading path once: bare file names, `clause.md`. */
let readingOrder: string[] | undefined;
const readingPath = (): string[] => (readingOrder ??= pathPages());

/** A path relative to the working directory, `/`-separated, as the dump prints it. */
const shownPath = (path: string): string => relative(process.cwd(), path).split(sep).join("/") || ".";

/** A page's index on the reading path, or -1 when its file name is not on it or the file is not where `pageRelPath` puts it. */
function pathRank(file: string, grammarDir: string): number {
  const rel = relative(resolve(grammarDir), resolve(file)).split(sep).join("/");
  const rank = readingPath().indexOf(basename(rel));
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
  const end = readingPath().indexOf(basename(page));
  if (end < 0) throw new Error(`--through: ${page} is not on the reading path (docs/grammar/.vitepress/lib/reading-order.ts)`);
  return readingPath().slice(0, end + 1).map((name) => shownPath(join(grammarDir, pageRelPath(name))));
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
export function summariesMain(files: readonly string[], opts: Options): void {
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
  for (const file of code) for (const line of outlineCode(file, readFileSync(file, "utf8"), opts)) console.log(line);
}

// ── Section prose (--prose) ──

/** A section's Markdown as a learner's prose: comments, tables, example lines, anchor lines and form marks dropped, blank runs folded. */
export function sectionProse(markdown: string): string {
  return stripFormTags(markdown.replace(/<!--[\s\S]*?-->/g, ""))
    .split("\n")
    .filter((line) => !/^\s*(?:[|>]|<a id="[^"]*"><\/a>\s*$)/.test(line))
    .join("\n")
    .replace(/\n\s*\n/g, "\n\n")
    .trim();
}

/** The section's whole prose sentences that match, one per line as the page writes them, or a line saying none does. */
function matchingSentences(markdown: string, pattern: RegExp): string {
  // An anchor line runs into the sentence under it, and is no part of a quote.
  const matching = proseSentences(markdown).map((s) => s.text.replace(/^(?:<a id="[^"]*"><\/a>\s*)+/, "")).filter((text) => pattern.test(text));
  return matching.length > 0 ? matching.join("\n") : `(no sentence matches /${pattern.source}/)`;
}

/**
 * Each named section's prose under its anchor (with `pattern`, only its sentences that match), a section inside another
 * named one printed once, and the anchors no stage page has.
 */
export function proseDump(anchors: readonly string[], grammarDir = GRAMMAR_DIR, pattern?: RegExp): { lines: string[]; missing: string[] } {
  const missing: string[] = [];
  const found: { anchor: string; section: PageSection; text: string }[] = [];
  for (const anchor of new Set(anchors)) {
    const [page = "", id = ""] = anchor.split("#");
    // The band folders only: a cheat sheet may share a stage page's file name.
    const file = BANDS.map((band) => join(grammarDir, band, page)).find((path) => page.endsWith(".md") && existsSync(path));
    const markdown = file === undefined ? "" : readFileSync(file, "utf8");
    const section = pageSections(page, markdown).anchors.get(id);
    if (section) {
      const own = markdown.slice(section.offset, section.end);
      found.push({ anchor, section, text: pattern ? matchingSentences(own, pattern) : sectionProse(own) });
    } else missing.push(anchor);
  }
  const shown = found.filter((f, i) => !found.some((o, j) => o.section.page === f.section.page && withinSection(o.section, f.section) && (o.section.offset !== f.section.offset || j < i)));
  return { lines: shown.flatMap((f, i) => [...(i > 0 ? [""] : []), `== ${f.anchor}`, f.text]), missing };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
