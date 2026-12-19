/**
 * The fragment tagger (`npm run forms -- --tag-fragments`): writes the tag on each untagged fragment a rule decides
 * (`forms-from-rows.md#fragments`, decisions 3 and 4 of its open decisions). In order, the first rule that names one
 * member wins:
 *
 * 1. **section**: the one member of the section's sets the fragment spells (`Fragment.candidates`);
 * 2. **section, letter aside**: the section's candidates are `form.letter` and exactly one other member, which wins;
 * 3. **any set**: the one member of any set it spells (`Fragment.anySet`);
 * 4. **any set, letter aside**: any set gives `form.letter` and exactly one other member, which wins.
 *
 * A fragment of one letter spells that letter as well as the form it names (an ending, a role letter, a force
 * vowel), so the letter is set aside as a candidate: a letter taught as a sound is tagged `none` by hand. Every tag
 * but the first rule's is a `review` line in the dry run. A fragment no rule decides is left, and so is every fragment
 * on a page no family file judges (`prose.judged`): those are tagged by someone reading their sentence.
 */
import { GRAMMAR_FILES } from "../grammar/index.js";
import type { GrammarFile } from "../grammar/types.js";
import { judgedSets, pageFragments, tagAfter, type Fragment, type MemberRef, type SectionSets } from "./fragments.js";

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

/** The text with each tag written right after its fragment's closing backticks. */
export function writeTags(text: string, tags: readonly FragmentTag[]): string {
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
