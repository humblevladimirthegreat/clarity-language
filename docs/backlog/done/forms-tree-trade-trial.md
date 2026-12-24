---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-job-closed-sets",
    "forms-trade-retie-gaps"
  ],
  "related": [],
  "from": "forms-fragment-trial",
  "capSplit": true,
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ]
}
---
Split from `forms-fragment-trial` on 2026-12-21, cut by the user (its decision 4 (b)): the trial that `forms-fragment-trial` could not run while the closed sets spell the ending and the retie leaves its gaps. That story landed the two tool fixes the trial's steps needed (`npm run forms -- --map` reads a written form table, and `npm run retie-docs -- --forms MAP --write` moves the heading ids a respelled heading spells).

The trial proves that fragment tags carry a trade of two members: the design is `forms-from-rows.md#fragments`, the set is `parser.WORD_ENDING_CONSTRUCTIONS`, whose sequence tags pair `concrete`, `named` and `resume` with `form.pluralMark.plural`. It runs in a scratch worktree (`git worktree add --detach tmp/scratch/trial HEAD`, with a `node_modules` symlink), and nothing of it is merged. Its steps, as the second run of 2026-12-21 found them:

1. Trade `concrete` (`l` → `n`) and `named` (`n` → `l`) in `src/grammar/forms/word-ending-constructions.ts`, then run `npm run grammar-sets -- --write` and `npm run generate:word` in the same commit: `word.peggy` holds generated blocks from the form tables, and with only the table edited `forms --map` throws `UnspelledWord` (unless `forms-trade-retie-gaps` has made the trade's steps regenerate the word grammar).
2. `npm run forms -- --map HEAD~1`, then `npm run retie-docs -- --forms <map> --write`, then confirm the section stamps (264 at the second run) and run the generators and `npm run build`.
3. `npm run engine-diff -- --forms FILE`, on the untraded tree, with the candidate file `{ "name": "trade concrete and named of the word endings", "trade": { "parser.WORD_ENDING_CONSTRUCTIONS": { "concrete": "n", "named": "l" } } }`.

At the second run the build failed in 11 jobs and the oracle in 2732 cases, almost none of it the trade itself: the closed act words, overlays, pronouns, hooks and hook compounds spell the ending in their inventories and are read by those letters (`forms-job-closed-sets`); the retie respells such words on the pages but not in `data/closed-words.csv`, `data/lexicon-overlays.csv` or `data/lexicon-compounds.csv`, respells a hook compound at the wrong letter, leaves `docs/meta/grammar-exceptions.md` stale and respells a code span in a meta heading (`npm run` → `npm rul`); and name labels are spelled two ways, which the oracle counts as changed readings (`forms-trade-retie-gaps`). Recheck each of these, and name each build failure that is not of the trade itself. The follow-ups of 2026-12-20 from `forms-fragment-hand-tags` in `docs/backlog/follow-ups.md` list tags that name the wrong one of two members spelled alike; a fragment respelled wrongly for that reason is named as such, not counted against the tags.

**What the trial finds.** Each failure is one of two kinds. It is *of the trade itself* when the new spelling breaks a rule of the language, as [closed forms](../../meta/procedures/retie.md#closed-forms) lists under *What the trade itself breaks* (an ending's grade, the learning order), or when a check holds the old spelling on purpose. Otherwise it is a **gap**: the engines, the generators or the retie did not carry the trade. The user's word, 2026-12-24: a gap ends in stories, not in a stop. The trial fixes no gap and does not park on one. It writes them up for the stories below, so that a trade still has to build in the end (decisions 1 and 3 of `forms-fragment-trial.md#open-decisions`):

- **The gap stories:** `npm run backlog -- new <id> --epic forms-from-rows.md`, one for the gaps that share a cause or files, each gap with the failure's text, the file it comes from and the step that shows it. None gets a priority: the user sets it.
- **The next trial:** one more story of the epic, with this story's steps and this section, and `after` naming every gap story.

Both go in the epic's table of stories. With no gap, neither is written, and the report says that the trade came through clean.

## Definition of Done

- The trial ran in a scratch worktree through its three steps, trading `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS` (both carry sequence tags with the plural), with `npm run retie-docs -- --forms MAP --write`, `npm run build` and `npm run engine-diff -- --forms FILE`.
- The phase report gives the count of build jobs that failed and of oracle cases that changed, beside the second run's 11 and 2732, and names each failure as of the trade itself or as a gap.
- Every gap is in a story of `forms-from-rows.md`, and a next trial waits on those stories; or there is no gap, and the report says so.
- Nothing of the trade is merged, and the scratch worktree is removed.
- `npm test -- scripts/backlog.test.ts` and `npm run verify -- --changed` pass after the last edit.
