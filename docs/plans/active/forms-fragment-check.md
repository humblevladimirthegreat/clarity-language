**Status:** IN PROGRESS, 2026-12-20, phase 1 done through C1; parked on the trial (D2, decision 1 below).
**Landable cut:** C1: D1 holds through it.

## Work map

- D1 (the build fails an untagged fragment, a tag naming no member, letters differing from the tag's member, a sequence tag whose joined parts differ; the untagged message names the tagger and the candidates; a test for each): C1, holds.
- D2 (the trial retie in a scratch worktree, a trade of two members of a set with sequence tags; the engines read the respelled examples and witnesses as the originals; the build fails only on the trade's own checks; nothing merged): C2, open, parked (decision 1 below).
- D3 (retie-safe writing states the fragment rule, the tag, the sequence tag, the tagger and `--apply`; the paragraph above names the tag beside the comments a retie reads): C3, open.
- D4 (`AGENTS.md` names the tagger among what is never done by hand): C3, open.
- D5 (`npm run build` is clean): C4, open.
- D6 (`npm run verify -- --changed` passes): C4, open.

- C1 (D1): landable.
- C2 (D2): landable (it changes no tracked file; its findings go in the phase report).
- C3 (D3, D4): landable.
- C4 (D5, D6): landable.

## Done items that hold

- D1: C1 (`src/forms/fragments.test.ts`, 3 tests; `lint ageben` prints 0 fragment-tag issues on the tree, and a probe page with an untagged and a mistagged fragment fails it).

## Closed files

- `src/forms/fragments.ts`
- `src/forms/fragments.test.ts`
- `scripts/lint-ageben-docs.ts`
- `src/lint/hints.ts`
- `scripts/forms.ts`
- `scripts/page-readers.ts`

## Clusters left

1. C2, the trial, as decision 1 settles it. Under (a) it moves to a new story; under (b) or (c) it runs here: `git worktree add --detach tmp/scratch/trial HEAD` with a `node_modules` symlink, the trade in its form table under `src/grammar/forms/`, committed there, `npm run forms -- --map HEAD~1`, `npm run retie-docs -- --forms tmp/state/forms-map.json --write`, `npm run build`, the engines judged by `npm run engine-diff -- --forms FILE` where the oracle takes the set; remove the worktree after. Settles D2.
2. C3, the notes: `docs/meta/grammar-docs.md:687` (the paragraph that names the retie markers: add the tag), `docs/meta/grammar-docs.md:695-707` (`#retie-safe-writing`: the fragment rule, the tag, the sequence tag, the tagger and `--apply`), `AGENTS.md` (the *Never by hand* bullet under *Tools and commands*: the tagger). Settles D3, D4.
3. C4, the phase end: the full `verify`, which runs the build. Settles D5, D6.

## Open files

none.

## Facts

- The check runs in `lintPage` of `scripts/lint-ageben-docs.ts` (the build's `lint ageben` job) on every page under `docs/grammar/`, as `fragment-tag` lines and a summary with `LINT_HINTS.fragmentTag` (`src/lint/hints.ts`, which names `docs/meta/grammar-docs.md#retie-safe-writing`).
- `src/forms/fragments.ts` exports `isNamedPage(path)` (the page is the stage page its file name stands for, `grammarFile(page) === resolve(REPO_ROOT, path)`), which `fragmentIssues` and the tagger (`scripts/forms.ts`) both use, and `TAGGER_HINT`: `tag it with npm run forms -- --tag-fragments --write, or by hand with --tag-fragments --apply FILE`. A page that only shares a stage page's name takes no section sets, so its untagged fragments' candidates are any set's.
- The tagger's dry run (`npm run forms -- --tag-fragments`) leaves 0 fragments untagged, and the check finds 0 issues, on 2026-12-20.
- `src/forms/fragments.ts` is on the whole-site list of `scripts/page-readers.ts`; `docs/meta/grammar-docs.md`'s site block was regenerated for it (its own commit).
- **The trial so far** (no worktree made; three candidate files judged by `npm run engine-diff -- --forms`, nothing written): `form.roleLetter` `extraNoun` ↔ `adjective` is refused before any build by the pin *the ten part-of-speech letters and what each means never move* (`data/design-search-pins.json`, `roleLetters`); `form.vowelSeries` `open` ↔ `close` is *not buildable (the drill reports no verdict for it)*, as no `form.*` part table is drilled; `parser.WORD_ENDING_CONSTRUCTIONS` `concrete` ↔ `named` is *not buildable (the drill reports it differs)*. Sequence tags name only `form.wordMark`, `form.roleLetter`, `form.vowelSeries`, `parser.WORD_ENDING_CONSTRUCTIONS`, `form.pluralMark`, `form.letter`, `form.numberMarker`, `form.numberWord`, `form.writtenMarker`, `form.writtenExponent` and `form.digit`, so no set with sequence tags is one the engines can be judged on today. `forms --help` adds that the parser still reads some role letters by letter.
- Story `forms-drill-follow-ups-2026-12-20` (priority 2, after `forms-fragment-hand-tags`) has as a Done item `npm run forms -- --drill parser.WORD_ENDING_CONSTRUCTIONS parser.ENDINGS parser.RESPECTIVELY_ENDINGS` with no differing text the trade causes, which makes the ending set buildable. Its sequence tags: `resume+form.pluralMark.plural` (23), `named+…plural` (18), `concrete+…plural` (17); the drill holds back `ln`, `rl`, `rm`, `rn`, `rth`.
- Follow-ups of 2026-12-20 in `docs/backlog/follow-ups.md` (from `forms-fragment-hand-tags`) list tags that name the wrong one of two members spelled alike (bare `x`, `th`, `w`, root-tail letters on `root-tails.md` tagged `form.roleLetter.*`); a trial respells those wrongly, and names them.

## Decisions settled

1. **Where the check runs.** In `lintPage` of `scripts/lint-ageben-docs.ts` (the build's `lint ageben` job), on every page under `docs/grammar/`, as the tagger reads them; the page cache keeps it, since its result depends only on the page's path, text and the code. Class: autonomous, Code shape.
2. **The known wrong tags.** The trial runs before the reading pass of the 2026-12-20 follow-ups: the story's Done item judges the engines on examples and witnesses, which tags do not reach, and the trial names each fragment it respells against its sentence. Class: autonomous, Following the grammar.

## Decisions for the user

1. **The trial has no set the engines can judge.** D2 asks for a trade of two members of a set that sequence tags name, judged on the engines. The oracle (`engine-diff --forms`) refuses each such set today: the role letters by their pin, the `form.*` part tables as undrilled, the word endings because the drill finds their trades broken.
   - (a) Move D2 to a new story after `forms-drill-follow-ups-2026-12-20`, which makes the ending set row-driven: it trades `concrete` and `named` (both carry sequence tags with the plural) and judges them with the oracle. The next phase writes that story, takes D2 out of this one, and lands D1 and D3 to D6.
   - (b) Run the trial now on the role letters `b` and `g` (the `bl-` and `gl-` sequence tags): `retie-docs --forms --write` and the build in a scratch worktree, the engines judged only as far as they go, each difference reported as the trade's or the parser's.
   - (c) Run two trials now: the role letters for the retie of sequence tags and the build, and a row-driven set that tags name (such as `parser.JOIN_SERIES`) for the engines' judgement.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Only a set the oracle builds shows the engines read a respelled page as the original, and the ending set is the one sequence-tag set a story already in the backlog makes buildable; the check and the notes land now, so writers get the build's message without waiting. (b) cannot show the engines' half, since the parser still reads some role letters by letter, and (c) proves the two halves on different sets.
