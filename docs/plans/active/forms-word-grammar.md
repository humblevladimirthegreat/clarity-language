# forms-word-grammar: handoff

**Status:** IN PROGRESS, 2026-12-18, phase 6 done (C7b in part: the ending sets from 2133 and 1625 differing texts to 253 and 197).
**Landable cut:** C7 (its phase-6 commits, each a whole change): D1, D2, D3, D4 and D8 hold through it (and D5, D9, D10 at its end)

Story `forms-word-grammar.md`, epic `forms-from-rows.md#word-grammar`. Forecast from the map: 4 phases (C1 took phase 1; C2 and C3 phase 2; C6 phase 3; C7, C8 and the close phase 4, a fifth if C7 runs long). C7 ran long: phase 4 took its series part; phase 5 the series leftovers and the first of the endings; phase 6 most of the endings' rest; phase 7 the endings' last causes and the role letters, phase 8 the number markers, C8 and the close.

## Work map

- D1 (blocks from the form tables, by a mode of `grammar-sets`, first commit fenced): C1, holds.
- D2 (the build fails a stale block): C1, holds.
- D3 (the build fails a letter literal outside a block, unless `form:`): C1, holds.
- D4 (a word parser generated in memory for another inventory; no browser entry reaches it): C2, holds.
- D5 (`src/parse/word.test.ts` passes unchanged): C5, checked after every cluster; held at phase 6's end.
- D6 (the drill reports every spelling set row-driven, held-back members named with their row): C3, C6 and C7a done, C7 in part (C7b most done; C7c, C7d open).
- D7 (`npm test` runs the drill on a sample of sets within the test budget): C8, open (the sample test is in, over the budget).
- D8 (grammar tables states which word-grammar rules are generated and how): C4 and C2, holds; C3 adds any drill rule it changes to `### The forms drill`.
- D9 (`engine-diff --diff` zero): C5, checked after every cluster; 0 differences at phase 6's end (base `fa4e7c05`).
- D10 (`verify --changed` passes): C5, checked after every cluster; full `verify` at phase 6's end PASS.

- C1 (D1, D2, D3): landable (the blocks write what the hand-written rules said; engine-diff 0).
- C2 (D4): landable (the default parser is unchanged; another inventory gets its own).
- C3 (D6, part): landable (each set fixed is a whole change).
- C6 (D6, part): landable (each set fixed is a whole change).
- C7 (D6, part): landable (each set fixed is a whole change); split below into C7a (series), C7b (endings), C7c (role letters), C7d (number markers), each landable.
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
- `src/parse/tokenize.ts`
- `src/parse/morph-gloss.ts`
- `src/parse/inspect.ts`
- `src/parse/gloss-inverse.ts` (phase 6 reopened it: its pronoun, overlay, same-role and say forms write their ending as the inventory spells it)
- `src/parse/ambiguity.ts`
- `src/browser-entries.test.ts`
- `src/forms/inventory.test.ts`
- `src/realize/details-range.test.ts`
- `docs/meta/code-layout.md`
- `src/find/rewrite.ts`
- `src/retie/retie-tokens.test.ts` (again: phase 3 updated its pinned word-parse message for `HookedJoinHook`)
- `docs/backlog/ideas/root-cause/word-code-per-set.md`
- `src/grammar/forms/join-job-standalone.ts` (phase 4: its members name the join series, `same`)
- `src/forms/fragments.test.ts` (phase 4: its ambiguous span is `ua`, `parser.JOIN_JOB_STANDALONE` against `parser.SPAN_VOWELS`)
- `src/mind-map/build.ts` (phase 4: its series set read with `codeInventory()`)
- `src/parse/scope.ts` (phase 4, the same)
- `src/parse/sentence-build.ts` (phase 4, the same)
- `src/parse/resolve.ts` (phase 4, the same)
- `src/parse/mark-context.ts` (phase 4, the same)
- `src/parse/enforce-structure.ts` (phase 4, the same; line 72 reads `respectivelyEndings(codeInventory())` too; phase 5: `enforceRestrictorOccasion(word, listed)` reads `timeJoins(codeInventory())`, and the restrictor walk takes no inventory)
- `src/parse/enforce.ts` (phase 5: `restrictorVisitor(citesOneWord(result))`)
- `src/parse/resolve.ts` (again: phase 5, `pushGap` finds a `derl` stand-in by its series code)

## Clusters left

