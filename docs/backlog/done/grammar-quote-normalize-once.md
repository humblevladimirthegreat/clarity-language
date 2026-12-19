---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "tooling"
  ],
  "kind": "lookup",
  "audit": "review"
}
---
A `lookup` of standing epic `optimization.md`, from the 2026-12-18 refill (scout S2: its `grammar-quote-normalize-once`, carried from the 2026-12-16 `## Left out`, merged with its `prose-cites-by-page`, since both change `src/lint/grammar-absolutes.ts`): normalize each cited section's text and each cite's quote once, index the cites by page, and find lines through `lineIndex`, in the `grammar rows` verify job. Output never changes.

## The change

Every memo and index below is built from its source (the page text and the cite rows) when first asked for, and is never edited by hand.

1. **Section text once.** In `src/grammar/check.ts`, add and export `sectionQuoteText(sections: { markdown: string }, section: Section): string`, which returns `normalizeQuote(sections.markdown.slice(section.offset, section.end))` (`normalizeQuote` is at `check.ts:810-812`), memoized in a module-level `WeakMap<object, Map<Section, string>>` keyed by the `sections` object and then the section (`Section` is the type `src/lint/learning-order.ts` exports). Use it in `citeProblem` (`check.ts:819-830`, the normalization at 827-828), and in `verdictProblems` (`src/lint/grammar-absolutes.ts:155`) when `key === "prose"`. For `"summaries"`, `held` calls `headingSummaries(s.markdown)` (line 141) once per verdict: memoize that per `s` in a local `Map` inside `verdictProblems`, keeping `normalizeQuote` of the summary text.
2. **Quotes once per page.** `judgeSentence` (`grammar-absolutes.ts:269`) normalizes the sentence (line 270) and calls `quotes` (lines 256-260), which normalizes each cite's and entry's quote again for every sentence. It serves `proseFindings` (line 310) and `summaryVerdicts` (`src/lint/summary-verdicts.ts:22`). Add an exported `normalizedQuotes(onPage, entries)` that returns the two arrays paired with their normalized `q`; have `proseFindings` and `summaryVerdicts` (`summary-verdicts.ts:17`) build it once per page and pass it to `judgeSentence`. `quotes(quote, norm)` keeps its signature for its tests and callers; add a sibling that takes the normalized `q`. The `.filter` calls at lines 271 and 274 then keep the same cites in the same order.
3. **Cites by page.** `onPage` (`grammar-absolutes.ts:285-290`) filters all row cites and every verdict entry with `splitAnchor`, once per page. Give it a module-level `WeakMap<readonly RowCite[], Map<string, RowCite[]>>` that groups the cites by `splitAnchor(c.anchor).page` in their original order, and a second one on the `options.verdicts` array for the entries; return a `.slice()` of the group, or `[]` for a page with none.
4. **Lines through the index.** In `proseFindings`, replace `lineAt` (line 317, `markdown.slice(0, offset).split("\n").length`) with `const lineAt = lineIndex(markdown)` (`src/retie/tokens.ts:342`), built once per call; it gives the same 1-based line for every offset.
5. **Tests.** In `src/grammar/check.test.ts`: `sectionQuoteText` equals `normalizeQuote` of the slice, and a second call returns the same string. In `src/lint/grammar-absolutes.test.ts`: `onPage` gives the same cites, in the same order, as a plain filter on a fixture with cites on two pages.

**Files:** `src/grammar/check.ts`, `src/lint/grammar-absolutes.ts`, `src/lint/summary-verdicts.ts`, and the tests `src/grammar/check.test.ts`, `src/lint/grammar-absolutes.test.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-18/S2.md`, `## grammar-quote-normalize-once` and `## prose-cites-by-page`. The `grammar rows` job (`npx --no-install tsx scripts/grammar-rows.ts --rulings --check --render --prose`, `scripts/lib/build-jobs.ts:124`) took 6.6 s in the last verify.

- The cite check over the 5,554 quoted row cites takes 359 ms, against 29 ms with the section text memoized.
- Over the 117 judged pages, `judgeSentence` makes 135,618 quote normalizations (15.6 MB) for 1,712 sentences: 76 ms, against 11 ms normalized once per page.
- `onPage`'s 236 calls take 64 ms, against 2.1 ms with an index by page; `lineAt` takes 26 ms for 1,712 findings, against 6.4 ms through `lineIndex`.
- Profile of the job: `normalizeQuote` 433 ms inclusive, `citeProblem` 307 ms, `quotes` 238 ms, `judgeSentence` 675 ms, `onPage` 89 ms.
- Expected saving: about 0.45 s a run.

## Definition of Done

- Before the change, `npx --no-install tsx scripts/grammar-rows.ts --rulings --check --render --prose > tmp/scratch/gq-before.txt 2>&1; echo $?` and `npx --no-install tsx scripts/grammar-rows.ts --form-triggers > tmp/scratch/gq-ft-before.txt 2>&1; echo $?` are saved, with a copy of `tmp/logs/grammar-rows-summaries.txt`; after it, the same commands give the same exit codes, and `cmp` of each of the three pairs prints nothing.
- `npm run engine-diff -- --save --reuse` before the change, and `npm run engine-diff -- --diff` after it, shows no difference.
- `npm test -- src/grammar/check.test.ts src/lint/grammar-absolutes.test.ts src/lint/summary-verdicts.test.ts` passes, with the new tests.

**Audit:** moved to review: the `lookup` kind allows about 3 files at most, and this story touches 5 (`check.ts`, `grammar-absolutes.ts`, `summary-verdicts.ts` and two test files). It merges two scout candidates into four separate changes, and its step 2 changes what the exported `judgeSentence` takes. Its figures reproduce: the scout's S2 probes give 5,554 cites, 336 against 30 ms, 65 against 5 ms, 57.3 against 2.0 ms, and 22.6 against 5.4 ms.
