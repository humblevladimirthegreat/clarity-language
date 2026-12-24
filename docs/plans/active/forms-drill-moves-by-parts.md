# Handoff: forms-drill-moves-by-parts

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

Story: `forms-drill-moves-by-parts.md`. Epic design: `forms-from-rows.md#drill`.

## Work map

- D1 (one rule moves every member made of a traded set's parts and every closed word whose parse holds one): C1 for the sets whose readers follow their parts already, C2 for the words of a stem and an ending. Open.
- D2 (a member made of its own set's parts is held out by its parts; one made of other sets' parts still trades): C1. Open.
- D3 (`composedMembers`, `closedWordMoves`, `hookWordMoves`, `closedHookMoves`, `recomposedPlaced` and `contentWordSet` are gone): C1. Open.
- D4 (the idea `drill-trade-moves-one-word.md` is deleted): C3. Open.
- D5 (`docs/meta/grammar-tables.md` states what the drill moves along with a traded set): C3. Open.
- D6 (`npm run forms -- --drill --compare` passes, `src/forms/drill-baseline.json` unchanged): C3, checked after C2. Open.
- D7 (`npm run engine-diff -- --diff` reports no reading changed): C3, checked after C2. Open.

- C1 (D1, D2, D3): landable.
- C2 (D1): landable.
- C3 (D4, D5, D6, D7): landable.

Forecast: C1 about 60k, C2 about 45k, C3 about 25k of context, within the story's size of 2 phases.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3), the one rule: a new `src/forms/moved-inventory.ts` (takes `movedFormInventory` from `src/forms/inventory.ts` and `inventoryMovedBy` from `src/forms/drill.ts`), `src/forms/drill.ts`, `src/forms/drill-sets.ts`, `src/grammar/forms/time-joins.ts` and `src/forms/series-parts.ts` (the bare restrictors name their join series), `scripts/lib/design-search/` (`build.ts`, `cost.ts`, `landing.ts`, `moves.ts`, `program.ts` import it), and the tests that import either function.
- C2 (D1), the words of a stem and an ending (`closed.linker`, `closed.pronoun`, the `overlay.*` senses) follow a traded ending, and their readers look them up as the inventory spells them: `src/forms/inventory.ts` (`heldSpelling`), `src/forms/word-reads.ts`, `src/forms/word-codes.ts`, `src/forms/code-respell.ts`, `src/forms/closed-stems.ts`, `src/parse/classify.ts`, `src/parse/scope.ts`, `src/parse/slot-match.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/gloss-inverse.ts`, `src/interpret/read.ts`, `src/interpret/read-context.ts`, and their tests.
- C3 (D4, D5, D6, D7), the docs and the proof: `docs/meta/grammar-tables.md`, `docs/backlog/ideas/root-cause/drill-trade-moves-one-word.md` (deleted) and the ideas that name it, the full drill, `engine-diff`, the full verify.

## Open files

None.

## Facts

- What each trade moves today was recorded with `tmp/scratch/dump-trades.ts` into `tmp/scratch/before.json` (not tracked): per set, the traded inventory's moved members, the respeller's maps, and `inventoryMovedBy`'s moves.
- Two gaps in today's rules: `inventoryMovedBy`, which the design search's cost and landing use, leaves the act, stance and polar words and `parser.TIME_JOINS` behind on a trade of the join series or the endings (only `movedTables` moves them, through `recomposedPlaced`); and `closed.linker`, `closed.pronoun` and the overlay senses follow a traded ending nowhere, since their readers look them up with the ending the tree spells (`heldSpelling`).

## Decisions settled

- **What a closed word's parts are** (autonomous, code shape): the parse of its spelling in the inventory that is moved, not a list kept beside it, so a word given another word's spelling has that word's parts, as `series-parts.ts` already says.
- **The words of a stem and an ending** (autonomous, general fix or case by case): they follow a traded ending like every other closed word, and their readers change with them. The Done item says every closed word whose parse holds a traded part, and `landing.ts` writes the moved inventory to the data files, where a linker or pronoun left on the old ending is a broken tree. Holding them out by a list would be one more rule a case.
- **The bare restrictors** (autonomous, code shape): `parser.TIME_JOINS` names its join series in its table in place of the vowels the series is made of, so a trade of the join series reaches it by its parts. Its comment already says a restrictor's vowels are the join's.
