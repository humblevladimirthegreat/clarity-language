/**
 * Grammar-page front matter, read and written with the `yaml` library, so a page reads here as VitePress reads it
 * (docs/meta/grammar-docs.md#page-front-matter). Editor keys (`checkpoint`, `movedFrom`) sit beside `band`; the edits
 * go through the library's document API, which keeps the other keys and comments as written.
 */
import { parse, parseDocument, type Document } from "yaml";

const FRONT_MATTER_RE = /^---\r?\n([\s\S]*?\r?\n)?---(?:\r?\n|$)/;

/** The page's front matter text (between the fences, with its final newline), or undefined when it has none. */
export function frontMatterText(markdown: string): string | undefined {
  const fence = FRONT_MATTER_RE.exec(markdown);
  return fence ? (fence[1] ?? "") : undefined;
}

/** Every front matter key, parsed as YAML; `{}` when the page has no front matter. */
export function readFrontMatter(markdown: string): Record<string, unknown> {
  const text = frontMatterText(markdown);
  if (text === undefined) return {};
  const data: unknown = parse(text);
  return data && typeof data === "object" && !Array.isArray(data) ? (data as Record<string, unknown>) : {};
}

/**
 * `markdown` with its front matter edited by `edit`, which changes the parsed document in place. A page with no
 * front matter gains a fence; one left empty loses it.
 */
export function editFrontMatter(markdown: string, edit: (doc: Document) => void): string {
  const fence = FRONT_MATTER_RE.exec(markdown);
  const doc: Document = parseDocument(fence ? (fence[1] ?? "") : "");
  if (doc.errors.length > 0) throw new Error(`front matter is not valid YAML: ${doc.errors[0]!.message}`);
  if (doc.contents === null) doc.contents = doc.createNode({});
  edit(doc);
  const body = fence ? markdown.slice(fence[0].length) : markdown;
  const data: unknown = doc.toJSON();
  const empty = !data || (typeof data === "object" && Object.keys(data).length === 0);
  if (empty) return body;
  return `---\n${doc.toString({ lineWidth: 118, minContentWidth: 40 })}---\n${body}`;
}
