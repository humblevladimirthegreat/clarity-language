# forms-word-grammar: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 2 done (C2, and C3's first part: the sets that name another's members).
**Landable cut:** C3: D1, D2, D3, D4 and D8 hold through it (and D5, D9, D10 at its end)

Story `forms-word-grammar.md`, epic `forms-from-rows.md#word-grammar`. Forecast from the map: 4 phases (C1 took phase 1; C2 and C3 phase 2; C6 and C7 phase 3; C8 and the close phase 4).

## Work map

- D1 (blocks from the form tables, by a mode of `grammar-sets`, first commit fenced): C1, holds.
- D2 (the build fails a stale block): C1, holds.
- D3 (the build fails a letter literal outside a block, unless `form:`): C1, holds.
- D4 (a word parser generated in memory for another inventory; no browser entry reaches it): C2, holds.
- D5 (`src/parse/word.test.ts` passes unchanged): C5, checked after every cluster; held after C3.
- D6 (the drill reports every spelling set row-driven, held-back members named with their row): C3 done, C6 and C7 open.
- D7 (`npm test` runs the drill on a sample of sets within the test budget): C8, open.
- D8 (grammar tables states which word-grammar rules are generated and how): C4 and C2, holds; C3 adds any drill rule it changes to `### The forms drill`.
- D9 (`engine-diff --diff` zero): C5, checked after every cluster; 0 differences after C3.
- D10 (`verify --changed` passes): C5, checked after every cluster; full `verify` PASS at phase 2's end.

