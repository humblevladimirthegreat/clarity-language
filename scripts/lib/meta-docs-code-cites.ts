/**
 * The `code-cites` rule of `npm run lint:meta-docs`: a cite of a meta page in code under `src/` or `scripts/` names a
 * page that exists and an id or heading it has. Two more rules read the same sources: `cite-number`, a cite that points
 * into its section by a number (`step 3`), and `cite-backlog`, a comment that names a plan or a story.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";

import ts from "typescript";

import { githubSlug, pageIds } from "../lint-anchors.ts";
import { grammarHeadings } from "../../src/lint/grammar-anchors.ts";
import { checkoutFiles } from "./git-files.ts";
import { gitRaw, type GitRun } from "./git-run.ts";
import { loadRunnerPages } from "./meta-docs-pages.ts";
import type { MetaFinding, MetaPage } from "./meta-docs-types.ts";

/** What a cite resolves against. */
/** A git scene file, of this project or of the runner. */
const SCENES = /^(?:scripts|runner\/src)\/lib\/git-scenes\//;

export interface CodeCiteTargets {
  /** Every page under `docs/meta/`, `docs/meta/procedures/` and `.runner/node_modules/story-runner/docs/`, the record files included. */
  pages: readonly MetaPage[];
  /** Pages elsewhere whose file name a meta page has too (`lexicon.md`): a bare cite's id may be theirs. */
  namesakes: readonly MetaPage[];
  /** The file names that only a plan or a story has (no other tracked `.md` shares one): a bare one in a comment cites it. */
  backlogNames?: ReadonlySet<string>;
}

/** A dead cite with why the rule passes it, if it does: `skip` names a skip rule, `allowed` an allowlist reason. */
export interface DeadCite extends MetaFinding {
  skip?: string;
  allowed?: string;
}

/** A dead cite that is no dead reference, with its reason; `file` when the span is dead elsewhere. */
export const CODE_CITES_ALLOW: readonly { span: string; why: string; file?: string }[] = [
  {
    span: "docs/meta/grammar-map.md",
    why: "the file `npm run grammar-map -- --write` makes; nobody commits it",
  },
];

const RULE = "code-cites";
const META = /(?:^|\/)(docs\/meta\/(?:procedures\/)?|\.runner\/node_modules\/story-runner\/docs\/)$/;
const META_DIR = /^(?:docs\/meta\/(?:procedures\/)?|\.runner\/node_modules\/story-runner\/docs\/)$/;
// A link a script writes into a page one or more folders under `docs/` (`../meta/procedures/`).
const DOCS_RELATIVE = /^(?:\.\.\/)+(meta\/(?:procedures\/)?)$/;

/**
 * The meta folder a cite's path prefix names, as a one-element match like `META`'s: a path ending in `docs/meta/` or `.runner/node_modules/story-runner/docs/`, a
 * relative prefix that resolves there from the citing file's folder, or a `../meta/` link written for a page under `docs/`.
 */
function metaPrefix(prefix: string, sourceFile: string): [string, string] | null {
  if (/^\.{1,2}\//.test(prefix)) {
    const resolved = `${posix.normalize(posix.join(posix.dirname(sourceFile), prefix))}/`.replace(/\/+$/, "/");
    if (META_DIR.test(resolved)) return [prefix, resolved];
    const docs = DOCS_RELATIVE.exec(prefix);
    if (docs) return [prefix, `docs/${docs[1]}`];
  }
  const m = META.exec(prefix);
  return m ? [m[0], m[1]!] : null;
}
/** A `.md` name with the path before it, and after it a `#id` or the `§` of a heading cite. */
const CITE = /(?<![\w.@/-])((?:\.{0,2}\/)?(?:[\w.@-]+\/)*)([\w-]+(?:\.[\w-]+)*\.md)(?!\w)(?:#([\p{L}\p{N}_-]+)|\s+§\s*)?/gu;
/** Where the heading text of a `§` cite ends when no heading matches the line as it stands. */
const citeCache = new WeakMap<MetaPage, RegExpExecArray[]>();

/** Every `CITE` match in a source, scanned once per source and shared by the rules that read them; read them only. */
function citeMatches(source: MetaPage): RegExpExecArray[] {
  let matches = citeCache.get(source);
  if (!matches) {
    matches = source.text.includes(".md") ? [...source.text.matchAll(CITE)] : [];
    citeCache.set(source, matches);
  }
  return matches;
}

const TERM_END = /[)\],;:"']|\.(?:\s|$)|\s+(?:and|or)\s*$|\s*\*\/|\s+-{2,}/;
const TEST_CALLS = new Set(["test", "it", "describe"]);

