# Handoff: forms-drill-moves-by-parts

**Status:** IN PROGRESS, 2026-12-23, phase 1 done (C1).

**Landable cut:** C1: D2 and D3 hold through it.

Story: `forms-drill-moves-by-parts.md`. Epic design: `forms-from-rows.md#drill`.

## Work map

- D1 (one rule moves every member made of a traded set's parts and every closed word whose parse holds one): the rule is built (C1) and covers the act, stance and polar words, the hooks, the bare restrictors, the degree words and the linkers' role letter. Open: a linker's, a pronoun's and an overlay sense's ending, and a join relation's or list verb's series (C2).
- D2 (a member made of its own set's parts is held out by its parts; one made of other sets' parts still trades): C1. Holds.
- D3 (`composedMembers`, `closedWordMoves`, `hookWordMoves`, `closedHookMoves`, `recomposedPlaced` and `contentWordSet` are gone): C1. Holds.
- D4 (the idea `drill-trade-moves-one-word.md` is deleted): C3. Open.
- D5 (`docs/meta/grammar-tables.md` states what the drill moves along with a traded set): C3. Open.
- D6 (`npm run forms -- --drill --compare` passes, `src/forms/drill-baseline.json` unchanged): passed after C1; C3 runs it again after C2. Open.
- D7 (`npm run engine-diff -- --diff` reports no reading changed): not run yet; C3, after C2. Open.

- C1 (D2, D3, part of D1): landable.
- C2 (D1): landable.
- C3 (D4, D5, D6, D7): landable.

## Done items that hold

- D2: `ownPartMembers` (`src/forms/drill-sets.ts`) reads `partsOfMember`; `src/forms/drill.test.ts` holds the composed endings out and trades `parser.JOIN_SERIES`, `parser.HOOK_EXTRA_NOUN`, `parser.TIME_JOINS` and `parser.DEGREE_WORDS`.
- D3: no file under `src/` or `scripts/` names one of the six.

## Closed files

- `src/forms/drill.ts`
- `src/grammar/forms/time-joins.ts`
- `src/forms/series-trade.test.ts`
- `src/forms/word-blocks.test.ts`
- `scripts/lib/design-search/build.ts`
- `scripts/lib/design-search/cost.ts`
- `scripts/lib/design-search/cost.test.ts`
- `scripts/lib/design-search/landing.ts`
- `scripts/lib/design-search/landing.test.ts`
- `scripts/lib/design-search/moves.ts`
- `scripts/lib/design-search/program.ts`
- `scripts/lib/design-search/program.test.ts`

## Clusters left

- C2 (D1), the words of a stem and an ending follow a traded ending, in one commit with their readers, since either half alone makes the drill differ. The rule: `closedWordParts` in `src/forms/moved-inventory.ts` (below). The readers, which today look a word up with the ending the tree spells: `src/forms/inventory.ts` (`heldSpelling`), `src/forms/word-reads.ts` (`rootEndingJob`, `senseKey`, `wordSenseKey`, `overlayRoot`, `pronounOn`), `src/forms/word-codes.ts` (`spellCode` and `endingWritten`, `hostKey`), `src/forms/code-respell.ts` (`movedMembers`, `hosts` in `respellerInventory`), `src/forms/closed-stems.ts` (`pronounStem`). Their callers, each with its tables or inventory in scope: `src/parse/classify.ts`, `src/parse/scope.ts`, `src/parse/slot-match.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/gloss-inverse.ts`, `src/interpret/read.ts`, `src/interpret/read-context.ts`, `src/forms/boundary.test.ts`.
- C3 (D4, D5, D6, D7), the docs and the proof: `docs/meta/grammar-tables.md` (`#forms-drill`, `#code-table`), `docs/backlog/ideas/root-cause/drill-trade-moves-one-word.md` (deleted), `docs/backlog/ideas/root-cause/drill-texts-left-out.md` (its **Related** names that idea), `docs/backlog/ideas/root-cause/drill-held-back-by-kind.md` (it names `composedMembers`, now `ownPartMembers`), the full drill compare, `engine-diff`, the full verify, the landing.

## Open files

- `src/forms/moved-inventory.ts`: `closedWordParts` returns undefined for a set that is no `closed.*` one and for a word with no role letter, and a linker's rest as one literal. C2 splits the rest into its stem and ending (`stemParts`, `src/forms/series-parts.ts`), and a stem that is a join series into that member (`seriesSpellingParts`), for `closed.pronoun` and the `overlay.*` sets too. `PART_HOLDERS` gains the plural mark's set (`form.pluralMark`, and the sets its table names) if a pronoun's `-x` becomes a part.
- `src/forms/moved-inventory.test.ts`: its first test holds `closed.pronoun` still under a role-letter trade, which stays true; its last test, which compares each word with `respellWord`, gains `closed.linker`, `closed.pronoun` and the overlay senses.
- `src/forms/drill-sets.ts`: `PART_SETS` takes the form tables' members made of parts and every `closed.*` word into the respeller's maps. Leave the `overlay.*` sets out: a `/th/` sense in `senses` also respells a holder's host (`spellHolder`, `src/forms/respell.ts`), whose ending stays (`theyomazozor` keeps its `m`).
- `src/forms/inventory.ts`, `src/forms/series-parts.ts`: only C2's edits are left (`heldSpelling`; its comment says no such set's spelling moves with an ending).

