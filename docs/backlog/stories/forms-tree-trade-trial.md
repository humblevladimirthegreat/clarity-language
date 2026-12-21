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

## Definition of Done

- A trial in a scratch worktree trades `concrete` and `named` of `parser.WORD_ENDING_CONSTRUCTIONS` (both carry sequence tags with the plural) and runs `npm run retie-docs -- --forms MAP --write`. Under the traded inventory, the engines read every respelled doc example and row witness as the original reads under the default (`npm run engine-diff -- --forms FILE`), and the build fails only on checks of the trade itself, each named in the phase report; nothing of it is merged.
