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
    "tooling"
  ]
}
---
Written on 2026-12-26 by the trial of `forms-tree-trade-trial-3`, which traded `concrete` (`l` → `n`) and `named` (`n` → `l`) of `parser.WORD_ENDING_CONSTRUCTIONS` in a scratch tree: the tests that fail there though the code they test is right, since they spell a wrong form, a join or an ending by its letter, or rest on which of the two trees they run on. The design is `forms-from-rows.md#by-id`; the rules for such a test are `docs/meta/procedures/retie.md#closed-forms`.

- **`written` leaves a wrong form as it is.** `written` (`src/forms/test-spelling.ts`) spells a test's text as the tree does with `respellWords`, which keeps a word no grammar reads. So on the traded tree `written("zonxual")` is still `zonxual`, now with the other fault or none. It fails *refuses a hook's ending before a seam by the row that names its job* (`src/forms/ending-trade.test.ts`) and *respells a reject witness by the shape of its fault …* (`src/forms/retie-committed.test.ts`). In the scratch tree, `respellWitness(text, "", ctx, words, [])` (`src/forms/witness.ts`) in its place made both pass.
- **A bare stem.** `src/forms/word-codes.test.ts`, *is split where the given inventory spells a graded ending*: `written("eyonazozo")` is a holder's stem with no role letter, which moves by no rule, so its `n` is the concrete ending after the trade. The change above does not settle it.
- **A join spelled by its letter.** `src/compound-fill.test.ts`, *spells the stem from the published roots*, writes the join as `l` in a template. `src/lexicon-place.test.ts`, *keeps two short rows from giving a listed compound a second split*, has `awalarewo` and `awala`, whose `l` is the join.
- **A digit read off a letter.** `src/digit-pegs.test.ts`, *counts a dictionary compound's join letter …*, expects `5489` of `zuzahalanal`; with the join on `n` the digits are `5499`.
- **A trade that must break something.** `src/forms/retie-committed.test.ts`, *respells each dictionary compound's stem at its join …*, asserts that some stem splits two ways after the test's own trade. On a tree that is traded already, that trade leads back to the spelling where none does.
- **A test that holds both spellings and is walked.** `scripts/lib/retie-forms.test.ts`, *moves a quote with the page its cite names …*: the retie swaps its `hal` and `han` and leaves the ids `#always-hal` and `#always-han`. The tests of `src/forms/` are left alone for this reason, and this one, outside that folder, is not.

With each cause lifted by hand on the traded tree, all of these tests passed.

## Definition of Done

- `written` spells a wrong form that a row's `wordShape` states by that shape, and throws or says so for one it cannot spell. A test holds a hooked join and a say word.
- Each test above passes on the untraded tree and on one where `concrete` and `named` are traded and the retie has run, shown once in a scratch worktree (`docs/meta/procedures/retie.md#closed-forms` gives the steps). Each names its join or ending by its job, takes its text from `written`, or is left out of the retie.
- No assertion is dropped.
