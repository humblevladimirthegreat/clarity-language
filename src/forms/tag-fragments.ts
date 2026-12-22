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
 * but the first rule's is a `review` line in the dry run. No rule decides a fragment with a second reading that no rule
 * weighs ({@link secondReadings}): bare `x` is the joiner's role letter, a compound's seam or the plural, one form as
 * the letter `x`. A fragment no rule decides is left, and so is every fragment
 * on a page no family file judges (`prose.judged`): those are tagged by someone reading their sentence, who writes
 * the tags to a file that `--apply FILE` places ({@link placeHandTags}); the log names each one's candidates
 * ({@link leftCandidates}).
 */
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile } from "../grammar/types.js";
import { isLetterRef, judgedSets, membersSpelled, pageFragments, sameFormMembers, secondReadings, tagAfter, tagProblem, type Fragment, type MemberRef, type SectionSets } from "./fragments.js";

/** Which rule decided a tag. */
export type TagRule = "section" | "section-letter-aside" | "any-set" | "any-set-letter-aside";

/** A tag the tagger writes on one fragment. */
export type FragmentTag = { fragment: Fragment; tag: MemberRef; rule: TagRule; review: boolean };

/** One page's tags and the fragments it leaves untagged. */
export type PageTags = { page: string; judged: boolean; tags: FragmentTag[]; left: Fragment[] };

/** The one member `refs` names, or the one left once the letter is set aside, with whether the aside decided it. */
function oneOf(refs: readonly MemberRef[]): { tag: MemberRef; aside: boolean } | undefined {
  if (refs.length === 1) return { tag: refs[0]!, aside: false };
  const others = refs.filter((ref) => !isLetterRef(ref));
  if (others.length === 1 && refs.length === 2) return { tag: others[0]!, aside: true };
  return undefined;
}

/** The tag the rules give an untagged fragment of `page`, or undefined when none decides it. */
export function chooseTag(fragment: Fragment, page: string): Omit<FragmentTag, "fragment"> | undefined {
  if (secondReadings(fragment, page).length > 0) return undefined;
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
    const choice = judged ? chooseTag(fragment, page) : undefined;
    if (choice) tags.push({ fragment, ...choice });
    else left.push(fragment);
  }
  return { page, judged, tags, left };
}

/** The members `letters` spells, one form each, a form's members joined by `=` (`form.letter.lateral=form.wordMark.hosted`). */
const byForm = (letters: string, members: readonly MemberRef[]) => members.map((ref) => sameFormMembers(letters, ref).join("=")).join(" ");

/**
 * What the log names for a fragment left on `page`: the members it spells (its section's when the section's sets hold
 * one, else any set's; any set's, and its sequences, when it has a second reading), and for letters no member spells, each split into two runs that each spell a member, the parts a
 * sequence tag may name (`bl` → `b` the extra-noun role letter, … + `l`). Each form is named with every member that
 * is one form with it, joined by `=`, since a tag names the one the word grammar names for the part.
 */
export function leftCandidates(fragment: Fragment, page: string): string {
  const second = secondReadings(fragment, page);
  const members = second.length > 0 || fragment.candidates.length === 0 ? fragment.anySet : fragment.candidates;
  const sequences = second.filter((ref) => ref.includes("+"));
  if (members.length > 0) return `spells ${[byForm(fragment.letters, members), ...sequences].join(" ")}${second.length ? "; its sentence says which" : ""}`;
  const splits: string[] = [];
  for (let at = 1; at < fragment.letters.length; at++) {
    const head = fragment.letters.slice(0, at);
    const tail = fragment.letters.slice(at);
    const [first, second] = [membersSpelled(head), membersSpelled(tail)];
    if (first.length && second.length) splits.push(`${head}+${tail}: ${head} = ${byForm(head, first)}; ${tail} = ${byForm(tail, second)}`);
  }
  return splits.length ? `spells no member; splits ${splits.join(" | ")}` : "spells no member";
}

/**
 * One line of a hand-tag file: the span as written on `line` of `page` (its path from the repo root), and its tag.
 * `nth`, written `SPAN#N`, names the line's Nth fragment of that span and replaces the tag it has.
 */
export type HandTag = { page: string; line: number; span: string; nth?: number; tag: string; at: number };

/**
 * A hand-tag file (`--apply FILE`): one tab-separated line per tag, `page:line`, the span as written, the tag, as the
 * log writes its first columns; blank lines and lines starting with `#` are skipped. `SPAN#N` for the span replaces the
 * tag of the line's Nth fragment of that span, as the worklist numbers them. A malformed line is a problem.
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
    const nth = /^(.+)#([1-9]\d*)$/.exec(cells[1]);
    tags.push({ page: where[1]!, line: Number(where[2]), span: nth?.[1] ?? cells[1], ...(nth ? { nth: Number(nth[2]) } : {}), tag: cells[2]!, at: i + 1 });
  });
  return { tags, problems };
}

/**
 * The hand tags of a file placed on their pages, or every problem when any line fails, so that nothing is written: a
 * span that is no fragment on that line of its page, a span whose fragments on the line are all tagged already (by the
 * page or by an earlier line of the file), and a tag `tagProblem` fails (a part that names no member, or parts whose
 * spellings joined are not the span's letters). The lines for one span on one line tag its untagged fragments in order;
 * one with a number tags the fragment it names, tagged or not.
 * `read` gives a page's text by its path, or undefined for a path that is no grammar page.
 */
export function placeHandTags(tags: readonly HandTag[], read: (page: string) => string | undefined): { pages: Map<string, { text: string; tags: Pick<FragmentTag, "fragment" | "tag">[] }>; problems: string[] } {
  const pages = new Map<string, { text: string; tags: Pick<FragmentTag, "fragment" | "tag">[] }>();
  const fragments = new Map<string, Fragment[]>();
  const problems: string[] = [];
  for (const hand of tags) {
    const at = `line ${hand.at} (${hand.page}:${hand.line} ${hand.span}${hand.nth === undefined ? "" : `#${hand.nth}`})`;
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
    const next = hand.nth === undefined ? onLine.find((f) => f.tag === undefined && !taken.has(f.index)) : onLine[hand.nth - 1];
    if (hand.nth !== undefined && (!next || taken.has(next.index))) {
      problems.push(`${at}: ${next ? "an earlier line of the file tags that fragment" : `the line holds ${onLine.length} of the span`}`);
      continue;
    }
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

/** The text with each tag written right after its fragment's closing backticks, in place of the tag the page gave it. */
export function writeTags(text: string, tags: readonly Pick<FragmentTag, "fragment" | "tag">[]): string {
  const at = tags.map(({ fragment, tag }) => {
    const end = fragment.index + fragment.span.length;
    const old = tagAfter(text, end);
    if (old && old.tag !== fragment.tag) throw new Error(`fragment ${fragment.span} at line ${fragment.line} already has a tag`);
    let close = end;
    while (text[close] === "`") close += 1;
    if (close === end) throw new Error(`fragment ${fragment.span} at line ${fragment.line}: no closing backtick at offset ${end}`);
    return { close, past: close + (old ? `{data-form=${old.tag}}`.length : 0), insert: `{data-form=${tag}}` };
  });
  let out = text;
  for (const { close, past, insert } of at.sort((a, b) => b.close - a.close)) out = out.slice(0, close) + insert + out.slice(past);
  return out;
}
