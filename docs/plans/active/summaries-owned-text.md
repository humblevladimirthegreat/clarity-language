# Summaries, owned text: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 done.

**Landable cut:** C6: D1, D2, D3, D4, D5, D7, D8, D9 and D11 hold through it.

## Work map

- D1 (owned text on a row, family row, pair exception, member row; shared sentences): C1, holds.
- D2 (noise and pending entries as owned sentences): C1, holds.
- D3 (order lists, a section owned by two files): C1, holds.
- D4 (listed pages, the render writes the summary line): C1, holds.
- D5 (`--render` with no `--write` fails a stale summary line and shows it): C1, holds.
- D6 (the bulk flag and its coverage report): C2, open.
- D7 (on a listed page, a cite may not quote a summary, and no verdict is read): C1, holds.
- D8 (the stamp on a listed page): C1, holds.
- D9 (`retie-docs` and `--forms` respell owned text): C6, holds.
- D10 (the summary lints, the outline, the agent files and the helper prompt on a listed page): C4, open.
- D11 (the bare cite with a reason): C1, holds.
- D12 (the summary-only report): C3, open.
- D13 (`causation.md` listed and rendered): C4, open.
- D14 (the docs): C5, open; the sections for C1 are written.
- D15 (`verify --since origin/main`): C5, open.

