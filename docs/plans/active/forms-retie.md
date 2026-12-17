# Handoff: forms-retie

**Status:** IN PROGRESS, 2026-12-17, phase 1 done (C1 to C6, C3 by tags after the user's decision); parked on the trial (D6).

## Work map

The Definition of Done was rewritten from D4 on by the user's decision; this map follows the rewritten list.

- D1 (`npm run forms -- --map REV` writes the map between the inventories of REV and of the tree): C1, holds.
- D2 (`npm run retie-docs -- --forms MAP` respells row witnesses, grammar pages, data files that spell a form, and tests, with a dry run and its `blocking`, `warning` and `review` lines): C3, holds.
- D3 (the handoff holds the count of fragment spans, and how many resolve by their section's sets): C2, holds (Facts).
- D4 (a tagged fragment is respelled as its tag's member, one tagged `none` is left; a test covers a tagged span in prose, a table cell, a heading and an agent summary): C3, holds.
- D5 (an untagged fragment that spells a moved member is left and printed as `review`): C3, holds.
- D6 (a trial in a scratch worktree trades two members of one set, runs the mode with `--write`, and builds clean; result in the phase report, nothing merged): C5, open, parked (decision 1 below).
- D7 (retie.md states the closed-form mode and its limits, fragments by their tags among them): C6, holds.
- D8 (`AGENTS.md` names the `forms` command among what is never done by hand): C6, holds.
- D9 (`npm run build` is clean): C7, holds (phase 1's full verify).
- D10 (`npm run verify -- --changed` passes): C7, holds.

## Done items that hold

- D1: phase 1, C1; `src/forms/map.test.ts`.
- D2: phase 1, C3; dry runs on overlay trades print their respellings and lines (74 respellings in 18 files for `overlay.attempt`).
- D3: phase 1, C2; the counts under **Facts**.
- D4: phase 1, C3; `src/forms/retie.test.ts` (heading, agent summary, prose, table cell, `none`).
- D5: phase 1, C3; `src/forms/retie.test.ts`.
- D7, D8: phase 1, C6 (`docs/meta/procedures/retie.md#closed-forms`, the *Never by hand* bullet).
- D9, D10: phase 1's full `npm run verify`, PASS.

## Closed files

- `src/forms/map.ts`
- `src/forms/map.test.ts`
- `src/forms/drill-sets.ts`
- `src/forms/tables.ts`
- `scripts/forms.ts`
- `src/forms/fragments.ts`
- `src/forms/fragments.test.ts`
- `src/forms/retie.ts`
- `src/forms/retie.test.ts`
- `src/retie/source.ts`
- `scripts/lib/retie-forms.ts`
- `scripts/retie-docs.ts`
- `scripts/lint-ageben-docs.ts`
- `docs/meta/procedures/retie.md`
- `AGENTS.md`

## Clusters left

1. C5, the trial, as decision 1 below settles it: a scratch worktree (`git worktree add --detach tmp/scratch/trial HEAD`, a `node_modules` symlink), the trade in `data/lexicon-overlays.csv`, `npm run forms -- --map HEAD~1`, `npm run retie-docs -- --forms tmp/state/forms-map.json --write`, then `npm run build`; remove the worktree after. Settles D6.

## Open files

None.

## Facts

- **The count (D3).** 9,056 fragment spans on the grammar pages: 6,450 in prose, 2,606 in agent summaries. By their section's sets (the files that judge the page): 633 resolve (463 + 170), 0 fit two, 6,779 fit none of their section's sets but spell a member of another set (4,841 + 1,938), 1,644 spell no set member (1,146 + 498; `bl-` 538, `the` 89). Of the 8,423 unresolved, 2,568 sit on pages no family file judges, and 5,446 spell exactly one form of any set.
- **The tag.** `` `-r`{data-form=SET.JOB} `` right after the closing backticks, or `{data-form=none}`; `tagAfter(text, end)` in `src/forms/fragments.ts` reads it. `fragmentIssues` fails a fragment with no tag (naming its candidates), a tag naming no member, and a tag spelled otherwise; it is not wired into the build (story `forms-fragment-tags` does that).
- `src/forms/retie.ts` exports `formsRetieContext(map, english)`, `mapProblems(map, ctx)`, `respellWords`, `respellMarkdownForms(text, ctx, wordsSeen?)`, `respellSourceForms(source, fileName, ctx)`, types `FormsRetieLine`, `FormsRetieChange`, `FormsRetieResult`, `FormsRetieContext`. `scripts/lib/retie-forms.ts` exports `retieForms(options, inputs)` and `FORMS_SOURCE_SKIP`; `--write` then runs `grammar-sets --write`, `grammar-rows --render --write`, `cheat-sheet-blocks --write`.
- **The trial runs so far** (nothing merged). The mode respelled every word and tagged fragment, and listed bare old sense forms (`owal`, `emel`) as `review`. The build then failed only on what each trade itself breaks: `overlay.attempt` `owal` ↔ `owam` (the `-m` placeholder after the unpicked marker, `src/realize/unpicked.test.ts`, `src/parse/invalid-forms.test.ts`; the ending-scale flashcards, `src/flashcards-claritish.test.ts`); `overlay.locative` `edam` ↔ `evam` (the hosted-overlay check, `src/lexicon-search.test.ts` and `lint ageben`); `overlay.mirative` `emel` ↔ `emer` (the ending grades, `src/parse/overlay-grade.test.ts`; the learning order of `-r`, `lint ageben`). Each run also stopped at `grammar-rows --render --write` on the respelled section's stamp, confirmed by hand. `flashcards` and `docs:publish` fail in a scratch worktree for want of `.venv`.

## Decisions settled

1. **How the mode reads old spellings.** It parses with the tree's word grammar and blocks each old word or sense spelling that grammar cannot read. Class: autonomous, Following the grammar.
2. **The trial's set.** An overlay set, the only sets whose trade reaches the engines today. Class: autonomous, Following the grammar.
3. **The part tables in the map.** `forms --map` includes the `form.*` part tables. Class: autonomous, Code shape.
4. **A stale tag.** A tagged fragment whose letters are not its member's old spelling is a `warning`, left as written: the page was stale before the retie. Class: autonomous, Code shape.

## Decisions for the user

1. **The trial cannot build clean.** Every set whose trade reaches the engines is an overlay set, and an overlay's sense form starts with its host root and ends in a graded ending, so any trade of two members either breaks the hosted-overlay check or swaps endings the grammar grades. Three trials respelled everything right and failed only on those checks.
   - (a) Close D6 on the trials as run: the mode's output broke nothing, and the failures are the trade's own, now stated in retie.md.
   - (b) Move D6 to after story `forms-word-grammar`, when a non-overlay set's trade reaches the engines, and land the rest now.
   - (c) Run a fourth trial with the hand edits the trade needs (grades, flashcard order, learning-order rewrites) until the build passes.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The trial was to prove the mode, and it did; (c) proves the design of a trade, not the retie, and (b) holds a finished story open.
