/**
 * The fragment tag (docs/meta/grammar-docs.md#retie-safe-writing): an attribute right after an inline code span's
 * closing backticks that names the member the span spells, `` `-r`{data-form=SET.JOB} ``, or `{data-form=none}` for a
 * fragment that names no form. The site renders it as `<code data-form="…">`, so a page reads the same tagged or not.
 * A fragment that spells two forms in a row takes a **sequence tag**, its parts in order joined by `+` (decision 6 of
 * forms-from-rows): a member's `SET.JOB`, or letters no member owns in single quotes, as `bl-` is the extra-noun role
 * letter and a fixed `l`: `` `bl-`{data-form=form.roleLetter.extraNoun+'l'} ``. markdown-it-attrs keeps a `'` anywhere
 * in a value, where a `"` at its start would open a quoted value.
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

/** One part of a tag, in order: a member by its `SET.JOB` reference, or letters no member owns (`'l'`). */
export type TagPart = { ref: string } | { literal: string };

/** A literal part: its letters in single quotes. */
const LITERAL_PART_RE = /^'([^']*)'$/;

/** One part as a sequence tag writes it, or a form table member's `parts` (`form.roleLetter.extraNoun`, `'l'`). */
export function partOf(part: string): TagPart {
  const literal = LITERAL_PART_RE.exec(part)?.[1];
  return literal !== undefined ? { literal } : { ref: part };
}

/** A tag's parts in order: one for a member's tag, each `+`-joined part for a sequence tag; none for `none`. */
export function tagParts(tag: string): TagPart[] {
  return tag === "none" ? [] : tag.split("+").map(partOf);
}