1. C7b (D6, part), the endings, the last causes. Survey at phase 6's end (`tmp/scratch/survey-p6h.log`, untracked; `survey.ts` now keys a realize gap by its reading key): `parser.ENDINGS` 253 of 8250 differ, `parser.RESPECTIVELY_ENDINGS` 197 of 8097; `parser.WORD_ENDING_CONSTRUCTIONS` not surveyed. The causes, largest first:
   - a resume's antecedent (`read` 100 and 65, `-> -> -`, and 17 and 10 `-> -> |`: `zuoxuvuvur -> zuoxuvuvum` lost, `zeyer -> geyem`): the reader finds a resume's antecedent by the letters of its ending; look in `src/interpret/` for the resume match (`src/interpret/match.ts:153` rewrites an ending by letters);
   - the solver's words (`solve` 30, `zodozem -> zodozel` in `beginner/joins.md:143`, a short reply's message quoting the words);
   - realizer leaves still written from a code ending: `hodaxom` → `hodaxol` (19 in the `RESPECTIVELY_ENDINGS` trade), `wodaxan` → `wodaxam` (6, a numeric prefix: `src/parse/gloss-built.ts:124`, `${number}${about ? "m" : ""}`), `grugem` → `grugel` and `grudom` (number words), `vowurolun` (a listed hook compound, `listedLeaf`);
   - `realize gap noRule unit:writingSpan` (7) and `noSpell claim` (13): a cite span's words (`d@[onurel alazul]`), which the respeller now respells; the realizer writes a span's words from elsewhere;
   - `parse` 10 `reject -> accept` and 5 `accept -> reject`, `w-←very -> w-←elephant` (5, a resume of a degree word), `z-←episode-recipient-bond` (2, a role-compound resume).
   Files: `src/forms/drill.ts`, `src/forms/respell.ts`, the readers and realizer leaves the survey names.