const baseName = (file: string) => file.slice(file.lastIndexOf("/") + 1);
/** Heading or cite text as compared: no backticks or emphasis marks, one case, single spaces. */
const plain = (text: string) => text.replace(/[`*]/g, "").replace(/\s+/g, " ").trim().toLowerCase();

/** The ids and headings of each target page, read once. */
function targetIndex(targets: CodeCiteTargets) {
  const byFile = new Map(targets.pages.map((p) => [p.file, p]));
  const byName = new Map<string, MetaPage[]>();
  for (const page of targets.pages) byName.set(baseName(page.file), [...(byName.get(baseName(page.file)) ?? []), page]);
  const namesakes = new Map<string, MetaPage[]>();
  for (const page of targets.namesakes) namesakes.set(baseName(page.file), [...(namesakes.get(baseName(page.file)) ?? []), page]);
  const ids = new Map<MetaPage, Set<string>>();
  const idsOf = (page: MetaPage, github: boolean) => {
    if (!ids.has(page)) ids.set(page, pageIds(page.text, github));
    return ids.get(page)!;
  };
  const headings = new Map<MetaPage, string[]>();
  const headingsOf = (page: MetaPage) => {
    if (!headings.has(page)) headings.set(page, grammarHeadings(page.text).map((h) => plain(h.title)));
    return headings.get(page)!;
  };
  /** A page has `id`: a heading or anchor id, or the `D-<n>` of a table row (`render-reserved.ts` keys on those). */
  const hasId = (page: MetaPage, id: string, github = true) =>
    idsOf(page, github).has(id) || (/^D-\d+$/.test(id) && page.text.includes(`\n| ${id} |`));
  return { byFile, byName, namesakes, hasId, headingsOf };
}

/** Whether `rest`, the line after a `§`, opens with a heading of `page`, or its first phrase opens one. */
function headingCited(rest: string, headings: readonly string[]): boolean {
  const line = plain(rest);
  const term = plain(rest.split(TERM_END)[0]!);
  return headings.some(
    (h) => (line.startsWith(h) && !/^\w/.test(line.slice(h.length))) || (term !== "" && h.startsWith(term)),
  );
}

/** The comments of a source file, and, with `titles`, the title string of each `test(`, `it(` and `describe(` call. */
function sourceRanges(text: string, fileName: string, titles: boolean, parsed?: ts.SourceFile): [number, number][] {
  const out = new Map<number, number>();
  if (fileName.endsWith(".vue")) {
    // No TypeScript parse of a single-file component: its comments by shape, in the script and the template.
    for (const m of text.matchAll(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?<![:"'`\w])\/\/[^\n]*/g)) out.set(m.index, m.index + m[0].length);
    return [...out].sort((a, b) => a[0] - b[0]);
  }
  const file = parsed ?? parseSource(text, fileName);
  const visit = (node: ts.Node) => {
    const at = node.getFullStart();
    // Every comment is trivia before some token: leading after a line break, trailing on the token's own line.
    for (const r of ts.getLeadingCommentRanges(text, at) ?? []) out.set(r.pos, r.end);
    for (const r of ts.getTrailingCommentRanges(text, at) ?? []) out.set(r.pos, r.end);
    if (titles && ts.isCallExpression(node) && node.arguments[0]) {
      const callee = ts.isPropertyAccessExpression(node.expression) ? node.expression.expression : node.expression;
      const title = node.arguments[0];
      const isString = ts.isStringLiteralLike(title) || ts.isTemplateExpression(title);
      if (ts.isIdentifier(callee) && TEST_CALLS.has(callee.text) && isString) out.set(title.getStart(file), title.getEnd());
    }
    for (const child of node.getChildren(file)) visit(child);
  };
  visit(file);
  return [...out].sort((a, b) => a[0] - b[0]);
}