## Facts

- `inventoryMovedBy(inventory, moves, name)` (`src/forms/moved-inventory.ts`) is the rule: the members named move at the member that spells them (`spellingRoot`), a hook in each hook set with the same column and ending; every closed word not named is spelled again from `closedWordParts(set, form, inventory)`, the parse of its spelling in the inventory given; then `movedFormInventory` spells the form tables' members from the parts they state. `movedFormInventory` is the primitive under it and moves no closed word by its parts, so a test that trades an ending and reads a pronoun or a linker needs `inventoryMovedBy` once C2 is in.
- `movedTables(moves, ctx, name)` lost its respeller argument. `parser.TIME_JOINS` names `parser.JOIN_SERIES` and an ending as its parts.
- `closed.linker` has no code table row: it is read through `rootEndingJob("parser.LINKER_ENGLISH", …)`, and `respellerInventory` trades it whole, its `-r` resume too.
- `respellerInventory`'s `hosts` needs a moved sense form with its ending as the tree spells it, since a holder's host keeps its own ending as its code: once the member moves with its ending, cut that ending off and put the tree's back. `hostGradeOf` reads the host's letter as the tree spells it, so `hostKey` spells the grade as the inventory does.
- `senseFormRoot` (`src/lexicon-search.ts`) cuts an ending as the tree spells it. `overlayRoot` in `src/forms/word-reads.ts` calls it on traded rows, so it needs the inventory's endings (`stemParts(form, inventory)`), else a trade to a fresh spelling (`src/forms/boundary.test.ts`) breaks.
- `movedOverlayRows` in `src/forms/drill.ts` already respells the overlay rows of any `overlay.*` set the moved inventory changes, so C2 needs no edit there.
- The check that found every difference in C1: `tmp/scratch/dump-trades.ts OUT` and `tmp/scratch/dump-respelled.ts OUT` write each set's moved members and every corpus text's respelling, and `tmp/scratch/compare.mjs` compares `after.json` and `respelled-after.json` with `before.json` and `respelled-before.json` (run with `npx --no-install tsx`; not tracked, so they are there only in this worktree). After C2 the respelled texts must still be the same, and the tables differ only where a linker, a pronoun or an overlay sense now moves.
- The design search changed with C1: a candidate that trades a join series or an ending now counts and lands the act words made of it, and a pin on one refuses it (*and* traded with *rankMore* moves the pinned `yom`, *please*).
- Approach check: no root-cause idea or late phase calls for it.

## Decisions settled

- **What a closed word's parts are** (autonomous, code shape): the parse of its spelling in the inventory that is moved, not a list kept beside it, so a word given another word's spelling has that word's parts, as `series-parts.ts` already says.
- **The words of a stem and an ending** (autonomous, general fix or case by case): they follow a traded ending like every other closed word, and their readers change with them. The Done item says every closed word whose parse holds a traded part, and `landing.ts` writes the moved inventory to the data files, where a linker or pronoun left on the old ending is a broken tree. Holding them out by a list would be one more rule a case.
- **The bare restrictors** (autonomous, code shape): `parser.TIME_JOINS` names its join series in its table in place of the vowels the series is made of, so a trade of the join series reaches it by its parts. Its comment already said a restrictor's vowels are the join's.
