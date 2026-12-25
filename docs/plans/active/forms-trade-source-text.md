# Handoff: forms-trade-source-text

**Status:** IN PROGRESS, 2026-12-25, phase 1 done (C1, C2, C3)
**Landable cut:** C3: D2 holds through it

## Work map

- D1 (after a trade of `concrete` and `named` is committed and retied, no test fails on a spelling the retie left; a test holds one case of each kind): the retie and its test are built (C1, C2); the tests a traded tree still fails are C5, open
- D2 (`LEXICAL_ENDING_FORMS` by set and job): C3, holds
- D3 (tests under `src/forms/` and `src/retie/` build their spellings from the inventory): C4, open
- D4 (`npm run engine-diff -- --diff` clean on the untraded tree): C5, open; no engine module has changed so far, and phase 1 did not run it

- C1 (D1): landable. The retie's source walk. Done.
- C2 (D1): landable. JSON and text files in the walk. Done.
- C3 (D2): landable. The flashcards' lexical endings. Done.
- C4 (D3): landable. The 30 test files of `src/forms/` and `src/retie/` that fail on the traded tree.
- C5 (D1, D4): landable. The 134 test files elsewhere that the traded tree still fails, and the last trial run.

## Done items that hold

- D2: phase 1 (`lexicalEndingForms()`, `src/flashcards.ts`; `src/flashcards.test.ts`)

## Closed files

- `src/flashcards.ts`
- `src/forms/moved-text.ts`
- `scripts/lib/retie-inputs.ts`

## Clusters left

1. C4 (D3): the tests of `src/forms/` that fail: `code-respell`, `drill`, `inventory-isolation`, `respell`, `retie`, `map`, `word-shape-rows`, `fragments`, `inventory`, `moved-inventory`, `name-labels`, `series-parts`, `spelling`, `tag-fragments`, `word-blocks`, `word-codes`, `word-endings`, `word-grammar`, `word-shape-rules`, `word-shape`, `word`, `closed-trade`, `ending-trade`, `hook-compound-trade`, `retie-committed`, `role-trade`, `series-trade`, `vowel-trade`; and two of `src/retie/`. The retie skips both folders. `retie-source.test.ts` trades by letters too, so it needs the same treatment.
2. C5 (D1, D4): 25 test files in `src/interpret/`, 11 each in `src/parse/` and `scripts/lib/design-search/`, 10 in `src/grammar/`, 9 in `src/find/`, 8 in `src/`, and 60 in smaller groups. Sort them by cause first (**Facts**), and take a cause in the retie (`src/forms/retie-source.ts`) before a file by hand.

## Open files

- `src/forms/retie-source.ts`: what C5's causes ask of the walk; `readingOf`, `byContext` and `namesJob` hold the rules.
- `src/forms/retie-source.test.ts`: C4 (its spellings from the inventory), and a case for each rule C5 adds.

## Facts

- **The measure** is a scratch worktree, `tmp/scratch/trial` (detached, `node_modules` and `.venv` linked to the main checkout), and `tmp/scratch/cycle.sh 1e9f2cf1d N`: it resets the scratch tree to its commit of the trade, copies every file this branch changed since `1f97dd5d4` (committed or not), retieing with them (log `tmp/scratch/trial/tmp/retieN.log`), confirms the stamps and commits. Then `npm test` in the scratch tree (about 5 minutes), and `python3 -I tmp/scratch/list.py LOG REGEX WIDTH` lists each failing file with its first error. If the run's rebase changed the fork, make the scratch tree again: trade `concrete` and `named` in `src/grammar/forms/word-ending-constructions.ts`, `grammar-sets -- --write`, `generate:word`, commit, `npm run forms -- --map HEAD~1`.
- **The count:** 5,818 failing tests in 364 files with `main`'s retie; 485 in 164 files with this phase's. The list of the 164 with their first errors is `tmp/scratch/trial-fails.txt` (untracked).
- **Causes seen in the 164,** by their first errors only, none traced: a name's English written by an engine with the old ending while the test expects the new one (*actual `Azozon.`, expected `Azozol.`*: `src/interpret/run.test.ts`, `solve.test.ts`, `solve-fill.test.ts`, `reply.test.ts`), which is an engine or a fixture and not the literal; sets keyed by hook spelling in tests (`an is no member of overlay.joinRelation`); a wrong form a test holds on purpose, or an invented root (`gwedovon`, `hanurul`), moved in one place and not in another; one-letter endings alone (`"l"`), which the walk never moves; solver goldens (`solve-links.txt`: `unused 'link edge:hook "an"'`), which stops the retie's `UPDATE_GOLDEN` step. Some may belong to `forms-trade-generators`, `forms-trade-ending-tests` and `forms-trade-oracle`.
- **API:** `respellSourceForms(source, file, ctx, names?, quotes?)` returns `{ text, changes, lines, messages }`; `quotes` is `MovedQuotes` (`page(page, quote)`, `message(text)`), built with `quotesOf([{ before, after }])` from `src/forms/moved-text.ts`. `respellTextForms(text, ctx, names)` is for `.gloss`, `.tsv` and `.txt`. `walkForms` (`scripts/lib/retie-forms.ts`) takes `inputs.textFiles`, reads `src/grammar/` before the rest, and skips `*.generated.ts`.
- `docs/meta/procedures/retie.md#closed-forms` states the rules (*Source, JSON and text files*).

## Decisions settled

- **What reads a literal as Ageben** (autonomous, Implementation): one general rule in the walk (every word parses, and one is no common English word; an English-spelled word alone goes by what is around it), not a case per file, since the kinds are cases of one recipe.
- **A row's quote moves by aligning the page before and after,** letter run by letter run (autonomous, Implementation), so it equals the page whatever moved in it; a tag-less quote could not be read by itself.
