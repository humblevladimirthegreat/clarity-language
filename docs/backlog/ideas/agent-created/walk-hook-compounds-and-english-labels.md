# The *walk* hook compounds and english.md's labels

**Status:** IDEA, 2026-12-06. Written by the `follow-ups-refill-2026-12-06` refill from two `follow-ups.md` items that need a decision before anyone can fix them (quoted under *Items*).

**Related:** [extra-noun-hooks.md](../../../grammar/beginner/extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m), [hook-compounds.md](../../../grammar/advanced/hook-compounds.md), [english.md](../../../grammar/english.md), [joins-hooks.md](../../../grammar/cheat-sheets/joins-hooks.md), [label-seams.md](../../../grammar/beginner/label-seams.md), [list-structure.md](../../../grammar/intermediate/list-structure.md), [`data/lexicon-compounds.csv`](../../../../data/lexicon-compounds.csv).

## Problem

The twelve fused *walk* + hook verbs in `data/lexicon-compounds.csv` disagree with the hook rule the beginner pages teach, so hook-compounds.md disagrees with itself, and english.md's lookup tables carry labels that disagree with their own example words. A learner who applies the rule to `owurolaol` gets *walk using*, and the lexicon says *mount*.

## Items

- 2026-12-03 (`grammar-newcomer-rewrite.md` P26, A27): `data/lexicon-compounds.csv`'s twelve `owurol` + hook rows (`owurolaol` *mount* to `owuroluem` *defy*) have the hook's `e` and `o` swapped against extra-noun-hooks.md `#extra-noun-stacked-vowels-and-loose-m` (`ael` is *on*, `aol` *using*; `uel` *through*, `uol` *against*), since commit 728c3230, so `owurolaol` is *mount* where the hook rule gives *walk using*. Respelling them (or swapping their senses) also respells hook-compounds.md's fused-verb table Citation column (12 cells) and its blocks `zazozon dabowum vowuroluol.` and `zalazun dedudal vowurolel.`, 6 lines of `docs/grammar/cheat-sheets/joins-hooks.md`, and 8 lines of `docs/grammar/english.md`. hook-compounds.md's prefix tables already follow the rule, so the page disagrees with itself until then; its line *The table shows each hook fused onto walk* above the Citation column reads wrong until then too.
- 2026-12-03 (`grammar-newcomer-rewrite.md` E1): english.md's tables carry labels that disagree with their own words: the *as* table's "not in that role" row labels reach `ue` on `hwuozeduyol` (the parser and the participles table say `uo`); the participles row "as myself / off duty" labels `thue` on `vezuyothuol` (parser: `thuo`; label-seams.md has both); the relation-prefix rows' labels (`…uex…`, `…uemx…`, `…omx…`) disagree with `guoxuvuvul`, `guomxonam`, `gemxobevam` and the rest (likely the swapped `owurol` hooks item above); `guoxuvuvul` is *anti-war* there and *anti-fighting* on hook-compounds.md; and the matched-lists row puts `wubam` before the second join where list-structure.md allows either.

## Sketch

Settle the question below, then one grammar-and-data pass: the lexicon rows (through `npm run convert-word` and `retie-docs`, never by hand), hook-compounds.md's Citation column and blocks, joins-hooks.md, and english.md's rows. Then english.md's other mislabeled rows in the same pass, each made to agree with the parser and the page that owns the form.

## Open questions

- **Respell or re-sense the twelve verbs.** (a) Keep the senses and respell each word so its hook follows the rule (*mount* becomes the word with *on*, `ael`); (b) keep the spellings and swap the senses so each reads as its hook gives (`owurolaol` becomes the sense *walk using* gives). **Recommendation (medium):** (a): the senses were chosen for what the hook means, so the spellings carry the error, and a learner who knows the hook rule then predicts each verb.
- **english.md's two-way labels.** `thue` / `thuo` on `vezuyothuol`, where label-seams.md shows both: is one of them wrong, or are both forms in use with different readings? And is `guoxuvuvul` *anti-war* or *anti-fighting*? No basis to choose without the owner pages' readings: settle each on its owner page, then make english.md follow.
