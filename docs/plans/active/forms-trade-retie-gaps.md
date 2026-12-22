**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (retie respells the three inventory CSVs, a hook compound by its parts, leaves code spans in headings alone, runs `grammar-exceptions -- --write`; a test on a trade of `concrete` and `named`): split as D1a (the respeller: hook compound by parts, heading code spans) in C3, and D1b (the CSVs, `grammar-exceptions`) in C4. Open.
- D2 (a trade's steps regenerate the word grammar; `retie.md#closed-forms` says so): C4. Open.
- D3 (a name's label spelled one way under a trade, build and candidate; the oracle's expected side respelled; `engine-diff --forms` on the trade reports no undeclared change and loses no case): split as D3a (the label, in the build's glosses, its readers and the drill's `forward`) in C2, and D3b (the acceptance run) in C5. Open.
- D4 (no engine code reads an ending of the word-ending set by its letter): C1. Open.
- D5 (`engine-diff --diff` reports no reading changed on the untraded tree): C5. Open.

- C1 (D4): landable.
- C2 (D3a): landable.
- C3 (D1a): landable.
- C4 (D1b, D2): landable.
- C5 (D3b, D5): landable.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1 (D4), the three letter tests**, owner: `src/flashcards-sets.ts:44` (`endsWith("m")`, the abstract ending), `src/english-helper/detectors.ts:246` (`endsWith("l")`, the concrete ending), `src/retie/markdown.ts:125-127` (the filler ending `l` of a cut template word, the concrete ending). Each names the job through `endingCode(ENDING.…)` / `endingSpelling` (`src/parse/ending-jobs.ts`), as `forms-fixed-codes` did.
2. **C2 (D3a), name labels**, leaf: `src/parse/gloss-labels.ts:24-40` (`nameRoot` / `nameRoots` strip a literal `n`), `src/parse/gloss-leaf-name.ts` (appends `"ln"` / `"n"`), `src/parse/gloss-leaf-resume.ts:45`, `src/parse/gloss-leaf-greeting.ts:16`, `src/parse/morph-gloss-labels.ts:920-923` (`titleAgebenName`, already `endingSpelling(ENDING.named, inventory)`), `src/retie/source.ts:425-431,525-531` (its own `nameRoot`), `src/forms/drill.ts:130-170` (`wordTrade`, `forward`: the base value carried through the trade, which must respell a name label), `src/forms/ending-trade.test.ts` (asserts `z-Azozon` for traded `zazozol`, which this decision changes). The page morph lines under a trade: `src/regloss.ts` and `src/parse/gloss-doc-misses.ts` read them; whether the retie must respell a page's name labels is C2's to find and settle.
3. **C3 (D1a), the respeller**, leaf: `src/forms/respell.ts:52-136` (`slotSpelledAs`, `spellPart`, `spellParts`), `src/forms/parts.ts:228-233` (the `hookCompound` layout: `root`, `leftEnding`, `hook`), `src/forms/retie.ts:169-226` (`respellMarkdownForms`: code spans in headings), `src/forms/respell.test.ts`, `src/forms/retie.test.ts`.
4. **C4 (D1b, D2), the retie and the trade's steps**, leaf: `scripts/lib/retie-forms.ts` (the walk; add the CSVs and `grammar-exceptions -- --write` to the generators at its end), `scripts/lib/retie-forms.test.ts`, `scripts/forms.ts:78-90` (`writeMap`), `docs/meta/procedures/retie.md:21-32`; new code for the CSV respell may go in a new `src/forms/retie-data.ts` with its test.
5. **C5 (D3b, D5), the acceptance**, owner, after C2 to C4: a candidate trading `concrete` and `named` (the format of `docs/meta/design-search.md#building`), `npm run engine-diff -- --forms FILE` with no undeclared change and no lost case, then `npm run engine-diff -- --diff` with no reading changed. Fixes go to the file at fault, named under Incidents.

## Open files

none.

## Facts

- `forms-fixed-codes` and `forms-job-closed-sets` have landed (both in `docs/backlog/done/`).
- The word-ending set is `parser.WORD_ENDING_CONSTRUCTIONS` (`ENDING_SET`, `src/parse/ending-jobs.ts:11`); `endingSpelling(ending, inventory)` and `endingCode(ending)` give a job's spelling.
- `src/forms/ending-trade.test.ts` trades the table in-process (own test process) and builds the word parser from it; a test of a committed trade can follow it.
- The oracle is `scripts/lib/design-search/oracle.ts`: `judged` carries the base value forward with `forward(base, text, wordTrade(text, to), to)` from `src/forms/drill.ts`.
- `data/lexicon-compounds.csv` columns: `stem,left,join,right,concrete,abstract,mnemonic,core`; the hook compound row `owurolul,owuro,l,ul` (`join` the cited ending, `right` the hook). `data/closed-words.csv` spells in `form`; `data/lexicon-overlays.csv` in `sense_form`.
- Approach check: preflight: kept, no recipe repeats over files (C1's three letter tests each touch one file).

## Decisions settled

1. **A name's label under a trade** (Autonomous, Following the grammar): the label is the name as written, so it takes the traded ending (`zazozol` is glossed `z-Azozol`), as `titleAgebenName` already spells it from the inventory; the readers that rebuild a word from a label (`nameRoot`, `nameLeaf`) take the named ending from the inventory, and the oracle's expected side is respelled to it. The Definition of Done names that respelling, and `glosses.md` glosses a name by its spelling.
2. **How a trade's steps regenerate the word grammar** (Autonomous, Code shape): `npm run forms -- --map REV` runs `grammar-sets -- --write` and `generate:word` itself before it reads the tree's inventory, and says to commit what they wrote with the trade; `retie.md#closed-forms` says so.
