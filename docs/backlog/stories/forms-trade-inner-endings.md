---
{
  "epic": "forms-from-rows.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
Written on 2026-12-25 by the trial of `forms-tree-trade-trial-2`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: two places where an ending in the middle of a word is still read by its letter, not by its job. The design is `forms-from-rows.md#by-id`.

- **The host of a holder compound.** In `thebalazozon` the `l` after `theba` is the channel's own ending. `hostSplits` and `hostGradeOf` (`src/forms/word-codes.ts:195` to `:212`) take no inventory: they read that letter as the tree spells it, whatever inventory `seamHosts` and `isHolderSeamW` (`src/parse/classify.ts:680` and `:715`) are given. Since `forms-trade-source-text` the closed-form respeller moves a host's ending with the rest of the word (`hostMoves`, `src/forms/map.ts:337`, and `spellHolder`, `src/forms/respell.ts`), as a trade committed to the tree needs. So on a trade held in memory `thebanazozol` no longer reads as a holder, and `npm run engine-diff -- --forms FILE`, which `forms-trade-oracle` had left passing, fails with 102 cases (changed 25, lost 76, gained 1): *zazozol thebanazozol blogoron thagom vezuyon. expected accept … got reject hostedJob*. The candidate file is `{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`. The trial gave the two functions the tables' inventory in a scratch tree, and had `hostSpelling` (`src/forms/code-respell.ts:38`) write the ending as that inventory spells it: the candidate then passed, 205,767 cases the same and none changed, lost or gained. No other check was run on that patch, the forms drill included.
- **The hook's ending in a reserved word shape.** Four rows of `src/grammar/hooks/joined.ts` (the shapes at lines 111, 160, 209 and 229, `reserved.hookedJoin.nEnding` and `reserved.hookedJoin.lx` among them) name the hook's ending before the seam as a letter (`form.letter.alveolarNasal`, `form.letter.lateral`), not as `named` or `concrete`. On the traded tree the two hooked-join rows trade meanings: `zonxuan`, whose hook has the concrete ending, is refused with *A named bounded set, or a named hook inside a word, has no job yet* in place of the advice *Plain `x` already spells the hook's `-n` reading*, and `zolxuan` with the other row's. The build shows it only once the rows' reject witnesses are right (`forms-trade-retie-gaps-2`).

## Definition of Done

- A holder's host is split by the inventory of the tables it is read with, and the respeller, the glosser and the realizer spell it the same way. A test holds a holder under a trade of `concrete` and `named`.
- The four shapes name the hook's ending by its job. A test holds that under the same trade `zonxuan` and `zolxuan` are refused by the rows that refuse `zolxual` and `zonxual` today.
- `npm run engine-diff -- --forms FILE` passes the candidate above with no undeclared change, on an unpatched tree. When the oracle's run takes too long for `npm test`, a test on a few holder sentences keeps it from failing again unseen.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree, and `npm run forms -- --drill --compare` passes.
