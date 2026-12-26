# A row quotes whole sentences

**Status:** IN PROGRESS, 2026-12-26, phase 1.

**Landable cut:** none (nothing is built yet)

## Work map

The Done items of `row-quotes-whole.md`, in its order:

- D1: the row check fails a quote that is no whole sentence, table row or list item, with a test of each: C1, open.
- D2: a script widened the quotes, its diff alone in a commit: C1, open.
- D3: every row's quote passes: C1, open.
- D4: every quote that left out more than an example or a word or two was looked at, and the limiting ones are listed here: C2, open.
- D5: each of those rows says as much as its sentence, or the difference is settled: C2, open.
- D6: no sentence loses its verdict, and no generated block or summary changes but where a row did: C1 and C2, open.
- D7: `docs/meta/grammar-tables.md#verdicts` says what a row may quote: C1, open.
- D8: `npm run engine-diff -- --diff` shows no changed reading: C2, open.
- D9: `npm run build` passes: C2, open.
- D10: `npm run verify -- --since origin/main` passes: C2, open.

Measured on the fork commit: 2,290 different quotes of rows, 1,847 of them whole, 443 not (391 inside one sentence, 26 inside a table row, 26 over several sentences, in a code block or in an example). Of the 391, 280 leave out more than six words, 67 nothing but a mark, a list marker or a `:::` line.

- C1 (D1, D2, D3, D6, D7): landable. The quote check in a module of its own, the script's widening, the check on every row, the page. About 45k.
- C2 (D4, D5, D8, D9, D10): landable. The reading of the widened quotes against their rows, what it settles, and the landing. About 90k.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D6, D7): `src/grammar/check.ts` (the cites part), `src/lint/claim-sentences.ts`, `src/lint/grammar-absolutes.ts` (the sentence splitter), `src/interpret/word-test-quotes.ts`, their tests, `docs/meta/grammar-tables.md`, `docs/meta/solver.md`, and every file under `src/grammar/` with a partial quote.
2. C2 (D4, D5, D6, D8, D9, D10): the rows under `src/grammar/` whose sentence says more than they do, and their pages under `docs/grammar/`.

## Open files

None.

## Facts

- `npm run verify -- --baseline --harness` was started on the fork commit.
- Two follow-ups are part of C1: `quoteProblem` joins an `<a id>` line and a sentence that ends in `.*` to the next sentence, and `wholeSentences` (`src/interpret/word-test-quotes.ts`) is a second form of the same check.

## Decisions settled

- **An example or a code line is no quote** (autonomous, following the story): the check fails it as the Done item says. One example (`joins.md#negation-u`) and four rules in the code block of `solver.md#encoding` were quoted. The first five rows quote a sentence of the section, and the rules become list items on `solver.md`, each with what it says.
- **One general change** (autonomous): the widening is one script over every quote, and the check is one function for rows, claims and truth rules. The reading of what the widened sentence says is one row at a time, since only reading finds it.
