# Handoff: every extra-noun hook points back

**Status:** IN PROGRESS (2026-12-24, phase 1, preflight)
**Landable cut:** none (preflight: nothing is built yet)

## Work map

The Done items, in the order of the story's `## Definition of Done`:

- D1 (`oer`, `uar`, `uor` parse and read as point-backs wherever `uer` does; the gloss `toward.there`): C1, open
- D2 (tests of the landmark each picks, and of the goodbye): C1, open
- D3 (the range reading between two phrases, tested beside the point-back): C1, open
- D4 (hooked joins with `r`; the `/h/` ones without a reading): C1, open
- D5 (`stackedHookResume` and `hookedJoinPointBack` gone, their spellings read or refused as those of `uer`): C1, open
- D6 (the front of a sentence still refused; `unassigned-reserved.md`): C1, open
- D7 (the three teaching pages): C2, open
- D8 (cheat sheets, flashcards, closed words, recipe track): flashcards and closed words C1, the pages C2, open
- D9 (*Point-back by the hook's own -r* states the rule): C2, open
- D10 (`npm run engine-diff -- --diff`): C3, open
- D11 (`npm run round-trip -- --check` and `npm run build`): C3, open
- D12 (`npm run verify -- --since origin/main`): C3, open

The clusters:

- C1 (D1, D2, D3, D4, D5, D6, D8): not landable (a parser change without its page).
- C2 (D7, D8, D9): landable.
- C3 (D10, D11, D12): landable.

Forecast: about 75k for C1 and C2 together by `outline --cluster`, with the probes and checks 1 to 2 phases, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1, the forms, rows, engine tables and tests (D1, D2, D3, D4, D5, D6, D8): `src/grammar/forms/hook-extra-noun.ts`, `src/grammar/forms/range-member-constructions.ts`, `src/grammar/forms/stacked-r-exempt-vowels.ts`, `src/forms/job-lists.ts`, `data/closed-words.csv`, `src/grammar/hooks/in-clause.ts`, `src/grammar/hooks/joined.ts`, `src/grammar/hooks/discourse.ts`, `src/parse/enforce.ts`, `src/parse/enforce-word.ts`, `src/parse/enforce-rows.ts`, `src/parse/morph-gloss-tables.ts`, `src/flashcards-letters.ts`, and the tests `src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`, `src/parse/resolve.test.ts`, `src/parse/morph-gloss.test.ts`, `src/forms/job-lists.test.ts`, `src/grammar/render-reserved.test.ts`, `src/grammar/check.test.ts`.
- C2, the pages (D7, D8, D9): `docs/grammar/intermediate/in-clause-hooks.md`, `docs/grammar/intermediate/ranges.md`, `docs/grammar/advanced/hooked-joins.md`, `docs/grammar/english.md`, `docs/grammar/cheat-sheets/joins-hooks.md`, `docs/meta/design-decisions.md`, `docs/meta/design-search.md`.
- C3, the checks (D10, D11, D12): no file of its own.

## Open files

None.

## Facts

- `uer` is the model: probed over 50 positions, it reads as a point-back everywhere but between two words with one role letter (the range), at the front of a sentence and after a clause join (`hookDiscourseStack`), and before a noun (`hookResumeNoun`). `zazozon uer wemem zahelan vezuvel.` is refused as `wNoHost`, `zazozon uer.` alone as `shortReplyNoSentence`, and `huerxual` as `hookedJoinTime`.
- `hookJob` (`src/parse/hook-jobs.ts`) already picks the range first and the point-back otherwise, for every vowel; only `stackedHookResume` (run in `src/parse/enforce.ts`) and `hookedJoinPointBack` (run in `src/parse/enforce-word.ts`) refuse the three.
- `parser.POINT_BACK_HOOKS` is a filter on `-r` over `parser.HOOK_EXTRA_NOUN`, so it takes the three in once their parts move there.
- Approach check: preflight, three cases of one recipe: kept, the three spellings are members of one set added in one edit, and the filter that reads them is the general change already.

## Decisions settled

- Glosses (autonomous, following the grammar): `toward.there` (the story's), `out-of.there` and `against.it`, each the hook's own label with the English the story's table gives.
- `parser.STACKED_R_EXEMPT_VOWELS` is deleted (autonomous, code shape): it listed the vowels `stackedHookResume` spares, and nothing reads it.
- The partner field `skipSide` is deleted (autonomous, code shape): `stackedHookResume` is the one row that uses it.
