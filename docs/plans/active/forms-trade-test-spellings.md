# Handoff: forms-trade-test-spellings

**Status:** IN PROGRESS (2026-12-27, phase 1)

**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 `written` spells a wrong form by its row's `wordShape`, throws for one it cannot spell, with a test of a hooked join and a say word: C1, open.
- D2 each named test passes on the untraded tree and on a traded and retied one, shown once in a scratch worktree: C1 for the tests in `src/forms/`, C2 for the others, open.
- D3 no assertion is dropped: C1 and C2, open.

- C1 (D1, D2, D3): landable. `src/forms/test-spelling.ts`, `src/forms/test-spelling.test.ts` (new), `src/forms/ending-trade.test.ts`, `src/forms/retie-committed.test.ts`, `src/forms/word-codes.test.ts`, `docs/meta/procedures/retie.md`, about 25k.
- C2 (D2, D3): landable. `src/compound-fill.test.ts`, `src/lexicon-place.test.ts`, `src/digit-pegs.test.ts`, `scripts/lib/retie-forms.test.ts`, about 12k; then the scratch worktree with the trade and the retie, and the landing.

Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1, files above, settles D1 and the `src/forms/` tests of D2.
2. C2, files above, settles the rest of D2 and D3.

## Open files

None.

## Facts

- `respellWitness` (`src/forms/witness.ts`) spells a wrong form by its shape and gives a line for one it leaves.
- On the untraded tree `written` gives every text back as it is, so D1's test needs a tree traded in memory.

## Decisions settled

- **What `written` does with a word it cannot spell** (implementation, autonomous): it throws. A text left silently in the old spelling is the fault the story reports, and a caller can name the form by its job instead.
- **How the walked tests are settled** (implementation, autonomous): each names its ending by its job (`onEnding`), so none needs `// retie: skip`, which would also take the file out of the lexicon retie.