- C1 (D1, D2, D3): landable (the blocks write what the hand-written rules said; engine-diff 0).
- C2 (D4): landable (the default parser is unchanged; another inventory gets its own).
- C3 (D6, part): landable (each set fixed is a whole change).
- C6 (D6, part): landable (each set fixed is a whole change).
- C7 (D6, part): landable (each set fixed is a whole change).
- C8 (D7, D6's baseline): landable (the baseline is saved last).
- C4 (D8): landable.
- C5 (D5, D9, D10): landable (the close: the checks only).

## Done items that hold

- D1: phase 1, commits `d444ce37d` (the mode and the markers) and `621c4974b` (`grammar-sets -- --write` and `generate:word` alone); `src/parse/word-blocks.test.ts`.
- D2: phase 1, `grammarFindings` in `scripts/lint-form-literals.ts` (the build's `lint form literals`), tested in `scripts/lint-form-literals.test.ts`.
- D3: phase 1, the same lint and test.
- D4: phase 2, `src/parse/word-grammar.test.ts` (a traded `form.roleLetter` gets its own parser, read as the default's codes; the tables refuse it with no parser) and `src/browser-entries.test.ts` (`DEV_ONLY`: no entry reaches `src/parse/word-grammar.ts`).
- D8: phase 1 (`#word-grammar`) and phase 2 (its in-memory paragraph), `docs/meta/grammar-tables.md`.

## Closed files

- `scripts/grammar-sets.ts`
- `scripts/grammar-sets.test.ts`
- `scripts/lint-form-literals.ts`
- `scripts/lint-form-literals.test.ts`
- `src/parse/word-blocks.test.ts`
- `src/grammar/forms/letter.ts`
- `src/grammar/forms/letter-name.ts`
- `src/grammar/forms/vowel-series.ts`
- `src/grammar/forms/word-mark.ts`
- `src/grammar/forms/plural-mark.ts`
- `src/grammar/forms/number-word.ts`
- `src/forms/tables.ts`
- `src/retie/retie-tokens.test.ts`
- `src/retie/drift.test.ts`
- `docs/meta/procedures/conducting.md`
- `src/parse/word.ts`
- `src/parse/word-grammar.ts`
- `src/parse/word-grammar.test.ts`
- `src/parse/classify.ts`
- `src/parse/tokenize.ts`
- `src/parse/morph-gloss.ts`
- `src/parse/inspect.ts`
- `src/parse/gloss-inverse.ts`
- `src/parse/ambiguity.ts`
- `src/browser-entries.test.ts`
- `src/forms/inventory.test.ts`
- `src/realize/details-range.test.ts`
- `docs/meta/code-layout.md`

## Clusters left

1. C6 (D6, part), the hook sets: `parser.EXTRA_NOUN_HOOKS` (105 of 744 differ), `HOOK_EXTRA_NOUN` (119/848), `HOOK_FORM_CONSTRUCTIONS` (73/811), `HOOK_IN_CLAUSE` (198/523), `TIME_HOOKS` (85/498), `TIME_JOINS` (235/262), `RANGE_MEMBER_CONSTRUCTIONS` (69/89). Three causes seen in `tmp/logs/forms-drill.log` (rerun `npm run forms -- --drill <sets>`, about 1 min for these seven):
   - the realizer writes a hooked join's or a hook compound's hook in its code, not the traded spelling (`doxar` stays for `domxar`, `ul blezahol` for `um blezahol`, `al blohahal` for `am blohahal`): the realizer's word writer should spell the hook with `hookCodeSpelling(code, inventory)` (`src/parse/word-codes.ts:157`);
   - the parser reads a hook compound's letters raw (`zemxar` respelled `zexar` rejects `hookedJoinPointBackLandmark`; `huexual` → `huxual` reads `from-x-always`): the `src/parse/word.peggy` actions `HookForm` (`text()`), `hook`'s `form.charAt(...)`, `HookCompoundCite` and the preamble's `splitHookCompound` `leftEnding` check;
   - `TIME_JOINS` and `RANGE_MEMBER_CONSTRUCTIONS` write members as `form`s that also spell hooks of other sets (`al` never / `al` in, `oer`, `uar`, `uor`): the drill's whole-word respell moves every word so spelled, so a hook `al` is respelled too (`zazozon vehohel al blohahal` → `am`, read `amid`). The respell of a `words` set should move only words whose parse puts them in that set's place (a bare restrictor, not a hook), or the made-of should tell the two apart (`partIndex`, `measureOne` in `src/forms/drill-sets.ts`).
   Files: `src/parse/word.peggy` (actions only, then `npm run grammar-sets -- --write` and `npm run generate:word`), the realizer's hook writer, `src/forms/drill-sets.ts`, `src/forms/respell.ts` if the respell needs the place, `src/forms/drill.test.ts`.
2. C7 (D6, part), the slot sets, which the in-memory parser now opens to a trade: series (`parser.JOIN_SERIES`, `JOIN_SERIES_CONSTRUCTIONS`, `BAR_SERIES`, `BINDER_SERIES`, `FORCE_CONSTRUCTIONS`, `JOIN_JOB_STANDALONE`, `KIND_SERIES`, `RANK_SERIES`, `SCALE_SERIES`, `SEQUENCE_SERIES`, `SPAN_VOWELS`, `STACKED_R_EXEMPT_VOWELS`, `STAND_IN_CONSTRUCTIONS`), endings (`parser.ENDINGS`, `WORD_ENDING_CONSTRUCTIONS`, `RESPECTIVELY_ENDINGS`), role letters (`parser.JOIN_BY_POS`, `STACKED_JOIN_R_POS`, `WORD_PLURAL_CONSTRUCTIONS`), number markers (`parser.SPAN_ENDPOINT_KIND`). Each differs on thousands of texts in the baseline, before C2; run one first to see what still reads raw letters (the realizer must spell each code in the given inventory; `src/parse/word-shape.ts` `bodyEnds` still parses number stems with the default parser, `parseNumberStem(text)`, which takes a parser as its second argument if a drill run names it). Files: `src/forms/drill.ts`, `src/forms/drill-sets.ts`, the realizer's word writer, the classify sites a drill run names, `src/parse/word.peggy` actions.
3. C8 (D7, D6's baseline): `src/forms/drill.test.ts` gains a test that runs the drill on a sample of sets within the test budget (`docs/meta/testing.md#test-cost`); `scripts/forms.ts` help text (it says a `parser.*` set's members are still read by their letters); the forms-drill paragraph of `docs/meta/grammar-tables.md` (the same sentence); `src/forms/drill-baseline.json` with `npm run forms -- --drill --save`, last, committed alone.
4. C5 (D5, D9, D10), the close: `npm test -- src/parse/word.test.ts` with `git diff main -- src/parse/word.test.ts` empty, `npm run engine-diff -- --diff` zero, the full `verify`.

## Open files

- `src/parse/word.peggy`: the structure is done; C6 changes only actions that read raw letters (`HookForm` 676-677 `text()`, `hook`'s `form.charAt(...)`, `HookCompoundCite`, `splitHookCompound` in the preamble's `leftEnding` check), then `npm run grammar-sets -- --write` and `npm run generate:word`.
- `src/parse/word-blocks.ts`: complete; C3 adds a block only if a rule needs one (an entry in `WORD_BLOCKS` and an empty marker pair). Phase 2 added `wordBlocksText(inventory)` and `spellsWordsAsDefault(inventory)` at its end.
- `docs/meta/grammar-tables.md`: `#word-grammar` is complete; `### The forms drill` gained the bullet *A set that names another's members*; C8 rewrites the paragraph's last sentence (a `parser.*` set read by its letters) once C6 and C7 land.
- `src/parse/gloss-leaf-number-label.ts`: letter names and the group separator read from the inventory (`letterNames` per inventory, 11-19); `"ye"` (114) and `"ya"` (123) still spelled, for C7 if a number-word trade needs them.
- `src/forms/inventory.ts`: `movedFormInventory` (after `spellingRoot`, about 93-150) moves each moved member's spelling root; C6 may need it to tell a written `form` apart from another set's same spelling.
- `src/forms/drill.ts`: `tradedTables` and `movedOverlayRows` (about 168-195) are done; C3 changes the stages only where a drill run shows a cause.
- `src/forms/drill-sets.ts`: `rootSetOf` and `senseRoles` (about 160-190) are done; C6 changes `partIndex` / `measureOne` for the hook-versus-restrictor words.

## Facts

- `src/parse/word-blocks.ts` exports `WORD_BLOCKS` (each `{ name, render(inventory) }`), `blockSpans(text) → { name, open, close }[]`, `fillWordGrammar(text, inventory) → string`, `wordBlocksText(inventory) → string` (every block rendered, joined) and `spellsWordsAsDefault(inventory) → boolean` (true for the default object, or when `wordBlocksText` equals the default's). Markers are `// generated: forms <Name>` and `// /generated`. It uses no Node API.
- `src/parse/word.ts` exports `type WordGrammar = { parse(input, options?: { startRule?: string }): unknown; SyntaxError: abstract new (...) => Error }`, `type WordParser = { grammar, words: Map, numberStems: Map }` (the memos live on the parser), `wordParserOf(grammar)`, `DEFAULT_WORD_PARSER`; `parseWord(input, parser?)`, `parseWordStream(tokens, parser?)`, `parseWords(input, parser?)`, `parseNumberStem(text, parser?)`, `probeMorphWord(input, parser?)`, each defaulting to `DEFAULT_WORD_PARSER`.
- `src/parse/word-grammar.ts` (Node-only, imports `peggy`): `wordGrammarFor(inventory) → string` (the template with its blocks filled) and `wordParserFor(inventory) → WordParser` (the default parser when `spellsWordsAsDefault`, else `peggy.generate(..., { output: "parser", allowedStartRules })` with the start rules read from `package.json`'s `generate:word`, cached by `wordBlocksText`). Generation takes well under a second.
- `ClassifyTables.wordParser: WordParser`; `createClassifyTables(..., inventory?, wordParser?)` and `createClassifyTablesFromRows(..., inventory?, wordParser?)` default it to `DEFAULT_WORD_PARSER` and throw (`… spells words otherwise than the default: pass its word parser …`) for an inventory that is not `spellsWordsAsDefault`. A spread `{ ...tables, inventory }` keeps the old parser (only `src/realize/act-and-denial.test.ts:49` does so, trading `closed.turn`, which no block reads).
- The engine sites parse under `tables.wordParser`: `tokenize.ts` `parseMorphWords`, `morph-gloss.ts` `analyzeLine`, `inspect.ts` (742), `gloss-inverse.ts` `glossOne`, `ambiguity.ts` (`morphConflicts` memoizes the default parser only). `respell.ts` parses under the default (`requireDefault(from)`), and `word-shape.ts` and `word-shape-rows.ts` (a rejected word's reservation hit) use the default parser.
- `src/forms/inventory.ts` exports `type SpellingRoot = { set, job, start, end }` and `spellingRoot(inventory, set, job)`: a `same` member followed to its root, `start` / `end` the spellings its `dropStart` / `drop` cut. `movedFormInventory` moves each moved member's root to `start + to + end`, so every set naming that root moves with it (a `closed.*` or `overlay.*` member moves across sets: `parser.DIRECTIVE_ACTS` moves `closed.turn` and `closed.stance` words).
- `src/forms/drill.ts` `tradedTables(set, cycle, ctx)` builds with `wordParserFor(inventory)` and `movedOverlayRows(from, to, overlays)`: every `overlay.*` set whose forms moved trades its overlay rows (`tradedOverlays`). `src/forms/drill-sets.ts` `senseRoles` reads the role letters of the set the members root in (`rootSetOf`): an overlay set's rows, or the one letter a closed set's members cut (`x` for `parser.LINKER_ENGLISH`).
- Row-driven after phase 2: the 23 of the baseline but three, plus `parser.DIRECTIVE_ACTS`, `POINT_BACK_HOOKS`, `LINKER_ENGLISH`, `CLEARING_LINKERS`, `LIVE_CHANNELS`, `MEMORY_CHANNELS`, `REPORTED_CHANNELS`. The three that now differ on one text each, `closed.discourseHook` (`realize accept word.hookedJoin`: `zumxual` → `zurxual`, `gap noSpell joinSeries:ua`), `overlay.evidential` and `overlay.want` (`realize accept barKind`, `gap missingValue`), differ the same before phase 2's C3 commit: witnesses added since the baseline, for C6 or C7 (the realizer's join series).
- A generated alternative returns its job's code, the default spelling, except `SpeechMarker` (its job), `SpeechDigitSyllable` and `DigitZeroOrOne` (the digit), `LetterName` (`form.letter` code). The preamble blocks: `EXTRA_NOUN_HOOKS` and `ROOT_LETTERS` (`ROOT_VOWELS`, `ROOT_CONS`).
- The `form.*` tables: `form.letter`, `form.letterName`, `form.vowelSeries`, `form.wordMark`, `form.pluralMark`, `form.numberWord`, `form.roleLetter`, `form.numberMarker`, `form.digit`. A `form.*` table is no grammar set, so the drill never trades one; a table may not spell two jobs alike.
- `npm run grammar-sets` (no mode flag) checks `src/parse/word.peggy` and `--write` writes its blocks; run `npm run generate:word` after. Peggy's error message for a failed word lists the generated literals: a test that pins one is updated as the two retie tests were.
- The engine-diff start record is saved (base `3fcd0d65`); `engine-diff --diff` after phase 2: 0 differences.
- `scripts/unit-worktree.ts:299` runs `generate:word` when `word.peggy` changes, before `grammar-sets --write`; `scripts/lib/retie-forms.ts:123` runs `grammar-sets -- --write` after a forms retie.

## Decisions settled

- What a generated alternative returns: its job's code, the default spelling, or for the spoken number parts its job or digit (autonomous, code shape: the pattern `forms-by-id` set for act words).
- Where the build checks the blocks: the word.peggy check joins `scripts/lint-form-literals.ts`, already a build job, rather than a new job (autonomous, code shape).
- A rule the story lists whose spellings no form table holds gets a `form.*` table of its own (autonomous, following the grammar: `forms-from-rows.md#inventories`).
- `grammar-sets` writes the blocks in its default run, so the `--write` that `retie-forms` and `unit-worktree` already run regenerates them (autonomous, code shape).
- A letter literal is a peggy literal or class of a rule; the JavaScript of the actions and preamble holds codes and is not read by the letter check (autonomous, code shape).
- The word parser rides on `ClassifyTables` as `wordParser`, with its memos on it, and an inventory needs its own only when its rendered blocks differ from the default's, so a trade of a set no block reads keeps the generated parser with no `peggy` run (autonomous, code shape: the tables already carry the inventory to every engine).
- No browser entry reaches the in-memory parser: checked by a `DEV_ONLY` list in `src/browser-entries.test.ts` over each bundle's inputs, beside the Node-import check that would also catch it (autonomous, code shape).
- A trade of a member that names another set's member moves the member that spells it, not a written-out copy, so every set naming one spelling moves together; the realizer test that pinned the old half-moved reading (`details-range.test.ts`) now expects the job its code names (autonomous, following the grammar: a code names its job in every inventory, `grammar-tables.md#by-id`).
