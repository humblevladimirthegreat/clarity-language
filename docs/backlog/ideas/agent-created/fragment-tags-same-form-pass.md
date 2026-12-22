# Fragment tags that name the wrong member of one form

**Status:** IDEA (2026-12-21). Written by the follow-ups refill `follow-ups-refill-2026-12-22` from two items of story `forms-fragment-hand-tags` (phases 1 and 2).

**Related:** [`src/forms/fragments.ts`](../../../../src/forms/fragments.ts) (`membersSpelled`, `sameFormMembers`), [`src/forms/tag-fragments.ts`](../../../../src/forms/tag-fragments.ts), [`src/grammar/shape-rows.ts`](../../../../src/grammar/shape-rows.ts) (`RootTail.1`), [`docs/meta/procedures/retie.md`](../../../meta/procedures/retie.md#closed-forms)

## Problem

The fragment tags (`` `x`{data-form=SET.JOB} ``) that story `forms-fragment-tags` wrote by its letter-aside and any-set rules name the wrong member wherever two members are one form: `membersSpelled` (`src/forms/fragments.ts:146`) keeps the first member of each form and hides the others behind it (`sameFormMembers`, line 164, lists them). Each such tag passes every check today, since both members spell the same letters, and goes wrong only when a trade moves the two forms apart: then `retie-docs --forms` respells the fragment as the wrong member.

Still on the pages at the refill (2026-12-21):

- bare `x` and `-x` tagged `form.roleLetter.joiner` where many are `form.wordMark.compoundSeam` or `form.pluralMark.plural` (433 joiner tags in all; `collectives.md:466` holds six, `holder.md:36` two);
- `th` tagged `form.roleLetter.stance` and `w` tagged `form.roleLetter.nextDescriber` where they are `form.wordMark.reachSeam` and `form.wordMark.roleMarker` (`label-seams.md:37` holds three `th`);
- sake and label `the` tagged `form.numberWord.groupSeparator` and `tho` tagged `form.letterName.dentalFricative` (`bars.md:280`, `label-seams.md:160`), both `form.wordMark.reachSeam+form.vowelSeries.*`;
- `-mx` tagged `form.wordMark.approximateSeam` where it is the ending and the plural (`collectives.md:466`);
- `l` of `bl-` tagged `parser.WORD_ENDING_CONSTRUCTIONS.concrete` (`locative-relations.md:162`), `za` as `form.digit.five` (`root-tails.md:246`), `-e-` as a force vowel (`numeric-derivation.md:207`);
- on `root-tails.md`, about 30 root-tail letters (spelled as `form.letter` by `RootTail.1`) tagged as role letters, endings and digits (`b`, `d`, `g`, `h`, `v`, `w`, `y` as `form.roleLetter.*`; `l`, `m`, `n`, `r` as endings; `na` as `form.digit.nine`).

About 500 tags across some 40 pages, each needing its sentence read: more than one phase's reading pass.

## Sketch

One reading pass, by page, in leaves: for each tag whose letters `sameFormMembers` gives more than one member for, read the sentence and name the member it means. Before the pass, a mode of `npm run forms -- --tag-fragments` (or a lint) could list exactly those tags, so the pass has a worklist and a later tag of the same kind is flagged. The trade trial of story `forms-tree-trade-trial` respells `parser.WORD_ENDING_CONSTRUCTIONS` fragments, so the `l`, `m`, `n`, `r` tags that are no ending should be fixed before it.

## Open questions

1. A worklist first, or the pass alone? (a) add the listing mode, then the pass; (b) the pass from a grep. **Recommendation:** (a), since it also keeps new tags honest. Confidence: medium.
2. Should the tagger's rules change so a fresh tag names no member hidden behind another (refuse to tag, or tag `none`, where two members are one form)? **Recommendation:** yes, refuse and list for review. Confidence: medium.
3. Open stories it would trim: none; it should land before `forms-tree-trade-trial`, which belongs to the epic `forms-from-rows.md`, so it may fit as a story of that epic.
