/**
 * The grammar's examples as a corpus for the structural search (docs/meta/structural-search.md#corpus): every sentence
 * example span of every page under the grammar folder, read with the doc example reader, each with its page as the site
 * serves it and its section. Node only: the Inspect page's data loader runs it at build time, and the page reads the
 * spans through src/search/passage.ts.
 */
import { readFileSync } from "node:fs";
import { relative, sep } from "node:path";
import type { ClassifyTables } from "../parse/classify.js";
import { CORPUS_PARSER, collectPageSpans, type FindParser } from "../find/examples.js";
import { grammarHeadings } from "../lint/grammar-anchors.js";
import { listMarkdown } from "../markdown-files.js";
import type { ExampleSpan } from "./passage.js";

/** The band folders the site serves at its root (`rewrites` in docs/grammar/.vitepress/config.ts). */
const BANDS = /^(?:beginner|intermediate|advanced)\//;

/** A page's path under the grammar folder as the site serves it: `beginner/clause.md` → `clause.md`. */
export function sitePage(path: string): string {
  return path.split(sep).join("/").replace(BANDS, "");
}

/**
 * The sentence example spans of one page, in page order, each under the nearest heading before it. A span the parser
 * rejects is kept, so the search lists it under *Not read*; a struck-out span (`~~…~~`, a deliberately wrong example) is
 * left out, as are phrases and single words.
 */
export function pageExampleSpans(page: string, markdown: string, tables: ClassifyTables, parser: FindParser = CORPUS_PARSER): ExampleSpan[] {
  const headings = grammarHeadings(markdown);
  const { examples, unparsed } = collectPageSpans(markdown, tables, parser);
  const spans = [
    ...examples.filter((e) => e.cls === "sentence" && e.fixed === undefined),
    ...unparsed.filter((u) => u.cls === "sentence"),
  ].sort((a, b) => a.index - b.index);
  return spans.map(({ index, text }) => {
    const heading = headings.filter((h) => h.offset <= index).pop();
    return { page, anchor: heading?.id ?? "", section: heading?.title ?? "", text };
  });
}

/** Every sentence example span of the pages under `grammarDir` (docs/grammar), page by page. */
export function collectExampleSpans(grammarDir: string, tables: ClassifyTables): ExampleSpan[] {
  return listMarkdown(grammarDir).flatMap((path) =>
    pageExampleSpans(sitePage(relative(grammarDir, path)), readFileSync(path, "utf8"), tables),
  );
}
