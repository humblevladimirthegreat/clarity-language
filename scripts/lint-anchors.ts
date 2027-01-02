/**
 * Fails on a Markdown link `](page#id)` whose target page publishes no such id, and on a relative
 * `.md` link whose target page does not exist.
 *
 * Scans docs/ (docs/plans/ and the done stories in docs/backlog/done/ left out), AGENTS.md,
 * TODO.md and README.md, outside fenced code and inline code spans. Grammar links resolve the way the site
 * does (`resolveLinkPage`); other `.md` targets resolve by path. A page's ids are its headings plus
 * `<a id>` tags (grammar-anchors.ts); a retired grammar id with a hash row (a `movedFrom` entry on its landing page) passes.
 * Pages outside docs/grammar render on GitHub, so their headings' GitHub slugs count too.
 *
 * Also fails a cite in backticks of a backlog section (`` `name.md#id` ``, the form one epic or story names another by)
 * in an epic or a story that is not done, when no backlog file of that name has the id.
 *
 * Also fails a relative link from a grammar page into a band folder (`beginner/`, `intermediate/`,
 * `advanced/`) other than a bare same-folder name: the site publishes band pages flat, so only the
 * site path (`/social-ties#genitive`) or a same-folder name reaches them.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { defineCli } from "../src/define-cli.mjs";
import type { HashRedirect } from "../docs/grammar/.vitepress/lib/hash-redirect.ts";
import { anchorTags, grammarHeadings } from "../src/lint/grammar-anchors.ts";
import { loadHashRows } from "../src/lint/moved-from.ts";
import { blankEditorData } from "../src/lint/page-front-matter.ts";
import { GRAMMAR_DIR, REPO_ROOT } from "../src/repo-paths.ts";
import { pageKeyFile, pageKeyOf, resolveLinkPage } from "./lib/link-rewrite.ts";
import { listMarkdown } from "../src/markdown-files.ts";
import { BACKLOG_ROOT, DONE_STORIES_DIR, epicFile, epicRel, PLANS_ROOT, STORIES_DIR } from "../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";

const cli = defineCli({
  summary:
    "Fails on a Markdown link whose target page does not exist or publishes no such id, and on a relative link\n" +
    "from a grammar page into a band folder, or a cite in backticks of a backlog section that is not there; it reads docs/ (plans and done stories left out), AGENTS.md, TODO.md and README.md.",
  exits: { 0: "every link resolves", 1: "a dead page link, a band-folder path or a dead anchor; each is listed on stderr" },
});

const ROOT_FILES = ["AGENTS.md", "TODO.md", "README.md"];
const SKIP_DIRS = new Set(["node_modules", "proposals", "public", "dist", "cache", ".vitepress"]);
/** Repo-relative folders read as no link source: plans move between folders, done stories are a frozen record. */
const SKIP_PATHS = [PLANS_ROOT, `${DONE_STORIES_DIR}/`];
const EXTERNAL = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

export type AnchorLink = { line: number; href: string; id: string };
export type DeadAnchor = { file: string; line: number; target: string; id: string };
export type DeadPageLink = { file: string; line: number; href: string; target: string };
export type BandPathLink = { file: string; line: number; href: string; sitePath: string };

const BAND_DIRS = ["beginner", "intermediate", "advanced"];

/**
 * Markdown with fenced code and inline code spans blanked out, offsets and newlines kept. A code span
 * ends with its paragraph, as in CommonMark: it never crosses a blank line, so an unpaired backtick
 * hides nothing past its paragraph.
 */
