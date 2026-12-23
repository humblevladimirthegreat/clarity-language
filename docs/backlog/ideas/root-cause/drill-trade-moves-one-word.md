# The drill's trade moves a word in every set that spells it

**Status:** IDEA, 2026-12-19.

**Related:** [`src/forms/drill.ts`](../../../../src/forms/drill.ts), [`src/forms/drill-sets.ts`](../../../../src/forms/drill-sets.ts), [grammar-tables.md#forms-drill](../../../meta/grammar-tables.md#forms-drill), `forms-from-rows.md#drill`.

## Problem

`tradedTables` in `src/forms/drill.ts` moves the traded set's members in the inventory, and a word that another set spells apart stays where it was, so the traded inventory spells two words alike or cuts a part that is no longer there. Each set that showed such a word got one more rule that moves the other set too, one function each:

- the overlay rows a `parser.*` set names through `same` (`movedOverlayRows`, `forms-word-grammar` C3, *a set that names another's members trades at the member that spells them*);
- the sets placed after role letters, whose words are made of a traded series or ending (`recomposedPlaced`, `forms-word-grammar` C7, *a bare restrictor moves with its series and ending*);
- the closed words on a traded role letter (`closedWordMoves`, `forms-word-drill` C1, *a role-letter trade moves the closed words on its letters*);
- the hook words that `closed.discourseHook`, `closed.pointBackHook` and `parser.HOOK_EXTRA_NOUN` spell apart (`hookWordMoves`, `forms-word-drill` C6, *a hook trade moves the hook word in every hook set that spells it*);
- the whole content words of `parser.DEGREE_WORDS` (`welazem`), whose ending an ending trade moves (`contentWordSet` in `recomposedPlaced`, `forms-drill-follow-ups-2026-12-20` C3, *the ending trades are row-driven again*): the fifth;
- the closed hooks, whose data files spell a hook that a trade of the endings or the vowel series moves by its parts (`closedHookMoves`, `forms-composed-members` C7): the sixth;
- the act, stance and polar words, each a series and an ending that its data file spells whole (one more kind of set in `recomposedPlaced`, `forms-composed-members` C5): the seventh.

Each says the same thing in its own shape: one word, written in several sets, is moved where the trade names it and nowhere else. The next set whose words another set spells apart will need an eighth.

## Sketch

The trade is a map on spellings in one place of the word (a whole word, a sense after a role letter, a slot), as the respeller already applies it to the text. `tradedTables` applies that same map to every inventory set whose members sit in that place (`measureSets`' made-of, or the code table's `part`), and to the words of a set made of parts in it, rather than to the traded set alone. `movedOverlayRows`, `recomposedPlaced`, `closedWordMoves` and `hookWordMoves` then become that one rule, and `npm run forms -- --drill --compare` should show no change.
