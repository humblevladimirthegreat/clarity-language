/**
 * Redirects as page front matter (docs/meta/grammar-docs.md#page-skeleton): each grammar page's `movedFrom` lists the
 * retired pages and fragments that land on it. From those entries come the theme's hash rows (a retired fragment →
 * a page and fragment) and the published page moves (a retired page → its stub and Amplify rule). The tools that
 * move headings write the hash rows back through `writeHashRows`.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { pageToRoutePath, routePathToPage, type HashRedirect } from "../../docs/grammar/.vitepress/lib/hash-redirect.js";
import { movedFromFrontMatter } from "../page-contracts.js";
import { GRAMMAR_DIR } from "../repo-paths.js";
import { BANDS } from "./bands.js";
import { editFrontMatter, readFrontMatter } from "./page-front-matter.js";

/** One `movedFrom` entry: `from` a retired VitePress route (`/coordination.html`, `/causation.html#intermediate`). */
export type MovedFrom = {
  from: string;
  /** For a retired fragment: the fragment it lands on, without `#`. None: the page top. */
  to?: string;
  /** Why the page moved, for a retired page. */
  note?: string;
};

/** A retired page's public move, as `scripts/lib/site-redirects.ts` publishes it (`/grammar/…html`). */
export type PageMove = { from: string; to: string; note?: string };

/** A grammar page: its path under `docs/grammar/` (`intermediate/try.md`), its page key (`try.md`), its text. */
export type GrammarPage = { file: string; key: string; markdown: string };

/** The site's public base, before each VitePress route. */
export const SITE_BASE = "/grammar";

const KEY = movedFromFrontMatter.id!;

/** Page key of a file under `docs/grammar/`: band folders drop out, as the site's rewrites drop them. */
export function pageKeyOfFile(file: string): string {
  const parts = file.split(/[\\/]/);
  return parts.length === 2 && (BANDS as readonly string[]).includes(parts[0]!) ? parts[1]! : parts.join("/");
}

/** The page's `movedFrom` entries; `[]` when it has none. */
export function movedFromOf(markdown: string): MovedFrom[] {
  const value = readFrontMatter(markdown)[KEY];
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new Error(`${KEY} must be a list`);
  return value.map((item: unknown) => {
    const e = (item ?? {}) as { from?: unknown; to?: unknown; note?: unknown };
    if (typeof e.from !== "string" || !e.from.startsWith("/")) throw new Error(`${KEY}: each entry needs a from route (/page.html)`);
    return {
      from: e.from,
      ...(e.to !== undefined && e.to !== null ? { to: String(e.to) } : {}),
      ...(typeof e.note === "string" ? { note: e.note } : {}),
    };
  });
}

/**
 * Where the page's `movedFrom` block sits (its key line through its last indented line), or undefined. A rename
 * leaves it as written: its routes and notes record names the site once had.
 */
export function movedFromSpan(markdown: string): { start: number; end: number } | undefined {
  if (!markdown.startsWith("---")) return undefined;
  let offset = 0;
  let start: number | undefined;
  for (const [i, line] of markdown.split("\n").entries()) {
    if (i > 0 && line.trimEnd() === "---") return start === undefined ? undefined : { start, end: offset };
    if (start !== undefined && /^\S/.test(line)) return { start, end: offset };
    if (start === undefined && line.startsWith(`${KEY}:`)) start = offset;
    offset += line.length + 1;
  }
  return undefined;
}

/** Every page under `docs/grammar/` (outside `.vitepress/` and other dot folders), sorted by file. */
export function loadGrammarPages(grammarDir: string = GRAMMAR_DIR): GrammarPage[] {
  const out: GrammarPage[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".md")) {
        const file = relative(grammarDir, full).split(sep).join("/");
        out.push({ file, key: pageKeyOfFile(file), markdown: readFileSync(full, "utf8") });
      }
    }
  };
  walk(grammarDir);
  return out.sort((a, b) => a.file.localeCompare(b.file));
}

/** Hash rows from the pages' retired fragments, in page order. */
export function hashRowsOf(pages: readonly GrammarPage[]): HashRedirect[] {
  return pages.flatMap((page) =>
    movedFromOf(page.markdown)
      .filter((e) => e.from.includes("#"))
      .map((e) => {
        const hash = e.from.slice(e.from.indexOf("#") + 1);
        return { page: routePathToPage(e.from), hash, to: page.key, ...(e.to ? { toHash: e.to } : {}) };
      }),
  );
}

/** Public page moves from the pages' retired pages, in page order. */
export function pageMovesOf(pages: readonly GrammarPage[]): PageMove[] {
  return pages.flatMap((page) =>
    movedFromOf(page.markdown)
      .filter((e) => !e.from.includes("#"))
      .map((e) => ({ from: SITE_BASE + e.from, to: SITE_BASE + pageToRoutePath(page.key), ...(e.note ? { note: e.note } : {}) })),
  );
}

/** Every hash row on the site. */
export function loadHashRows(grammarDir: string = GRAMMAR_DIR): HashRedirect[] {
  return hashRowsOf(loadGrammarPages(grammarDir));
}

/** Every public page move on the site. */
export function loadPageMoves(grammarDir: string = GRAMMAR_DIR): PageMove[] {
  return pageMovesOf(loadGrammarPages(grammarDir));
}

/** `markdown` with `entries` as its `movedFrom` (dropped when empty). */
export function setMovedFrom(markdown: string, entries: readonly MovedFrom[]): string {
  return editFrontMatter(markdown, (doc) => {
    if (entries.length === 0) doc.delete(KEY);
    else doc.set(KEY, doc.createNode(entries.map((e) => ({ from: e.from, ...(e.to ? { to: e.to } : {}), ...(e.note ? { note: e.note } : {}) }))));
  });
}

/**
 * The pages whose `movedFrom` changes when the site's hash rows become `rows`: each page keeps its retired-page
 * entries, then lists the rows that land on it, in `rows` order. Throws on a row whose target is no page.
 */
export function withHashRows(pages: readonly GrammarPage[], rows: readonly HashRedirect[]): GrammarPage[] {
  const byKey = new Map(pages.map((p) => [p.key, p]));
  for (const row of rows) if (!byKey.has(row.to)) throw new Error(`hash row ${row.page}#${row.hash}: no grammar page ${row.to}`);
  const changed: GrammarPage[] = [];
  for (const page of pages) {
    const old = movedFromOf(page.markdown);
    const next = [
      ...old.filter((e) => !e.from.includes("#")),
      ...rows.filter((r) => r.to === page.key).map((r) => ({ from: `${pageToRoutePath(r.page)}#${r.hash}`, ...(r.toHash ? { to: r.toHash } : {}) })),
    ];
    if (isDeepStrictEqual(old, next)) continue;
    changed.push({ ...page, markdown: setMovedFrom(page.markdown, next) });
  }
  return changed;
}

/** Write `rows` as the site's hash rows onto the pages they land on; returns the files written (under `docs/grammar/`). */
export function writeHashRows(rows: readonly HashRedirect[], grammarDir: string = GRAMMAR_DIR): string[] {
  const changed = withHashRows(loadGrammarPages(grammarDir), rows);
  for (const page of changed) writeFileSync(join(grammarDir, page.file), page.markdown);
  return changed.map((p) => p.file);
}