export function blankCode(markdown: string): string {
  const blank = (m: string) => m.replace(/[^\n]/g, " ");
  const lines = markdown.split("\n");
  let fence: string | undefined;
  const out = lines.map((text) => {
    const open = /^\s*(`{3,}|~{3,})/.exec(text);
    if (fence) {
      if (open && open[1]!.startsWith(fence)) fence = undefined;
      return blank(text);
    }
    if (open) {
      fence = open[1]!;
      return blank(text);
    }
    return text;
  });
  return out.join("\n").replace(/(`+)(?!`)(?:[^\n]|\n(?![ \t]*(?:\n|$)))*?(?<!`)\1(?!`)/g, blank);
}

/** Links with a `#` fragment, outside code. `href` is the part before `#` (empty for `#id`). */
export function anchorLinks(markdown: string): AnchorLink[] {
  const text = blankCode(markdown);
  const out: AnchorLink[] = [];
  for (const m of text.matchAll(/\]\(<?([^)\s#>]*)#([^)\s>]+)>?(?:\s+"[^"]*")?\)/g)) {
    const line = text.slice(0, m.index).split("\n").length;
    out.push({ line, href: m[1]!, id: decodeURIComponent(m[2]!) });
  }
  return out;
}

/**
 * Relative links in the grammar page `file` that reach a page in a band folder through a folder path
 * (`../beginner/social-ties.md`, `beginner/x.md`). A bare name (`clause.md`) and a site path
 * (`/clause`) pass, as does a relative path to a page outside the bands (`../introduction.md`).
 */
export function bandPathLinks(file: string, markdown: string): BandPathLink[] {
  if (!isGrammar(file)) return [];
  const text = blankCode(markdown);
  const out: BandPathLink[] = [];
  for (const m of text.matchAll(/\]\(<?([^)\s#>]*)(#[^)\s>]+)?>?(?:\s+"[^"]*")?\)/g)) {
    const href = m[1]!;
    const path = href.split("?")[0]!.replace(/^(?:\.\/)+/, "");
    if (!path || path.startsWith("/") || EXTERNAL.test(path) || !path.includes("/")) continue;
    const rel = relative(GRAMMAR_DIR, resolve(dirname(file), path)).split(sep);
    if (rel.length < 2 || !BAND_DIRS.includes(rel[0]!)) continue;
    const stem = rel.at(-1)!.replace(/\.(?:md|html)$/, "");
    const line = text.slice(0, m.index).split("\n").length;
    out.push({ file, line, href: `${href}${m[2] ?? ""}`, sitePath: `/${stem}${m[2] ?? ""}` });
  }
  return out;
}

/** GitHub's heading slug (github-slugger): lowercase, punctuation dropped, each space a hyphen. */
export function githubSlug(title: string): string {
  return title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "").replace(/ /g, "-");
}

/**
 * Ids a page publishes: heading ids and `<a id>` tags. A page outside docs/grammar renders on
 * GitHub, so it also publishes each heading's GitHub slug (a repeat gets `-1`, `-2`, …); its
 * `{#custom}` ids stay accepted, since the docs use them as stable link targets.
 */
export function pageIds(markdown: string, github = false): Set<string> {
  const ids = new Set(anchorTags(markdown).map((a) => a.id));
  const seen = new Map<string, number>();
  for (const h of grammarHeadings(markdown)) {
    ids.add(h.id);
    if (!github) continue;
    const slug = githubSlug(h.title);
    const n = seen.get(slug) ?? 0;
    seen.set(slug, n + 1);
    ids.add(n ? `${slug}-${n}` : slug);
  }
  return ids;
}

/** The absolute file a link in `file` points at, or `undefined` for an external or non-page target. */
export function linkTargetFile(file: string, href: string): string | undefined {
  if (EXTERNAL.test(href)) return;
  if (href === "") return file;
  const path = href.split("?")[0]!;
  if (path.startsWith("/")) {
    if (!isGrammar(file) || (/\.\w+$/.test(path) && !/\.(?:md|html)$/.test(path))) return;
    const key = resolveLinkPage(file, path);
    return key ? pageKeyFile(key) : undefined;
  }
  const abs = resolve(dirname(file), path);
  if (isGrammar(abs)) {
    if (/\.\w+$/.test(path) && !/\.(?:md|html)$/.test(path)) return;
    const key = isGrammar(file) ? resolveLinkPage(file, path) : pageKeyOf(abs.replace(/(?:\.md|\.html)?$/, ".md"));
    return key ? pageKeyFile(key) : undefined;
  }
  return abs.endsWith(".md") ? abs : undefined;
}

function isGrammar(file: string): boolean {
  return file.startsWith(`${GRAMMAR_DIR}${sep}`);
}

let hashRows: readonly HashRedirect[] | undefined;

/** Whether a hash row (a page's `movedFrom` entry) covers `id` on the grammar page `file`. */
function redirected(file: string, id: string): boolean {
  if (!isGrammar(file)) return false;
  const key = pageKeyOf(file);
  hashRows ??= loadHashRows();
  return hashRows.some((row) => row.page === key && row.hash === id);
}

/** Dead anchors in the given files; `read` loads a file once (cached). */
export function deadAnchors(files: readonly string[], read: (file: string) => string | undefined): DeadAnchor[] {
  const ids = new Map<string, Set<string> | undefined>();
  const idsOf = (file: string) => {
    if (!ids.has(file)) {
      const text = read(file);
      ids.set(file, text === undefined ? undefined : pageIds(text, !isGrammar(file)));
    }
    return ids.get(file);
  };
  const out: DeadAnchor[] = [];
  for (const file of files) {
    const text = read(file);
    if (text === undefined) continue;
    for (const link of anchorLinks(text)) {
      const target = linkTargetFile(file, link.href);
      if (!target) continue;
      const published = idsOf(target);
      // fallback: a target page that does not exist is deadPageLinks' finding, reported once there
      if (!published || published.has(link.id) || redirected(target, link.id)) continue;
      out.push({ file, line: link.line, target, id: link.id });
    }
  }
  return out;
}

/**
 * Page links in the given files whose target page does not exist (`read` returns `undefined`): every link
 * `linkTargetFile` reads as a page, site-absolute and extensionless grammar links included. A grammar link
 * resolves the way the site does (`resolveLinkPage`, or its plain path), so one the site reaches is not dead.
 */
export function deadPageLinks(files: readonly string[], read: (file: string) => string | undefined): DeadPageLink[] {
  const out: DeadPageLink[] = [];
  for (const file of files) {
    const markdown = read(file);
    if (markdown === undefined) continue;
    const text = blankCode(markdown);
    for (const m of text.matchAll(/\]\(<?([^)\s#>]*)(?:#[^)\s>]*)?>?(?:\s+"[^"]*")?\)/g)) {
      const href = m[1]!;
      if (href === "") continue;
      const target = linkTargetFile(file, href);
      // The site also reaches a grammar page by its plain path (a cheat sheet's bare same-folder name).
      if (!target || read(target) !== undefined || read(resolve(dirname(file), href.split("?")[0]!)) !== undefined) continue;
      out.push({ file, line: text.slice(0, m.index).split("\n").length, href, target });
    }
  }
  return out;
}

/**
 * The cites `` `name.md#id` `` in the epics and stories not done among `files` whose name only backlog files of `backlog`
 * have and whose id none of them publishes. A cite quoted inside a longer code span is an example, and a name no backlog
 * file has is another page's, or a deleted epic's.
 */
export function deadBacklogCites(files: readonly string[], backlog: readonly string[], read: (file: string) => string | undefined): DeadAnchor[] {
  const out: DeadAnchor[] = [];
  for (const file of files) {
    const rel = relative(REPO_ROOT, file);
    if (epicRel(epicFile(basename(file))) !== rel && dirname(rel) !== STORIES_DIR) continue;
    const text = (read(file) ?? "").replace(/(?<!`)(`{2,})(?!`)[\s\S]*?(?<!`)\1(?!`)/g, (m) => m.replace(/[^\n]/g, " "));
    for (const m of text.matchAll(/`([\w.-]+\.md)#([\w-]+)`/g)) {
      const named = backlog.filter((target) => basename(target) === m[1]);
      if (!named.length || named.some((target) => pageIds(read(target) ?? "", true).has(m[2]!))) continue;
      out.push({ file, line: text.slice(0, m.index).split("\n").length, target: named[0]!, id: m[2]! });
    }
  }
  return out;
}

/** Whether `lint:anchors` reads the folder at repo-relative `rel` as a link source: not docs/plans/ or docs/backlog/done/. */
export function isLinkSourceDir(rel: string): boolean {
  const path = `${rel.replace(/\\/g, "/").replace(/\/$/, "")}/`;
  return !SKIP_PATHS.some((root) => path.startsWith(root));
}

function markdownFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      const skip = SKIP_DIRS.has(name) || name.startsWith(".") || !isLinkSourceDir(relative(REPO_ROOT, full));
      if (!skip) markdownFiles(full, out);
    } else if (name.endsWith(".md")) out.push(full);
  }
  return out;
}

function main(): void {
  const files = [
    ...ROOT_FILES.map((name) => join(REPO_ROOT, name)).filter((file) => existsSync(file)),
    ...markdownFiles(join(REPO_ROOT, "docs")),
  ];
  const cache = new Map<string, string | undefined>();
  const read = (file: string) => {
    if (!cache.has(file)) cache.set(file, existsSync(file) ? blankEditorData(readFileSync(file, "utf8")) : undefined);
    return cache.get(file);
  };
  const backlog = listMarkdown(join(REPO_ROOT, BACKLOG_ROOT));
  const dead = [...deadAnchors(files, read), ...deadBacklogCites(files, backlog, read)];
  const banded = files.flatMap((file) => bandPathLinks(file, read(file) ?? ""));
  const missing = deadPageLinks(files, read);
  if (!dead.length && !banded.length && !missing.length) {
    console.log(`OK: every page link and anchored link in ${files.length} files resolves.`);
    return;
  }
  process.exitCode = 1;
  if (missing.length) {
    console.error(`Dead page links (${missing.length}):`);
    for (const p of missing) console.error(`  ${relative(REPO_ROOT, p.file)}:${p.line} → ${p.href}`);
    console.error(
      "Fix: retarget each link to the page's new path (`git log --follow --name-status -- OLD` names it), or name a removed page in backticks instead of linking it.",
    );
  }
  if (banded.length) {
    console.error(`Band-folder paths (${banded.length}):`);
    for (const b of banded) console.error(`  ${relative(REPO_ROOT, b.file)}:${b.line} → ${b.href}: write ${b.sitePath}`);
    console.error(
      "Fix: link a page in a band folder by its site path (`/social-ties#genitive`); the site publishes band pages flat, so a folder path is dead there. A bare same-folder name also works.",
    );
  }
  if (!dead.length) return;
  console.error(`Dead anchors (${dead.length}):`);
  for (const d of dead) console.error(`  ${relative(REPO_ROOT, d.file)}:${d.line} → ${relative(REPO_ROOT, d.target)}#${d.id}`);
  console.error(
    "Fix: point each link at the id that now holds its content (`npm run page-refs -- PAGE` helps find it), or add a movedFrom entry on the landing page when a grammar id moved (npm run move-heading -- --record-only).",
  );
  process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  cli.parse(process.argv.slice(2));
  main();
}
