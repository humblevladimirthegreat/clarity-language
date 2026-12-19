/**
 * The fragment tag (docs/meta/grammar-docs.md#retie-safe-writing): an attribute right after an inline code span's
 * closing backticks that names the member the span spells, `` `-r`{data-form=SET.JOB} ``, or `{data-form=none}` for a
 * fragment that names no form. The site renders it as `<code data-form="…">`, so a page reads the same tagged or not.
 *
 * Every tool that reads a grammar page as text a learner sees (headings and their slugs, prose, table cells, agent
 * summaries, quotes) reads a tagged span as its letters: it drops the tag with {@link stripFormTags}. Tools that
 * respell or check fragments read the tag (src/forms/fragments.ts), and tools that write a page back keep it.
 *
 * No imports and no Node API: the site's data loaders and its Markdown plugin use this module.
 */

/** A tag right after a closing backtick: the backtick is kept (group 1), the `{data-form=…}` is the tag. */
export const FORM_TAG_RE = /(`)\{data-form=[^\s{}]+\}/g;

/** The text with each fragment tag dropped, so a tagged span reads as the untagged one (`` `-r` ``). */
export function stripFormTags(text: string): string {
  return text.includes("{data-form=") ? text.replace(FORM_TAG_RE, "$1") : text;
}