/**
 * The parts of a test file the rule reads: its comments, and the title string of each `test(`, `it(`
 * and `describe(` call. Fixture strings there cite pages that do not exist on purpose.
 */
export function testFileRanges(text: string, fileName = "x.test.ts"): [number, number][] {
  return sourceRanges(text, fileName, true);
}

/** The comments of a source file. */
export function commentRanges(text: string, fileName = "x.ts"): [number, number][] {
  return sourceRanges(text, fileName, false);
}

const parseSource = (text: string, fileName: string) => ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
const parseCache = new WeakMap<MetaPage, { file?: ts.SourceFile; ranges: Map<boolean, [number, number][]> }>();

/**
 * A source's `testFileRanges` (with `titles`) or `commentRanges`, from one parse per source shared by the rules that
 * read them, as `citeMatches` shares its scan; read them only.
 */
export function rangesOf(source: MetaPage, titles: boolean): [number, number][] {
  let entry = parseCache.get(source);
  if (!entry) parseCache.set(source, (entry = { ranges: new Map() }));
  let ranges = entry.ranges.get(titles);
  if (!ranges) {
    if (!source.file.endsWith(".vue")) entry.file ??= parseSource(source.text, source.file);
    ranges = sourceRanges(source.text, source.file, titles, entry.file);
    entry.ranges.set(titles, ranges);
  }
  return ranges;
}

/** Every dead cite in `sources`, each marked with the skip rule or allowlist entry that passes it, and the count of cites resolved. */
export function scanCodeCites(sources: readonly MetaPage[], targets: CodeCiteTargets): { checked: number; dead: DeadCite[] } {
  const index = targetIndex(targets);
  const dead: DeadCite[] = [];
  let checked = 0;
  for (const source of sources) {
    const found: { at: number; cite: DeadCite }[] = [];
    const matches = citeMatches(source);
    matches.forEach((m, i) => {
      const [whole, prefix, name, id] = m as unknown as [string, string, string, string | undefined];
      const at = m.index!;
      const end = at + whole.length;
      const meta = metaPrefix(prefix, source.file);
      if (!meta && prefix !== "") return; // a page elsewhere, or a path built from parts
      const pages = meta ? [index.byFile.get(meta[1]! + name)].filter((p) => p !== undefined) : (index.byName.get(name) ?? []);
      if (!meta && pages.length === 0) return; // a name no meta page has
      const section = !id && whole.includes("§");
      if (!meta && !id && !section) return; // a bare name with nothing to resolve
      checked++;
      const say = (span: string, note: string, skip?: string) =>
        found.push({ at, cite: { file: source.file, line: 0, rule: RULE, span, note, ...(skip ? { skip } : {}) } });
      const path = meta ? meta[1]! + name : name;
      if (pages.length === 0) return void say(path + (id ? `#${id}` : ""), "no such page");
      if (id) {
        const others = meta ? [] : (index.namesakes.get(name) ?? []);
        if (pages.some((p) => index.hasId(p, id)) || others.some((p) => index.hasId(p, id, false))) return;
        const template = source.text.startsWith("${", end);
        return void say(`${path}#${id}${template ? "${" : ""}`, `no id #${id} on the page`, template ? "an id built by a template" : undefined);
      }
      if (!section) return;
      // The heading text runs to the next cite on the line, and each further `§` there cites the same page.
      const lineEnd = source.text.indexOf("\n", end);
      const next = matches[i + 1]?.index ?? Infinity;
      const rest = source.text.slice(end, Math.min(next, lineEnd < 0 ? source.text.length : lineEnd));
      const label = rest.indexOf("](");
      for (const part of (label < 0 ? rest : rest.slice(0, label)).split(/§\s*/)) {
        const term = part.split(TERM_END)[0]!.trim() || part.trim();
        // A heading with an id of its own is also cited by the words of that id (`§ Numeric prefixes`, `{#numeric-prefixes}`).
        const cited = (p: MetaPage) => headingCited(part, index.headingsOf(p)) || index.hasId(p, githubSlug(term));
        if (term === "" || pages.some(cited)) continue;
        say(`${path} § ${term}`, "no heading of the page starts so", label < 0 ? undefined : "the text of a link, whose target is checked");
      }
    });
    if (found.length === 0) continue;
    // A git scene holds a test's fixtures, so only its comments and titles are read, as in a test file.
    const fixtures = source.file.endsWith(".test.ts") || SCENES.test(source.file);
    const ranges = fixtures ? rangesOf(source, true) : undefined;
    for (const { at, cite } of found) {
      cite.line = source.text.slice(0, at).split("\n").length;
      if (!cite.skip && ranges && !ranges.some(([from, to]) => from <= at && at < to)) cite.skip = "a string of a test file or git scene";
      const allow = CODE_CITES_ALLOW.find((a) => a.span === cite.span && (a.file === undefined || a.file === cite.file));
      if (!cite.skip && allow) cite.allowed = allow.why;
      dead.push(cite);
    }
  }
  return { checked, dead };
}

