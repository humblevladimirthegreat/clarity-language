/**
 * The fragment tagger (`npm run forms -- --tag-fragments`): writes the tag (src/forms/form-tag.ts) on each untagged
 * fragment (src/forms/fragments.ts) a rule decides. In order, the first rule that names one member wins:
 *
 * 1. **section**: the one member of the section's sets the fragment spells (`Fragment.candidates`);
 * 2. **section, letter aside**: the section's candidates are `form.letter` and exactly one other member, which wins;
 * 3. **any set**: the one member of any set it spells (`Fragment.anySet`);
 * 4. **any set, letter aside**: any set gives `form.letter` and exactly one other member, which wins.
 *
 * A fragment of one letter spells that letter as well as the form it names (an ending, a role letter, a force
 * vowel), so the letter is set aside as a candidate: a letter taught as a sound is tagged `none` by hand. Every tag
 * but the first rule's is a `review` line in the dry run. A fragment no rule decides is left, and so is every fragment
 * on a page no family file judges (`prose.judged`): those are tagged by someone reading their sentence, who writes
 * the tags to a file that `--apply FILE` places ({@link placeHandTags}); the log names each one's candidates
 * ({@link leftCandidates}).
 */
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile } from "../grammar/types.js";
import { judgedSets, membersSpelled, pageFragments, sameFormMembers, tagAfter, tagProblem, type Fragment, type MemberRef, type SectionSets } from "./fragments.js";

/** The set of the alphabet's letters, which a one-letter fragment always spells. */
export const LETTER_SET = "form.letter";

/** Which rule decided a tag. */
export type TagRule = "section" | "section-letter-aside" | "any-set" | "any-set-letter-aside";

/** A tag the tagger writes on one fragment. */
export type FragmentTag = { fragment: Fragment; tag: MemberRef; rule: TagRule; review: boolean };

/** One page's tags and the fragments it leaves untagged. */
export type PageTags = { page: string; judged: boolean; tags: FragmentTag[]; left: Fragment[] };

const isLetter = (ref: MemberRef) => ref.slice(0, ref.lastIndexOf(".")) === LETTER_SET;

/** The one member `refs` names, or the one left once the letter is set aside, with whether the aside decided it. */
function oneOf(refs: readonly MemberRef[]): { tag: MemberRef; aside: boolean } | undefined {
  if (refs.length === 1) return { tag: refs[0]!, aside: false };
  const others = refs.filter((ref) => !isLetter(ref));
  if (others.length === 1 && refs.length === 2) return { tag: others[0]!, aside: true };
  return undefined;
}

/** The tag the rules give an untagged fragment, or undefined when none decides it. */
export function chooseTag(fragment: Fragment): Omit<FragmentTag, "fragment"> | undefined {
  const section = oneOf(fragment.candidates);
  if (section) return section.aside ? { tag: section.tag, rule: "section-letter-aside", review: true } : { tag: section.tag, rule: "section", review: false };
  if (fragment.candidates.length > 0) return undefined;
  const any = oneOf(fragment.anySet);
  if (any) return { tag: any.tag, rule: any.aside ? "any-set-letter-aside" : "any-set", review: true };
  return undefined;
}

/** The pages some family file judges (`prose.judged`), by file name. */
export function judgedPageNames(files: readonly GrammarFile[] = GRAMMAR_FILES): Set<string> {
  return new Set(files.flatMap((file) => file.prose?.judged ?? []));
}

/** The tags for one page (`page` its file name) and the fragments left; a page no family file judges gets none. */
export function pageTags(text: string, page: string, judged: boolean, rule: SectionSets = judgedSets()): PageTags {
  const tags: FragmentTag[] = [];
  const left: Fragment[] = [];
  for (const fragment of pageFragments(text, page, rule)) {
    if (fragment.tag !== undefined) continue;
    const choice = judged ? chooseTag(fragment) : undefined;
    if (choice) tags.push({ fragment, ...choice });
    else left.push(fragment);
  }
  return { page, judged, tags, left };
}

/** The members `letters` spells, one form each, a form's members joined by `=` (`form.letter.lateral=form.wordMark.hosted`). */
const byForm = (letters: string, members: readonly MemberRef[]) => members.map((ref) => sameFormMembers(letters, ref).join("=")).join(" ");

/**
 * What the log names for a fragment left: the members it spells (its section's when the section's sets hold one,
 * else any set's), and for letters no member spells, each split into two runs that each spell a member, the parts a
 * sequence tag may name (`bl` → `b` the extra-noun role letter, … + `l`). Each form is named with every member that
 * is one form with it, joined by `=`, since a tag names the one the word grammar names for the part.
 */