- C1 (D1, D2, D3, D4, D5, D7, D8, D11): landable. Done.
- C6 (D9): landable. Done.
- C2 (D6): landable.
- C3 (D12): landable.
- C4 (D10, D13): not landable (the agent summaries page does not say yet how a listed page's summary is edited).
- C5 (D14, D15): landable.

## Done items that hold

- D1, D2, D3, D4, D5, D7, D8, D11: phase 1, `src/grammar/summary-text.test.ts`. No page is listed yet, so D4 and D5 are shown on a fixture page.
- D9: phase 1, the *summary sentence a grammar file owns* tests in `src/forms/retie.test.ts` and `src/retie/retie-tokens.test.ts`; neither retie needed a change.

At the end of phase 1 the full `verify` passed, and `engine-diff --diff` gave 0 differences.

## Closed files

- `src/grammar/types.ts`
- `src/grammar/summary-text.ts`
- `src/grammar/summary-text.test.ts`
- `src/grammar/stamp.ts`
- `src/grammar/check.ts`
- `src/grammar/expand.ts`
- `src/lint/grammar-absolutes.ts`
- `src/forms/retie.test.ts`
- `src/retie/retie-tokens.test.ts`

## Clusters left

1. C2 (D6): `src/grammar/own-summaries.ts` (new, with its test), `scripts/grammar-rows.ts` (the bulk flag). Reads `src/grammar/add-verdicts.ts` and `src/grammar/mark-teaching.ts` for the source edits.
2. C3 (D12): `src/grammar/summary-only.ts` (new, with its test), `src/grammar/render.ts` (export `slotForms`), `scripts/grammar-rows.ts` (the report flag).
3. C4 (D10, D13): `src/grammar/causation/core.ts`, `docs/grammar/beginner/causation.md` (written by the tools only), `src/grammar/fixtures/expand-rows.jsonl` (by `UPDATE_GOLDEN=1`).
4. C5 (D14, D15): `docs/meta/grammar-tables.md`, `docs/meta/grammar-docs.md`.

## Open files

- `scripts/grammar-rows.ts`: the bulk flag (C2) and the report flag (C3), each in the `flags` spec (from line 59), `Args`, `parseArgs` (line 258) and `run` (line 1113). `parseArgs` refuses `--write` without `--render`, so the bulk flag needs that rule widened.
- `src/lint/grammar-literals.ts`: add the new modules of C2 and C3 to `EXEMPT` (line 26) and to the header comment above it.
- `src/grammar/render.ts`: export `slotForms` (line 335) for C3.
- `docs/meta/grammar-tables.md`: under *Tools* (line 243 on), a bullet for each new flag. *What a row holds*, *Cites and verdicts*, *Owned summary text* and *Section stamps* are written.
- `docs/meta/grammar-docs.md`: under *Agent summaries*, the *Keep it in step* and *Verdicts* bullets (lines 263 and 264): a listed page's summary is edited by editing its owner in `src/grammar/`, then `grammar-rows -- --render --write`, and no verdict is read there.

## Facts

**The fields** (`src/grammar/types.ts`):

- `agentText?: AgentText[]` on `ConstructionRow`, `MemberFields`, `WordRule`, `FamilyRow` and `PairException`. An entry is `{ anchor, says, name? }` (`OwnedText`) or `{ anchor, saidBy }` (`SharedText`).
- `GrammarFile.summaries` is `SummaryTexts`: `judged`, `noise`, `pending`, `rendered?: string[]`, `order?: { anchor, order: string[] }[]`. A noise or pending entry is `{ anchor, quote, why }` on a judged page and `{ anchor, says, why, name? }` on a rendered one.
- A bare cite is `{ anchor, noQuote }`. No row uses one yet.

**The functions** (`src/grammar/summary-text.ts`):

- `ownedSentences(files)`, `textOwners(file)`, `renderedPages(files)` (page to files), `textRef(sentence, fromFile)`, `pageSentences(page, files)` (anchor id to sentences in order), `renderedSummaries(page, files)` (anchor id to line, undefined for an unlisted page), `summaryLine(sentences)`, `summaryTextProblems(files)` and `pairName(pair)`.
- Give them `GRAMMAR_SOURCES`, not `GRAMMAR_FILES`: a folded group or a set row owns its text once, as written.
- `splitTagged(text)` (`src/lint/grammar-absolutes.ts`) splits a summary into sentences with the `{data-form=…}` tags kept; `splitSentences` drops them. `headingSummaries` drops the tags from its `text`, so take the raw line at its `line`.
- `learnerText(sections, section)` (`src/grammar/check.ts`) is a section's normalized text without its summary lines; a quote is summary-only when `sectionQuoteText` holds it and `learnerText` does not.
- `placeBlocks(markdown, blocks, summaries?)` takes every summary line under a heading out before it writes, so a listed page's heading with no owned sentence loses its line.

**What the check holds** (`summaryTextProblems`): one file lists a page; the order lists of a page sit in that file, one per section, naming every sentence; a listed page is not in `judged` and has no `quote` entry; owned text sits only on listed pages; `saidBy` names one sentence that another row owns.

**C2, the design settled so far:**

- The owner of a sentence is a family or set row where one covers the others, else the first row that backs it; every other quoting row gets a `saidBy`. A sentence no row backs goes to the noise or pending entry that quotes it, with the entry's `why`. A sentence with neither is reported, and `--write` is refused.
- Compare quotes with `quotesNormalized`, as the verdicts do: a cite may quote part of a sentence, and an entry may cover more than one.
- `--write` also moves the page from `summaries.judged` to `summaries.rendered`, turns its entries' `quote` into `says`, and drops each summary quote of a row that quotes the same section's prose too. A row's first cite is where the row sits: when it is the one dropped, put a prose quote of the same section in its place, or the block moves. A row with only a summary quote keeps it and is listed, and the check then fails it until it is rehomed.
- The coverage report compares the summaries at a base commit (`--base REF`, by default the fork from `main`) with the render, by section, and is written with `tmpPath()`. No shared fork-point helper turned up in `scripts/lib`; look in `scripts/engine-diff.ts` and what it imports before writing one.
- An entry that quotes a page must not be left for a listed page, and `addVerdicts` writes only `quote` entries, so the bulk writer needs its own edits. `rowId`, `property`, `isText` and `lineIndent` (`src/grammar/mark-teaching.ts`) find a row's literal.

**C3, the design settled so far:** a report per page and band, never a failure, of each row-section pair whose every quote into the section is summary-only. The epic counted 567 pairs over 286 rows on 2026-12-22, which checks the counting. Each pair lists the section's prose sentences that hold one of the row's forms, its examples that are the row's witnesses (`sectionExamples` and `standsIn`, `src/grammar/teaching.ts`), and its table rows that hold one of its forms. Also count the pairs by which of the three their section offers, since decision 5 of the epic names that count. A row with no form in the inventory (a `predicate` row, say) needs another source of forms, such as the code spans of its own summary quotes.

**C4, `causation.md`:** two headings with summaries, `#if` and `#only-if`. Every sentence is quoted by a row, noise entry or pending entry in `src/grammar/causation/core.ts`; `src/grammar/hinge.ts` cites the page with anchors only. Every row that quotes a summary there quotes the section's prose too. Listing the page makes its three stamps stale (`#if` twice, `#only-if`), so run `--confirm causation.md#if causation.md#only-if`. A prose sentence with an absolute may lose its verdict when a summary quote that backed it is dropped; `--prose` names it.

## Decisions settled

1. **Field names** (Autonomous). As under *Facts*. The story leaves them to the phase owner.
2. **How a sentence is named** (Autonomous). `OWNER`, `#NAME`, ` (FILE)`. A stated name keeps a shared sentence's reference right when a sentence is put in before it, which a count would not.
3. **Which file holds a section's order list** (Autonomous). The file that lists the page in `summaries.rendered`, so one page's lists stay together.
4. **A word rule may own text too** (Autonomous). The verdicts count its cites as backing, as they count a construction row's.
5. **A listed heading with no owned sentence loses its line** (Autonomous). The line is the render of its owners, and `lint:agent-summaries` fails the heading that then has none.