/** The `code-cites` findings of a scan: the dead cites no skip rule and no `CODE_CITES_ALLOW` entry passes. */
export function codeCiteFindings(scan: { dead: readonly DeadCite[] }): MetaFinding[] {
  return scan.dead
    .filter((d) => !d.skip && !d.allowed)
    .map(({ file, line, rule, span, note }) => ({ file, line, rule, span, ...(note ? { note } : {}) }));
}

/** The `code-cites` findings of `sources`. */
export function codeCites(sources: readonly MetaPage[], targets: CodeCiteTargets): MetaFinding[] {
  return codeCiteFindings(scanCodeCites(sources, targets));
}

/** A cite in code of one meta page, live or dead: its line, its id (none for the page or a `§` heading) and the text around it. */
export interface CodeCite {
  file: string;
  line: number;
  id: string | undefined;
  context: string;
}

/**
 * Every cite in `sources` that resolves to the meta page `file`, as `code-cites` resolves it: a path under
 * `docs/meta/`, or the page's bare name, unless a site page of that name has the cited id and the meta page does
 * not, or two meta pages share the name. In a test file only the comments and the test names count.
 */
export function codeCitesOf(sources: readonly MetaPage[], targets: CodeCiteTargets, file: string): CodeCite[] {
  const index = targetIndex(targets);
  const page = index.byFile.get(file);
  const name = baseName(file);
  const shared = (index.byName.get(name) ?? []).length > 1;
  const out: CodeCite[] = [];
  for (const source of sources) {
    if (!source.text.includes(name)) continue;
    // A git scene holds a test's fixtures, so only its comments and titles are read, as in a test file.
    const fixtures = source.file.endsWith(".test.ts") || SCENES.test(source.file);
    const ranges = fixtures ? rangesOf(source, true) : undefined;
    for (const m of citeMatches(source)) {
      const [whole, prefix, cited, id] = m as unknown as [string, string, string, string | undefined];
      if (cited !== name) continue;
      const meta = metaPrefix(prefix, source.file);
      if (meta ? meta[1]! + cited !== file : prefix !== "" || shared) continue;
      const elsewhere = (index.namesakes.get(name) ?? []).some((p) => id !== undefined && index.hasId(p, id, false));
      if (!meta && elsewhere && !(page && id !== undefined && index.hasId(page, id))) continue;
      if (ranges && !ranges.some(([from, to]) => from <= m.index && m.index < to)) continue;
      const lineStart = source.text.lastIndexOf("\n", m.index) + 1;
      const lineEnd = source.text.indexOf("\n", m.index);
      const lineText = source.text.slice(lineStart, lineEnd < 0 ? undefined : lineEnd);
      const at = m.index - lineStart;
      const [from, to] = [Math.max(0, at - 30), Math.min(lineText.length, at + whole.length + 30)];
      const context = `${from > 0 ? "…" : ""}${lineText.slice(from, to).trim()}${to < lineText.length ? "…" : ""}`;
      out.push({ file: source.file, line: lineAt(source.text, m.index), id, context });
    }
  }
  return out;
}

