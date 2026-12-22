/**
 * The tag worklist (`npm run forms -- --tag-fragments --worklist`): the tags the tagger's rules wrote before they left
 * a fragment with a second reading (`secondReadings`, src/forms/fragments.ts) to be read, on the pages nobody has read
 * since. A tag there may name the wrong member and pass every check, since both members spell the same letters; it goes
 * wrong when a trade moves the two forms apart. The rules' tags are those {@link RULE_TAG_COMMIT} added, less those a
 * page no longer holds: a tag written by hand was read when it was written. A page leaves the list by its path in
 * tags-read.json, since a tag read and found right looks the same as one unread.
 */
import { isLetterRef, pageFragments, secondReadings, type Fragment } from "./fragments.js";

/** The commit in which `--tag-fragments --write` wrote the rules' tags. */
export const RULE_TAG_COMMIT = "3cca6787a";

/** A tag on the worklist: the `nth` fragment of its span on its line, and what else it may spell. */
export type WorklistTag = { fragment: Fragment & { tag: string }; nth: number; readings: string[] };

/** The tags of a page that name one member other than a letter, the kind the rules write. */
function ruleKind(text: string, page: string): (Fragment & { tag: string })[] {
  return pageFragments(text, page).filter((f): f is Fragment & { tag: string } => f.tag !== undefined && f.tag !== "none" && !f.tag.includes("+") && !isLetterRef(f.tag));
}

const keyOf = (f: { span: string; tag: string }) => `${f.span}\t${f.tag}`;

/** How many tags of each span and member a commit added to a page (`page` its file name). */
export function tagsAdded(before: string, after: string, page: string): Map<string, number> {
  const added = new Map<string, number>();
  for (const f of ruleKind(after, page)) added.set(keyOf(f), (added.get(keyOf(f)) ?? 0) + 1);
  for (const f of ruleKind(before, page)) added.set(keyOf(f), (added.get(keyOf(f)) ?? 0) - 1);
  return added;
}

/** The tags of a page's present text to read: of the `added` ones it still holds, each whose span may spell something the tag does not name. */
export function pageWorklist(text: string, page: string, added: ReadonlyMap<string, number>): WorklistTag[] {
  const left = new Map(added);
  const out: WorklistTag[] = [];
  const all = pageFragments(text, page);
  for (const fragment of ruleKind(text, page)) {
    const n = left.get(keyOf(fragment)) ?? 0;
    if (n <= 0) continue;
    left.set(keyOf(fragment), n - 1);
    const readings = secondReadings(fragment, page);
    if (readings.length === 0 || readings.includes(fragment.tag)) continue;
    const nth = all.filter((f) => f.line === fragment.line && f.span === fragment.span && f.index <= fragment.index).length;
    out.push({ fragment, nth, readings });
  }
  return out;
}

const TAG_TEXT_RE = /\{data-form=[^\s{}]+\}/g;

/**
 * A page's part of the worklist: its path and count, one line per spelling with the readings to weigh, then each line
 * of the page that holds a listed tag, once, its tags dropped and each listed fragment written `‹SPAN#N SET.JOB›` with
 * its present tag. `SPAN#N` is what a line of an `--apply` file calls it.
 */
export function worklistLines(path: string, text: string, tags: readonly WorklistTag[]): string[] {
  const readings = new Map(tags.map((t) => [t.fragment.letters, t.readings]));
  const out = [`== ${path}: ${tags.length} tags`, ...[...readings].map(([letters, refs]) => `   ${letters}: or ${refs.join(", ")}`)];
  const byLine = new Map<number, WorklistTag[]>();
  for (const t of tags) byLine.set(t.fragment.line, [...(byLine.get(t.fragment.line) ?? []), t]);
  for (const [line, listed] of byLine) {
    const start = text.lastIndexOf("\n", listed[0]!.fragment.index) + 1;
    const end = text.indexOf("\n", start);
    let row = text.slice(start, end < 0 ? undefined : end);
    for (const { fragment, nth } of [...listed].reverse()) {
      const at = fragment.index - start;
      const opened = row.slice(0, at).replace(/`+$/, "");
      const rest = row.slice(at + fragment.span.length).replace(/^`+/, "").replace(/^\{data-form=[^\s{}]+\}/, "");
      row = `${opened}‹${fragment.span}#${nth} ${fragment.tag.split(".").slice(-2).join(".")}›${rest}`;
    }
    out.push(`${line}: ${row.replace(TAG_TEXT_RE, "").trim()}`);
  }
  return out;
}
