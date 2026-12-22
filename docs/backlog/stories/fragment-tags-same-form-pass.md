---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling"
  ],
  "kind": "feature",
  "audit": "review"
}
---
Lists the fragment tags that name a member hidden behind another of the same form, reads each one's sentence and names the member it means, and keeps the tagger from writing such a tag again.

**Ideas:**

- `fragment-tags-same-form-pass.md`, *Fragment tags that name the wrong member of one form*:

  > The fragment tags (`` `x`{data-form=SET.JOB} ``) that story `forms-fragment-tags` wrote by its letter-aside and any-set rules name the wrong member wherever two members are one form: `membersSpelled` (`src/forms/fragments.ts:146`) keeps the first member of each form and hides the others behind it (`sameFormMembers`, line 164, lists them). Each such tag passes every check today, since both members spell the same letters, and goes wrong only when a trade moves the two forms apart: then `retie-docs --forms` respells the fragment as the wrong member.
  >
  > Still on the pages at the refill (2026-12-21):
  >
  > - bare `x` and `-x` tagged `form.roleLetter.joiner` where many are `form.wordMark.compoundSeam` or `form.pluralMark.plural` (433 joiner tags in all; `collectives.md:466` holds six, `holder.md:36` two);
  > - `th` tagged `form.roleLetter.stance` and `w` tagged `form.roleLetter.nextDescriber` where they are `form.wordMark.reachSeam` and `form.wordMark.roleMarker` (`label-seams.md:37` holds three `th`);
  > - sake and label `the` tagged `form.numberWord.groupSeparator` and `tho` tagged `form.letterName.dentalFricative` (`bars.md:280`, `label-seams.md:160`), both `form.wordMark.reachSeam+form.vowelSeries.*`;
  > - `-mx` tagged `form.wordMark.approximateSeam` where it is the ending and the plural (`collectives.md:466`);
  > - `l` of `bl-` tagged `parser.WORD_ENDING_CONSTRUCTIONS.concrete` (`locative-relations.md:162`), `za` as `form.digit.five` (`root-tails.md:246`), `-e-` as a force vowel (`numeric-derivation.md:207`);
  > - on `root-tails.md`, about 30 root-tail letters (spelled as `form.letter` by `RootTail.1`) tagged as role letters, endings and digits (`b`, `d`, `g`, `h`, `v`, `w`, `y` as `form.roleLetter.*`; `l`, `m`, `n`, `r` as endings; `na` as `form.digit.nine`).
  >
  > About 500 tags across some 40 pages, each needing its sentence read: more than one phase's reading pass.

  Its sketch:

  > One reading pass, by page, in leaves: for each tag whose letters `sameFormMembers` gives more than one member for, read the sentence and name the member it means. Before the pass, a mode of `npm run forms -- --tag-fragments` (or a lint) could list exactly those tags, so the pass has a worklist and a later tag of the same kind is flagged. The trade trial of story `forms-tree-trade-trial` respells `parser.WORD_ENDING_CONSTRUCTIONS` fragments, so the `l`, `m`, `n`, `r` tags that are no ending should be fixed before it.

**State at the refill (2026-12-22):** holds. `membersSpelled` (`src/forms/fragments.ts:146`) and `sameFormMembers` (`:164`) are unchanged since before the idea, and the 433 joiner tags are still there (234 `x`, 199 `-x`; `collectives.md` holds 75 `-x` and 2 `-mx`, `label-seams.md` 11 `th` as `form.roleLetter.stance`, `root-tails.md` 2 `na` as `form.digit.nine`). The idea's own test is far wider than its estimate: 5,391 of the 8,005 tags on 146 pages have more than one same-form member (803 `-m`, 669 `-l`, 406 `-n`, the 433 joiners, 206 `u` as a force vowel, 179 `e`, 170 `a`, 144 `o`, 142 `u` as `JOIN_SERIES.not`, 135 `th`), and most of them are right as tagged. The rule-written tags are one fenced commit, `3cca6787a` (*forms-fragment-tags C6: npm run forms -- --tag-fragments --write*); the hand tags came later, in `forms-fragment-hand-tags`. The tagger is `npm run forms -- --tag-fragments` (`scripts/forms.ts`, `src/forms/tag-fragments.ts`). No open story plans the pass; `forms-tree-trade-trial` (epic `forms-from-rows.md`, no priority) is the trial it must precede.

## Open decisions

