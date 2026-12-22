**Status:** IN PROGRESS, 2026-12-22, phase 1 done.
**Landable cut:** C5: D1, D2 and D4 hold through it.

## Work map

- D1 (retie respells the three inventory CSVs, a hook compound by its parts, leaves code spans in headings alone, runs `grammar-exceptions -- --write`; tests on a trade): C3, C4, C5. Holds.
- D2 (a trade's steps regenerate the word grammar; `retie.md#closed-forms` says so): C4. Holds.
- D3 (a name's label spelled one way under a trade; the oracle's expected side respelled; `engine-diff --forms` on the trade reports no undeclared change and loses no case): the label is C2 (done); what is left is the hook compound under the traded grammar (C6) and the acceptance run (C7). Open.
- D4 (no engine code reads an ending of the word-ending set by its letter): C1. Holds.
- D5 (`engine-diff --diff` reports no reading changed on the untraded tree): 0 differences at the end of phase 1; C7 runs it again after C6. Open.

- C1 (D4): landable.
- C2 (D3, the label): landable.
- C3 (D1, the respeller): landable.
- C4 (D1, D2): landable.
- C5 (D1, morph-line labels): landable.
- C6 (D3, hook compounds under a trade): landable.
- C7 (D3, D5, the acceptance): landable.

## Done items that hold

- D1: C3 (`src/forms/respell.test.ts`, `src/forms/retie.test.ts`), C4 (`src/forms/retie-data.test.ts`, `scripts/lib/retie-forms.test.ts`), C5 (`scripts/lib/retie-forms.test.ts`, the morph-line name labels).
- D2: C4 (`forms --map` regenerates the word grammar; run by hand on a trial trade in its worktree, no `UnspelledWord`); `retie.md#closed-forms` says so.
- D4: C1 (`src/flashcards-sets.ts`, `src/english-helper/detectors.ts`, `src/retie/markdown.ts` name the job through `endingCode(ENDING.…)`).

## Closed files

- `src/flashcards-sets.ts`
- `src/english-helper/detectors.ts`
- `src/retie/markdown.ts`
- `src/parse/gloss-labels.ts`
- `src/parse/gloss-leaf-name.ts`
- `src/parse/gloss-leaf-greeting.ts`
- `src/parse/gloss-inverse.ts`
- `src/realize/realize.ts`
- `src/retie/source.ts`
- `src/forms/drill.ts`
- `src/forms/drill.test.ts`
- `src/forms/ending-trade.test.ts`
- `src/forms/name-labels.ts`
- `src/forms/name-labels.test.ts`
- `src/forms/retie.ts`
- `src/forms/retie.test.ts`
- `src/forms/retie-data.ts`
- `src/forms/retie-data.test.ts`
- `scripts/lib/retie-forms.ts`
- `scripts/lib/retie-forms.test.ts`
- `scripts/forms.ts`
- `docs/meta/procedures/retie.md`

## Clusters left

1. **C6 (D3), a hook compound under the traded grammar.** Files: `src/parse/hook-compounds.ts:95-110` (`hookCompoundFromMorph`: a content word of one root splits as a hook compound only when its word ending is `concrete` or `abstract`, through `parseHookCompoundCite(root + endingCode(ending), inventory)`), the `hookCompound` label in `src/parse/morph-gloss-labels.ts` (grep `hookCompound`), and, if the settled spelling differs from C3's, `src/forms/respell.ts` (`respellerParts`, `slotSpelledAs`) with `src/forms/respell.test.ts`. The problem: the extra-noun hooks are their own set with literal spellings (`parser.HOOK_EXTRA_NOUN`, `src/grammar/forms/hook-extra-noun.ts`: `from` is `ul`, `fromNamed` `un`, `toward` `oel`), and the epic has a trade of one set move only that set's spellings, so under the trade `owurolul` respells to `owuronul` (cited ending traded, hook kept). But the word grammar reads the hook's last letter as the word's ending: under the trade `l` is `named`, so the parser no longer finds the hook compound. C3's probes on the traded grammar: `zazozol dabowum vowuronuel.` glosses `v-Owurol` (untraded `v-traverse`); `zazozol dezahon vowuronul.` fails with `UnknownWordError` (root `owuronu`); `zalazul guoxowuronul.` reads `g-against-x-Owuronul` (untraded `g-against-x-leave`). Settle first what the word ending of a hook compound is when its hook's last letter spells another ending (the reading the untraded tree gives must come out the same: the oracle carries it forward), through `settle-decision`; a choice that needs a reading no page states is the user's. Then make the parser split it by its parts, with a test on the in-process trade (`src/forms/ending-trade.test.ts` is closed: add a sibling test file, `// test-process: own`).
2. **C7 (D3, D5), the acceptance.** Write a candidate trading `concrete` and `named` (the format of `docs/meta/design-search.md#building`; C2's leaf wrote one as `tmp/scratch/c2-candidate.json` in a worktree since removed), run `npm run engine-diff -- --forms FILE`: it must report no undeclared change and lose no case. Then `npm run engine-diff -- --diff` (D5) and the full `verify`. Fix any failure in the file at fault, naming a closed file under Incidents.

## Open files

none.

## Facts

- `src/forms/name-labels.ts` exports `nameLabel(root, inventory)`, `nameLabelStem(piece, named)`, `respellNameLabels(text, from, to)` (`from` / `to` the old and new spellings of `named`; leaves quoted payloads alone), `codeNameLabels(text, inventory)` and `spelledNameLabels(text, inventory)`; `spelledGloss(gloss, tables)` is in `src/parse/gloss-inverse.ts`. The gloss index and the realizer gloss under the code tables, so their labels end in the code `n`; the parse labels with the inventory's spelling; `glossToAgeben` reads a gloss labelled either way and `spellGloss` (realize.ts) relabels.
- The committed tree labelled with `n` because the house-cast labels (Azozon, Alazun, Ahelan) came from `houseCast()` → `namedEnglish` (`src/closed-roots.ts:166`), which appends a literal `n`; the label sites now call `nameLabel`. `namedEnglish` itself still appends `n`: it is the English name, which a trade leaves alone.
- `forward` (`src/forms/drill.ts`) respells name labels in the base value, so `scripts/lib/design-search/oracle.ts` needed no change. With C2 alone, `engine-diff --forms` on the trade went from 2732 undeclared changes to 10, all from `zazozon dabowum vowuroluel.` (C6's case).
- `src/forms/respell.ts` exports `respellerParts(word: MorphWord): WordPart[]` (a word's root before its ending split as `root` + `leftEnding` + `hook` when `parseHookCompoundCite` splits it); `slotSpelledAs` maps `leftEnding` to the ending map; a hook moves only through `slots.hook`. Under the trade: `owurolul` → `owuronul`, `vowuroluel` → `vowuronuel`, `guoxowurolul` → `guoxowuronul`.
- `src/forms/retie-data.ts` exports `RETIE_DATA_FILES`, `respellClosedWordsCsv`, `respellOverlaysCsv`, `respellCompoundsCsv`, `respellDataCsv(file, text, ctx)`, each returning `{ text, changes, lines }`; a compound row moves by its parts only when the respeller moves its stem (stem by `respellWordAlone`, `join` by `to.slots.ending`, `right` by `to.slots.hook`). On a trial trade the dry run respelled 11 closed words, 79 overlay sense forms and 4 hook compound rows (each with a warning until C3 merged; with C3 all 20 hook rows should move with none).
- `scripts/lib/retie-forms.ts` exports `FORMS_REGENERATE` (`grammar-sets`, `grammar-exceptions`, `grammar-rows --render`, `cheat-sheet-blocks`, in that order) and `respellMorphNameLabels(markdown, map)` (each morph line `extractMorphPairs` finds, its name labels respelled when the map moves `named`).
- `scripts/forms.ts` `writeMap` runs `grammar-sets --write` and, when `word.peggy` changed or is newer than its parser, `generate:word`; when either wrote anything it writes the map from a fresh `npm run forms -- --map REV`, since the loaded modules are stale, and says to commit what they wrote with the trade.
- A heading's code span of more than one word that holds a common English word stays as written (a `review` line); a one-word span (`hal`) is respelled, so heading ids still move.
- Approach check: preflight: kept, no recipe repeats over files (C1's three letter tests each touch one file).

## Decisions settled

1. **A name's label under a trade** (Autonomous, Following the grammar): the label is the name as written, so it takes the traded ending (`zazozol` is glossed `z-Azozol`); readers that rebuild a word from a label take the named ending from the code or the inventory, and the oracle's expected side is respelled to it. The Definition of Done names that respelling, and `glosses.md` glosses a name by its spelling. Page morph lines follow (C5); English prose and translations keep the name.
2. **How a trade's steps regenerate the word grammar** (Autonomous, Code shape): `npm run forms -- --map REV` runs `grammar-sets -- --write` and `generate:word` itself and says to commit their output with the trade; `retie.md#closed-forms` says so.
3. **A dictionary compound's inner ending** (Autonomous, Following the grammar, medium): a dictionary compound is a listed stem looked up whole (`compounds.md`), and the respeller reads it as one root, so a trade of endings leaves its stem and `join` as listed (`zerulalogobal` → `zerulalogoban`, its inner `l` kept); pages and the CSV agree. `retie.md#closed-forms` says so under *Not respelled*.