2. C7a is done: `parser.SPAN_VOWELS` is made of nothing (its vowels sit inside range hook words the hook sets spell; `slotOwnedElsewhere`), so it reports `no-trade`.
3. C7c (D6, part), the role letters: `parser.JOIN_BY_POS`, `STACKED_JOIN_R_POS`, `WORD_PLURAL_CONSTRUCTIONS`. The full drill throws on `JOIN_BY_POS` (and `STACKED_JOIN_R_POS`): `form tables: closed.linker.next (xevewom) does not start with form.roleLetter.joiner (z)` from `movedFormInventory` (`src/forms/inventory.ts:152`), since `parser.LINKER_ENGLISH` cuts `form.roleLetter.joiner` off each `closed.linker` word and the data words do not move with the letter. A role letter is the first letter of every closed word on it, so a trade of role letters must move the data words that start with it, or the drill hold back the letters a closed set spells with (a row naming why). Read `src/parse/tokens.ts:461` (`JOIN_BY_POS`) too.
4. C7d (D6, part), the number markers: `parser.SPAN_ENDPOINT_KIND` (1016 of 1400 at phase 3's end, first at `realize`, `slot marker`); `src/parse/hook-jobs.ts:55`, `src/parse/number-marker.ts:31`, `src/parse/gloss-leaf-number-label.ts` (`"ye"` 114, `"ya"` 123), `src/parse/word-shape.ts` `bodyEnds` (parses number stems with the default parser; `parseNumberStem(text, parser?)` takes one).
5. C8 (D7, D6's baseline): `src/forms/drill.test.ts` runs the drill on a sample of sets (phase 3 added the hook-set sample, phase 5 a series-set sample, `parser.KIND_SERIES` and `parser.SEQUENCE_SERIES`), within the test budget (`docs/meta/testing.md#test-cost`: 5 s a file, half a second a test): the file takes about 45 s for its 12 tests now, so share one `drillContext` across tests, trim the corpora, or give the file a row in `scripts/lib/test-cost-allow.tsv` naming what only it covers; `scripts/forms.ts` help text (it says a `parser.*` set's members are still read by their letters); the forms-drill paragraph of `docs/meta/grammar-tables.md` (the same sentence; a bullet for a set the rows place after role letters, `placedAfter`; one for a construction group traded through the set that spells it, `hostSet`); `src/forms/drill-baseline.json` with `npm run forms -- --drill --save`, last, committed alone.
6. C5 (D5, D9, D10), the close: `npm test -- src/parse/word.test.ts` with `git diff main -- src/parse/word.test.ts` empty, `npm run engine-diff -- --diff` zero, the full `verify`.

## Open files

- `src/parse/word.peggy`: C7 changes only actions that read raw letters, then `npm run grammar-sets -- --write` and `npm run generate:word`. Phase 3 added `HookedJoinHook` used by `hookedJoin`.
- `src/parse/word-blocks.ts`: C7 adds a block only if a rule needs one.
- `src/parse/word-codes.ts`: phase 4 added `seriesCodeSpelling(code, inventory)`, `endingCodeSpelling(code, inventory)`, `joinCodeSpelling(pos, series, ending, inventory)`; C7 adds a code pair per set it opens.
- `src/parse/slot-match.ts`: `SET_PARTS` of the series sets (`parser.JOIN_SERIES`, `KIND_SERIES`, `RANK_SERIES`, `STAND_IN_CONSTRUCTIONS`) read `seriesForm` (the code spelled by the tables' inventory); C7 does the same for the slot sets it opens.
- `src/parse/classify.ts`: `isRestrictor` and `standInKind` read with `codeInventory()`; `restrictorShape` spells the series and ending from their codes before `timeJoinCode`. C7b and C7c may touch it.
- `src/parse/morph-gloss-labels.ts`: `fenceJoinLabel` reads with `codeInventory()`; `spanHookGloss` (60) for C7a / C7b.
- `src/realize/words.ts` (phase 5: `leaf` writes a content word's ending code with `endingCodeSpelling` unless `spelledOverlayCode` respelled it; phase 6: a pronoun the inventory respells with `endingWrittenForm`), `src/realize/terms-blank.ts`, `src/realize/terms.ts`, `src/realize/lists.ts`, `src/realize/body-stand-in.ts`, `src/realize/terms-stand-in.ts`: a join word's series and ending spelled by `joinCodeSpelling`; C7 finds the paths left.
- `src/realize/meaning.test.ts:158`: the names the realizer may import from `src/parse/word-codes.ts` (now with `joinCodeSpelling`, `endingCodeSpelling` and `endingWrittenForm`); add each new one.
- `src/parse/gloss-leaf-*.ts`, `src/parse/gloss-numbers.ts`, `src/parse/gloss-built.ts`, `src/realize/frames-say.ts`, `src/realize/frames-sake.ts`, `src/realize/terms-special.ts`, `src/realize/link-stand-in.ts`, `src/realize/body-stand-in.ts`: phase 6 spelled their endings by the inventory; C7b's last causes may reach `src/parse/gloss-built.ts:124` (a numeric prefix's `m`) and the listed hook compounds.
- `src/realize/terms.ts`: `barWord` (about 506-520) writes a bar on **-r** with `spelledOverlayCode`.
- `src/parse/slot-match.ts`: the `parser.TIME_JOINS` slot spells its word with `joinCodeSpelling(word.pos ?? "", series, ending, inventory)`, so a join no member holds matches none.
- `src/interpret/labels.ts`: reads a series and an ending with `codeInventory()`.
- `src/forms/respell.ts`: `spellParts` leaves an act, stance or polar word to the whole-word rule; since phase 5 a `parser.TIME_JOINS` restrictor respells by its series and ending like any join word. Phase 6: `spellPart` trades a feeling word's horizon by the ending map (`slotSpelledAs`), and `textWords` gives a cite or aside span's words (`spanWords`, `inSpan: true`), less the editorial close marks.
- `src/forms/drill.ts`: `hostSet(set, cycle, inventory)` (a set not in the inventory trades the smallest set spelling every traded member); `recomposedPlaced(inventory, host, to)` (phase 5): each `placedAfter` set other than the host takes the spellings `respellWord(letter + member, DEFAULT_INVENTORY, to)` gives, through `movedFormInventory`; `tradedTables` builds `to` with `tradedInventory` from the context. Phase 6 tried widening it to `closed.pronoun` and the overlay sets and reverted it (Facts).
- `docs/meta/grammar-tables.md`: `### The forms drill`; C8 rewrites the paragraph's last sentence.
- `src/forms/inventory.ts`: `movedFormInventory` (about 120-154), for C7c.
- `src/forms/drill-sets.ts` (phase 5: `measureSets` puts a set whose members name another set's slot values in that slot, and a set that spells its own members in a slot an own-spelling set a row names owns as `none`, `slotOwnedElsewhere`), `src/forms/drill.test.ts`: C7 and C8.

## Facts

- `src/parse/word-blocks.ts` exports `WORD_BLOCKS` (each `{ name, render(inventory) }`), `blockSpans(text) → { name, open, close }[]`, `fillWordGrammar(text, inventory) → string`, `wordBlocksText(inventory) → string` (every block rendered, joined) and `spellsWordsAsDefault(inventory) → boolean` (true for the default object, or when `wordBlocksText` equals the default's). Markers are `// generated: forms <Name>` and `// /generated`. It uses no Node API.
- `src/parse/word.ts` exports `type WordGrammar = { parse(input, options?: { startRule?: string }): unknown; SyntaxError: abstract new (...) => Error }`, `type WordParser = { grammar, words: Map, numberStems: Map }` (the memos live on the parser), `wordParserOf(grammar)`, `DEFAULT_WORD_PARSER`; `parseWord(input, parser?)`, `parseWordStream(tokens, parser?)`, `parseWords(input, parser?)`, `parseNumberStem(text, parser?)`, `probeMorphWord(input, parser?)`, each defaulting to `DEFAULT_WORD_PARSER`.
- `src/parse/word-grammar.ts` (Node-only, imports `peggy`): `wordGrammarFor(inventory) → string` (the template with its blocks filled) and `wordParserFor(inventory) → WordParser` (the default parser when `spellsWordsAsDefault`, else `peggy.generate(..., { output: "parser", allowedStartRules })` with the start rules read from `package.json`'s `generate:word`, cached by `wordBlocksText`). Generation takes well under a second.
- `ClassifyTables.wordParser: WordParser`; `createClassifyTables(..., inventory?, wordParser?)` and `createClassifyTablesFromRows(..., inventory?, wordParser?)` default it to `DEFAULT_WORD_PARSER` and throw (`… spells words otherwise than the default: pass its word parser …`) for an inventory that is not `spellsWordsAsDefault`. A spread `{ ...tables, inventory }` keeps the old parser (only `src/realize/act-and-denial.test.ts:49` does so, trading `closed.turn`, which no block reads).
- The engine sites parse under `tables.wordParser`: `tokenize.ts` `parseMorphWords`, `morph-gloss.ts` `analyzeLine`, `inspect.ts` (742), `gloss-inverse.ts` `glossOne`, `ambiguity.ts` (`morphConflicts` memoizes the default parser only). `respell.ts` parses under the default (`requireDefault(from)`), and `word-shape.ts` and `word-shape-rows.ts` (a rejected word's reservation hit) use the default parser.
- `src/forms/inventory.ts` exports `type SpellingRoot = { set, job, start, end }` and `spellingRoot(inventory, set, job)`: a `same` member followed to its root, `start` / `end` the spellings its `dropStart` / `drop` cut. `movedFormInventory` moves each moved member's root to `start + to + end`, so every set naming that root moves with it (a `closed.*` or `overlay.*` member moves across sets: `parser.DIRECTIVE_ACTS` moves `closed.turn` and `closed.stance` words).
- `src/forms/drill.ts` `tradedTables(set, cycle, ctx)` builds with `wordParserFor(inventory)` and `movedOverlayRows(from, to, overlays)`: every `overlay.*` set whose forms moved trades its overlay rows (`tradedOverlays`). `src/forms/drill-sets.ts` `senseRoles` reads the role letters of the set the members root in (`rootSetOf`): an overlay set's rows, or the one letter a closed set's members cut (`x` for `parser.LINKER_ENGLISH`).
- Row-driven after phase 3: the 23 of the baseline, plus `parser.DIRECTIVE_ACTS`, `POINT_BACK_HOOKS`, `LINKER_ENGLISH`, `CLEARING_LINKERS`, `LIVE_CHANNELS`, `MEMORY_CHANNELS`, `REPORTED_CHANNELS`, and C6's seven (`EXTRA_NOUN_HOOKS`, `HOOK_EXTRA_NOUN`, `HOOK_FORM_CONSTRUCTIONS`, `HOOK_IN_CLAUSE`, `TIME_HOOKS`, `TIME_JOINS`, `RANGE_MEMBER_CONSTRUCTIONS`, each 0 differences); `closed.discourseHook` is back to 0. `overlay.evidential` and `overlay.want` differ on one bar-kind text each (C7).
- A generated alternative returns its job's code, the default spelling, except `SpeechMarker` (its job), `SpeechDigitSyllable` and `DigitZeroOrOne` (the digit), `LetterName` (`form.letter` code). The preamble blocks: `EXTRA_NOUN_HOOKS` and `ROOT_LETTERS` (`ROOT_VOWELS`, `ROOT_CONS`).
- The `form.*` tables: `form.letter`, `form.letterName`, `form.vowelSeries`, `form.wordMark`, `form.pluralMark`, `form.numberWord`, `form.roleLetter`, `form.numberMarker`, `form.digit`. A `form.*` table is no grammar set, so the drill never trades one; a table may not spell two jobs alike.
- `npm run grammar-sets` (no mode flag) checks `src/parse/word.peggy` and `--write` writes its blocks; run `npm run generate:word` after. Peggy's error message for a failed word lists the generated literals: a test that pins one is updated as the two retie tests were.
- The engine-diff start record is saved (base `3fcd0d65`); `engine-diff --diff` after phase 3: 0 differences.
- How C6 made the hook sets row-driven (the pattern for C7): a hook word of any `HOOK_CODE_SETS` set takes its code in `hookShape` (classify.ts); a hooked join's hook comes from the parser as its code (`HookedJoinHook`), so `hookShape` no longer shapes join words; a join word on `/h/` whose series and ending are a `parser.TIME_JOINS` member takes its code in `restrictorShape` (classify.ts, after `hookShape` in `classifiedShapeIn`); the gloss index (`indexHookedJoinForms`, gloss-inverse.ts) adds `hookedJoinHookSpellings(inventory)`; `writtenHookForm` (`src/find/rewrite.ts`) drops only a final `l`.
- The rule phase 4 set: the word parser gives every part it reads through a block (series, ending, hook) as its code, so a reader reads a part with `codeInventory()` (`src/parse/word-codes.ts`), a slot spells the code by the tables' inventory before it compares it with a set's members, a reader of `word.raw` (closed words) reads by the tables' inventory, and the realizer spells a code by the tables' inventory (`joinCodeSpelling`) before the gloss index reads the surface. `joinSeriesOf`, `formSet` and the series sets of `src/parse/series.ts` keep their `(inventory)` parameter; the readers pass `codeInventory()`.
- Each series set but `parser.SPAN_VOWELS` names the join series' members (`same: parser.JOIN_SERIES.*`), so a trade of any moves `parser.JOIN_SERIES`; `parser.SPAN_VOWELS` and `parser.TIME_JOINS` spell their own members.
- Drill at phase 5's end (surveys): row-driven `parser.JOIN_SERIES` (2538 texts), `KIND_SERIES`, `BINDER_SERIES`, `SEQUENCE_SERIES`, `JOIN_JOB_STANDALONE`, `FORCE_CONSTRUCTIONS`, `STAND_IN_CONSTRUCTIONS`, `TIME_JOINS`; `overlay.evidential` and `overlay.want` realize their bar-kind text (probe); `parser.SPAN_VOWELS` no-trade (made of none).
- `src/parse/fragments` (`src/forms/fragments.ts`) groups members by their spelling root, so two sets naming one spelling make no ambiguous fragment.
- A survey script: `tmp/scratch/survey.ts SET…` (untracked; `npx --no-install tsx survey.ts parser.X` from `tmp/scratch/`) groups a set's differences by stage and first differing token, two examples each; about 2 minutes a set.
- `src/forms/drill-sets.ts` exports `placedAfter(set, files?) → string[] | undefined`: the role letters every row slot naming a `parser.*` set gives, when the set spells each member itself (no `same`) and no slot names endings or a root; only `parser.TIME_JOINS` (`h`) has one. `measureOne` measures such a set as senses after those letters, and `senseRoles` returns them. `src/forms/respell.ts` `spellParts` respells a hooked join's series and ending by the sense rule of its role letter (`hookedJoinJoin`).
- `drillSet(set, ctx, keep = 3)` (`src/forms/drill.ts`) keeps the first `keep` differences in `result.first`; `drillSet(set, ctx, Infinity)` lists them all, for a survey (each with `stage`, `source`, `text`, `respelled`, `expected`, `got`). The seven hook sets take about 40 s; a slot set on thousands of texts some minutes.
- `src/parse/word-codes.ts` exports `endingWrittenForm(form, inventory) → string` (phase 6): a `closed.pronoun` member or an overlay sense form, stem + one-letter ending + optional `-x`, with its ending written by `endingCodeSpelling`; it throws on another shape. The sets and the overlay rows hold their words with the code's ending, as the parser reads them (`pronounCodeOf` builds root + `word.ending` code; overlay rows are keyed by code sense form), so a trade of the endings does not move `closed.pronoun` or the overlay sets: recomposing them in the drill's traded inventory (as `recomposedPlaced` does `parser.TIME_JOINS`) made the parser read `thubon` as *PATTERN.strong* and doubled the ending trade (4304 differing), and was reverted.
- Every gloss leaf family writes an ending as `endingCodeSpelling(code, index.inventory)` (`GlossIndex.inventory`), and the gloss index's pronoun, overlay, same-role and say forms with `endingWrittenForm` or `endingCodeSpelling`; `scaleCandidates`, `digitlessCandidates`, `greetingCandidates` and `specialGreetingCandidates` now take `(core, index)`. A holder's host is read inside the word's root by its overlay sense form (`seamHosts`, classify.ts), so `holderCandidates` writes the host with its code ending (`HOST_ENDINGS`), and the respeller keeps it. A hook prefix's front drops the code's `l` (`hookByLabel`, `gloss-built.ts`, against `codeInventory()`).
- The word parser reads a feeling word's horizon through the generated `Horizon` block, from the endings' jobs (`word-blocks.ts:141`), so the horizon is an ending code everywhere.
- `tmp/scratch/survey-f.ts` (untracked) is `survey.ts` over the corpus texts a `FILTER` regex matches, for a quick look at one cause; `tmp/scratch/p6-real2.ts SET TEXT…` prints the traded gloss and realization of given texts (its corpus is those texts, so give ones that hold every member, or the set does not trade).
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
- A hooked join's hook is read as its code by the word parser (a generated `HookedJoinHook` block, the composed vowels and ending behind it for a hook no set holds), not shaped in classify, since the grammar writes the hook before the seam by its spelling's own last letter (autonomous, code shape: the pattern phase 2 set for generated alternatives).
- The extra-noun grid and the range hooks join `HOOK_CODE_SETS`, so every hook set's word reads as its code (autonomous, following the grammar: a code names its job in every inventory, `grammar-tables.md#by-id`).
- `parser.TIME_JOINS` is traded where the rows place it, as senses after `h` (`placedAfter`), not as whole words, which would move the hook `al` too; its words read by job through `restrictorShape` (autonomous, following the grammar: the row `hookedJoinRestrictor` names the set after `h`).
- A reader reads a part the word parser gives (series, ending) with the code inventory, and the realizer spells a code by the tables' inventory, rather than each reader mapping letters through the tables' inventory (autonomous, code shape: the pattern phase 3 set for hooks).
- `parser.JOIN_JOB_STANDALONE`'s members name the join series (`same`), since each is a join series vowel read standalone (autonomous, following the grammar: `joins.md#join-type-vowel-series`).
- A construction group the inventory does not hold (`parser.FORCE_CONSTRUCTIONS`) is traded through the smallest set that spells its members (autonomous, code shape).
- The respeller leaves an act, stance or polar word out of a series trade, since those sets spell their members whole (autonomous, following the grammar: the closed words).
- A `parser.TIME_JOINS` word moves with a series or ending trade: the drill's traded tables spell the set as the respeller writes its words (`recomposedPlaced`), replacing phase 4's choice to keep it out of the trade, which made a traded join on `/h/` spell a member (`huel` → `hual`); holding back every series member a member is made of left five sets with no trade (autonomous, following the grammar: the row `hookedJoinRestrictor` names its words as series and ending).
- `parser.SPAN_VOWELS` is made of nothing a word part shows: its vowels lie inside range hook words the hook sets spell and readers read by hook code (`isSpanHook`), so the drill no longer trades the join series for it (autonomous, code shape).
- A set whose members name another set's slot values is measured in that slot (`parser.RESPECTIVELY_ENDINGS` on the ending), whatever slot holds the same letters (autonomous, code shape).
- A pronoun (`closed.pronoun`) and an overlay sense form keep the code's ending in their sets and rows, and a word that writes one spells its ending by the inventory (`endingWrittenForm`), rather than the drill moving those sets with an ending trade (autonomous, code shape: the parser reads both by root and ending code, and moving them doubled the trade).
- A feeling word's horizon trades with the endings (autonomous, following the grammar: how-you-feel.md#feeling-word turns the grain ending mid-word, and the word grammar's `Horizon` block spells it from the endings).
- A cite or aside span's words are respelled with the text, less the editorial close marks (autonomous, following the grammar: spans.md#writing and spans.md#asides-th hold Ageben words, which the parser reads).
- A holder's host keeps its code ending inside the word (`theyomazozol` under an ending trade), as the respeller writes it (autonomous, code shape: the parser finds the host inside the word's root by its overlay sense form, not as an ending).
