---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-trade-old-words",
    "forms-trade-page-spans",
    "forms-trade-source-text",
    "forms-trade-generators",
    "forms-trade-ending-tests",
    "forms-trade-oracle"
  ],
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
Written on 2026-12-24 by `forms-tree-trade-trial`, whose trial ended in the gap stories this one waits on (the user's word, 2026-12-24: a gap ends in stories, not in a stop). It runs the trial again once they have landed.

The trial proves that fragment tags carry a trade of two members: the design is `forms-from-rows.md#fragments`, the set is `parser.WORD_ENDING_CONSTRUCTIONS`, whose sequence tags pair `concrete`, `named` and `resume` with `form.pluralMark.plural`. It runs in a scratch worktree (`git worktree add --detach tmp/scratch/trial HEAD`, with symlinks to the main checkout's `node_modules` and `.venv`: without `.venv` the jobs `flashcards` and `docs:publish` fail on an untraded tree too), and nothing of it is merged. Its steps:

1. Trade `concrete` (`l` → `n`) and `named` (`n` → `l`) in `src/grammar/forms/word-ending-constructions.ts`, run `npm run grammar-sets -- --write` and `npm run generate:word`, and commit.
2. `npm run forms -- --map HEAD~1`, then `npm run retie-docs -- --forms <map> --write`, then confirm the section stamps (265 at the third run), run the generators the retie names and `npm run build`.
3. `npm run engine-diff -- --forms FILE`, on the untraded tree, with the candidate file `{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`.

At the third run, on 2026-12-24, the retie's `--write` stopped in `grammar-sets`, and with that step finished by hand the build failed in 9 jobs (`unassigned rows`, `page readers`, `flashcards`, `lint agent summaries`, `grammar rows`, `lint ageben`, `docs:publish`, `round-trip variants`, `test`). The oracle refused the candidate before its build; with that check bypassed it changed 3 cases, all of the sweep. The second run had 11 jobs and 2732 cases. One failure was of the trade itself: `src/root-tails.test.ts` finds three roots that start with a respelled holder host (`evunu` and `evuno` with `evun`, `ahuno` with `ahun`), so their compounds would read as a holder seam on `/th/`. It stays unless the lexicon moves, and doesn't count against the tags. A mask hides failures behind it: a build that throws in one place, or a test hook that stops a shard, is lifted by hand in the scratch tree and the build run again.

A fragment respelled wrongly because its tag names the wrong one of two members spelled alike is named as such, not counted against the tags.

**What the trial finds.** Each failure is one of two kinds. It is *of the trade itself* when the new spelling breaks a rule of the language, as [closed forms](../../meta/procedures/retie.md#closed-forms) lists under *What the trade itself breaks* (an ending's grade, the learning order), or when a check holds the old spelling on purpose. Otherwise it is a **gap**: the engines, the generators or the retie did not carry the trade. A gap ends in stories, not in a stop. The trial fixes no gap and does not park on one. It writes them up for the stories below, so that a trade still has to build in the end (decisions 1 and 3 of `forms-fragment-trial.md#open-decisions`):

- **The gap stories:** `npm run backlog -- new <id> --epic forms-from-rows.md`, one for the gaps that share a cause or files, each gap with the failure's text, the file it comes from and the step that shows it. None gets a priority: the user sets it.
- **The next trial:** one more story of the epic, with this story's steps and this section, and `after` naming every gap story.

Both go in the epic's table of stories. With no gap, neither is written, and the report says that the trade came through clean.

## Definition of Done

- The trial ran in a scratch worktree through its three steps, trading `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS` (both carry sequence tags with the plural), with `npm run retie-docs -- --forms MAP --write`, `npm run build` and `npm run engine-diff -- --forms FILE`.
- The phase report gives the count of build jobs that failed and of oracle cases that changed, beside the third run's 9 and 3, and names each failure as of the trade itself or as a gap.
- Every gap is in a story of `forms-from-rows.md`, and a next trial waits on those stories; or there is no gap, and the report says so.
- Nothing of the trade is merged, and the scratch worktree is removed.
- `npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit.
