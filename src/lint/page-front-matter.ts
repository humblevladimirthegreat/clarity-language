/**
 * Grammar-page front matter, read and written with the `yaml` library, so a page reads here as VitePress reads it
 * (docs/meta/grammar-docs.md#page-skeleton). Editor keys (`checkpoint`, `movedFrom`) sit beside `band`; the edits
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

/** Front matter keys that hold editor data, not page content: no lint reads their text as the page's prose. */
export const EDITOR_KEYS: readonly string[] = ["checkpoint", "movedFrom"];

/**
 * `markdown` with each editor key's block in the front matter (`checkpoint:` and its indented lines) blanked to
 * spaces, so lints that read the page as prose skip it while every offset and line number holds. Other keys stay.
 */
export function blankEditorData(markdown: string): string {
  const fence = FRONT_MATTER_RE.exec(markdown);
  if (!fence) return markdown;
  const start = fence[0].indexOf("\n") + 1;
  const text = fence[1] ?? "";
  let blanking = false;
  const lines = text.split("\n").map((line) => {
    if (/^\S/.test(line)) blanking = EDITOR_KEYS.some((key) => line.startsWith(`${key}:`));
    return blanking ? line.replace(/[^\r]/g, " ") : line;
  });
  return markdown.slice(0, start) + lines.join("\n") + markdown.slice(start + text.length);
}

/**
 * `markdown` with its front matter edited by `edit`, which changes the parsed document in place. A page with no
 * front matter gains a fence and a blank line after it; one left empty loses both.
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
  if (empty) return body.replace(/^\r?\n/, "");
  // A fence added to a page with none is set off from the page by a blank line, as on every other page.
  return `---\n${doc.toString({ lineWidth: 118, minContentWidth: 40 })}---\n${fence || body.startsWith("\n") ? "" : "\n"}${body}`;
}