/**
 * A point named by its number in a numbered list (`step 3`, `principle 3`), which a trim or a reorder moves. Not `row`:
 * a row number here is an id, a grammar row's `table.row` or a row `solver.md` labels (*Row 6.*), and stays put.
 */
const NUMBERED = /\b(?:step|principle|item|part|section)s?\s+\d+\b/i;
/** Where the sentence around a cite ends: a full stop before a space, the end of a block comment, or a blank comment line. */
const SENTENCE_END = /\.(?=\s|$)|\*\/|\n[ \t]*(?:\*|\/\/)?[ \t]*\n/g;
/** How far either side of a cite the rule looks for the sentence's end. */
const SENTENCE_REACH = 400;

/** The span of the sentence around `[at, end)` in `text`. */
function sentenceAround(text: string, at: number, end: number): [number, number] {
  const before = text.slice(Math.max(0, at - SENTENCE_REACH), at);
  let from = at - before.length;
  for (const m of before.matchAll(SENTENCE_END)) from = at - before.length + m.index + m[0].length;
  const after = text.slice(end, end + SENTENCE_REACH);
  const stop = after.search(SENTENCE_END);
  return [from, stop < 0 ? end + after.length : end + stop];
}

/** The 1-based line of offset `at`. */
const lineAt = (text: string, at: number) => text.slice(0, at).split("\n").length;

