# Fragment tags that name the wrong member of one form: handoff

**Status:** IN PROGRESS (2026-12-22, phase 1 preflight, parked on which tags the worklist lists; no code or page edited)

**Landable cut:** none (nothing is built yet)

## Work map

- D1 `npm run engine-diff -- --diff`: all clusters, open. The start record was saved with the phase 1 baseline (`--harness`).
- D2 `npm run round-trip -- --check`: all clusters, open.
- D3 `npm test`: all clusters, open.
- D4 `npm run build`: C2 and C3, open.
- D5 the listing mode lists no tag left, pages other open stories hold excepted: C1 builds the mode, C2 and C3 empty its list, open.
- D6 `npm run verify -- --changed`: all clusters, open.

Clusters:

- C1 (D5): landable. The test, the listing mode, the tagger's refusal, replacing a tag, and their tests.
- C2 (D5): landable. The reading pass on `root-tails.md` and on each `l`, `m`, `n`, `r` tag that is no ending, before the trade trial needs them.
- C3 (D5): landable. The reading pass on the other pages, in leaves by page.

Forecast under the recommendation: 3 phases, this one included (C1 and C2, then C3); the story's size is 2, too near to resize. The whole test of the present decision 1 would take about one phase more.

## Done items that hold

None.

## Closed files

None.

## Clusters left

1. C1, D5, D1, D3, D6: `src/forms/fragments.ts:125-190` (`formRoots`, `membersSpelled`, `sameFormMembers`), `src/forms/tag-fragments.ts:36-60` (`oneOf`, `chooseTag`), `src/forms/tag-fragments.ts:128-175` (`placeHandTags`, `writeTags`), `scripts/forms.ts:55-215`, `src/forms/fragments.test.ts`, `src/forms/tag-fragments.test.ts`.
2. C2, D5, D2, D4, D6: `docs/grammar/beginner/root-tails.md`, and the ending tags the list gives on other pages.
3. C3, D1, D2, D3, D4, D5, D6: the other pages the list gives (85 pages in all under the recommendation). Skip a page another open story of `agent-ideas.md` names under **Files:**, and log its tags in `docs/backlog/follow-ups.md` as one item.

## Open files

None.

## Facts

- `3cca6787a` wrote 5,116 tags; 4,859 still stand. Count them from that commit's diff against its parent, not by `git blame`: the later hand tags rewrote many of the same lines, so blame finds only 3,846.
- The wrong tags come from the letter-aside rule. `form.wordMark.compoundSeam`, `reachSeam`, `roleMarker` and `hosted`, `form.pluralMark.plural`, and the single `form.vowelSeries.*` vowels are `same` as a `form.letter` member. `membersSpelled` hides them behind that letter, and `oneOf` then sets the letter aside, so the hidden members never count against the tag. They are not `sameFormMembers` of the tag: those of `form.roleLetter.joiner` are `parser.JOIN_BY_POS.joiner` and two more tables that take their spelling from it.
- `the`, `tho`, `mx`, `wu` and `za` spell one member each, so `sameFormMembers` lists nothing for them. Where they are wrong they are two forms in a row (`form.wordMark.reachSeam+form.vowelSeries.front`), or no form.
- `--apply FILE` refuses a span that already has a tag (`placeHandTags`), so the pass needs a way to replace one.
- The scratch counts are in `tmp/scratch/sf-diff2.ts` (untracked).

## Decisions settled

- How a tag that is right leaves the list (autonomous, Code shape): a tag read and found right is unchanged on its page, so the mode cannot tell it from an unread one. C1 keeps a tracked list of the pages the pass has read, which the mode leaves out.
- Decision 3 of the story stands, a refusal and a listing. It uses the test the open decision picks, since the same-form test would refuse most plain endings (`-m`, `-n`, `-l`).

## Decisions for the user

1. **Which tags the worklist lists, now that they are counted.** Recommendation (medium): (b), the narrowed test, 1,939 tags on 85 pages. The options and the evidence are in the phase 1 report.
