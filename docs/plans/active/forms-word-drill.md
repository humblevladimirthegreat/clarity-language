# forms-word-drill: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 2 done (C3; the full drill found the hook sets throwing, C6 added).
**Landable cut:** C3: D1b, D1c, D2b, D2c, D3, D4, D5, D6 and D7 hold through it (the ending constructions and the number markers row-driven); D1d waits on C6 and the baseline.

## Work map

The Definition of Done's first two items are split by the set groups of the story's *Where it stands*. The role letters (D1a's rest and D2a) moved to `forms-role-letters` by the user's decision 1; D1 excepts the three role-letter sets.

- D1a (role letters: the full drill no longer throws on them; the rest is `forms-role-letters`'s): C1, holds.
- D1b (ending constructions `parser.WORD_ENDING_CONSTRUCTIONS` row-driven, its held-back members named with their row): C2, holds.
- D1c (number markers `parser.SPAN_ENDPOINT_KIND` row-driven): C3, holds.
- D1d (the full drill reports every set row-driven but the three role-letter sets, saved as the baseline): C6, then C5's baseline, open.
- D2a (the role-letter sets through the code table): moved to `forms-role-letters`.
- D2b (the ending constructions read and spelled through the code table): C2, holds.
- D2c (the number markers read and spelled through the code table, or the code names why): C3, holds (`src/parse/code-table.ts` says why no row holds them).
- D3 (`npm test` runs the drill on a sample within the test cost budget; the full drill stays a command): C5, holds (by decision 3, an allowlist row).
- D4 (grammar-tables.md describes the drill as it reads the sets: by code, `placedAfter`, `hostSet`, the held-back kinds): C5, holds; C3 added the written markers' sentence.
- D5 (`src/parse/word.test.ts` passes with no test changed): checked at each phase's end; holds at phase 2's end.
- D6 (`npm run engine-diff -- --diff` gives zero differences): checked at each phase's end; 0 after C3.
- D7 (`npm run verify -- --changed` passes): each cluster's check; full verify PASS at phase 2's end.

- C1 (D1a's throw): landable (the drill's trade only; no engine changed).
- C2 (D1b, D2b): landable (one set fixed whole; engine-diff stays zero).
- C3 (D1c, D2c): landable (one set fixed whole; engine-diff stays zero).
- C6 (D1d's hook sets): landable (the drill or the word grammar's hooked-join block only; engine-diff stays zero).
- C5 (D1d, D3, D4, D5, D6, D7): landable (test and docs landed; the baseline, saved after C6, lands alone).

**Forecast:** 1 more phase (C6, the baseline and the landing).

## Done items that hold

- D1a: C1 (`npm run forms -- --drill parser.JOIN_BY_POS …` runs to its end).
- D1b, D2b: C2 (`npm run forms -- --drill parser.WORD_ENDING_CONSTRUCTIONS`: row-driven, held back `ln rl rm rn rth`).
- D1c, D2c: C3 (`parser.SPAN_ENDPOINT_KIND`: row-driven, 0 of 1107 texts differ; held back `+ - # #- _ _-`); the test *drills the number markers* in `src/forms/drill.test.ts`.
- D3: `src/forms/drill.test.ts` (18 tests, about 44 s) with its row in `scripts/lib/test-cost-allow.tsv`.
- D4: `docs/meta/grammar-tables.md#forms-drill`.
- D5, D6, D7: phase 2's full verify PASS and engine-diff 0.

## Closed files

- `src/forms/inventory.ts`
- `src/forms/inventory.test.ts`
- `src/forms/drill-sets.ts`
- `src/forms/parts.ts`
- `src/forms/respell.ts`
- `src/realize/terms.ts`
- `src/parse/gloss-inverse.ts`
- `src/forms/drill.test.ts`
- `scripts/forms.ts`
- `docs/meta/grammar-tables.md`
- `scripts/lib/test-cost-allow.tsv`
- `src/parse/word.peggy`
- `src/generated/word-parser.js`
- `src/parse/number-marker.ts`
- `src/parse/code-table.ts`
- `src/parse/gloss-numbers.ts`
- `src/parse/gloss-built.ts`
- `src/parse/gloss-leaf-digitless.ts`
- `src/parse/gloss-leaf-fraction.ts`
- `src/parse/gloss-leaf-number-label.ts`
- `src/parse/gloss-leaf-scale.ts`

## Clusters left

1. **C6, the hook sets in the full drill** (D1d). The full drill throws, already on `main` before this story (checked at `aca9c5e52`), in `src/parse/word-blocks.ts:87-110` (the `HookedJoinHook` block), on six sets: `closed.discourseHook` (`the hooks um and ur are both written ur`), `closed.pointBackHook` (`er and ar are both written er`), `parser.TIME_HOOKS` (`ul and ur`), and `parser.HOOK_EXTRA_NOUN`, `parser.HOOK_FORM_CONSTRUCTIONS`, `parser.POINT_BACK_HOOKS` (`closed.pointBackHook spells two jobs as ar (withIt)`, from `longestFirst` at `word-blocks.ts:39-48`). Files: `src/parse/word-blocks.ts`, `src/forms/drill.ts:188-234` (`tradedTables`, `hostSet`), and `src/forms/drill-sets.ts` (`tradedInventory`, `closedWordMoves`) if the fix is the trade's (a closed file reopened, named under Incidents). The drill test's small corpora pass, since they cover few members.
2. **C5's baseline** (D1d). `src/forms/drill-baseline.json`: `npm run forms -- --drill --save` once C6 holds, committed alone, last. The full drill takes about 7 minutes.

## Open files

none

## Facts

- The start baseline of phase 2 was `npm run verify -- --baseline --reuse --snapshot --harness` at `1f5c67b94`; engine-diff's base is the fork `6ab40aac`.
- **C6's cause.** The hook sets share spellings (`ur`, `ar`, `er`, `or`, `ul`, `um` sit in `closed.discourseHook`, `closed.pointBackHook` and `parser.HOOK_EXTRA_NOUN` alike), and a trade moves a spelling in the set it trades only, so the traded inventory spells two codes alike across the hook sets (`codeSets("hook")`, which `HookedJoinHook` reads whole). The cycles of the full corpus: `closed.discourseHook` `ael→aem→al→am→aol→aom→el→em→ol→om→ul→um→ur→ael` (resume hooks `ar er or` held back); `closed.pointBackHook` `aer→aor→ar→er→or→uer→ur→aer`; `parser.TIME_HOOKS` `al→am→ar→el→em→er→oel→oem→uel→ul→ur→al`. Two ways in: a trade moves the same spelling in every hook set that holds it (one hook word, whatever set lists it), or the block takes each set's own code.
- With the hook sets thrown, the rest of the full drill (`tmp/scratch/all-sets.ts`, uncommitted: each set's `resultLine`, a throw caught by set) reports every other set row-driven, no-trade or unused but the three role-letter sets.
- `writtenMembers(files, inventory)` (`src/forms/drill-sets.ts`): each member written with no letter of `form.letter`, held back, named with the row whose cite quotes `number-markers.md#writing-preferred-shorthand` *Both writings name the same word…* (`src/grammar/numbers/markers.ts#number.writingMark.~`). `heldBackMembers` includes it.
- The word grammar (`word.peggy`): a label opens a spoken code only when `SpeechMarker` reads no other job there (`!(m:SpeechMarker &{ return m !== "label"; })`), and `PoslessNumberStem` leaves out a stacked marker by the job it reads (`errorBound`, `labelRank`); the `StackedMarker` block and rule are gone.
- The glossers spell markers with `spokenOfWritten(written, inventory)` and the number syllables with `formOfJob(inventory, "form.numberWord", job)`; `MARKER_VOWEL` is gone, and `NUMERIC_KIND` (`gloss-built.ts`) holds written bodies (`infinity` is `{ marker: "+", body: "e" }`).
- The reservation rows' word templates (`src/parse/word-shape.ts`, `bodyEnds`) read default spellings throughout; they reach no value the drill compares, and `forms-from-rows.md#word-shapes` owns them.
- `composedMembers(files = GRAMMAR_FILES)`, `cutStartMembers`, `movedFormInventory(inventory, set, moves, name, also = new Map())` and `closedWordMoves(set, cycle, inventory)` as phase 1 left them.

## Decisions settled

- **The role-letter trade and the closed words** (autonomous, Following the grammar, medium; C1): a trade of role letters moves every closed word that starts with a traded letter, the rest kept. A word's first letter is its role letter (`clause.md#role-letters`); the moved trade stays a bijection on first letters, so no spelling is new.
- **The phase cap** (blocking, Scope; the user's decision 1, (a)): the role letters split off to `forms-role-letters`, after this story; this story's D1 excepts the three role-letter sets; size 8 to 4.
- **The ending-construction trade** (autonomous, Following the grammar, high; C2; decision 2, (a)): the one-letter endings trade among themselves and the composed ones (`ln rl rm rn rth`) are held back, each named with its `word.ending.*` row.
- **The drill test's cost** (blocking, Weaker checks; accepted at high confidence, ledger line `forms-word-drill-1`, flagged; decision 3, (b)): `src/forms/drill.test.ts` has its allowlist row.
- **The number-marker trade** (autonomous, Following the grammar, high; C3): the written markers (`+ - # #- _ _-`) are held back and the spoken ones trade among themselves. `forms-from-rows.md#drill` trades only among members that differ in the one job, and a written marker differs from a spoken one in its writing too; `number-markers.md#writing-preferred-shorthand` says both writings name the same word and change only how the page looks, so an inventory of spoken spellings holds no symbol, as it holds no digit.
- **The number markers and the code table** (autonomous, Code shape, high; C3): no code-table row; a parsed stem's written symbol is the marker's code, and `src/parse/code-table.ts` says so.
