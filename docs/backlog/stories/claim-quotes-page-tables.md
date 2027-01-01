---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "lookup",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `lookup`, audit `review`), from the 2026-12-31 refill (scouts S1 and S2): the check of the claims' quotes reads and splits each grammar page once, in place of once for each claim. No output changes.

It is `review` only because it touches five source files, where the kind's rule is about three. Each change is a few lines, and nothing on the always-review list is touched: the check compares the same quotes and prints the same messages.

## The change

`claimFindings` (`scripts/lib/grammar-rows-claims.ts:115`) checks the quotes of 6,353 claims, which cite only 331 sections on 110 pages. For each claim it works out the page's sections, its sentences and the section's normalized text again. Build each of these once, from the page's text, when first asked for:

1. **The page's text.** `readPage` in `runCheck` (`scripts/grammar-rows.ts:443`) keeps each page it read in a `Map` made inside that call, so the table lives for one check.
2. **A page's sections and sentences.** In `src/lint/claim-sentences.ts`, one function gives a page's `pageSections` and, when first asked, its `quoteUnits` (`src/grammar/cites.ts:99`). `quoteProblem` (`claim-sentences.ts:11`) and `tagsOf` (`grammar-rows-claims.ts:87`) both use it. Key it by page name, and build again when the markdown differs, so that a page edited in the same run is never stale.
3. **A section's normalized sentences.** In `quotesSentences` (`src/grammar/cites.ts:109`), keep them by the `QuoteUnits` object (a `WeakMap`) and then the section. `perSection` (`cites.ts:49`) has this shape already. It works only once step 2 keeps those objects.
4. **A section's normalized text and its tags.** `taggedQuote` (`src/forms/quote-tags.ts:28`) works both out from the section's text on each call, letter by letter in `tagsAt` (line 17). Keep them by the section's text.

`sentencesOf` (`grammar-rows-claims.ts:46`) also filters every claim for each sentence, which costs about 0.1 s. Leave it.

**Files:** `scripts/grammar-rows.ts`, `scripts/lib/grammar-rows-claims.ts`, `src/lint/claim-sentences.ts`, `src/grammar/cites.ts`, `src/forms/quote-tags.ts`, and the tests `scripts/lib/grammar-rows-claims.test.ts` and `src/forms/quote-tags.test.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-29/S2.md`, `## claim-quotes-page-tables`, and the section *For S2* of `S1.md` beside it. User CPU, with a prototype of all four tables:

| Command | Before | After |
|---|---|---|
| `scripts/grammar-rows.ts --check`, two runs | 24.2 and 23.8 s | 11.0 and 14.9 s |
| `scripts/grammar-rows.ts --rulings --check --render --prose` (the build job `grammar rows`), one pair | 32.6 s | 12.2 s |

- `claimFindings` was 15.3 of the 33.2 s in a profile of `--check`.
- The output of both commands was byte-identical before and after.
- The build runs the job whenever a grammar page or row changed, and authors run the check by hand after each row edit.

## Definition of Done

- `npm run -s grammar-rows -- --rulings --check --render --prose`, saved before and after, is byte-identical (`cmp`).
- The same holds, failure lines included, on a tree with one claim's quote cut short and one form tag removed from a quote, both edits undone after.
- `npm run -s grammar-rows -- --tag-claims` changes no file.
- `npm test -- scripts/lib/grammar-rows-claims.test.ts src/forms/quote-tags.test.ts src/grammar/cites.test.ts` passes, with a case for a page whose text changes between two calls.
- The commit message names the user CPU of the build job's command before and after.
- `npm run verify` passes.