1. **Which tags the worklist lists.** The idea's test lists 5,391 tags where it expected about 500 wrong ones.
   - (a) The tags `3cca6787a` wrote (by `git blame` of each tag's line against that commit, or its diff) that the idea's test also lists: the rule-written tags, where every class the idea names comes from.
   - (b) The idea's test narrowed to the member pairs the idea names (a joiner against a compound seam or a plural, `th` as a stance against a reach seam, …), listed by pair.
   - (c) The idea's test whole.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). A hand tag was read when it was written, so the rule-written tags are the ones that may be wrong; (b) misses a pair nobody listed, and (c) asks for a reading pass over 5,391 sentences, most of them right.

   **User decision (2026-12-22):** (a). A hand tag was read when it was written, so the rule-written tags are the ones that may be wrong; (b) misses a pair nobody listed, and (c) asks for a reading pass over 5,391 sentences, most of them right.

2. **A worklist first, or the pass alone.**
   - (a) Add a listing mode to `npm run forms -- --tag-fragments`, then the pass from its list.
   - (b) The pass from a grep.

   **Class:** autonomous, Code shape.
   **Recommendation (medium):** (a), since the mode also flags a later tag of the same kind.

   **User decision (2026-12-22):** (a), since the mode also flags a later tag of the same kind.

3. **The tagger's rule where two members are one form.**
   - (a) Refuse to tag, and list the fragment for review.
   - (b) Tag `none`.
   - (c) Keep tagging the first member, as today.

   **Class:** autonomous, Code shape.
   **Recommendation (medium):** (a): a fresh tag then never names a member hidden behind another, and the list is the next reading pass's worklist.

   **User decision (2026-12-22):** (a): a fresh tag then never names a member hidden behind another, and the list is the next reading pass's worklist.

4. **Its order against the trade trial.** `forms-tree-trade-trial` respells `parser.WORD_ENDING_CONSTRUCTIONS` fragments, so the `l`, `m`, `n`, `r` tags that are no ending must be fixed before it runs.
   - (a) The user adds this story to `forms-tree-trade-trial`'s `after`, from the main checkout.
   - (b) This story moves into `forms-from-rows.md` as one of its stories, before the trial.
   - (c) No order.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a): the trial needs only the order, and the idea is this epic's to drain.

   **User decision (2026-12-22):** (a): the trial needs only the order, and the idea is this epic's to drain.

5. **Which tags the worklist lists, now that they are counted.** You chose the tags commit `3cca6787a` wrote that the same-form test also lists, expecting about 500. There are 3,769, on 104 pages. That test also looks in the wrong place. It compares a tag with the tables that copy its spelling: every plain ending `-m` is listed because two other tables copy the `-m` ending. The wrong tags have another cause. The compound seam `x`, the plural `x`, the reach seam `th`, the role marker `w` and the single series vowels are recorded as the same form as the *letter*, and the tagger set the letter aside without looking at what stood behind it. The test also misses the wrong `the`, `tho` and `mx` tags the story names, because each spells only one member. How many of the listed tags are wrong is not known until they are read. The tagger would use the same test to refuse a tag (decision 3), so the test you chose would make it refuse most plain endings.
   - (a) Keep the test as decided: 3,769 tags on 104 pages, most of the extra ones plain endings and role letters. The `the`, `tho` and `mx` tags would have to be added to it.
   - (b) Narrow it to the rule-written tags with a real second reading: a member hidden behind the letter, or letters that also spell a seam or marker plus another form (`the`, `tho`, `mx`, `wu`), and the bare tail letters of `root-tails.md`. That is 1,939 tags on 85 pages, about 1,000 lines to read.
   - (c) As (b), without the single vowels `a`, `e`, `o`, `u`: 862 tags on 60 pages. The vowels would keep tags such as `form.forceVowel.and` on the size-series `a` of `label-seams.md`, which a later trade could respell wrongly.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). It covers the classes the story names and leaves out the plain endings, which have no second reading beyond the letter itself. The forecast is 3 phases in all, against about 4 for (a). A later trade of forms then respells the pages' fragments correctly, vowels included, which (c) does not secure.

   **User decision (2026-12-22):** (b). It covers the classes the story names and leaves out the plain endings, which have no second reading beyond the letter itself. The forecast is 3 phases in all, against about 4 for (a). A later trade of forms then respells the pages' fragments correctly, vowels included, which (c) does not secure.

## The change

Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The worklist** (decisions 1 and 2). A listing mode of `npm run forms -- --tag-fragments` (`scripts/forms.ts`, `src/forms/tag-fragments.ts`) prints, page by page with line numbers, each tag whose letters `sameFormMembers` (`src/forms/fragments.ts:164`) gives more than one member for, filtered to the tags `3cca6787a` wrote, with the members each could name. A test of the mode on a fixture page. Commit the list's count in the commit message.
3. **The tagger** (decision 3). Where two members are one form, `--tag-fragments --write` writes no tag and lists the fragment for review, so `membersSpelled` (`src/forms/fragments.ts:146`) no longer picks the first member silently. A test.
4. **The reading pass.** In leaves, by page: for each listed tag, read its sentence and name the member it means with `npm run forms -- --tag-fragments --apply FILE` (`grammar-docs.md#retie-safe-writing`), the root-tail letters of `root-tails.md` (spelled by `RootTail.1` as `form.letter`) and the `l`, `m`, `n`, `r` tags that are no ending first. A page that another open story of this epic names under **Files:** is left until that story lands, its tags appended to `docs/backlog/follow-ups.md` as one item.
5. Run `npm run grammar-rows -- --render --write` and each other `--write` the scoped check's `fix:` line names, each committed alone.

**Files:** `scripts/forms.ts`, `src/forms/tag-fragments.ts`, `src/forms/fragments.ts`, their tests, and the grammar pages the worklist names, known today: `docs/grammar/intermediate/collectives.md`, `docs/grammar/intermediate/holder.md`, `docs/grammar/beginner/label-seams.md`, `docs/grammar/intermediate/bars.md`, `docs/grammar/intermediate/locative-relations.md`, `docs/grammar/beginner/root-tails.md`, `docs/grammar/advanced/numeric-derivation.md`.

## Definition of Done

- `npm run engine-diff -- --diff`
- `npm run round-trip -- --check`
- `npm test`
- `npm run build`
- The listing mode lists no tag left, except those on pages another open story holds, each named in `docs/backlog/follow-ups.md`.
- `npm run verify -- --changed`
