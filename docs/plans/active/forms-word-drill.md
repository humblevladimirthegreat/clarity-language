# forms-word-drill: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 done (map, C1, C2, C5 but its baseline).
**Landable cut:** C2: D1b and D2b hold through it (the ending constructions row-driven); C5's test and doc parts are on the branch too.

## Work map

The Definition of Done's first two items are split by the set groups of the story's *Where it stands*. The role letters (D1a's rest and D2a) moved to `forms-role-letters` by the user's decision 1; D1 now excepts the three role-letter sets.

- D1a (role letters: the full drill no longer throws on them; the rest is `forms-role-letters`'s): C1, holds.
- D1b (ending constructions `parser.WORD_ENDING_CONSTRUCTIONS` row-driven, its held-back members named with their row): C2, holds.
- D1c (number markers `parser.SPAN_ENDPOINT_KIND` row-driven): C3, open.
- D1d (the full drill reports every set row-driven but the three role-letter sets, saved as the baseline): C5's baseline, open (after C3).
- D2a (the role-letter sets through the code table): moved to `forms-role-letters`.
- D2b (the ending constructions read and spelled through the code table): C2, holds.
- D2c (the number markers read and spelled through the code table, or the code names why): C3, open.
- D3 (`npm test` runs the drill on a sample within the test cost budget; the full drill stays a command): C5, holds (by decision 3, an allowlist row).
- D4 (grammar-tables.md describes the drill as it reads the sets: by code, `placedAfter`, `hostSet`, the closed words a role-letter trade moves): C5, holds.
- D5 (`src/parse/word.test.ts` passes with no test changed): checked at each phase's end; holds at phase 1's end.
- D6 (`npm run engine-diff -- --diff` gives zero differences): checked at each phase's end; 0 after C2.
- D7 (`npm run verify -- --changed` passes): each cluster's check; full verify PASS at phase 1's end.

- C1 (D1a's throw): landable (the drill's trade only; no engine changed).
- C2 (D1b, D2b): landable (one set fixed whole; engine-diff stays zero).
- C3 (D1c, D2c): landable (one set fixed whole; engine-diff stays zero).
- C5 (D1d, D3, D4, D5, D6, D7): landable (test and docs landed; the baseline, saved after C3, lands alone).

**Forecast:** 2 more phases at most (C3, then the baseline and the landing, likely in the same phase); size 4.

## Done items that hold

- D1a: C1 (`npm run forms -- --drill parser.JOIN_BY_POS …` runs to its end).
- D1b, D2b: C2 (`npm run forms -- --drill parser.WORD_ENDING_CONSTRUCTIONS`: row-driven, 8117 texts, held back `ln rl rm rn rth`; `parser.ENDINGS` and `parser.RESPECTIVELY_ENDINGS` row-driven too).
- D3: `src/forms/drill.test.ts` (16 tests, about 40 s) with its row in `scripts/lib/test-cost-allow.tsv`.
- D4: `docs/meta/grammar-tables.md#forms-drill`.
- D5, D6, D7: phase 1's full verify PASS and engine-diff 0.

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

## Clusters left

1. **C3, the number markers** (D1c, D2c). `src/parse/hook-jobs.ts:35-60` (`SPAN_ENDPOINT_KIND_BY_JOB`), `src/parse/number-marker.ts:1-44`, `src/parse/gloss-leaf-number-label.ts:115-200` (literal `"ye"` at 120 and 141, `"ya"` at 129), `src/parse/word-shape.ts:30-60` (`bodyEnds`, which calls `parseNumberStem` with no parser), `src/parse/code-table.ts:70-100`, the word grammar's number-stem marker rule (`src/parse/word-blocks.ts`), and the realizer sites that write a number's marker (`grep -rn -E 'numberMarker|SPAN_ENDPOINT|NUMBER_MARKER' src/realize src/parse --include='*.ts'`). The survey below is phase 1's; re-run it only after a fix.
2. **C5's baseline** (D1d). `src/forms/drill-baseline.json`: `npm run forms -- --drill --save` once C3 holds, committed alone, last.

## Open files

none

## Facts

- The start baseline of the phase's rest: `npm run verify -- --baseline --reuse --snapshot --harness` at `bf09c02ee`; engine-diff's base is the fork `6ab40aac`.
- **C3's survey** (`parser.SPAN_ENDPOINT_KIND`, 1070 of 1399 texts differ, by stage and first value): 302 `parse reject WordParseError` (`growamol` → `groewamol`: the spoken markers' trade, `ro` → `roe`, makes number stems the traded word parser rejects); 127 `realize gap noSpell slot:newMember` (`zrawaxolamal` → `zrewaxolamal`); 82 `realize noSpell overlay:evidential:th` (`blral` → `blrel`); 61 `parse reject stanceNumber` (`th+50` → `th-50`: a written marker); 57 `realize noSpell edge:force` (`grabal` → `grebal`); 55 `noSpell shared:scale` (`gral` → `grel`); 30 `noSpell hookJob:span` (`zrazal oel zrawal` → `zrezal oel zrewal`); 28 `noSpell claim`; 22 `realize` written with the default marker (`throbal` realized as `th_1`, expected `th_-1`); 18 `shared:equative`; 15 `joinSeries:uo`; 11 `lexReading:number` (`hragel` → `hregel`). Most realize gaps share one cause: the realizer writes a number word's marker by its letters, not through the traded inventory.
- `parser.SPAN_ENDPOINT_KIND` holds the written markers `+ - # #- _ _-` and the spoken ones through `same` to `form.numberMarker` (`ra ru ro ruo re roe rue`).
- `tmp/scratch/survey-all.ts SET…` prints every difference of a set as JSON lines (`drillSet(set, ctx, true)`), and `tmp/scratch/realize-probe.ts SET TEXT…` realizes texts under the default and the traded tables with the gap's detail or the throw's stack; both are uncommitted scratch, so a new checkout writes them again (about 20 lines each, from `drillContext`, `tradedTables`, `cycleOf`, `tradedMembers`, `realizeViews`, `project`, `readTurn`).
- `composedMembers(files = GRAMMAR_FILES)` (`src/forms/drill-sets.ts`): in a set that spells its own members and whose members row slots name as `endings`, each member spelled as another member and more, named with the row whose `reads.classKey` is `ending:<member>`. `heldBackMembers` includes it.
- `wordParts` (`src/forms/parts.ts`) gives a content word's **-rl** / **-rm** as one `ending` part as written (`rl`); the `resumeSense` slot is gone.
- A drill of one set takes about 2 s (its traded tables rebuild the word parser, gloss index and readers); `drillContext` itself is cheap.
- `movedFormInventory(inventory, set, moves, name, also = new Map())` (`src/forms/inventory.ts`) and `closedWordMoves(set, cycle, inventory)` (`src/forms/drill-sets.ts`) as phase 1's C1 left them.

## Decisions settled

- **The role-letter trade and the closed words** (autonomous, Following the grammar, medium; C1): a trade of role letters moves every closed word that starts with a traded letter, the rest kept, rather than holding back each letter a closed set spells with. A word's first letter is its role letter (`clause.md#role-letters`); the moved trade stays a bijection on first letters, so no spelling is new.
- **The phase cap** (blocking, Scope; the user's decision 1, (a)): the role letters split off to `forms-role-letters`, after this story; this story's D1 excepts the three role-letter sets; size 8 to 4.
- **The ending-construction trade** (autonomous, Following the grammar, high; C2; decision 2, (a)): the one-letter endings trade among themselves and the composed ones (`ln rl rm rn rth`) are held back, each named with its `word.ending.*` row, since a composed ending carries two jobs (`forms-from-rows.md#drill`). With that, a content word's pinned resume (`dodozerl`) is one composed ending as written, a bar on an overlay **-r** writes its ending as the inventory spells it (`barWord`, as `leaf` does), and `listedCompoundForm` takes a stem that is no word on `/z/` whole (a number word on `/y/`, which threw in the realizer).
- **The drill test's cost** (blocking, Weaker checks; accepted at high confidence, ledger line `forms-word-drill-1`, flagged; decision 3, (b)): a drill of one set takes about 2 s, so no drill test fits the 0.5 s a test, and `docs/meta/testing.md#test-cost` names an allowlist row for a file whose coverage a cheaper test cannot give; `src/forms/drill.test.ts` has its row.