/** The text of the section of `page` that `id` opens, to the next heading of its level or higher; the whole page with no id. */
function sectionText(page: MetaPage, id: string | undefined): string {
  if (id === undefined) return page.text;
  const lines = page.text.split("\n");
  const heading = (line: string) => /^(#{1,6}) /.exec(line)?.[1]!.length;
  const start = lines.findIndex((line) => line.includes(`id="${id}"`) || (heading(line) !== undefined && githubSlug(line.replace(/^#+\s*/, "")) === id));
  if (start < 0) return "";
  const own = lines.slice(start).map(heading).find((level) => level !== undefined) ?? 1;
  const end = lines.findIndex((line, i) => i > start + 1 && (heading(line) ?? 7) <= own);
  return lines.slice(start, end < 0 ? undefined : end).join("\n");
}

/**
 * The `cite-number` findings: a cite of a meta page in code that shares its sentence with a numbered point (`step 3`,
 * `principle 3`, `item 2`, `part 1`, `section 3`) the cited section does not give as a label. A label (`**Step 3.**` at
 * the start of a list item) is an id and passes; the place of an item in a numbered list is not. The
 * fix names the section's id, or the constant or function that holds the point. In a test file, as for `code-cites`,
 * only the comments and the test names are read.
 */
export function citeNumber(sources: readonly MetaPage[], targets: CodeCiteTargets): MetaFinding[] {
  const index = targetIndex(targets);
  const out: MetaFinding[] = [];
  for (const source of sources) {
    const test = source.file.endsWith(".test.ts");
    // In a test file the parts the rule reads; elsewhere the comments, parsed only once a number is near a cite.
    const readRanges = () => rangesOf(source, test);
    for (const m of citeMatches(source)) {
      const at = m.index;
      const [, prefix, name, id] = m as unknown as [string, string, string, string | undefined];
      const meta = metaPrefix(prefix, source.file);
      if (!meta && prefix !== "") continue;
      const pages = (meta ? [index.byFile.get(meta[1]! + name)] : (index.byName.get(name) ?? [])).filter((p) => p !== undefined);
      const cited = id === undefined ? pages : pages.filter((p) => index.hasId(p, id));
      if (cited.length === 0) continue; // not a meta page, or a dead cite `code-cites` reports
      if (test && !readRanges().some(([from, to]) => from <= at && at < to)) continue;
      let [from, to] = sentenceAround(source.text, at, at + m[0].length);
      if (!NUMBERED.test(source.text.slice(from, to))) continue;
      // A sentence stays inside the comment or title that holds the cite.
      const holder = readRanges().find(([start, end]) => start <= at && at < end);
      if (holder) [from, to] = [Math.max(from, holder[0]), Math.min(to, holder[1])];
      const number = NUMBERED.exec(source.text.slice(from, to));
      if (!number) continue;
      const [word, n] = [number[0].split(/\s+/)[0]!.replace(/s$/i, ""), number[0].split(/\s+/)[1]!];
      // A label opens a line, a list item or a table row: `**Step 3.**`, `| Part 1 |`.
      const label = new RegExp(`(?:^|\\n)[ \\t]*(?:[-*+][ \\t]+|\\|[ \\t]*)?[*_]*${word}[ \\t]+${n}\\b`, "i");
      if (cited.some((p) => label.test(sectionText(p, id)))) continue;
      const span = `${m[0].trim()} … ${number[0]}`;
      out.push({ file: source.file, line: lineAt(source.text, at), rule: "cite-number", span, note: "name the section's id, or the constant or function" });
    }
  }
  return out;
}

/** A path into a folder of plans or stories: a folder under `docs/backlog/`, or `docs/plans/`. */
const BACKLOG_PATH = /(?:^|\/)docs\/(?:backlog\/[\w.-]+\/|plans\/)/;

/**
 * The `cite-backlog` findings: a comment in code that names a plan or a story file, by a path into its folders or by
 * a file name only such a file has. Strings are not read, so code that handles those files as data is left alone.
 */
export function citeBacklog(sources: readonly MetaPage[], backlogNames: ReadonlySet<string>): MetaFinding[] {
  const out: MetaFinding[] = [];
  for (const source of sources) {
    const hits = citeMatches(source).filter((m) => BACKLOG_PATH.test(m[1]!) || (m[1] === "" && backlogNames.has(m[2]!)));
    if (hits.length === 0) continue;
    const comments = rangesOf(source, false);
    for (const m of hits) {
      if (!comments.some(([from, to]) => from <= m.index && m.index < to)) continue;
      const span = m[0].trim();
      out.push({ file: source.file, line: lineAt(source.text, m.index), rule: "cite-backlog", span, note: "cite the meta page's section that holds the rule now" });
    }
  }
  return out;
}

/** The file names only a plan or a story has: those in a folder under `docs/backlog/` or in `docs/plans/`, less every other tracked `.md` name. */
export function backlogNamesOf(tracked: readonly string[]): Set<string> {
  const base = (f: string) => f.slice(f.lastIndexOf("/") + 1);
  const inBacklog = (f: string) => /^docs\/(?:backlog\/[^/]+\/|plans\/)/.test(f);
  const md = tracked.filter((f) => f.endsWith(".md"));
  const names = new Set(md.filter(inBacklog).map(base));
  for (const f of md) if (!inBacklog(f)) names.delete(base(f));
  return names;
}

/** The rule's inputs from the files of the checkout at `root`, tracked or untracked but not ignored. */
export function loadCodeCites(root: string, run: GitRun = gitRaw): { sources: MetaPage[]; targets: CodeCiteTargets } {
  // Untracked files are listed too, so a scoped verify checks a new file before its first commit; a tracked file the
  // working tree has deleted is dropped.
  const onDisk = (...paths: string[]): string[] => checkoutFiles(root, run, ...paths).filter((file) => existsSync(join(root, file)));
  const tracked = onDisk("src", "scripts", "docs");
  const allMd = onDisk("*.md");
  const page = (file: string): MetaPage => ({ file, text: readFileSync(join(root, file), "utf8") });
  const pages = tracked.filter((f) => /^docs\/meta\/(?:procedures\/)?[^/]+\.md$/.test(f)).map(page).concat(loadRunnerPages(root));
  const names = new Set(pages.map((p) => baseName(p.file)));
  // The doc pages that are neither meta pages nor backlog or plan files are the site's pages.
  const sitePage = (f: string) => f.startsWith("docs/") && f.endsWith(".md") && !/^docs\/(?:meta|backlog|plans)\//.test(f);
  const namesakes = tracked.filter((f) => sitePage(f) && names.has(baseName(f))).map(page);
  const sources = tracked.filter((f) => /^(?:src|scripts)\/.*\.(?:ts|mts|mjs|js|vue)$/.test(f)).map(page);
  return { sources, targets: { pages, namesakes, backlogNames: backlogNamesOf(allMd) } };
}