export function leftCandidates(fragment: Fragment): string {
  const members = fragment.candidates.length > 0 ? fragment.candidates : fragment.anySet;
  if (members.length > 0) return `spells ${byForm(fragment.letters, members)}`;
  const splits: string[] = [];
  for (let at = 1; at < fragment.letters.length; at++) {
    const head = fragment.letters.slice(0, at);
    const tail = fragment.letters.slice(at);
    const [first, second] = [membersSpelled(head), membersSpelled(tail)];
    if (first.length && second.length) splits.push(`${head}+${tail}: ${head} = ${byForm(head, first)}; ${tail} = ${byForm(tail, second)}`);
  }
  return splits.length ? `spells no member; splits ${splits.join(" | ")}` : "spells no member";
}

/** One line of a hand-tag file: the span as written on `line` of `page` (its path from the repo root), and its tag. */
export type HandTag = { page: string; line: number; span: string; tag: string; at: number };

/**
 * A hand-tag file (`--apply FILE`): one tab-separated line per tag, `page:line`, the span as written, the tag, as the
 * log writes its first columns; blank lines and lines starting with `#` are skipped. A malformed line is a problem.
 */
export function readHandTags(text: string): { tags: HandTag[]; problems: string[] } {
  const tags: HandTag[] = [];
  const problems: string[] = [];
  text.split("\n").forEach((raw, i) => {
    const row = raw.replace(/\r$/, "");
    if (!row.trim() || row.startsWith("#")) return;
    const cells = row.split("\t");
    const where = /^(.+):(\d+)$/.exec(cells[0] ?? "");
    if (cells.length !== 3 || !where || !cells[1] || !/^[^\s{}]+$/.test(cells[2] ?? "")) {
      problems.push(`line ${i + 1}: not page:line, span and tag, tab-separated, with no space or brace in the tag: ${row}`);
      return;
    }
    tags.push({ page: where[1]!, line: Number(where[2]), span: cells[1], tag: cells[2]!, at: i + 1 });
  });
  return { tags, problems };
}

/**
 * The hand tags of a file placed on their pages, or every problem when any line fails, so that nothing is written: a
 * span that is no fragment on that line of its page, a span whose fragments on the line are all tagged already (by the
 * page or by an earlier line of the file), and a tag `tagProblem` fails (a part that names no member, or parts whose
 * spellings joined are not the span's letters). The lines for one span on one line tag its untagged fragments in order.
 * `read` gives a page's text by its path, or undefined for a path that is no grammar page.
 */
export function placeHandTags(tags: readonly HandTag[], read: (page: string) => string | undefined): { pages: Map<string, { text: string; tags: Pick<FragmentTag, "fragment" | "tag">[] }>; problems: string[] } {
  const pages = new Map<string, { text: string; tags: Pick<FragmentTag, "fragment" | "tag">[] }>();
  const fragments = new Map<string, Fragment[]>();
  const problems: string[] = [];
  for (const hand of tags) {
    const at = `line ${hand.at} (${hand.page}:${hand.line} ${hand.span})`;
    let page = pages.get(hand.page);
    if (!page) {
      const text = read(hand.page);
      if (text === undefined) {
        problems.push(`${at}: ${hand.page} is no grammar page`);
        continue;
      }
      page = { text, tags: [] };
      pages.set(hand.page, page);
      fragments.set(hand.page, pageFragments(text, hand.page.split("/").at(-1)!));
    }
    const onLine = fragments.get(hand.page)!.filter((f) => f.line === hand.line && f.span === hand.span);
    if (onLine.length === 0) {
      problems.push(`${at}: the span is no fragment on that line of its page`);
      continue;
    }
    const taken = new Set(page.tags.map((t) => t.fragment.index));
    const next = onLine.find((f) => f.tag === undefined && !taken.has(f.index));
    if (!next) {
      problems.push(`${at}: the span already has a tag${onLine.length > 1 ? ` (each of its ${onLine.length} on the line)` : ""}`);
      continue;
    }
    const problem = tagProblem(hand.tag, next.letters, next.span);
    if (problem) {
      problems.push(`${at}: ${problem}`);
      continue;
    }
    page.tags.push({ fragment: next, tag: hand.tag });
  }
  return { pages, problems };
}

/** The text with each tag written right after its fragment's closing backticks. */
export function writeTags(text: string, tags: readonly Pick<FragmentTag, "fragment" | "tag">[]): string {
  const at = tags.map(({ fragment, tag }) => {
    const end = fragment.index + fragment.span.length;
    if (tagAfter(text, end)) throw new Error(`fragment ${fragment.span} at line ${fragment.line} already has a tag`);
    let close = end;
    while (text[close] === "`") close += 1;
    if (close === end) throw new Error(`fragment ${fragment.span} at line ${fragment.line}: no closing backtick at offset ${end}`);
    return { close, insert: `{data-form=${tag}}` };
  });
  let out = text;
  for (const { close, insert } of at.sort((a, b) => b.close - a.close)) out = out.slice(0, close) + insert + out.slice(close);
  return out;
}
