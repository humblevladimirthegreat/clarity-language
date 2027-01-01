# claim-quotes-page-tables: handoff

**Status:** IN PROGRESS, 2027-01-01, phase 1.
**Landable cut:** none (C1, the only cluster, is not built yet)

## Work map

- D1 (the build job's output is byte-identical before and after): C1, open.
- D2 (the same on a tree with one quote cut short and one form tag removed): C1, open.
- D3 (`--tag-claims` changes no file): C1, open.
- D4 (the three test files pass, with a case for a page whose text changes between two calls): C1, open.
- D5 (the commit message names the job's user CPU before and after): C1, open.
- D6 (`npm run verify` passes): C1, open.

Clusters:

- C1 (D1, D2, D3, D4, D5, D6): landable. One cluster, since the kept sentences of a section need the kept page tables. Forecast: 1 phase, as the story's `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5, D6): `scripts/grammar-rows.ts` (`readPage` in `runCheck`), `scripts/lib/grammar-rows-claims.ts` (`tagsOf`), `src/lint/claim-sentences.ts` (`quoteProblem`), `src/grammar/cites.ts` (`quotesSentences`), `src/forms/quote-tags.ts` (`taggedQuote`), and the tests `scripts/lib/grammar-rows-claims.test.ts`, `src/forms/quote-tags.test.ts`, `src/grammar/cites.test.ts`.

## Open files

None.

## Facts

- The story's *The change* settles the four tables and their keys.

## Decisions settled

None: the story leaves no decision open.
