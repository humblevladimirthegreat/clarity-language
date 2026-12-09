/** The `code-cites` rule of `npm run lint:meta-docs`: a cite of a meta page in code under `src/` or `scripts/` names a page that exists and an id or heading it has. */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";

import { githubSlug, pageIds } from "../lint-anchors.ts";
import { grammarHeadings } from "../../src/lint/grammar-anchors.ts";

interface MetaPage {
  file: string;
  text: string;
}
interface MetaFinding {
  file: string;
  line: number;
  rule: string;
  span: string;
  note?: string;
}

/** What a cite resolves against. */
export interface CodeCiteTargets {
  /** Every page under `docs/meta/` and `docs/meta/procedures/`, the record files included. */
  pages: readonly MetaPage[];
  /** Pages elsewhere whose file name a meta page has too (`lexicon.md`): a bare cite's id may be theirs. */
  namesakes: readonly MetaPage[];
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
const META = /(?:^|\/)(docs\/meta\/(?:procedures\/)?)$/;
/** A `.md` name with the path before it, and after it a `#id` or the `§` of a heading cite. */
const CITE = /(?<![\w.@/-])((?:\.{0,2}\/)?(?:[\w.@-]+\/)*)([\w-]+(?:\.[\w-]+)*\.md)(?!\w)(?:#([\p{L}\p{N}_-]+)|\s+§\s*)?/gu;
/** Where the heading text of a `§` cite ends when no heading matches the line as it stands. */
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

/**
 * The parts of a test file the rule reads: its comments, and the title string of each `test(`, `it(`
 * and `describe(` call. Fixture strings there cite pages that do not exist on purpose.
 */
export function testFileRanges(text: string, fileName = "x.test.ts"): [number, number][] {
  const file = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
  const out = new Map<number, number>();
  const visit = (node: ts.Node) => {
    const at = node.getFullStart();
    // Every comment is trivia before some token: leading after a line break, trailing on the token's own line.
    for (const r of ts.getLeadingCommentRanges(text, at) ?? []) out.set(r.pos, r.end);
    for (const r of ts.getTrailingCommentRanges(text, at) ?? []) out.set(r.pos, r.end);
    if (ts.isCallExpression(node) && node.arguments[0]) {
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

/** Every dead cite in `sources`, each marked with the skip rule or allowlist entry that passes it, and the count of cites resolved. */
export function scanCodeCites(sources: readonly MetaPage[], targets: CodeCiteTargets): { checked: number; dead: DeadCite[] } {
  const index = targetIndex(targets);
  const dead: DeadCite[] = [];
  let checked = 0;
  for (const source of sources) {
    const found: { at: number; cite: DeadCite }[] = [];
    const matches = [...source.text.matchAll(CITE)];
    matches.forEach((m, i) => {
      const [whole, prefix, name, id] = m as unknown as [string, string, string, string | undefined];
      const at = m.index!;
      const end = at + whole.length;
      const meta = META.exec(prefix);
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
    const ranges = source.file.endsWith(".test.ts") ? testFileRanges(source.text, source.file) : undefined;
    for (const { at, cite } of found) {
      cite.line = source.text.slice(0, at).split("\n").length;
      if (!cite.skip && ranges && !ranges.some(([from, to]) => from <= at && at < to)) cite.skip = "a string of a test file";
      const allow = CODE_CITES_ALLOW.find((a) => a.span === cite.span && (a.file === undefined || a.file === cite.file));
      if (!cite.skip && allow) cite.allowed = allow.why;
      dead.push(cite);
    }
  }
  return { checked, dead };
}

/** The `code-cites` findings: the dead cites no skip rule and no `CODE_CITES_ALLOW` entry passes. */
export function codeCites(sources: readonly MetaPage[], targets: CodeCiteTargets): MetaFinding[] {
  return scanCodeCites(sources, targets)
    .dead.filter((d) => !d.skip && !d.allowed)
    .map(({ file, line, rule, span, note }) => ({ file, line, rule, span, ...(note ? { note } : {}) }));
}

/** The rule's inputs from the tracked files of the checkout at `root`. */
export function loadCodeCites(root: string): { sources: MetaPage[]; targets: CodeCiteTargets } {
  const tracked = execFileSync("git", ["ls-files", "src", "scripts", "docs"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 })
    .split("\n")
    .filter(Boolean);
  const page = (file: string): MetaPage => ({ file, text: readFileSync(join(root, file), "utf8") });
  const pages = tracked.filter((f) => /^docs\/meta\/(?:procedures\/)?[^/]+\.md$/.test(f)).map(page);
  const names = new Set(pages.map((p) => baseName(p.file)));
  // The doc pages that are neither meta pages nor backlog or plan files are the site's pages.
  const sitePage = (f: string) => f.startsWith("docs/") && f.endsWith(".md") && !/^docs\/(?:meta|backlog|plans)\//.test(f);
  const namesakes = tracked.filter((f) => sitePage(f) && names.has(baseName(f))).map(page);
  const sources = tracked.filter((f) => /^(?:src|scripts)\/.*\.(?:ts|mts|mjs|js|vue)$/.test(f)).map(page);
  return { sources, targets: { pages, namesakes } };
}
