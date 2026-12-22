---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-fixed-codes"
  ],
  "related": [],
  "effort": "high",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine",
    "tooling"
  ]
}
---
Split on 2026-12-21 from `forms-job-role-letters`, which built decision 1 of `forms-fixed-codes.md#open-decisions`, answered (b), for `form.roleLetter` (`src/grammar/forms/role-letter.ts`, read by `CODE_TABLE` in `src/parse/code-table.ts` as the part `roleLetter`) in one story. The set is read through several fields, and they flip one story at a time, as `forms-job-closed-sets` flipped its fields one cluster at a time: this story the word's role; `forms-job-role-letters-structure` the parse tree's unit kinds and fence levels; `forms-job-role-letters-rows` the rows' slots and the keys; `forms-job-role-letters-close` the gloss leaves, what a learner sees, and the trade test. Read the code of `forms-fixed-codes` before starting (`src/parse/ending-jobs.ts`: `EndingJob`, `endingJob`, `endingCode`), and follow its lookup and its typing.

A word's role is `Pos` (`src/parse/types.ts`), a union of the letters, which `src/parse/word.peggy` writes; `src/interpret/host.ts` and `src/lexicon-search.ts` each type a `RoleLetter` of their own. A grep on 2026-12-21, tests left out, found about 300 tests of a word's `pos`, `role`, `letter` or `part` against a bare role letter, most in `src/parse/` (`enforce-structure.ts`, `classify.ts`, `scope.ts`, `resolve.ts`, `enforce-word.ts`, `sentence-build.ts`) and `src/interpret/` (`read-context.ts`, `read.ts`, `read-terms.ts`), the rest across `src/realize/`, `src/find/`, `src/lint/`, `src/english-helper/`, `src/game/`, `src/highlight/`, `src/mind-map/`, `src/tts/`, `src/agent/` and `src/spec/`; and 54 quoted role letters in `word.peggy`. The grep's `.kind === "x"` hits name compound families, not role letters.

The rows' slots (`letters: Letter[]` in `src/grammar/types.ts`) and the classification keys keep their letters until `forms-job-role-letters-rows`. So where a word is matched to a row's slot, one conversion from the slot's letter to its job stands between them, and that story removes it.

## Definition of Done

- A word's role is typed as its job in `form.roleLetter`, so that a test of it against a bare letter does not compile; `word.peggy` writes the job; one lookup module, as `src/parse/ending-jobs.ts` is for the endings, gives a member's job and its spelling under the tree's tables; and the role-letter types of `src/interpret/host.ts` and `src/lexicon-search.ts` are that type or a subset of it.
- No engine code reads a word's role (`pos`, `role`, `letter`, `part`, or any other field that holds a word's role letter) by the letters the tree spells it with: each names the member's job through the lookup.
- The rows' slots and the keys are as they were: the conversion from a slot's letter to its job sits at the one place a word is matched to a row's slot, with a comment naming `forms-job-role-letters-rows` as the story that removes it.
- A parser message, morph gloss or inspect card that showed a word's role letter before the change shows the same spelling after it, spelled through the lookup.
- `npm run engine-diff -- --diff` reports no reading changed on the untraded tree.
